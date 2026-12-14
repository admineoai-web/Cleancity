import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import Spinner from "../components/Spinner";

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />; // wait for Firebase, so reload doesn't kick you to login
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}