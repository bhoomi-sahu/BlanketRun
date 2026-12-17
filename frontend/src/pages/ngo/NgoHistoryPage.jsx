import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import api from '../../services/api';

export default function NgoHistoryPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/donations');
        const history = (data.donations || []).filter((d) =>
          ['Completed', 'Cancelled'].includes(d.status)
        );
        setDonations(history);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading donation history..." size="lg" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">NGO Donation History</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Archive of completed and closed winter donation deliveries.
        </p>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          title="No completed history yet"
          description="Confirmed receipts and closed donations will appear in this archive."
        />
      ) : (
        <div className="space-y-3">
          {donations.map((d) => (
            <Card key={d.donationId} variant="white" className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-forest">{d.title}</h3>
                <p className="text-xs text-charcoal/70">
                  {d.category} · Qty {d.quantity} · Updated {new Date(d.updatedAt).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={d.status} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
