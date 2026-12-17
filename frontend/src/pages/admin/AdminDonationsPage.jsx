import { useEffect, useState } from 'react';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import { DONATION_STATUSES } from '../../utils/constants';
import api from '../../services/api';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/donations');
        setDonations(data.donations || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading platform donations..." size="lg" />;

  const filtered = donations.filter(
    (d) => statusFilter === 'ALL' || d.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-forest">Donation Management</h2>
          <p className="mt-1 text-sm text-charcoal/70">
            Platform-wide view of every winter donation pledge and its current lifecycle stage.
          </p>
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

      <Card variant="white" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest/10 bg-cream-light text-xs font-semibold uppercase tracking-wider text-forest">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Qty</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {filtered.map((d) => (
                <tr key={d.donationId} className="hover:bg-cream-light/40">
                  <td className="px-5 py-3.5 font-semibold text-forest">{d.title}</td>
                  <td className="px-5 py-3.5 text-charcoal/80">{d.category}</td>
                  <td className="px-5 py-3.5 text-charcoal/80">{d.quantity}</td>
                  <td className="px-5 py-3.5 capitalize text-charcoal/80">{d.deliveryMethod}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={d.status} />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-charcoal/65">
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
