import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import DonationTimeline from '../../components/shared/DonationTimeline';
import api from '../../services/api';

const NEXT_STATUS_MAP = {
  Accepted: 'Pickup Scheduled',
  'Pickup Scheduled': 'Picked Up',
  'Picked Up': 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

export default function TaskDetailsPage() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/volunteers/tasks');
      const all = [...(data.myTasks || []), ...(data.availableTasks || [])];
      const found = all.find((t) => t.taskId === id);
      setTask(found || null);
      if (found?.donationId) {
        const donRes = await api.get(`/donations/${found.donationId}`);
        setActivities(donRes.data?.activities || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const advance = async (nextStatus) => {
    setBusy(true);
    try {
      await api.patch(`/volunteers/tasks/${id}/status`, { status: nextStatus });
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner label="Loading task details..." size="lg" />;

  if (!task) {
    return (
      <Card variant="white" className="p-8 text-center">
        <p className="text-sm text-charcoal/75">Task not found.</p>
        <Link to="/volunteer/tasks" className="mt-4 inline-block text-sm font-semibold text-forest underline">
          Back to My Tasks
        </Link>
      </Card>
    );
  }

  const nextStatus = NEXT_STATUS_MAP[task.status];

  return (
    <div className="space-y-6">
      <Link
        to="/volunteer/tasks"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Tasks
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card variant="white" className="p-6 lg:col-span-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-hover">
                {task.category} · Qty {task.quantity}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-forest">{task.donationTitle}</h2>
            </div>
            <StatusBadge status={task.status} />
          </div>

          <div className="space-y-3 rounded-2xl bg-cream-light p-4 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-gold-hover shrink-0" />
              <div>
                <p className="text-xs text-charcoal/60">Pickup Address</p>
                <p className="font-semibold text-forest">{task.pickupAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-forest shrink-0" />
              <div>
                <p className="text-xs text-charcoal/60">NGO Delivery Address</p>
                <p className="font-semibold text-forest">{task.deliveryAddress}</p>
              </div>
            </div>
          </div>

          {nextStatus && (
            <Button variant="primary" size="md" disabled={busy} onClick={() => advance(nextStatus)}>
              {busy ? 'Updating...' : `Advance to ${nextStatus}`}
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </Card>

        <Card variant="white" className="p-6 lg:col-span-5">
          <h3 className="text-lg font-bold text-forest mb-4">Activity Trail</h3>
          <DonationTimeline activities={activities} />
        </Card>
      </div>
    </div>
  );
}
