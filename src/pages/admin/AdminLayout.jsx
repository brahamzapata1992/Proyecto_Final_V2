import { Suspense } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router';
import { ExternalLink, FolderTree, LogOut, Package, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import logo from '../../assets/img_header/logo.png';

const TABS = [
  { to: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { to: '/admin/categorias', label: 'Categorías', icon: FolderTree },
  { to: '/admin/productos', label: 'Productos', icon: Package },
];

const tabClass = ({ isActive }) =>
  `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-primary-50 text-primary-800' : 'text-ink-soft hover:bg-paper hover:text-ink'
  }`;

const AdminLayout = () => {
  const { user, isAdmin, logout } = useApp();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Music Rent, ir a la tienda">
              <img src={logo} alt="" className="h-8 w-auto" />
            </Link>
            <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-semibold text-white">Admin</span>
          </div>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Administración">
            {TABS.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={tabClass}>
                <Icon size={18} /> {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <Link to="/" className="btn-ghost hidden h-9 min-h-0 px-3 sm:inline-flex">
              <ExternalLink size={16} /> Ver tienda
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="icon-btn hover:bg-red-50 hover:text-red-700"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden" aria-label="Administración">
          {TABS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={tabClass}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="skeleton h-8 w-48" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
};

export default AdminLayout;
