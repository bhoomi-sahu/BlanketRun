import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import api from '../../services/api';

const COLORS = ['#123D32', '#D69B55', '#1B5244', '#C1853F', '#26332E', '#5D8C7B', '#E0B57D'];

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setAnalytics(data.analytics || {});
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Building analytics charts..." size="lg" />;

  const byCategory = analytics?.byCategory || [];
  const byStatus = analytics?.byStatus || [];
  const monthly = analytics?.monthlyDonations || [];
  const ngoFulfillment = analytics?.ngoFulfillment || [];
  const volunteerActivity = analytics?.volunteerActivity || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">Analytics &amp; Reports</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Live charts generated directly from local or DynamoDB backend records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card variant="white" className="p-6">
          <h3 className="text-base font-bold text-forest">Donations by Category</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEE8" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#123D32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="white" className="p-6">
          <h3 className="text-base font-bold text-forest">Donation Status Distribution</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {byStatus.map((entry, idx) => (
                    <Cell key={entry.status} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="white" className="p-6">
          <h3 className="text-base font-bold text-forest">Monthly Donations</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEE8" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#123D32" fill="#D69B55" fillOpacity={0.35} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card variant="white" className="p-6">
          <h3 className="text-base font-bold text-forest">NGO Request Fulfillment</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ngoFulfillment}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EEE8" />
                <XAxis dataKey="ngoName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="required" name="Required" fill="#D69B55" radius={[6, 6, 0, 0]} />
                <Bar dataKey="fulfilled" name="Fulfilled" fill="#123D32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card variant="white" className="p-6">
        <h3 className="text-base font-bold text-forest">Volunteer Activity Summary</h3>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={volunteerActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5EEE8" />
              <XAxis dataKey="volunteerName" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="tasks" name="Assigned/Completed Tasks" fill="#1B5244" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
