import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'
import Button from './Button'

export default function Header() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    await signOut()
    navigate('/')
    setMenuOpen(false)
  }

  return (
    <header className="app-header">
      <div className="header-container container">
        <button onClick={() => navigate('/')} className="logo-btn" aria-label="Accueil Zéro Gâchis">
          <div className="logo-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </button>

        <button
          type="button"
          className="hamburger-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>

        <nav className={`header-nav ${menuOpen ? 'open' : ''}`}>
          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label={`Passer en mode ${theme === 'light' ? 'sombre' : 'clair'}`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/messages')}>
                Messages
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/favoris')}>
                Favoris
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
                Mon espace
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/publier')}>
                + Publier
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => navigate('/login')}>
                Se connecter
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/signup')}>
                S'inscrire
              </Button>
            </>
          )}
        </nav>
      </div>

      {menuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} />
      )}
    </header>
  )
}