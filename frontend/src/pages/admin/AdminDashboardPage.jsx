import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, HeartHandshake, Building2, Truck, Package, Clock, CheckCircle2, ShieldAlert } from 'lucide-react';
import MetricCard from '../../components/shared/MetricCard';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Spinner from '../../components/ui/Spinner';
import api from '../../services/api';

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setDashboard(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading admin command center..." size="lg" />;

  const stats = dashboard?.stats || {};
  const pendingNgos = dashboard?.pendingNgos || [];

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold text-forest">Admin Command Center</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Monitor registered roles, verify NGO shelters, and oversee winter donation deliveries.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Registered Users" value={stats.totalUsers || 0} icon={Users} />
        <MetricCard label="Donors" value={stats.totalDonors || 0} icon={HeartHandshake} />
        <MetricCard label="NGO Partners" value={stats.totalNgos || 0} icon={Building2} tone="gold" />
        <MetricCard label="Volunteers" value={stats.totalVolunteers || 0} icon={Truck} />
        <MetricCard label="Total Donations" value={stats.totalDonations || 0} icon={Package} />
        <MetricCard label="Pending Donations" value={stats.pendingDonations || 0} icon={Clock} tone="warning" />
        <MetricCard label="Completed Donations" value={stats.completedDonations || 0} icon={CheckCircle2} tone="success" />
        <MetricCard label="Active Delivery Tasks" value={stats.activeDeliveries || 0} icon={Truck} tone="gold" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="white" className="p-6">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="flex items-center gap-2 text-lg font-bold text-forest">
              <ShieldAlert className="h-5 w-5 text-gold-hover" />
              NGO Verification Queue ({pendingNgos.length})
            </h3>
            <Link to="/admin/ngos" className="text-xs font-semibold text-gold-hover hover:text-forest">
              Review All →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-forest/10">
            {pendingNgos.length === 0 ? (
              <p className="py-8 text-center text-sm text-charcoal/65">
                All registered NGOs have been reviewed.
              </p>
            ) : (
              pendingNgos.slice(0, 5).map((ngo) => (
                <div key={ngo.ngoId} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-forest">{ngo.organizationName}</p>
                    <p className="text-xs text-charcoal/65">{ngo.address}</p>
                  </div>
                  <StatusBadge status={ngo.verificationStatus} />
                </div>
              ))
            )}
          </div>
        </Card>

        <Card variant="white" className="p-6">
          <div className="flex items-center justify-between border-b border-forest/10 pb-4">
            <h3 className="text-lg font-bold text-forest">Quick Admin Actions</h3>
            <Link to="/admin/analytics" className="text-xs font-semibold text-gold-hover hover:text-forest">
              Analytics →
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link
              to="/admin/ngos"
              className="rounded-xl border border-forest/10 bg-cream-light p-4 hover:bg-soft-green transition-colors"
            >
              <p className="text-sm font-bold text-forest">Verify NGOs</p>
              <p className="mt-1 text-xs text-charcoal/70">Approve or reject partner shelter accounts.</p>
            </Link>
            <Link
              to="/admin/users"
              className="rounded-xl border border-forest/10 bg-cream-light p-4 hover:bg-soft-green transition-colors"
            >
              <p className="text-sm font-bold text-forest">User Directory</p>
              <p className="mt-1 text-xs text-charcoal/70">Inspect donors, NGOs, and volunteers.</p>
            </Link>
            <Link
              to="/admin/donations"
              className="rounded-xl border border-forest/10 bg-cream-light p-4 hover:bg-soft-green transition-colors"
            >
              <p className="text-sm font-bold text-forest">Donation Oversight</p>
              <p className="mt-1 text-xs text-charcoal/70">Audit all pledges and transitions.</p>
            </Link>
            <Link
              to="/admin/analytics"
              className="rounded-xl border border-forest/10 bg-cream-light p-4 hover:bg-soft-green transition-colors"
            >
              <p className="text-sm font-bold text-forest">Charts &amp; Reports</p>
              <p className="mt-1 text-xs text-charcoal/70">Category, status, and monthly trends.</p>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
