import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// no token -> back to login. Wrong role -> back to my appointments.
function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to="/my-appointments" replace />;
  return children;
}

export default ProtectedRoute;
