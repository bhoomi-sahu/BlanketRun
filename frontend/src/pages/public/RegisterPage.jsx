import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus, HeartHandshake, Building2, Truck, ArrowRight } from 'lucide-react';
import Container from '../../components/ui/Container';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_MAP } from '../../utils/constants';

const roleOptions = [
  {
    id: 'donor',
    label: 'Donor',
    desc: 'Donate blankets, jackets & winter items',
    icon: HeartHandshake,
  },
  {
    id: 'volunteer',
    label: 'Volunteer',
    desc: 'Pick up & deliver winter bundles',
    icon: Truck,
  },
  {
    id: 'ngo',
    label: 'NGO / Shelter',
    desc: 'Post winter needs & receive items',
    icon: Building2,
  },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role');
  const validInitialRole = ['donor', 'volunteer', 'ngo'].includes(initialRole) ? initialRole : 'donor';

  const [role, setRole] = useState(validInitialRole);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    organizationName: '',
    description: '',
    ngoAddress: '',
    ngoContact: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const r = searchParams.get('role');
    if (['donor', 'volunteer', 'ngo'].includes(r)) {
      setRole(r);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (role === 'ngo' && !form.organizationName.trim()) {
      setError('Organization name is required for NGO accounts.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        phone: form.phone.trim(),
        address: form.address.trim(),
      };

      if (role === 'ngo') {
        payload.ngoDetails = {
          organizationName: form.organizationName.trim(),
          description: form.description.trim(),
          address: form.ngoAddress.trim() || form.address.trim(),
          contact: form.ngoContact.trim() || form.phone.trim(),
        };
      }

      const data = await register(payload);
      const target = ROLE_DASHBOARD_MAP[data.user.role] || '/';
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Registration failed. Please check your details and ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream warm-grid-pattern py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Card variant="white" className="p-7 sm:p-9">
            <div className="text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
                <UserPlus className="h-6 w-6" />
              </span>
              <h1 className="mt-4 text-2xl font-bold text-forest sm:text-3xl">
                Join BlanketRun
              </h1>
              <p className="mt-1.5 text-sm text-charcoal/70">
                Choose how you want to participate in winter relief coordination.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-6">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                  Select Your Role
                </span>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {roleOptions.map((opt) => {
                    const Icon = opt.icon;
                    const active = role === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRole(opt.id)}
                        className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all ${
                          active
                            ? 'border-forest bg-soft-green text-forest shadow-soft'
                            : 'border-forest/10 bg-cream-light/40 text-charcoal/80 hover:border-forest/30'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${active ? 'text-gold-hover' : 'text-forest/70'}`} />
                        <span className="mt-2 text-sm font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-xs opacity-75">{opt.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Sharma"
                    className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="priya@example.org"
                    className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                    Password (min 8 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Create a strong password"
                    className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 555 234 5678"
                    className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                  Address / City Area *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="42 Maple Avenue, North District"
                  className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                />
              </div>

              {role === 'ngo' && (
                <div className="space-y-4 rounded-2xl border border-forest/15 bg-soft-green/55 p-5">
                  <h2 className="text-sm font-bold text-forest">
                    NGO / Shelter Organization Details
                  </h2>
                  <p className="text-xs text-charcoal/70">
                    New NGO accounts begin in &ldquo;Pending Verification&rdquo; status until reviewed by an administrator.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                        Organization Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.organizationName}
                        onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                        placeholder="Winter Hope Foundation"
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                        Shelter Contact Phone
                      </label>
                      <input
                        type="text"
                        value={form.ngoContact}
                        onChange={(e) => setForm({ ...form, ngoContact: e.target.value })}
                        placeholder="Optional if same as above"
                        className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                      Shelter Drop-Off Address
                    </label>
                    <input
                      type="text"
                      value={form.ngoAddress}
                      onChange={(e) => setForm({ ...form, ngoAddress: e.target.value })}
                      placeholder="Optional if same as address above"
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-forest/80">
                      Mission &amp; Communities Served *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Describe your shelter capacity and winter distribution focus..."
                      className="mt-1.5 w-full rounded-xl border border-forest/15 bg-white px-4 py-2.5 text-sm focus:border-forest focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-charcoal/75">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-forest underline decoration-gold underline-offset-4">
                Sign in here
              </Link>
            </p>
          </Card>
        </div>
      </Container>
    </div>
  );
}
