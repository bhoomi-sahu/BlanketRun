import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ClipboardList, Truck, CheckCircle2, ShieldAlert, PlusCircle } from 'lucide-react';
import MetricCard from '../../components/shared/MetricCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import SmartMatchesSection from '../../components/ngo/SmartMatchesSection';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function NgoDashboardPage() {
  const { ngoProfile } = useAuth();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [donRes, reqRes] = await Promise.allSettled([
          api.get('/donations'),
          api.get('/ngos/requests?mine=true'),
        ]);
        if (donRes.status === 'fulfilled') setDonations(donRes.value.data?.donations || []);
        if (reqRes.status === 'fulfilled') setRequests(reqRes.value.data?.requests || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading NGO dashboard..." size="lg" />;

  const pendingOffers = donations.filter((d) => d.status === 'Pending').length;
  const activeDeliveries = donations.filter((d) =>
    ['Approved', 'Assigned', 'Pickup Scheduled', 'Picked Up', 'Delivered'].includes(d.status)
  ).length;
  const completedCount = donations.filter((d) => d.status === 'Completed').length;
  const openRequests = requests.filter((r) => r.status !== 'Fulfilled').length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-forest">
              {ngoProfile?.organizationName || 'NGO Dashboard'}
            </h2>
            <StatusBadge status={ngoProfile?.verificationStatus || 'Pending Verification'} />
          </div>
          <p className="mt-1 text-sm text-charcoal/70">
            Manage winter supply requests, accept incoming donations, and confirm shelter deliveries.
          </p>
        </div>
        <Button to="/ngo/requests/new" variant="primary">
          <PlusCircle className="h-4 w-4" />
          New Need Request
        </Button>
      </div>

      {ngoProfile?.verificationStatus !== 'Verified' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Verification Pending Admin Review</p>
            <p className="mt-0.5 text-xs">
              Your organization is currently marked as &ldquo;Pending Verification&rdquo;. An administrator must verify your NGO before you can accept donations and confirm receipts.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Incoming / Total Offers" value={donations.length} icon={Package} />
        <MetricCard label="Open Need Requests" value={openRequests} icon={ClipboardList} tone="gold" />
        <MetricCard label="Active Deliveries" value={activeDeliveries} icon={Truck} />
        <MetricCard label="Completed Receipts" value={completedCount} icon={CheckCircle2} tone="success" />
      </div>

      <SmartMatchesSection />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="white" className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">
              Recent Donation Activity ({pendingOffers} Pending Review)
            </h3>
            <Link to="/ngo/donations" className="text-xs font-semibold text-gold-hover hover:text-forest">
              Manage Donations →
            </Link>
          </div>

          <div className="mt-4 divide-y divide-forest/10">
            {donations.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal/65">
                No donations available for review yet.
              </p>
            ) : (
              donations.slice(0, 6).map((d) => (
                <div key={d.donationId} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-forest">{d.title}</p>
                    <p className="text-xs text-charcoal/65">
                      {d.category} · Qty {d.quantity} · {d.pickupAddress}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card variant="white" className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">Your Need Requests</h3>
            <Link to="/ngo/requests" className="text-xs font-semibold text-gold-hover hover:text-forest">
              Manage All →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {requests.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal/65">
                No winter need requests created yet.
              </p>
            ) : (
              requests.slice(0, 5).map((req) => (
                <div key={req.requestId} className="rounded-xl border border-forest/10 bg-cream-light/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-forest">{req.itemName}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mt-1 text-xs text-charcoal/70">
                    {req.category} · Fulfilled {req.quantityFulfilled || 0} / {req.quantityRequired}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
