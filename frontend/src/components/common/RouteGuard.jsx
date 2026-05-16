import { Navigate, useLocation } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { StatusView } from "./StatusView";

export function RouteGuard({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <StatusView title="Preparing your access" copy="Checking your private account session." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  if (adminOnly && !isAdmin) {
    return <StatusView title="Restricted access" copy="This area is reserved for the Noir Oudh admin atelier." />;
  }

  return children;
}
