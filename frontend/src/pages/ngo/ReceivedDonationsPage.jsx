import { useEffect, useState } from 'react';
import { Check, X, PackageCheck } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function ReceivedDonationsPage() {
  const { ngoProfile } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const isVerified = ngoProfile?.verificationStatus === 'Verified';

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/donations');
      setDonations(data.donations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (donationId, status, note) => {
    setError('');
    setBusyId(donationId);
    try {
      await api.patch(`/donations/${donationId}/status`, { status, note });
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update donation status.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading donations..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Incoming &amp; Received Donations</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Accept pending winter offers, reject mismatched items, or confirm receipt once delivered.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {donations.length === 0 ? (
        <EmptyState
          title="No donations available right now"
          description="Pending donor pledges and donations assigned to your NGO appear here."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {donations.map((d) => (
            <Card key={d.donationId} variant="white" className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <StatusBadge status={d.status} />
                  <span className="text-xs text-charcoal/55">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-forest">{d.title}</h3>
                <p className="mt-1 text-xs font-semibold text-gold-hover">
                  {d.category} · Qty {d.quantity} · {d.condition}
                </p>
                <p className="mt-2 text-sm text-charcoal/75">{d.description}</p>
                <p className="mt-2 text-xs text-charcoal/65">
                  Pickup Address: {d.pickupAddress} · Method: {d.deliveryMethod}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-forest/10 pt-4">
                {d.status === 'Pending' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!isVerified || busyId === d.donationId}
                      onClick={() =>
                        updateStatus(d.donationId, 'Approved', 'Accepted by verified NGO')
                      }
                    >
                      <Check className="h-4 w-4" />
                      Accept Offer
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={!isVerified || busyId === d.donationId}
                      onClick={() =>
                        updateStatus(d.donationId, 'Cancelled', 'Declined by NGO')
                      }
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                  </>
                )}

                {d.status === 'Delivered' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!isVerified || busyId === d.donationId}
                    onClick={() =>
                      updateStatus(d.donationId, 'Completed', 'Receipt confirmed by NGO')
                    }
                  >
                    <PackageCheck className="h-4 w-4" />
                    Confirm Receipt (Complete)
                  </Button>
                )}

                {!isVerified && d.status === 'Pending' && (
                  <span className="text-xs font-medium text-amber-700">
                    Admin verification required to accept offers
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
