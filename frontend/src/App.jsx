import { Navigate, Route, Routes } from "react-router";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import GastosPage from "./pages/GastosPage";
import ConciliacionPage from "./pages/ConciliacionPage";
import CategoriasPage from "./pages/CategoriasPage";

export default function App() {
  return (
    <Routes>
      {/* Solo para usuarios SIN sesión */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />
      </Route>

      {/* Solo para usuarios CON sesión. Layout tiene el menú y un <Outlet /> */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="gastos" element={<GastosPage />} />
          <Route path="conciliacion" element={<ConciliacionPage />} />
          <Route path="categorias" element={<CategoriasPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
