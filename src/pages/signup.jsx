import { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'

export default function Signup() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      setLoading(false)
      return
    }

    const { error: signupError } = await supabase.auth.signUp({ email, password })
    if (signupError) {
      setError(signupError.message)
    } else {
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      setSuccess('Compte créé ! Vérifiez votre email pour confirmer votre inscription.')
    }
    setLoading(false)
  }

  return (
    <div className="auth-layout">
      <div className="auth-header">
        <button onClick={() => navigate('/')} className="logo-btn" aria-label="Retour à l'accueil">
          <div className="logo-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="brand-name">Zéro Gâchis</span>
        </button>
      </div>

      <div className="auth-body">
        <Card className="auth-card" style={{ padding: '2rem' }}>
          <div className="auth-card-header">
            <h1 className="auth-title">Créer un compte</h1>
            <p className="auth-subtitle">Rejoignez la communauté anti-gaspillage</p>
          </div>

          {error && <div className="alert-box alert-error" role="alert">{error}</div>}
          {success && <div className="alert-box alert-success" role="status">{success}</div>}

          <form onSubmit={handleSignup} className="form-group">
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
              autoComplete="new-password"
            />
            <Input
              label="Confirmer le mot de passe"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
            <Button type="submit" disabled={loading} className="btn-full">
              {loading ? 'Création du compte…' : 'Créer un compte'}
            </Button>
          </form>

          <div className="auth-footer">
            <p className="auth-footer-text">Déjà un compte ?{' '}
              <button type="button" onClick={() => navigate('/login')} className="auth-switch-btn">
                Se connecter
              </button>
            </p>
          </div>
        </Card>
      </div>

      <p className="bottom-bar-text">Gratuit · Écologique · Anti-gaspillage</p>
    </div>
  )
}