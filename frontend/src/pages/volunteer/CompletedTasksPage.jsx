import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function CompletedTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/volunteers/tasks');
        setTasks((data.myTasks || []).filter((t) => t.status === 'Completed'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading completed runs..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Completed Delivery Tasks</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Every winter bundle you successfully delivered and verified with partner NGOs.
        </p>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No completed tasks yet"
          description="Once an NGO confirms receipt of a bundle you delivered, it is recorded here."
        />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.taskId} variant="white" className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-forest">{task.donationTitle}</h3>
                <p className="text-xs text-charcoal/70">
                  {task.category} · Qty {task.quantity} · Delivered to {task.deliveryAddress}
                </p>
                {task.completedAt && (
                  <p className="mt-1 text-[11px] text-charcoal/55">
                    Completed {new Date(task.completedAt).toLocaleString()}
                  </p>
                )}
              </div>
              <StatusBadge status="Completed" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
