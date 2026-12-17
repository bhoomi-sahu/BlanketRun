import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Truck, CheckCircle2, Package } from 'lucide-react';
import MetricCard from '../../components/shared/MetricCard';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import api from '../../services/api';

export default function VolunteerDashboardPage() {
  const [data, setData] = useState({ availableTasks: [], myTasks: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/volunteers/tasks');
        setData({
          availableTasks: res.data?.availableTasks || [],
          myTasks: res.data?.myTasks || [],
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading volunteer workspace..." size="lg" />;

  const activeTasks = data.myTasks.filter((t) =>
    ['Accepted', 'Pickup Scheduled', 'Picked Up', 'Out for Delivery', 'Delivered'].includes(t.status)
  );
  const completedTasks = data.myTasks.filter((t) => t.status === 'Completed');
  const totalDeliveredItems = completedTasks.reduce(
    (sum, t) => sum + Number(t.quantity || 1),
    0
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-forest">Volunteer Dashboard</h2>
          <p className="mt-1 text-sm text-charcoal/70">
            Claim open pickup runs, update delivery status, and bring warmth directly to shelters.
          </p>
        </div>
        <Button to="/volunteer/available" variant="primary">
          Browse Available Tasks
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Open Pickup Tasks" value={data.availableTasks.length} icon={ClipboardList} tone="gold" />
        <MetricCard label="My Active Runs" value={activeTasks.length} icon={Truck} />
        <MetricCard label="Completed Deliveries" value={completedTasks.length} icon={CheckCircle2} tone="success" />
        <MetricCard label="Items Delivered" value={totalDeliveredItems} icon={Package} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="white" className="p-6">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">My Active Tasks</h3>
            <Link to="/volunteer/tasks" className="text-xs font-semibold text-gold-hover hover:text-forest">
              Manage Runs →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-forest/10">
            {activeTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal/65">
                No active pickup runs right now. Claim an available task to begin.
              </p>
            ) : (
              activeTasks.slice(0, 5).map((task) => (
                <div key={task.taskId} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <Link
                      to={`/volunteer/tasks/${task.taskId}`}
                      className="text-sm font-semibold text-forest hover:text-gold-hover"
                    >
                      {task.donationTitle || 'Winter Donation Pickup'}
                    </Link>
                    <p className="text-xs text-charcoal/65">
                      {task.pickupAddress} → {task.deliveryAddress}
                    </p>
                  </div>
                  <StatusBadge status={task.status} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card variant="white" className="p-6">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">Open Tasks Nearby</h3>
            <Link to="/volunteer/available" className="text-xs font-semibold text-gold-hover hover:text-forest">
              View All →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-forest/10">
            {data.availableTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal/65">
                No open pickup tasks currently queued.
              </p>
            ) : (
              data.availableTasks.slice(0, 5).map((task) => (
                <div key={task.taskId || task.donationId} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-forest">
                      {task.donationTitle || task.title}
                    </p>
                    <p className="text-xs text-charcoal/65">
                      Pickup: {task.pickupAddress}
                    </p>
                  </div>
                  <StatusBadge status="Available" />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
