import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router';
import Header from './components/Header';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Se cargan bajo demanda: el detalle trae el calendario y el admin solo lo usan administradores
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));

const PageFallback = () => (
  <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
    <div className="skeleton h-8 w-48" />
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PublicLayout = () => (
  <div className="flex min-h-dvh flex-col">
    <Header />
    <div className="flex-1 pt-16 md:pt-20">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </div>
    <Footer />
    <WhatsAppButton />
  </div>
);

const App = () => (
  <>
    <ScrollToTop />
    <Routes>
      <Route
        path="/admin"
        element={
          <Suspense fallback={<PageFallback />}>
            <AdminLayout />
          </Suspense>
        }
      >
        <Route index element={<Navigate to="/admin/usuarios" replace />} />
        <Route path="usuarios" element={<AdminUsers />} />
        <Route path="categorias" element={<AdminCategories />} />
        <Route path="productos" element={<AdminProducts />} />
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/inicioSesion" element={<Navigate to="/login" replace />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </>
);

export default App;
