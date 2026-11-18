import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AuthLayout, { FormError } from '../components/AuthLayout';
import registerImg from '../assets/user/crearcuenta.webp';

const Register = () => {
  const { user, register } = useApp();
  const location = useLocation();

  const [form, setForm] = useState({ name: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (form.password !== form.confirmPassword) return setError('Las contraseñas no coinciden.');

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setCreated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    return (
      <main className="flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <CircleCheck size={56} className="mx-auto text-green-600" aria-hidden="true" />
          <h1 className="mt-6 text-2xl font-bold tracking-tight">¡Cuenta creada!</h1>
          <p className="mt-2 text-ink-soft">
            Ya puedes iniciar sesión con <strong className="font-semibold text-ink">{form.email}</strong>.
          </p>
          <Link to="/login" state={location.state} className="btn-primary mt-8 h-12 px-8 text-base">
            Iniciar sesión
          </Link>
        </div>
      </main>
    );
  }

  return (
    <AuthLayout
      image={registerImg}
      title="Crear cuenta"
      subtitle="Regístrate en menos de un minuto."
      footer={
        <>
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-primary-700 underline-offset-4 hover:underline">
            Iniciar sesión
          </Link>
        </>
      }
    >
      <FormError>{error}</FormError>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">
              Nombre
            </label>
            <input id="name" name="name" autoComplete="given-name" required value={form.name} onChange={onChange} className="field" />
          </div>
          <div>
            <label htmlFor="lastName" className="label">
              Apellido
            </label>
            <input
              id="lastName"
              name="lastName"
              autoComplete="family-name"
              required
              value={form.lastName}
              onChange={onChange}
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={onChange}
            className="field"
            placeholder="tu@correo.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={form.password}
            onChange={onChange}
            className="field"
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="mt-1.5 text-xs text-ink-muted">
            Mínimo 6 caracteres.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="label">
            Confirmar contraseña
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            value={form.confirmPassword}
            onChange={onChange}
            className="field"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-base">
          {loading && <LoaderCircle size={18} className="animate-spin" />}
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
