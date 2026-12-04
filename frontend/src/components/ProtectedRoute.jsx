import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/auth-context";

/** Si no hay sesión, redirige al login recordando a dónde quería ir */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** Si ya hay sesión, no tiene sentido ver login/registro */
export function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />;
}
