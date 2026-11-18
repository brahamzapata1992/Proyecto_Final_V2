/** Estructura compartida de Iniciar sesión / Crear cuenta: imagen a la izquierda en escritorio. */
const AuthLayout = ({ image, title, subtitle, children, footer }) => (
  <main className="grid min-h-[calc(100dvh-4rem)] md:min-h-[calc(100dvh-5rem)] lg:grid-cols-[2fr_3fr]">
    <div className="relative hidden overflow-hidden bg-paper lg:block">
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
    </div>

    <div className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-soft">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        {footer && <p className="mt-8 text-center text-sm text-ink-soft">{footer}</p>}
      </div>
    </div>
  </main>
);

export const FormError = ({ children }) =>
  children ? (
    <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {children}
    </div>
  ) : null;

export default AuthLayout;
