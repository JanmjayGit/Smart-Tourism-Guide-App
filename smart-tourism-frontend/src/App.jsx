import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthProvider';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LandingPage from '@/pages/LandingPage';
import { Toaster } from 'sonner';
import './App.css';

const MainLayout = lazy(() => import('@/components/layout/MainLayout'));
const DashboardLayout = lazy(() => import('@/components/layout/DashboardLayout'));
const AdminLayout = lazy(() => import('@/components/admin/AdminLayout'));

const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Places = lazy(() => import('@/pages/Places'));
const PlaceDetails = lazy(() => import('@/pages/PlaceDetails'));
const Events = lazy(() => import('@/pages/Events'));
const EventDetails = lazy(() => import('@/pages/EventDetails'));
const Favorites = lazy(() => import('@/pages/Favorites'));
const EmergencyServices = lazy(() => import('@/pages/EmergencyServices'));
const MapPage = lazy(() => import('@/pages/MapPage'));
const WeatherPage = lazy(() => import('@/pages/WeatherPage'));
const Hotels = lazy(() => import('@/pages/Hotels'));
const HotelDetails = lazy(() => import('@/pages/HotelDetails'));
const NotificationsPage = lazy(() => import('@/pages/NotificationsPage'));
const Profile = lazy(() => import('@/pages/Profile'));
const MyBookings = lazy(() => import('@/pages/MyBookings'));
const SubmitEvent = lazy(() => import('@/pages/SubmitEvent'));
const SubmitPlace = lazy(() => import('@/pages/SubmitPlace'));
const UserRequestHotel = lazy(() => import('@/pages/UserRequestHotel'));
const Settings = lazy(() => import('@/pages/Settings'));

const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminPlaces = lazy(() => import('@/pages/admin/AdminPlaces'));
const AdminEvents = lazy(() => import('@/pages/admin/AdminEvents'));
const AdminReviews = lazy(() => import('@/pages/admin/AdminReviews'));
const AdminEmergency = lazy(() => import('@/pages/admin/AdminEmergency'));
const AdminNotifications = lazy(() => import('@/pages/admin/AdminNotifications'));
const AdminUsers = lazy(() => import('@/pages/admin/AdminUsers'));
const AdminHotelRequests = lazy(() => import('@/pages/admin/AdminHotelRequests'));
const AdminEventRequests = lazy(() => import('@/pages/admin/AdminEventRequests'));
const AdminPlaceRequests = lazy(() => import('@/pages/admin/AdminPlaceRequests'));
const AdminAddHotel = lazy(() => import('@/pages/admin/AdminAddHotel'));
const AdminHotelsPage = lazy(() => import('@/pages/admin/AdminHotelsPage'));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={null}>
          <Routes>
            {/* Auth Routes - No Layout */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Public Routes - MainLayout */}
            <Route element={<MainLayout />}>
              <Route path="/places" element={<Places />} />
              <Route path="/places/:id" element={<PlaceDetails />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetails />} />
              <Route path="/emergency" element={<EmergencyServices />} />
              <Route path="/hotels" element={<Hotels />} />
              <Route path="/hotels/:id" element={<HotelDetails />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/weather" element={<WeatherPage />} />
              {/* Dashboard inside MainLayout — gets the shared Navbar + sticky layout */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              {/* User Community Submission Routes */}
              <Route path="/events/submit" element={<ProtectedRoute><SubmitEvent /></ProtectedRoute>} />
              <Route path="/places/submit" element={<ProtectedRoute><SubmitPlace /></ProtectedRoute>} />
              <Route path="/hotels/request" element={<ProtectedRoute><UserRequestHotel /></ProtectedRoute>} />
            </Route>

            {/* Protected Routes - With DashboardLayout (Sidebar) */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/my-bookings" element={<MyBookings />} />
            </Route>

            {/* Admin Routes - AdminLayout with admin-only protection */}
            <Route element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/places" element={<AdminPlaces />} />
              <Route path="/admin/events" element={<AdminEvents />} />
              <Route path="/admin/reviews" element={<AdminReviews />} />
              <Route path="/admin/emergency" element={<AdminEmergency />} />
              <Route path="/admin/notifications" element={<AdminNotifications />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/hotel-requests" element={<AdminHotelRequests />} />
              <Route path="/admin/event-requests" element={<AdminEventRequests />} />
              <Route path="/admin/place-requests" element={<AdminPlaceRequests />} />
              <Route path="/admin/add-hotel" element={<AdminAddHotel />} />
              <Route path="/admin/hotels" element={<AdminHotelsPage />} />
            </Route>

            {/* Landing page — public, no MainLayout wrapper */}
            <Route path="/" element={<LandingPage />} />

            {/* 404 - Redirect to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />

          </Routes>
        </Suspense>
        <Toaster position="bottom-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
