import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

export default function HomePage() {
  return (
    <section className="hero">
      <div className="hero-visual">
        <BrandLogo size="xl" />
      </div>
      <div className="hero-copy">
        <p className="eyebrow">Season 1 registration open</p>
        <h1 className="brand-hero">
          Chountra
          <span>Super League</span>
        </h1>
        <p className="lede">
          Join CSL S1. Register as a player with your photo and details.
          Officials review entries from a secure admin desk.
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" to="/register">
            Register as player
          </Link>
          <Link className="btn btn-secondary" to="/admin/login">
            Admin login
          </Link>
        </div>
      </div>
    </section>
  );
}
