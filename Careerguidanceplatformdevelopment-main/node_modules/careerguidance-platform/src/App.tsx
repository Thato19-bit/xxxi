import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './shared/ErrorBoundary';
import LandingPage from './components/landing/LandingPage';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import StudentDashboard from './components/student/StudentDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import InstituteDashboard from './components/institute/InstituteDashboard';
import CompanyDashboard from './components/company/CompanyDashboard';
import TermsOfService from './components/legal/TermsOfService';
import PrivacyPolicy from './components/legal/PrivacyPolicy';
import CookiePolicy from './components/legal/CookiePolicy';
import About from './components/pages/About';
import HowItWorks from './components/pages/HowItWorks';
import Contact from './components/pages/Contact';
import FAQ from './components/pages/FAQ';
import { ReactNode } from 'react';

// ===============================================
// Types
// ===============================================

type UserRole = 'admin' | 'student' | 'institute' | 'company';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

// ===============================================
// Protected Route Component
// ===============================================

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { currentUser, userProfile } = useAuth();

  // If not logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // If roles are required but profile isn't loaded yet, show a lightweight gate
  if (allowedRoles && !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-gray-600">Preparing your dashboard...</p>
      </div>
    );
  }

  // If roles are required and profile loaded but role not allowed
  if (allowedRoles && userProfile && !allowedRoles.includes(userProfile.role as UserRole)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// ===============================================
// Dashboard Router Component
// ===============================================

function DashboardRouter() {
  const { userProfile } = useAuth();

  // Show a spinner while the profile is loading to avoid null access
  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  switch (userProfile.role as UserRole) {
    case 'admin':
      return <AdminDashboard />;
    case 'student':
      return <StudentDashboard />;
    case 'institute':
      return <InstituteDashboard />;
    case 'company':
      return <CompanyDashboard />;
    default:
      return <Navigate to="/" replace />;
  }
}

// ===============================================
// App Routes
// ===============================================

function AppRoutes() {
  const { currentUser } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={currentUser ? <DashboardRouter /> : <LandingPage />}
      />
      <Route
        path="/login"
        element={currentUser ? <DashboardRouter /> : <Login />}
      />
      <Route
        path="/register"
        element={currentUser ? <DashboardRouter /> : <Register />}
      />
      <Route
        path="/forgot-password"
        element={currentUser ? <DashboardRouter /> : <ForgotPassword />}
      />

      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/cookies" element={<CookiePolicy />} />
      <Route path="/about" element={<About />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<FAQ />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/student/*"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/institute/*"
        element={
          <ProtectedRoute allowedRoles={['institute']}>
            <InstituteDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/company/*"
        element={
          <ProtectedRoute allowedRoles={['company']}>
            <CompanyDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// ===============================================
// Main App Component
// ===============================================

export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <AuthProvider>
          <div className="app">
            <AppRoutes />
            <Toaster
              position="top-right"
              expand={true}
              richColors
              closeButton
            />
          </div>
        </AuthProvider>
      </ErrorBoundary>
    </Router>
  );
}
