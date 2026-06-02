import { useState } from "react"
import { supabase } from "../utils/supabaseClient"
import { useNavigate } from "react-router-dom"
import Input from "../components/Input"
import Button from "../components/Button"
import Card from "../components/Card"

export default function Login() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("") 
  const [error, setError] = useState("")
  const [isSignup, setIsSignup] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
    } else {
      navigate("/dashboard")
    }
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
      setError("")
      setEmail("")
      setPassword("")
      alert("Inscription réussie ! Veuillez vérifier votre email pour confirmer votre compte.")
      setIsSignup(false)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-teal-500 to-accent-600 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated background decoration */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent-300 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-12 animate-fadeInUp">
          <div className="text-8xl mb-6 animate-bounce-light">🌱</div>
          <h1 className="text-6xl font-black text-white drop-shadow-2xl mb-3">Zéro Gâchis</h1>
          <p className="text-2xl text-white/90 font-bold drop-shadow-lg">Donnez une seconde vie à vos objets</p>
        </div>

        {/* Form Card */}
        <Card className="p-8 shadow-premium border-2 border-white/30 backdrop-blur-xl animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-3xl font-black text-gray-800 mb-8 text-center">
            {isSignup ? "✨ Créer un compte" : "🔐 Se connecter"}
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-red-100 border-2 border-red-400 text-red-700 rounded-lg text-sm font-semibold">
              ❌ {error}
            </div>
          )}

          <form 
            onSubmit={isSignup ? handleSignup : handleLogin} 
            className="flex flex-col gap-5"
          >
            <Input 
              label="📧 Email"
              type="email" 
              placeholder="votre@email.com" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required
            />
            
            <Input 
              label="🔑 Mot de passe"
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required
              minLength={6}
            />

            <Button 
              type="submit" 
              disabled={loading}
              size="lg"
              className="w-full font-black text-lg"
            >
              {loading ? "⏳ Veuillez patienter..." : isSignup ? "✨ Créer un compte" : "🔐 Se connecter"}
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t-2 border-gray-200">
            <p className="text-center text-gray-600 font-semibold mb-4">
              {isSignup ? "Vous avez déjà un compte ?" : "Pas encore de compte ?"}
            </p>
            <Button 
              type="button" 
              onClick={() => {
                setIsSignup(!isSignup)
                setError("")
              }}
              variant="outline"
              size="lg"
              className="w-full font-black text-lg"
              disabled={loading}
            >
              {isSignup ? "🔐 Se connecter" : "✨ S'inscrire"}
            </Button>
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-lg font-bold text-white drop-shadow-lg">
            💚 Gratuit • Écologique • Anti-gaspillage
          </p>
        </div>
      </div>
    </div>
  )
}