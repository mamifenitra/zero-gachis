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
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <div className="p-6">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 group">
          <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center group-hover:bg-green-700 transition-colors">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-stone-800">Zéro Gâchis</span>
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl text-stone-900 mb-1" style={{fontFamily: 'var(--font-display)', fontWeight: 400}}>
              {isSignup ? "Créer un compte" : "Bon retour"}
            </h1>
            <p className="text-sm text-stone-500">
              {isSignup ? "Rejoignez la communauté anti-gaspillage" : "Connectez-vous pour continuer"}
            </p>
          </div>

          {error && <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mb-5 p-3.5 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}

          <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="votre@email.com" required
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Mot de passe</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={6}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 rounded-lg transition-all"
            >
              {loading ? "Chargement…" : isSignup ? "Créer un compte" : "Se connecter"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-stone-200 text-center">
            <p className="text-sm text-stone-500">
              {isSignup ? "Déjà un compte ?" : "Pas encore de compte ?"}
              {' '}
              <button
                onClick={() => { setIsSignup(!isSignup); setError(""); setSuccess("") }}
                className="text-green-700 font-medium hover:underline"
              >
                {isSignup ? "Se connecter" : "S'inscrire"}
              </button>
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 text-center">
        <p className="text-xs text-stone-400">Gratuit · Écologique · Anti-gaspillage</p>
      </div>
    </div>
  )
}