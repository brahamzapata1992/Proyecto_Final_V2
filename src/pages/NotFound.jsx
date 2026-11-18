import { Link } from 'react-router';
import errorImg from '../assets/notFound/img-found.jpg';

const NotFound = ({
  title = 'No encontramos esta página',
  message = 'Puede que el enlace esté roto o que la página ya no exista.',
}) => (
  <main className="flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-16">
    <div className="max-w-lg text-center">
      <img src={errorImg} alt="" className="mx-auto mb-8 size-56 object-contain" />
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-3 text-ink-soft">{message}</p>
      <Link to="/" className="btn-primary mt-8 h-12 px-8 text-base">
        Volver al inicio
      </Link>
    </div>
  </main>
);

export default NotFound;
