import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function DeliveryManagementPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setTasks(data.tasks || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading delivery tasks..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Delivery Management</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Monitor volunteer pickup tasks, pickup/drop-off routes, and completion status.
        </p>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No delivery tasks created yet"
          description="Volunteer pickup tasks appear once an NGO accepts a donation."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tasks.map((t) => (
            <Card key={t.taskId} variant="white" className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-forest">{t.donationTitle || t.taskId}</h3>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-xs text-charcoal/75">
                <strong>Pickup:</strong> {t.pickupAddress}
              </p>
              <p className="text-xs text-charcoal/75">
                <strong>Delivery:</strong> {t.deliveryAddress}
              </p>
              <p className="text-[11px] text-charcoal/55">
                Volunteer ID: {t.volunteerId || 'Unassigned'}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
