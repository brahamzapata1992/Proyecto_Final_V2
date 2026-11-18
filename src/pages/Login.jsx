import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../context/AppContext';
import AuthLayout, { FormError } from '../components/AuthLayout';
import loginImg from '../assets/user/iniciarSesion.webp';

const Login = () => {
  const { user, login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user && !loading) return <Navigate to={from || '/'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const logged = await login(email.trim(), password);
      toast.success(`¡Hola, ${logged.name}!`);
      navigate(from || (logged.role === 'ADMIN' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(err.status === 401 ? 'El correo o la contraseña no son correctos.' : err.message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      image={loginImg}
      title="Iniciar sesión"
      subtitle="Entra para reservar instrumentos y guardar tus favoritos."
      footer={
        <>
          ¿No tienes una cuenta?{' '}
          <Link to="/registro" state={location.state} className="font-semibold text-primary-700 underline-offset-4 hover:underline">
            Crear cuenta
          </Link>
        </>
      }
    >
      <FormError>{error}</FormError>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
        <div>
          <label htmlFor="email" className="label">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="tu@correo.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="icon-btn absolute top-1/2 right-1 -translate-y-1/2"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-base">
          {loading && <LoaderCircle size={18} className="animate-spin" />}
          {loading ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
