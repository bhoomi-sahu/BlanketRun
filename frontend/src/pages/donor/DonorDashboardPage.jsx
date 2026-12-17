import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle2, PlusCircle, Building2, ArrowRight } from 'lucide-react';
import MetricCard from '../../components/shared/MetricCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function DonorDashboardPage() {
  const [donations, setDonations] = useState([]);
  const [ngoRequests, setNgoRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [donRes, reqRes] = await Promise.allSettled([
          api.get('/donations/my'),
          api.get('/ngos/requests'),
        ]);
        if (donRes.status === 'fulfilled') {
          setDonations(donRes.value.data?.donations || []);
        }
        if (reqRes.status === 'fulfilled') {
          setNgoRequests(reqRes.value.data?.requests || []);
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return <Spinner label="Loading donor workspace..." size="lg" />;
  }

  const totalDonations = donations.length;
  const activeCount = donations.filter((d) =>
    ['Pending', 'Approved', 'Assigned', 'Pickup Scheduled', 'Picked Up', 'Delivered'].includes(d.status)
  ).length;
  const completedCount = donations.filter((d) => d.status === 'Completed').length;
  const totalItems = donations.reduce((sum, d) => sum + Number(d.quantity || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-forest">Donor Dashboard</h2>
          <p className="mt-1 text-sm text-charcoal/70">
            Track your winter pledges, view shelter requirements, and launch a new donation.
          </p>
        </div>
        <Button to="/donor/donate" variant="primary">
          <PlusCircle className="h-4 w-4" />
          Create Donation
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Donations" value={totalDonations} icon={Package} />
        <MetricCard label="Active / In Progress" value={activeCount} icon={Clock} tone="gold" />
        <MetricCard label="Completed Deliveries" value={completedCount} icon={CheckCircle2} tone="success" />
        <MetricCard label="Winter Items Pledged" value={totalItems} icon={Building2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="white" className="p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">Recent Donations</h3>
            <Link to="/donor/donations" className="text-xs font-semibold text-gold-hover hover:text-forest">
              View All →
            </Link>
          </div>

          <div className="mt-4">
            {donations.length === 0 ? (
              <EmptyState
                title="No donations submitted yet"
                description="Share unused blankets, jackets, or warm clothes to start helping nearby shelters."
                action={
                  <Button to="/donor/donate" variant="primary" size="sm">
                    Create First Donation
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-forest/10">
                {donations.slice(0, 5).map((d) => (
                  <div key={d.donationId} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <Link
                        to={`/donor/donations/${d.donationId}`}
                        className="text-sm font-semibold text-forest hover:text-gold-hover"
                      >
                        {d.title}
                      </Link>
                      <p className="text-xs text-charcoal/65">
                        {d.category} · Qty {d.quantity} · {d.deliveryMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={d.status} />
                      <Link
                        to={`/donor/donations/${d.donationId}`}
                        className="text-xs font-semibold text-forest hover:underline"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card variant="white" className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">Open NGO Needs</h3>
            <Link to="/ngos" className="text-xs font-semibold text-gold-hover hover:text-forest">
              NGO Directory →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {ngoRequests.filter((r) => r.status !== 'Fulfilled').slice(0, 4).length === 0 ? (
              <p className="py-6 text-center text-sm text-charcoal/65">
                No specific shelter requests posted yet. Any general winter donation is welcome!
              </p>
            ) : (
              ngoRequests
                .filter((r) => r.status !== 'Fulfilled')
                .slice(0, 4)
                .map((req) => (
                  <div
                    key={req.requestId}
                    className="rounded-xl border border-forest/10 bg-cream-light/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-forest">{req.itemName}</span>
                      <StatusBadge status={req.priority || 'Open'} />
                    </div>
                    <p className="mt-1 text-xs text-charcoal/70">
                      {req.ngoName || 'Partner NGO'} · Needed: {Math.max(0, req.quantityRequired - (req.quantityFulfilled || 0))} {req.category}
                    </p>
                    <Link
                      to={`/donor/donate?category=${encodeURIComponent(req.category)}&ngoId=${encodeURIComponent(req.ngoId)}`}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold-hover"
                    >
                      Fulfill This Need <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
