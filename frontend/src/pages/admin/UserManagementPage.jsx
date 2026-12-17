import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import api from '../../services/api';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/users');
        setUsers(data.users || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner label="Loading registered users..." size="lg" />;

  const filtered = users.filter((u) => {
    const matchesSearch =
      !search.trim() ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-forest">User Management</h2>
        <p className="mt-1 text-sm text-charcoal/70">
          Directory of all Donors, NGOs, Volunteers, and Administrators on the platform.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-forest/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-forest focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
        >
          <option value="ALL">All Roles</option>
          <option value="donor">Donor</option>
          <option value="ngo">NGO</option>
          <option value="volunteer">Volunteer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <Card variant="white" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest/10 bg-cream-light text-xs font-semibold uppercase tracking-wider text-forest">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/10">
              {filtered.map((u) => (
                <tr key={u.userId} className="hover:bg-cream-light/40">
                  <td className="px-5 py-3.5 font-semibold text-forest">{u.name}</td>
                  <td className="px-5 py-3.5 text-charcoal/80">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={u.role === 'admin' ? 'dark' : u.role === 'ngo' ? 'gold' : 'forest'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-charcoal/75">{u.phone || '—'}</td>
                  <td className="px-5 py-3.5 text-xs text-charcoal/65">
                    {new Date(u.createdAt).toLocaleDateString()}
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
