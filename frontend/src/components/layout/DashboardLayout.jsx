import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Bell,
  LogOut,
  Home,
  LayoutDashboard,
  PlusCircle,
  Package,
  MapPin,
  Settings,
  ClipboardList,
  CheckSquare,
  Users,
  ShieldCheck,
  BarChart3,
  Truck,
  History,
  Building2,
  Check,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import Badge from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const roleNavConfig = {
  donor: [
    { label: 'Overview', to: '/donor/dashboard', icon: LayoutDashboard },
    { label: 'Create Donation', to: '/donor/donate', icon: PlusCircle },
    { label: 'My Donations', to: '/donor/donations', icon: Package },
    { label: 'Track Donation', to: '/donor/tracking', icon: MapPin },
    { label: 'Profile Settings', to: '/donor/profile', icon: Settings },
  ],
  ngo: [
    { label: 'Overview', to: '/ngo/dashboard', icon: LayoutDashboard },
    { label: 'Create Need Request', to: '/ngo/requests/new', icon: PlusCircle },
    { label: 'Manage Requests', to: '/ngo/requests', icon: ClipboardList },
    { label: 'Received Donations', to: '/ngo/donations', icon: Package },
    { label: 'Assign Volunteers', to: '/ngo/assign', icon: Truck },
    { label: 'Donation History', to: '/ngo/history', icon: History },
    { label: 'Organization Profile', to: '/ngo/profile', icon: Building2 },
  ],
  volunteer: [
    { label: 'Overview', to: '/volunteer/dashboard', icon: LayoutDashboard },
    { label: 'Available Tasks', to: '/volunteer/available', icon: ClipboardList },
    { label: 'My Assigned Tasks', to: '/volunteer/tasks', icon: Truck },
    { label: 'Completed Tasks', to: '/volunteer/completed', icon: CheckSquare },
    { label: 'Volunteer Profile', to: '/volunteer/profile', icon: Settings },
  ],
  admin: [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'NGO Verification', to: '/admin/ngos', icon: ShieldCheck },
    { label: 'Donation Management', to: '/admin/donations', icon: Package },
    { label: 'Delivery Management', to: '/admin/deliveries', icon: Truck },
    { label: 'Analytics & Reports', to: '/admin/analytics', icon: BarChart3 },
  ],
};

export default function DashboardLayout() {
  const { user, ngoProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const navItems = roleNavConfig[user?.role] || [];

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } catch {
      // Backend notifications endpoint may return empty before activity exists
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Ignore if endpoint is offline
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-forest text-cream">
      <div>
        <div className="flex h-18 items-center justify-between border-b border-cream/10 px-5">
          <BrandLogo light to="/" />
          <button
            type="button"
            className="rounded-lg p-1.5 text-cream/80 hover:bg-forest-light lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-4">
          <div className="rounded-xl border border-cream/10 bg-forest-light/60 p-3.5">
            <p className="text-xs font-medium uppercase tracking-wider text-gold">
              Signed in as {user?.role}
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-cream">
              {ngoProfile?.organizationName || user?.name}
            </p>
            <p className="truncate text-xs text-cream/65">{user?.email}</p>
            {user?.role === 'ngo' && ngoProfile && (
              <div className="mt-2">
                <Badge tone={ngoProfile.verificationStatus === 'Verified' ? 'success' : 'warning'}>
                  {ngoProfile.verificationStatus}
                </Badge>
              </div>
            )}
          </div>
        </div>

        <nav className="space-y-1 px-3" aria-label="Dashboard Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gold text-forest-dark font-semibold shadow-soft'
                      : 'text-cream/80 hover:bg-forest-light hover:text-cream'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-cream/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cream/75 hover:bg-forest-light hover:text-cream"
        >
          <Home className="h-4 w-4" />
          <span>Public Home</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-950/50"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-light-gray text-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-forest-dark/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-forest/10 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 text-forest hover:bg-soft-green lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-forest capitalize sm:text-lg">
                {user?.role} Portal
              </h1>
              <p className="hidden text-xs text-charcoal/60 sm:block">
                BlanketRun Smart Winter Donation &amp; Distribution
              </p>
            </div>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                fetchNotifications();
              }}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 bg-cream-light text-forest hover:bg-soft-green"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-forest-dark">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-13 z-50 w-80 sm:w-96 rounded-2xl border border-forest/15 bg-white p-4 shadow-elevated">
                <div className="flex items-center justify-between border-b border-forest/10 pb-3">
                  <h2 className="text-sm font-bold text-forest">Notifications</h2>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gold-hover hover:text-forest"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-charcoal/60">
                      No notifications yet. Activity updates appear here.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.notificationId}
                        className={`rounded-xl p-3 text-xs ${
                          n.isRead ? 'bg-light-gray text-charcoal/75' : 'bg-soft-green text-forest'
                        }`}
                      >
                        <p className="font-semibold">{n.title}</p>
                        <p className="mt-0.5 leading-relaxed">{n.message}</p>
                        <p className="mt-1 text-[10px] opacity-65">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
