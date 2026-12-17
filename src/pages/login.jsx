import { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate, useLocation } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
    if (loginError) {
      setError(loginError.message)
    } else {
      navigate(redirectTo)
    }
    setLoading(false)
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: signupError } = await supabase.auth.signUp({ email, password })
    if (signupError) {
      setError(signupError.message)
    } else {
      setEmail('')
      setPassword('')
      setSuccess('Compte créé ! Vérifiez votre email pour confirmer.')
      setIsSignup(false)
    }
    setLoading(false)
  }

  return (
    <div className="login-layout">
      <div className="login-header">
        <button onClick={() => navigate('/')} className="logo-btn" aria-label="Retour à l'accueil">
          <div className="logo-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </button>
      </div>

      <div className="login-body">
        <Card className="login-card" style={{ padding: '2rem' }}>
          <div className="login-card-header">
            <h1 className="login-title">
              {isSignup ? 'Créer un compte' : 'Bon retour'}
            </h1>
            <p className="login-subtitle">
              {isSignup ? 'Rejoignez la communauté anti-gaspillage' : 'Connectez-vous pour continuer'}
            </p>
          </div>

          {error && <div className="alert-box alert-error" role="alert">{error}</div>}
          {success && <div className="alert-box alert-success" role="status">{success}</div>}

          <form onSubmit={isSignup ? handleSignup : handleLogin} className="form-group">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="votre@email.com"
              required
              autoComplete="email"
            />
            <Input
              label="Mot de passe"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
            />
            <Button type="submit" disabled={loading} className="btn-full">
              {loading ? 'Chargement…' : isSignup ? 'Créer un compte' : 'Se connecter'}
            </Button>
          </form>

          <div className="login-footer">
            <p className="login-footer-text">
              {isSignup ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
              <button
                type="button"
                onClick={() => { setIsSignup(!isSignup); setError(''); setSuccess('') }}
                className="login-switch-btn"
              >
                {isSignup ? 'Se connecter' : "S'inscrire"}
              </button>
            </p>
            {!isSignup && (
              <p className="login-footer-text">
                <button type="button" onClick={() => navigate('/reset-password')} className="login-switch-btn">
                  Mot de passe oublié ?
                </button>
              </p>
            )}
          </div>
        </Card>
      </div>

      <p className="bottom-bar-text">Gratuit · Écologique · Anti-gaspillage</p>
    </div>
  )
}
