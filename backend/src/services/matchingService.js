import { repo } from '../repositories/index.js';
import { AppError } from '../utils/response.js';

const PRIORITY_POINTS = {
  Urgent: 15,
  High: 10,
  Standard: 5,
};

const RELATED_CATEGORY_GROUPS = [
  ['Jackets', 'Sweaters', 'Winter clothes'],
  ['Socks', 'Shoes'],
];

const ADDRESS_STOP_WORDS = new Set([
  'road',
  'rd',
  'street',
  'st',
  'avenue',
  'ave',
  'lane',
  'ln',
  'drive',
  'dr',
  'way',
  'block',
  'sector',
  'ward',
  'hub',
  'shelter',
  'center',
  'centre',
  'near',
  'opposite',
  'opp',
  'and',
  'the',
  'of',
  'in',
  'at',
]);

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeAddress(address) {
  const normalized = normalizeText(address);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length >= 3 && !ADDRESS_STOP_WORDS.has(token));
}

function areRelatedCategories(catA, catB) {
  if (!catA || !catB) return false;
  if (catA === 'Other winter essentials' || catB === 'Other winter essentials') {
    return true;
  }
  return RELATED_CATEGORY_GROUPS.some(
    (group) => group.includes(catA) && group.includes(catB)
  );
}

/**
 * Computes a deterministic 0–100 compatibility score for a single (donation, request, ngo) pair.
 * Weights: Category (40) + Quantity (25) + Location (20) + Priority (15).
 */
export function scoreDonationMatch(donation, request, ngo) {
  const matchReasons = [];
  const incompatibleCriteria = [];

  // 1. Category compatibility (40 points)
  let categoryScore = 0;
  if (donation.category === request.category) {
    categoryScore = 40;
    matchReasons.push(`Exact category match: ${donation.category} (40/40)`);
  } else if (areRelatedCategories(donation.category, request.category)) {
    categoryScore = 20;
    matchReasons.push(
      `Related winter category: ${donation.category} for ${request.category} (20/40)`
    );
    incompatibleCriteria.push(
      `Category differs slightly: offered ${donation.category}, requested ${request.category}`
    );
  } else {
    categoryScore = 0;
    incompatibleCriteria.push(
      `Category mismatch: donation is ${donation.category}, request requires ${request.category}`
    );
  }

  // 2. Quantity availability (25 points)
  const required = Number(request.quantityRequired || 0);
  const fulfilled = Number(request.quantityFulfilled || 0);
  const remainingQuantity = Math.max(0, required - fulfilled);
  const offeredQuantity = Number(donation.quantity || 0);

  let quantityScore = 0;
  if (remainingQuantity <= 0 || offeredQuantity <= 0) {
    quantityScore = 0;
    incompatibleCriteria.push('No remaining quantity needed or zero donation quantity');
  } else if (offeredQuantity >= remainingQuantity) {
    quantityScore = 25;
    matchReasons.push(
      `Quantity covers 100% of remaining ${remainingQuantity} needed (25/25)`
    );
  } else {
    const coverageRatio = offeredQuantity / remainingQuantity;
    quantityScore = Math.max(1, Math.round(25 * coverageRatio));
    const shortage = remainingQuantity - offeredQuantity;
    matchReasons.push(
      `Quantity partially covers ${offeredQuantity} of ${remainingQuantity} needed (${quantityScore}/25)`
    );
    incompatibleCriteria.push(
      `Quantity shortage: ${shortage} item(s) still needed after this donation`
    );
  }

  // 3. Location compatibility (20 points, honest address token matching)
  const ngoAddrNorm = normalizeText(ngo?.address);
  const pickupAddrNorm = normalizeText(donation.pickupAddress);
  let locationScore = 0;

  if (!ngoAddrNorm || !pickupAddrNorm) {
    locationScore = 0;
    incompatibleCriteria.push('Missing NGO or pickup address for location matching');
  } else if (
    ngoAddrNorm === pickupAddrNorm ||
    ngoAddrNorm.includes(pickupAddrNorm) ||
    pickupAddrNorm.includes(ngoAddrNorm)
  ) {
    locationScore = 20;
    matchReasons.push('Direct address / same-zone text match (20/20)');
  } else {
    const ngoTokens = new Set(tokenizeAddress(ngo.address));
    const pickupTokens = tokenizeAddress(donation.pickupAddress);
    const sharedTokens = [...new Set(pickupTokens.filter((t) => ngoTokens.has(t)))];

    if (sharedTokens.length >= 2) {
      locationScore = 15;
      matchReasons.push(
        `Shared area tokens (${sharedTokens.slice(0, 3).join(', ')}) (15/20)`
      );
    } else if (sharedTokens.length === 1) {
      locationScore = 10;
      matchReasons.push(`Partial area overlap (${sharedTokens[0]}) (10/20)`);
      incompatibleCriteria.push(
        `Different street address: pickup at "${donation.pickupAddress}", NGO at "${ngo.address}"`
      );
    } else {
      locationScore = 0;
      incompatibleCriteria.push(
        `No shared area indicators between pickup ("${donation.pickupAddress}") and NGO ("${ngo.address}")`
      );
    }
  }

  // 4. NGO request priority (15 points)
  const priority = PRIORITY_POINTS[request.priority] ? request.priority : 'Standard';
  const priorityScore = PRIORITY_POINTS[priority];
  matchReasons.push(`${priority} NGO request priority (${priorityScore}/15)`);

  const matchScore = categoryScore + quantityScore + locationScore + priorityScore;
  const matchTier =
    matchScore >= 80 ? 'Strong Match' : matchScore >= 55 ? 'Good Match' : 'Partial Match';

  return {
    matchId: `${donation.donationId}__${request.requestId}`,
    matchScore,
    matchPercentage: matchScore,
    matchTier,
    isCategoryCompatible: categoryScore > 0,
    scoreBreakdown: {
      category: { score: categoryScore, max: 40 },
      quantity: { score: quantityScore, max: 25 },
      location: { score: locationScore, max: 20 },
      priority: { score: priorityScore, max: 15 },
    },
    donation: {
      donationId: donation.donationId,
      title: donation.title,
      category: donation.category,
      quantity: offeredQuantity,
      condition: donation.condition,
      pickupAddress: donation.pickupAddress,
      deliveryMethod: donation.deliveryMethod,
      status: donation.status,
      donorName: donation.donorName,
      ngoId: donation.ngoId || null,
      createdAt: donation.createdAt,
    },
    request: {
      requestId: request.requestId,
      itemName: request.itemName,
      category: request.category,
      quantityRequired: required,
      quantityFulfilled: fulfilled,
      remainingQuantity,
      priority,
      status: request.status,
    },
    matchReasons,
    incompatibleCriteria,
  };
}

/**
 * Computes ranked Smart Donation Matching recommendations for the authenticated NGO.
 * Read-only: never modifies donation or request statuses.
 */
export async function getMatchesForNgoUser(user) {
  if (!user || user.role !== 'ngo') {
    throw new AppError(403, 'Only authorized NGO accounts can access NGO matching recommendations.');
  }

  const ngo = await repo.getNgoByUserId(user.userId);
  if (!ngo) {
    throw new AppError(404, 'NGO profile not found for this account.');
  }

  const [allDonations, allRequests] = await Promise.all([
    repo.listDonations(),
    repo.listNgoRequests(),
  ]);

  const openRequests = allRequests.filter((req) => {
    if (req.ngoId !== ngo.ngoId) return false;
    if (req.status === 'Fulfilled') return false;
    const remaining = Number(req.quantityRequired || 0) - Number(req.quantityFulfilled || 0);
    return remaining > 0;
  });

  const eligibleDonations = allDonations.filter((don) => {
    if (don.status !== 'Pending') return false;
    if (Number(don.quantity || 0) <= 0) return false;
    if (don.ngoId && don.ngoId !== ngo.ngoId) return false;
    return true;
  });

  const matches = [];
  let excludedCategoryMismatches = 0;

  for (const donation of eligibleDonations) {
    for (const request of openRequests) {
      const scored = scoreDonationMatch(donation, request, ngo);
      if (!scored.isCategoryCompatible) {
        excludedCategoryMismatches += 1;
        continue;
      }
      matches.push(scored);
    }
  }

  matches.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    if (b.scoreBreakdown.category.score !== a.scoreBreakdown.category.score) {
      return b.scoreBreakdown.category.score - a.scoreBreakdown.category.score;
    }
    if (b.scoreBreakdown.priority.score !== a.scoreBreakdown.priority.score) {
      return b.scoreBreakdown.priority.score - a.scoreBreakdown.priority.score;
    }
    return b.donation.createdAt.localeCompare(a.donation.createdAt);
  });

  return {
    ngo: {
      ngoId: ngo.ngoId,
      organizationName: ngo.organizationName,
      address: ngo.address,
      verificationStatus: ngo.verificationStatus,
    },
    summary: {
      totalMatches: matches.length,
      eligibleDonationsCount: eligibleDonations.length,
      openRequestsCount: openRequests.length,
      excludedCategoryMismatches,
    },
    matches,
  };
}
