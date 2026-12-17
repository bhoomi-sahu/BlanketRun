import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function AssignVolunteersPage() {
  const [donations, setDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [selectedVol, setSelectedVol] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [donRes, volRes] = await Promise.allSettled([
        api.get('/donations'),
        api.get('/volunteers/directory'),
      ]);
      if (donRes.status === 'fulfilled') {
        setDonations((donRes.value.data?.donations || []).filter((d) => d.status === 'Approved'));
      }
      if (volRes.status === 'fulfilled') {
        setVolunteers(volRes.value.data?.volunteers || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAssign = async (donationId) => {
    setError('');
    setMessage('');
    const volunteerId = selectedVol[donationId];
    if (!volunteerId) {
      setError('Please select a volunteer to assign.');
      return;
    }

    setBusyId(donationId);
    try {
      await api.patch(`/donations/${donationId}/status`, {
        status: 'Assigned',
        assignedVolunteerId: volunteerId,
        note: 'Volunteer assigned by NGO',
      });
      setMessage('Volunteer assigned successfully. Pickup task is now queued.');
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not assign volunteer.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading approved donations..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Assign Volunteers</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Assign approved donations directly to registered volunteers, or leave them in the open Volunteer task pool.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {donations.length === 0 ? (
        <EmptyState
          title="No approved donations awaiting assignment"
          description="Accept a Pending donation first so it becomes ready for volunteer pickup."
        />
      ) : (
        <div className="space-y-4">
          {donations.map((d) => (
            <Card key={d.donationId} variant="white" className="p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={d.status} />
                  <span className="text-xs font-medium text-charcoal/60">{d.category} · Qty {d.quantity}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-forest">{d.title}</h3>
                <p className="text-xs text-charcoal/70">Pickup: {d.pickupAddress}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedVol[d.donationId] || ''}
                  onChange={(e) =>
                    setSelectedVol((prev) => ({ ...prev, [d.donationId]: e.target.value }))
                  }
                  className="rounded-xl border border-forest/15 bg-cream-light/50 px-3.5 py-2 text-sm focus:border-forest focus:outline-none"
                >
                  <option value="">Choose Volunteer...</option>
                  {volunteers.map((v) => (
                    <option key={v.userId} value={v.userId}>
                      {v.name} ({v.address})
                    </option>
                  ))}
                </select>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={busyId === d.donationId}
                  onClick={() => handleAssign(d.donationId)}
                >
                  <Truck className="h-4 w-4" />
                  {busyId === d.donationId ? 'Assigning...' : 'Assign Task'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
