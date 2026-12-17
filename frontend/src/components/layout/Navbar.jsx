import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, ArrowRight, LayoutDashboard, LogOut } from 'lucide-react';
import BrandLogo from './BrandLogo';
import Button from '../ui/Button';
import Container from '../ui/Container';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_MAP } from '../../utils/constants';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'NGOs', to: '/ngos' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const dashboardPath = user ? ROLE_DASHBOARD_MAP[user.role] || '/' : '/login';

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'text-forest font-semibold underline decoration-gold decoration-2 underline-offset-8'
        : 'text-charcoal/80 hover:text-forest'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/95 backdrop-blur-md">
      <Container>
        <div className="flex h-18 items-center justify-between gap-4">
          <BrandLogo />

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {navLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <Button to={dashboardPath} variant="secondary" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-charcoal/75 hover:bg-soft-green hover:text-forest"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-forest transition-colors hover:bg-soft-green"
                >
                  Login
                </Link>
                <Button to="/register" variant="primary" size="sm">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 text-forest hover:bg-soft-green md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      {mobileOpen && (
        <div className="border-t border-forest/10 bg-cream-light px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-soft-green text-forest font-semibold' : 'text-charcoal hover:bg-cream-dark/40'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/categories"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-soft-green text-forest font-semibold' : 'text-charcoal hover:bg-cream-dark/40'
                }`
              }
            >
              Donation Categories
            </NavLink>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-forest/10 pt-4">
            {user ? (
              <>
                <Button
                  to={dashboardPath}
                  variant="secondary"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Open Dashboard
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  to="/login"
                  variant="outline"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Login
                </Button>
                <Button
                  to="/register"
                  variant="primary"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
