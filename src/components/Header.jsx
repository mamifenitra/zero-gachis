import { useNavigate } from 'react-router-dom'

export default function Header({ user }) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center shadow-sm group-hover:bg-green-700 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22V12M12 12C12 7 7 4 2 6M12 12C12 7 17 4 22 6"/>
              </svg>
            </div>
            <span className="font-semibold text-stone-900 tracking-tight">Zéro Gâchis</span>
          </button>

          {/* Nav */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-sm text-stone-600 hover:text-stone-900 px-3 py-2 rounded-lg hover:bg-stone-100 transition-all"
                >
                  Mon espace
                </button>
                <button
                  onClick={() => navigate('/publier')}
                  className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all font-medium shadow-sm"
                >
                  + Publier
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="text-sm bg-stone-900 hover:bg-stone-700 text-white px-4 py-2 rounded-lg transition-all font-medium"
              >
                Se connecter
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}