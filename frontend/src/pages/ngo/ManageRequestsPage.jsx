import { useEffect, useState } from 'react';
import { PlusCircle, CheckCircle2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function ManageRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/ngos/requests?mine=true');
      setRequests(data.requests || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markFulfilled = async (req) => {
    setUpdatingId(req.requestId);
    try {
      await api.patch(`/ngos/requests/${req.requestId}`, {
        status: 'Fulfilled',
        quantityFulfilled: req.quantityRequired,
      });
      await load();
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Spinner label="Loading requests..." size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-forest">Manage Winter Requests</h2>
          <p className="mt-1 text-sm text-charcoal/70">
            Track open shelter requirements and mark fulfilled targets once supplies arrive.
          </p>
        </div>
        <Button to="/ngo/requests/new" variant="primary" size="md">
          <PlusCircle className="h-4 w-4" />
          New Need Request
        </Button>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No supply requests posted"
          description="Create a winter supply request so donors know what your shelter needs most."
          action={
            <Button to="/ngo/requests/new" variant="primary" size="sm">
              Create Need Request
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {requests.map((req) => {
            const pct = Math.min(
              100,
              Math.round(((req.quantityFulfilled || 0) / Math.max(1, req.quantityRequired)) * 100)
            );
            return (
              <Card key={req.requestId} variant="white" className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-gold-hover">
                      {req.category} · {req.priority} Priority
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-forest">{req.itemName}</h3>
                  </div>
                  <StatusBadge status={req.status} />
                </div>

                <p className="text-sm text-charcoal/75">{req.description}</p>

                <div>
                  <div className="flex justify-between text-xs font-medium text-charcoal/70">
                    <span>Fulfillment Progress</span>
                    <span>
                      {req.quantityFulfilled || 0} / {req.quantityRequired} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-soft-green">
                    <div
                      className="h-full rounded-full bg-forest transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {req.status !== 'Fulfilled' && (
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={updatingId === req.requestId}
                      onClick={() => markFulfilled(req)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {updatingId === req.requestId ? 'Updating...' : 'Mark Fulfilled'}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
