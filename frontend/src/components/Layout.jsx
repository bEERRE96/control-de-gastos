import { NavLink, Outlet } from "react-router";
import { LayoutDashboard, LogOut, Receipt, Scale, Tags, Wallet } from "lucide-react";
import { useAuth } from "../context/auth-context";

const LINKS = [
  { to: "/", label: "Resumen", icon: LayoutDashboard, end: true },
  { to: "/gastos", label: "Gastos", icon: Receipt },
  { to: "/conciliacion", label: "Conciliación", icon: Scale },
  { to: "/categorias", label: "Categorías", icon: Tags },
];

export default function Layout() {
  const { usuario, logout } = useAuth();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <Wallet size={22} aria-hidden />
          <span>Mis Gastos</span>
        </div>

        <nav className="nav">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            // NavLink agrega la clase "active" sola cuando la ruta coincide
            <NavLink key={to} to={to} end={end} className="nav-link">
              <Icon size={18} aria-hidden />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="muted small">
            {usuario?.nombre} {usuario?.apellido}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            <LogOut size={16} aria-hidden /> Salir
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
