import { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'

export default function ResetPassword() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })
    if (resetError) {
      setError(resetError.message)
    } else {
      setEmail('')
      setSuccess('Un email de réinitialisation a été envoyé. Vérifiez votre boîte de réception.')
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
            <h1 className="auth-title">Mot de passe oublié</h1>
            <p className="auth-subtitle">Réinitialisez votre mot de passe</p>
          </div>

          {error && <div className="alert-box alert-error" role="alert">{error}</div>}
          {success && <div className="alert-box alert-success" role="status">{success}</div>}

          {!success && (
            <form onSubmit={handleReset} className="form-group">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
                autoComplete="email"
              />
              <Button type="submit" disabled={loading} className="btn-full">
                {loading ? 'Envoi en cours…' : 'Envoyer le lien de réinitialisation'}
              </Button>
            </form>
          )}

          <div className="auth-footer">
            <p className="auth-footer-text">Vous vous souvenez de votre mot de passe ?{' '}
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