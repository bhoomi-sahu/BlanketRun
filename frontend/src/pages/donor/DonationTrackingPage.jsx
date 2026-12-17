import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import api from '../../services/api';

const JOURNEY_MILESTONES = [
  'Pending',
  'Approved',
  'Assigned',
  'Pickup Scheduled',
  'Picked Up',
  'Delivered',
  'Completed',
];

export default function DonationTrackingPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/donations/my');
        setDonations(data.donations || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading live tracking..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Donation Tracking</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Follow each donation through every verified checkpoint from submission to shelter receipt.
        </p>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          title="No donations to track"
          description="Submit your first winter donation to follow its live distribution progress."
          action={
            <Button to="/donor/donate" variant="primary" size="sm">
              Create Donation
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {donations.map((donation) => {
            const currentIdx = JOURNEY_MILESTONES.indexOf(donation.status);
            const isCancelled = donation.status === 'Cancelled' || donation.status === 'Rejected';

            return (
              <Card key={donation.donationId} variant="white" className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-forest">{donation.title}</h3>
                    <p className="text-xs text-charcoal/65">
                      ID: {donation.donationId} · {donation.category} · Qty {donation.quantity}
                    </p>
                  </div>
                  <StatusBadge status={donation.status} />
                </div>

                {!isCancelled ? (
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                    {JOURNEY_MILESTONES.map((step, idx) => {
                      const reached = currentIdx >= idx;
                      return (
                        <div
                          key={step}
                          className={`rounded-xl border p-3 text-center transition-colors ${
                            reached
                              ? 'border-forest bg-soft-green text-forest'
                              : 'border-forest/10 bg-light-gray/60 text-charcoal/45'
                          }`}
                        >
                          <div
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                              reached ? 'bg-forest text-gold' : 'bg-gray-200 text-gray-500'
                            }`}
                          >
                            {reached ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                          </div>
                          <p className="mt-2 text-[11px] font-semibold leading-tight">{step}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                    This donation is marked as {donation.status}.
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
