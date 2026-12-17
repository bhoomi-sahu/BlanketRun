import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, Eye, XCircle } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { DONATION_STATUSES } from '../../utils/constants';
import api from '../../services/api';

export default function MyDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadDonations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/donations/my');
      setDonations(data.donations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.patch(`/donations/${cancelTarget.donationId}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by donor before pickup',
      });
      setCancelTarget(null);
      await loadDonations();
    } finally {
      setCancelling(false);
    }
  };

  const filtered = donations.filter((d) => {
    const matchesSearch =
      !search.trim() ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <Spinner label="Loading your donations..." size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-forest">My Donations</h2>
          <p className="mt-1 text-sm text-charcoal/70">
            View status updates, inspect activity logs, or cancel pending offers.
          </p>
        </div>
        <Button to="/donor/donate" variant="primary" size="md">
          <PlusCircle className="h-4 w-4" />
          New Donation
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or category..."
            className="w-full rounded-xl border border-forest/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {DONATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No donations match your filter"
          description="Create a winter donation or reset your filter selection."
          action={
            <Button to="/donor/donate" variant="primary" size="sm">
              Donate Winter Essentials
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((d) => (
            <Card key={d.donationId} variant="white" className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <StatusBadge status={d.status} />
                  <span className="text-xs text-charcoal/55">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-forest">{d.title}</h3>
                <p className="mt-1 text-xs font-medium text-gold-hover">
                  {d.category} · Quantity: {d.quantity} · {d.condition}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-charcoal/75">
                  {d.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-forest/10 pt-3.5">
                <Link
                  to={`/donor/donations/${d.donationId}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold-hover"
                >
                  <Eye className="h-4 w-4" />
                  Details &amp; Timeline
                </Link>
                {d.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(d)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Donation Offer?"
        message={`Are you sure you want to cancel "${cancelTarget?.title}"?`}
        confirmLabel="Yes, Cancel Donation"
        variant="danger"
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleCancel}
      />
    </div>
  );
}
