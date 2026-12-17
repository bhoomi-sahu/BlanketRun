import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import CategoriesPage from './pages/public/CategoriesPage';
import NgoDirectoryPage from './pages/public/NgoDirectoryPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import NotFoundPage from './pages/public/NotFoundPage';

// Shared
import ProfileSettingsPage from './pages/shared/ProfileSettingsPage';

// Donor Pages
import DonorDashboardPage from './pages/donor/DonorDashboardPage';
import CreateDonationPage from './pages/donor/CreateDonationPage';
import MyDonationsPage from './pages/donor/MyDonationsPage';
import DonationDetailsPage from './pages/donor/DonationDetailsPage';
import DonationTrackingPage from './pages/donor/DonationTrackingPage';

// NGO Pages
import NgoDashboardPage from './pages/ngo/NgoDashboardPage';
import CreateNeedRequestPage from './pages/ngo/CreateNeedRequestPage';
import ManageRequestsPage from './pages/ngo/ManageRequestsPage';
import ReceivedDonationsPage from './pages/ngo/ReceivedDonationsPage';
import AssignVolunteersPage from './pages/ngo/AssignVolunteersPage';
import NgoHistoryPage from './pages/ngo/NgoHistoryPage';
import NgoProfilePage from './pages/ngo/NgoProfilePage';

// Volunteer Pages
import VolunteerDashboardPage from './pages/volunteer/VolunteerDashboardPage';
import AvailableTasksPage from './pages/volunteer/AvailableTasksPage';
import MyTasksPage from './pages/volunteer/MyTasksPage';
import TaskDetailsPage from './pages/volunteer/TaskDetailsPage';
import CompletedTasksPage from './pages/volunteer/CompletedTasksPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import NgoVerificationPage from './pages/admin/NgoVerificationPage';
import AdminDonationsPage from './pages/admin/AdminDonationsPage';
import DeliveryManagementPage from './pages/admin/DeliveryManagementPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/ngos" element={<NgoDirectoryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Donor Portal */}
          <Route
            path="/donor"
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DonorDashboardPage />} />
            <Route path="donate" element={<CreateDonationPage />} />
            <Route path="donations" element={<MyDonationsPage />} />
            <Route path="donations/:id" element={<DonationDetailsPage />} />
            <Route path="tracking" element={<DonationTrackingPage />} />
            <Route path="profile" element={<ProfileSettingsPage />} />
          </Route>

          {/* NGO Portal */}
          <Route
            path="/ngo"
            element={
              <ProtectedRoute allowedRoles={['ngo']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<NgoDashboardPage />} />
            <Route path="requests/new" element={<CreateNeedRequestPage />} />
            <Route path="requests" element={<ManageRequestsPage />} />
            <Route path="donations" element={<ReceivedDonationsPage />} />
            <Route path="assign" element={<AssignVolunteersPage />} />
            <Route path="history" element={<NgoHistoryPage />} />
            <Route path="profile" element={<NgoProfilePage />} />
          </Route>

          {/* Volunteer Portal */}
          <Route
            path="/volunteer"
            element={
              <ProtectedRoute allowedRoles={['volunteer']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<VolunteerDashboardPage />} />
            <Route path="available" element={<AvailableTasksPage />} />
            <Route path="tasks" element={<MyTasksPage />} />
            <Route path="tasks/:id" element={<TaskDetailsPage />} />
            <Route path="completed" element={<CompletedTasksPage />} />
            <Route path="profile" element={<ProfileSettingsPage />} />
          </Route>

          {/* Admin Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="ngos" element={<NgoVerificationPage />} />
            <Route path="donations" element={<AdminDonationsPage />} />
            <Route path="deliveries" element={<DeliveryManagementPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
