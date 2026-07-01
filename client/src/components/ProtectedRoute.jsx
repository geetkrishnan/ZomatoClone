import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * ProtectedRoute
 *
 * Wraps a route and redirects unauthenticated users to the home page.
 * Optionally enforces a specific role (e.g. "restaurant").
 *
 * Props:
 *  - children: the component to render when access is allowed
 *  - requiredRole: optional string — the role the user must have
 *  - redirectTo: where to send unauthorized users (default: "/")
 */
const ProtectedRoute = ({
  children,
  requiredRole = null,
  redirectTo = "/",
}) => {
  const { userId, role, isLoading } = useSelector((state) => state.user);

  // While the initial fetchUserDetails is in flight, show nothing (avoid flicker)
  if (isLoading) return null;

  // Not logged in
  if (!userId) return <Navigate to={redirectTo} replace />;

  // Logged in but wrong role
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

export default ProtectedRoute;
