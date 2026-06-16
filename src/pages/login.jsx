import { useState } from "react"
import { supabase } from "../utils/supabaseClient"
import { useNavigate } from "react-router-dom"

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isSignup, setIsSignup] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message) } else { navigate("/dashboard") }
    setLoading(false)
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
    } else {
      setEmail(""); setPassword("")
      setSuccess("Compte créé ! Vérifiez votre email pour confirmer.")
      setIsSignup(false)
    }
    setLoading(false)
  }

  return (
    <div className="login-layout">
      <div className="login-header">
        <button onClick={() => navigate('/')} className="logo-btn">
          <div className="logo-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </button>
      </div>

      <div className="login-body">
        <div className="login-card card" style={{padding: '2rem'}}>
          <div style={{marginBottom: '2rem'}}>
            <h1 className="login-title">
              {isSignup ? "Créer un compte" : "Bon retour"}
            </h1>
            <p className="login-subtitle">
              {isSignup ? "Rejoignez la communauté anti-gaspillage" : "Connectez-vous pour continuer"}
            </p>
          </div>

          {error && <div className="alert-box alert-error">{error}</div>}
          {success && <div className="alert-box alert-success">{success}</div>}

          <form onSubmit={isSignup ? handleSignup : handleLogin} className="form-group">
            <div className="input-wrapper">
              <label className="input-label">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="votre@email.com" required
                className="input-element"
              />
            </div>
            <div className="input-wrapper">
              <label className="input-label">Mot de passe</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={6}
                className="input-element"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="btn btn-primary"
              style={{width: '100%', padding: '0.625rem'}}
            >
              {loading ? "Chargement…" : isSignup ? "Créer un compte" : "Se connecter"}
            </button>
          </form>

          <div className="login-footer">
            <p className="login-footer-text">
              {isSignup ? "Déjà un compte ?" : "Pas encore de compte ?"}
              {' '}
              <button
                onClick={() => { setIsSignup(!isSignup); setError(""); setSuccess("") }}
                className="login-switch-btn"
              >
                {isSignup ? "Se connecter" : "S'inscrire"}
              </button>
            </p>
          </div>
        </div>
      </div>

      <div style={{padding: '1.5rem', textAlign: 'center'}}>
        <p className="bottom-bar-text">Gratuit · Écologique · Anti-gaspillage</p>
      </div>
    </div>
  )
}