import { useEffect, useState, useCallback } from 'react';
import {
  Sparkles,
  RefreshCw,
  MapPin,
  Package,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Layers,
} from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import StatusBadge from '../ui/StatusBadge';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';
import api from '../../services/api';

function ScoreBar({ label, score, max }) {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-medium text-charcoal/75">
        <span>{label}</span>
        <span className="font-semibold text-forest">
          {score}/{max}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-soft-green">
        <div
          className="h-full rounded-full bg-forest transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const priorityTone = {
  Urgent: 'danger',
  High: 'warning',
  Standard: 'info',
};

/**
 * Displays ranked rule-based donation recommendations for the authenticated NGO.
 */
export default function SmartMatchesSection() {
  const [matches, setMatches] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/ngos/matches');
      setMatches(data.matches || []);
      setSummary(data.summary || null);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load smart donation matching recommendations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return (
    <Card variant="white" className="p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-forest/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-light text-forest-dark">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <h3 className="text-lg font-bold text-forest">Smart Donation Matches</h3>
            <Badge tone="forest">Rule-Based · 100-pt Score</Badge>
          </div>
          <p className="mt-1.5 text-xs text-charcoal/70 sm:text-sm">
            Ranked recommendations comparing open shelter requests against pending donations by category, quantity, address overlap, and urgency. Recommendations are advisory only.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadMatches}
          disabled={loading}
          className="self-start sm:self-center"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Matches
        </Button>
      </div>

      {summary && !loading && !error && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-charcoal/75">
          <span className="rounded-lg bg-cream-light px-3 py-1.5 font-medium">
            Open Requests Evaluated: <strong className="text-forest">{summary.openRequestsCount}</strong>
          </span>
          <span className="rounded-lg bg-cream-light px-3 py-1.5 font-medium">
            Eligible Pending Donations:{' '}
            <strong className="text-forest">{summary.eligibleDonationsCount}</strong>
          </span>
          <span className="rounded-lg bg-soft-green px-3 py-1.5 font-medium text-forest">
            Ranked Matches Found: <strong>{summary.totalMatches}</strong>
          </span>
        </div>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="py-10">
            <Spinner label="Evaluating donation compatibility..." />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <p className="font-semibold">Unable to load recommendations</p>
            <p className="mt-1 text-xs">{error}</p>
            <Button variant="outline" size="sm" onClick={loadMatches} className="mt-3">
              Try Again
            </Button>
          </div>
        ) : matches.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No compatible donation matches yet"
            description="Recommendations appear here when your NGO has unfulfilled winter need requests and matching Pending donations are available."
            action={
              <Button to="/ngo/requests/new" variant="primary" size="sm">
                Create Need Request
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {matches.map((match, index) => {
              const { donation, request, scoreBreakdown, matchReasons, incompatibleCriteria } = match;
              const matchTone =
                match.matchPercentage >= 80
                  ? 'success'
                  : match.matchPercentage >= 55
                  ? 'gold'
                  : 'warning';

              return (
                <div
                  key={match.matchId}
                  className="rounded-2xl border border-forest/15 bg-cream-light/45 p-5 transition-shadow hover:shadow-soft"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-forest px-2 text-xs font-bold text-cream">
                          #{index + 1}
                        </span>
                        <Badge tone={matchTone}>{match.matchPercentage}% Match</Badge>
                        <Badge tone={priorityTone[request.priority] || 'info'}>
                          {request.priority} Need
                        </Badge>
                        <StatusBadge status={donation.status} />
                      </div>

                      <h4 className="pt-1 text-base font-bold text-forest sm:text-lg">
                        {donation.title}
                      </h4>
                      <p className="text-xs text-charcoal/75">
                        Matches request: <strong className="text-forest">{request.itemName}</strong> (
                        {request.category})
                      </p>
                    </div>

                    <Button to="/ngo/donations" variant="secondary" size="sm" className="self-start">
                      Review in Donations
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-xl border border-forest/10 bg-white p-3.5 text-xs sm:grid-cols-3">
                    <div className="flex items-start gap-2">
                      <Package className="mt-0.5 h-4 w-4 shrink-0 text-gold-hover" />
                      <div>
                        <p className="text-charcoal/60">Quantity Availability</p>
                        <p className="font-semibold text-forest">
                          {donation.quantity} offered · {request.remainingQuantity} still needed
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <div>
                        <p className="text-charcoal/60">Pickup Address</p>
                        <p className="font-semibold text-forest">{donation.pickupAddress}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-charcoal/60">Category &amp; Condition</p>
                      <p className="font-semibold text-forest">
                        {donation.category} · {donation.condition}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <ScoreBar
                      label="Category"
                      score={scoreBreakdown.category.score}
                      max={scoreBreakdown.category.max}
                    />
                    <ScoreBar
                      label="Quantity"
                      score={scoreBreakdown.quantity.score}
                      max={scoreBreakdown.quantity.max}
                    />
                    <ScoreBar
                      label="Location"
                      score={scoreBreakdown.location.score}
                      max={scoreBreakdown.location.max}
                    />
                    <ScoreBar
                      label="Urgency"
                      score={scoreBreakdown.priority.score}
                      max={scoreBreakdown.priority.max}
                    />
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl bg-soft-green/60 p-3">
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        Match Explanation
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-charcoal/85">
                        {matchReasons.map((reason) => (
                          <li key={reason}>• {reason}</li>
                        ))}
                      </ul>
                    </div>

                    {incompatibleCriteria.length > 0 && (
                      <div className="rounded-xl bg-amber-50/90 border border-amber-200 p-3">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                          Notes / Missing Criteria
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs text-amber-900/85">
                          {incompatibleCriteria.map((note) => (
                            <li key={note}>• {note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
