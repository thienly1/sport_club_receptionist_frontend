import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../store";

// Layouts
import AuthLayout from "../components/layout/AuthLayout";
import DashboardLayout from "../components/layout/DashboardLayout";

// Auth Pages
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Dashboard Pages
import DashboardPage from "../pages/dashboard/DashboardPage";

// User Pages
import UserListPage from "../pages/users/UserListPage";
import UserDetailsPage from "../pages/users/UserDetailsPage";
import UserFormPage from "../pages/users/UserFormPage";

// Club Pages
import ClubListPage from "../pages/clubs/ClubListPage";
import ClubDetailsPage from "../pages/clubs/ClubDetailsPage";
import ClubFormPage from "../pages/clubs/ClubFormPage";

// Customer Pages
import CustomerListPage from "../pages/customers/CustomerListPage";
import CustomerDetailsPage from "../pages/customers/CustomerDetailsPage";
import CustomerFormPage from "../pages/customers/CustomerFormPage";

// Booking Pages
import BookingListPage from "../pages/bookings/BookingListPage";
import BookingDetailsPage from "../pages/bookings/BookingDetailsPage";
import BookingFormPage from "../pages/bookings/BookingFormPage";

// Conversation Pages
import ConversationListPage from "../pages/conversations/ConversationListPage";
import ConversationDetailsPage from "../pages/conversations/ConversationDetailsPage";

// Settings Pages
import SettingsPage from "../pages/settings/SettingsPage";

// Analytics Pages
import AnalyticsPage from "../pages/analytics/AnalyticsPage";

// Notifications Pages
import NotificationsPage from "../pages/notifications/NotificationsPage";

// 404 Page
import NotFoundPage from "../pages/NotFoundPage";

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if authenticated)
const PublicRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated
  );

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes (Auth) */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          </PublicRoute>
        }
      />

      {/* Protected Routes (Dashboard) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />

        {/* Users */}
        <Route path="users" element={<UserListPage />} />
        <Route path="users/new" element={<UserFormPage />} />
        <Route path="users/:id" element={<UserDetailsPage />} />
        <Route path="users/:id/edit" element={<UserFormPage />} />

        {/* Clubs */}
        <Route path="clubs" element={<ClubListPage />} />
        <Route path="clubs/new" element={<ClubFormPage />} />
        <Route path="clubs/:id" element={<ClubDetailsPage />} />
        <Route path="clubs/:id/edit" element={<ClubFormPage />} />

        {/* Customers */}
        <Route path="customers" element={<CustomerListPage />} />
        <Route path="customers/new" element={<CustomerFormPage />} />
        <Route path="customers/:id" element={<CustomerDetailsPage />} />
        <Route path="customers/:id/edit" element={<CustomerFormPage />} />

        {/* Bookings */}
        <Route path="bookings" element={<BookingListPage />} />
        <Route path="bookings/new" element={<BookingFormPage />} />
        <Route path="bookings/:id" element={<BookingDetailsPage />} />
        <Route path="bookings/:id/edit" element={<BookingFormPage />} />

        {/* Conversations */}
        <Route path="conversations" element={<ConversationListPage />} />
        <Route path="conversations/:id" element={<ConversationDetailsPage />} />

        {/* Analytics */}
        <Route path="analytics" element={<AnalyticsPage />} />

        {/* Notifications */}
        <Route path="notifications" element={<NotificationsPage />} />

        {/* Settings */}
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
