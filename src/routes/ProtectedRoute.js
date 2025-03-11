import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ role, allowedRoles, children }) => {
const isAllowed = allowedRoles.some((currentRole) => role.includes(currentRole));
    if (!isAllowed) {
        // return <Navigate to="/page404" replace />;
    }
    return children;
};

export default ProtectedRoute;
