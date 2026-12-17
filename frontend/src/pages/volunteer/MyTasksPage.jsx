import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

const NEXT_STATUS_MAP = {
  Accepted: 'Pickup Scheduled',
  'Pickup Scheduled': 'Picked Up',
  'Picked Up': 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/volunteers/tasks');
      const active = (data.myTasks || []).filter((t) => t.status !== 'Completed');
      setTasks(active);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const advanceStatus = async (taskId, nextStatus) => {
    setError('');
    setBusyId(taskId);
    try {
      await api.patch(`/volunteers/tasks/${taskId}/status`, { status: nextStatus });
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update task status.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading your assigned runs..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">My Assigned Tasks</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Update each stage from Pickup Scheduled through Delivered so donors and NGOs stay informed.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {tasks.length === 0 ? (
        <EmptyState
          title="No active assigned tasks"
          description="Claim an open pickup task from Available Tasks to get started."
          action={
            <Button to="/volunteer/available" variant="primary" size="sm">
              View Available Tasks
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {tasks.map((task) => {
            const nextStatus = NEXT_STATUS_MAP[task.status];
            return (
              <Card key={task.taskId} variant="white" className="p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={task.status} />
                    <span className="text-xs text-charcoal/60">
                      {task.category} · Qty {task.quantity}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-forest">{task.donationTitle}</h3>
                  <div className="mt-3 space-y-1.5 text-xs text-charcoal/75">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 text-gold-hover shrink-0" />
                      <span>
                        <strong>Pickup:</strong> {task.pickupAddress}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 text-forest shrink-0" />
                      <span>
                        <strong>Deliver to:</strong> {task.deliveryAddress}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-4">
                  <Link
                    to={`/volunteer/tasks/${task.taskId}`}
                    className="text-xs font-semibold text-forest hover:text-gold-hover"
                  >
                    Task Details →
                  </Link>

                  {nextStatus ? (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busyId === task.taskId}
                      onClick={() => advanceStatus(task.taskId, nextStatus)}
                    >
                      {busyId === task.taskId ? 'Updating...' : `Mark ${nextStatus}`}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-700">
                      Awaiting NGO receipt confirmation
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
