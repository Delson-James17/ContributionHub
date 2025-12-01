import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute = ({ children, roles }: ProtectedRouteProps) => {
  const auth = useContext(AuthContext);

  if (!auth) return null;

  const { user, loading } = auth;

  // ⏳ 1. Still loading → wait, don't redirect
  if (loading) {
    return <p className="text-center mt-5 text-white">Checking session...</p>;
  }

  // ❌ 2. Finished loading but user null → redirect
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ⛔ 3. Role restricted but user doesn't match → redirect to role landing page
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // ✅ 4. Allowed → render page
  return <>{children}</>;
};

export default ProtectedRoute;
