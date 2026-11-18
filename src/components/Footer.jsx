import { Link } from 'react-router';
import logo from '../assets/img_header/logo.png';

const Footer = () => (
  <footer className="border-t border-line bg-paper">
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 pb-24 sm:flex-row sm:justify-between sm:px-6 sm:pb-8 lg:px-8">
      <Link to="/" aria-label="Music Rent, ir al inicio">
        <img src={logo} alt="" className="h-8 w-auto" />
      </Link>
      <p className="text-sm text-ink-muted">© {new Date().getFullYear()} Music Rent. Todos los derechos reservados.</p>
    </div>
  </footer>
);

export default Footer;
