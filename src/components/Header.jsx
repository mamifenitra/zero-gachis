import { useNavigate } from 'react-router-dom'

export default function Header({ user }) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-gradient-to-r from-primary-600/95 via-primary-500/95 to-teal-400/95 shadow-premium border-b border-white/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex justify-between items-center">
          <div 
            className="flex items-center gap-3 cursor-pointer hover:opacity-100 opacity-95 transition-all duration-300 group"
            onClick={() => navigate('/')}
          >
            <span className="text-4xl animate-bounce-light group-hover:scale-125 transition-transform duration-500 origin-center">🌱</span>
            <div className="group-hover:translate-x-1 transition-transform duration-500">
              <h1 className="text-3xl font-black text-white drop-shadow-lg bg-gradient-to-r from-white to-white/90 bg-clip-text text-transparent">Zéro Gâchis</h1>
              <p className="text-xs text-white/90 font-bold tracking-widest">DONNEZ • CHANGEZ • VIVEZ</p>
            </div>
          </div>
          
          <div className="flex gap-3 items-center">
            {user ? (
              <>
                <button
                  onClick={() => navigate('/publier')}
                  className="relative group bg-gradient-to-r from-accent-500 via-accent-600 to-accent-700 hover:from-accent-600 hover:to-pink-700 text-white px-6 py-2.5 rounded-full font-black transition-all duration-500 shadow-lg hover:shadow-glow-accent transform hover:scale-110 active:scale-95 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    ✨ Publier
                  </span>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="backdrop-blur-lg bg-white/10 hover:bg-white/20 border border-white/30 hover:border-white/50 text-white px-5 py-2.5 rounded-full font-bold transition-all duration-500 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
                >
                  👤 Mon espace
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="relative group bg-gradient-to-r from-accent-500 via-accent-600 to-accent-700 hover:from-accent-600 hover:to-pink-700 text-white px-6 py-2.5 rounded-full font-black transition-all duration-500 shadow-lg hover:shadow-glow-accent transform hover:scale-110 active:scale-95"
              >
                <span className="relative z-10">🔐 Se connecter</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
