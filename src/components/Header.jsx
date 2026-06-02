import { useNavigate } from 'react-router-dom'

export default function Header({ user }) {
  const navigate = useNavigate()

  return (
    <header className="bg-gradient-to-r from-primary-600 via-primary-500 to-teal-400 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex justify-between items-center">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition transform hover:scale-105"
            onClick={() => navigate('/')}
          >
            <span className="text-4xl animate-bounce">🌱</span>
            <div>
              <h1 className="text-3xl font-black text-white drop-shadow-lg">Zéro Gâchis</h1>
              <p className="text-xs text-white/80 font-semibold">Donnez une seconde vie</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            {user ? (
              <>
                <button
                  onClick={() => navigate('/publier')}
                  className="bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white px-6 py-2.5 rounded-full font-bold transition shadow-lg hover:shadow-glow-accent transform hover:scale-105 flex items-center gap-2"
                >
                  ✨ Publier
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur text-white px-5 py-2.5 rounded-full font-semibold transition shadow-md hover:shadow-lg transform hover:scale-105"
                >
                  👤 Mon espace
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white px-6 py-2.5 rounded-full font-bold transition shadow-lg hover:shadow-glow-accent transform hover:scale-105"
              >
                🔐 Se connecter
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
