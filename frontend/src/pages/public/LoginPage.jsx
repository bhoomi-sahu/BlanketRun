import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ArrowRight } from 'lucide-react';
import Container from '../../components/ui/Container';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_MAP } from '../../utils/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setLoading(true);
    try {
      const data = await login(email.trim(), password);
      const fromPath = location.state?.from?.pathname;
      const target = fromPath || ROLE_DASHBOARD_MAP[data.user.role] || '/';
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Login failed. Please verify your credentials and ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-cream warm-grid-pattern py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-md">
          <Card variant="white" className="p-7 sm:p-9">
            <div className="text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
                <LogIn className="h-6 w-6" />
              </span>
              <h1 className="mt-4 text-2xl font-bold text-forest">
                Welcome Back to BlanketRun
              </h1>
              <p className="mt-1.5 text-sm text-charcoal/70">
                Sign in to access your Donor, NGO, Volunteer, or Admin workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-forest/80"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.org"
                  className="mt-1.5 w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 text-sm focus:border-forest focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-forest/80"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-forest/15 bg-cream-light/40 px-4 py-2.5 pr-11 text-sm focus:border-forest focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/55 hover:text-forest"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-charcoal/75">
              New to BlanketRun?{' '}
              <Link to="/register" className="font-semibold text-forest underline decoration-gold underline-offset-4">
                Create an account
              </Link>
            </p>
          </Card>
        </div>
      </Container>
    </div>
  );
}
