import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function Layout({ children }) {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand">
          <BrandLogo size="md" />
          <span className="brand-text">
            <strong>Chountra Super League</strong>
            <small>Season 1 · CSL S1</small>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          <NavLink to="/register">Register</NavLink>
          {isAdmin ? (
            <>
              <NavLink to="/admin">Dashboard</NavLink>
              <button type="button" className="linkish" onClick={() => logout()}>
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/admin/login">Admin</NavLink>
          )}
        </nav>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <div className="footer-brand">
          <BrandLogo size="sm" />
          <p>
            {user
              ? `Signed in as ${user.email}`
              : 'Where talent meets opportunity'}
          </p>
        </div>
      </footer>
    </div>
  );
}
