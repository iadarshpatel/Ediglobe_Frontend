import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ role, allowedRoles, children }) => {
  const location = useLocation();

  // If role is still being fetched (null or undefined), show nothing (or a loader)
  if (role === '' || role === undefined) {
    return <Navigate to="/Employeelogin" replace />; 
  }

  // If role is an empty array or doesn't match allowed roles, redirect to login instead of 404
  const isAllowed = Array.isArray(role) && allowedRoles.some((currentRole) => role.includes(currentRole));

  if (!isAllowed) {
    // Prevent infinite redirection loop
    return location.pathname !== "/Employeelogin" ? <Navigate to="/Employeelogin" replace /> : null;
  }

  return children;
};

export default ProtectedRoute;
