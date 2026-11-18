import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { CalendarDays, Heart, LogOut, Package, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import { formatPrice } from '../config/api';

const TABS = [
  { id: 'reservas', label: 'Mis reservas', icon: CalendarDays },
  { id: 'favoritos', label: 'Favoritos', icon: Heart },
  { id: 'datos', label: 'Mis datos', icon: User },
];

const Empty = ({ icon: Icon, title, action = true }) => (
  <div className="rounded-3xl bg-paper px-6 py-14 text-center">
    <Icon size={40} className="mx-auto text-ink-muted" aria-hidden="true" />
    <p className="mt-4 font-semibold">{title}</p>
    {action && (
      <Link to="/" className="btn-primary mt-6">
        Explorar instrumentos
      </Link>
    )}
  </div>
);

const dateEs = (d) => (d ? new Date(d).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const Profile = () => {
  const { user, isAdmin, logout, favorites, products, fetchReservationHistory } = useApp();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'reservas';
  const [reservations, setReservations] = useState(null);

  useEffect(() => {
    if (user) fetchReservationHistory().then(setReservations);
  }, [user, fetchReservationHistory]);

  if (!user) return <Navigate to="/login" state={{ from: '/perfil' }} replace />;

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <span
          aria-hidden="true"
          className="inline-flex size-20 shrink-0 items-center justify-center rounded-full bg-primary-500 text-3xl font-bold text-ink"
        >
          {user.name?.charAt(0).toUpperCase() || 'U'}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold tracking-tight">
            {user.name} {user.lastName}
          </h1>
          <p className="truncate text-ink-muted">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="btn-ghost self-start text-red-700 hover:bg-red-50 hover:text-red-700 sm:self-center"
        >
          <LogOut size={18} /> Cerrar sesión
        </button>
      </div>

      <div role="tablist" aria-label="Secciones del perfil" className="mt-10 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setParams(id === 'reservas' ? {} : { tab: id }, { replace: true })}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tab === id ? 'border-primary-500 text-ink' : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Icon size={18} /> {label}
            {id === 'favoritos' && favorites.length > 0 && (
              <span className="rounded-full bg-paper px-2 text-xs tabular-nums">{favorites.length}</span>
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="pt-8">
        {tab === 'reservas' &&
          (reservations === null ? (
            <div className="space-y-3">
              <div className="skeleton h-24" />
              <div className="skeleton h-24" />
            </div>
          ) : reservations.length === 0 ? (
            <Empty icon={Package} title="Todavía no tienes reservas" />
          ) : (
            <ul className="divide-y divide-line">
              {reservations.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-semibold">{r.productName || `Reserva #${r.id}`}</p>
                    <p className="text-sm text-ink-muted">
                      {dateEs(r.startDate)} – {dateEs(r.endDate)}
                    </p>
                  </div>
                  {r.totalPrice != null && <p className="font-bold tabular-nums">{formatPrice(r.totalPrice)}</p>}
                </li>
              ))}
            </ul>
          ))}

        {tab === 'favoritos' &&
          (favoriteProducts.length === 0 ? (
            <Empty icon={Heart} title="Aún no has guardado favoritos" />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ))}

        {tab === 'datos' && (
          <dl className="divide-y divide-line rounded-3xl border border-line">
            {[
              ['Nombre', `${user.name} ${user.lastName || ''}`],
              ['Correo electrónico', user.email],
              ['Tipo de cuenta', isAdmin ? 'Administrador' : 'Cliente'],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[200px_1fr]">
                <dt className="text-sm text-ink-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </main>
  );
};

export default Profile;
