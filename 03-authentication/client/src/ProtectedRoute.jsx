import { Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

export function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth();

  if (loading) return <p>Checking saved tokens...</p>;
  return isAuthenticated ? children : <Navigate replace to="/login" />;
}
