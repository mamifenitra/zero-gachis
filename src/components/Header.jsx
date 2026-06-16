import { useNavigate } from 'react-router-dom'

export default function Header({ user }) {
  const navigate = useNavigate()

  return (
    <header className="app-header">
      <div className="header-container container">
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          className="logo-btn"
        >
          <div className="logo-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </button>

        {/* Nav */}
        <div className="header-nav">
          {user ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn btn-ghost btn-sm"
              >
                Mon espace
              </button>
              <button
                onClick={() => navigate('/publier')}
                className="btn btn-primary btn-sm"
              >
                + Publier
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="btn btn-secondary btn-sm"
            >
              Se connecter
            </button>
          )}
        </div>
      </div>
    </header>
  )
}