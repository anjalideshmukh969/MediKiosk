import { Navigate } from "react-router-dom";
import { useAuth, homePath } from "../context/AuthContext";
import Loader from "./Loader";

// Wrap a page in this to require login (and optionally a role).
// This only improves the experience. The REAL security check is on the server.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homePath(user)} replace />;
  return children;
}
