import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import useDismiss from '../hooks/useDismiss';
import logo from '../assets/img_header/logo.png';

const Avatar = ({ name, size = 'size-8' }) => (
  <span
    aria-hidden="true"
    className={`${size} inline-flex shrink-0 items-center justify-center rounded-full bg-primary-500 text-sm font-semibold text-ink`}
  >
    {name?.charAt(0).toUpperCase() || 'U'}
  </span>
);

const menuItem =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-paper hover:text-ink';

const Header = () => {
  const { user, isAdmin, logout, favorites } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const closeUserMenu = useCallback(() => setUserMenuOpen(false), []);
  useDismiss(userMenuRef, userMenuOpen, closeUserMenu);

  // Cierra los menús al navegar
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMobileOpen(false);
    setUserMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : '';
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 bg-white/95 backdrop-blur-sm transition-shadow duration-300 ${
        scrolled || mobileOpen ? 'shadow-[0_1px_0_var(--color-line),0_8px_24px_-16px_rgb(31_26_20/0.18)]' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-20 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Music Rent, ir al inicio">
          <img src={logo} alt="" className="h-8 w-auto md:h-10" />
          <span className="hidden truncate border-l border-line pl-3 text-sm text-ink-muted lg:block">
            Encuentra tu nota perfecta con un solo clic
          </span>
        </Link>

        {/* Escritorio */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Cuenta">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 transition-colors hover:bg-paper"
              >
                <Avatar name={user.name} />
                <span className="max-w-40 truncate text-sm font-medium">{user.name}</span>
                <ChevronDown
                  size={16}
                  className={`text-ink-muted transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-line bg-white p-2 shadow-pop motion-safe:animate-[menu-in_180ms_var(--ease-out-expo)]"
                >
                  <div className="mb-1 border-b border-line px-3 pt-2 pb-3">
                    <p className="truncate text-sm font-semibold">
                      {user.name} {user.lastName}
                    </p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                  {isAdmin && (
                    <Link to="/admin" role="menuitem" className={menuItem}>
                      <LayoutDashboard size={18} /> Panel de administración
                    </Link>
                  )}
                  <Link to="/perfil" role="menuitem" className={menuItem}>
                    <User size={18} /> Mi perfil
                  </Link>
                  <Link to="/perfil?tab=favoritos" role="menuitem" className={menuItem}>
                    <Heart size={18} /> Favoritos
                    {favorites.length > 0 && (
                      <span className="ml-auto rounded-full bg-paper px-2 text-xs tabular-nums text-ink-muted">
                        {favorites.length}
                      </span>
                    )}
                  </Link>
                  <button type="button" role="menuitem" onClick={handleLogout} className={`${menuItem} text-red-700 hover:bg-red-50 hover:text-red-700`}>
                    <LogOut size={18} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink to="/login" className="btn-ghost">
                Iniciar sesión
              </NavLink>
              <NavLink to="/registro" className="btn-primary rounded-full">
                Crear cuenta
              </NavLink>
            </>
          )}
        </nav>

        {/* Móvil */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="icon-btn -mr-2 md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:hidden"
        >
          {user ? (
            <div className="space-y-1">
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-paper p-4">
                <Avatar name={user.name} size="size-11" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {user.name} {user.lastName}
                  </p>
                  <p className="truncate text-sm text-ink-muted">{user.email}</p>
                </div>
              </div>
              {isAdmin && (
                <Link to="/admin" className={`${menuItem} text-base`}>
                  <LayoutDashboard size={20} /> Panel de administración
                </Link>
              )}
              <Link to="/perfil" className={`${menuItem} text-base`}>
                <User size={20} /> Mi perfil
              </Link>
              <Link to="/perfil?tab=favoritos" className={`${menuItem} text-base`}>
                <Heart size={20} /> Favoritos
              </Link>
              <button type="button" onClick={handleLogout} className={`${menuItem} text-base text-red-700 hover:bg-red-50`}>
                <LogOut size={20} /> Cerrar sesión
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              <p className="mb-2 text-sm text-ink-muted">Encuentra tu nota perfecta con un solo clic</p>
              <Link to="/registro" className="btn-primary h-12 text-base">
                Crear cuenta
              </Link>
              <Link to="/login" className="btn-secondary h-12 text-base">
                Iniciar sesión
              </Link>
            </div>
          )}
        </div>
      )}
      <style>{`@keyframes menu-in { from { opacity: 0; transform: translateY(-6px) scale(.97); } }`}</style>
    </header>
  );
};

export default Header;
