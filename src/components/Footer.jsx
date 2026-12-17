import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container container">
        <div className="footer-brand">
          <div className="logo-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </div>

        <nav className="footer-nav">
          <div className="footer-nav-section">
            <h3 className="footer-section-title">Platforme</h3>
            <ul className="footer-links">
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/publier">Publier une annonce</Link></li>
              <li><Link to="/profile">Mon espace</Link></li>
              <li><Link to="/messages">Messages</Link></li>
            </ul>
          </div>

          <div className="footer-nav-section">
            <h3 className="footer-section-title">Légal</h3>
            <ul className="footer-links">
              <li><Link to="/mentions-legales">Mentions légales</Link></li>
              <li><Link to="/cgu">Conditions générales d'utilisation</Link></li>
              <li><Link to="/politique-confidentialite">Politique de confidentialité</Link></li>
            </ul>
          </div>
        </nav>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Zéro Gâchis — Plateforme anti-gaspillage. Usage libre.
          </p>
        </div>
      </div>
    </footer>
  )
}