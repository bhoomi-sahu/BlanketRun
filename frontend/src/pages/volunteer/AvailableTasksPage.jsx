import { useEffect, useState } from 'react';
import { MapPin, CheckCircle2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function AvailableTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/volunteers/tasks');
      setTasks(data.availableTasks || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const acceptTask = async (taskId) => {
    setError('');
    setBusyId(taskId);
    try {
      await api.post(`/volunteers/tasks/${taskId}/accept`);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not accept task.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading available pickup tasks..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Available Pickup Tasks</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Approved donations ready for collection and delivery to verified partner NGOs.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {tasks.length === 0 ? (
        <EmptyState
          title="No available pickup tasks right now"
          description="Check back shortly as verified NGOs accept incoming winter donations."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {tasks.map((task) => (
            <Card key={task.taskId} variant="white" className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status="Available" />
                  <span className="text-xs font-medium text-charcoal/60">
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

              <Button
                variant="primary"
                size="sm"
                disabled={busyId === task.taskId}
                onClick={() => acceptTask(task.taskId)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {busyId === task.taskId ? 'Claiming...' : 'Accept Pickup Task'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
