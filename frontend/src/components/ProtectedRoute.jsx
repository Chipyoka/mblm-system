// components/ProtectedRoute.jsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from '../stores/useAuthStore';

const ProtectedRoute = ({ 
  requiredRole = null, 
  staffOnly = false 
}) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // If staffOnly is true, check if user is staff
  if (staffOnly && user?.role !== 'staff') {
    // Normal user trying to access staff route → send to user portal
    return <Navigate to="/portal" replace />;
  }

  // If specific role is required, check if user has that role
  if (requiredRole && user?.role !== requiredRole) {
    // User doesn't have required role → redirect based on their actual role
    if (user?.role === 'staff') {
      return <Navigate to="/staff/dashboard" replace />; // Staff user
    } else {
      return <Navigate to="/portal" replace />; // Normal user
    }
  }

  // If all checks pass, render the nested routes
  return <Outlet />;
};

export default ProtectedRoute;