import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import Input from '../components/Input'
import Button from '../components/Button'
import AnnonceCard from '../components/AnnonceCard'

const CATEGORIES = ['Tout', 'livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

function distanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lat2) return null
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function Home() {
  const [annonces, setAnnonces] = useState([])
  const [user, setUser] = useState(null)
  const [userPos, setUserPos] = useState(null)
  const [categorie, setCategorie] = useState('Tout')
  const [rayonKm, setRayonKm] = useState(50)
  const [recherche, setRecherche] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
    navigator.geolocation?.getCurrentPosition(
      pos => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {}
    )
    fetchAnnonces()
  }, [])

  async function fetchAnnonces() {
    setLoading(true)
    const { data } = await supabase
      .from('annonces')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setAnnonces(data)
    setLoading(false)
  }

  const annoncesFiltrees = annonces.filter(a => {
    if (a.statut === 'donné') return false
    if (categorie !== 'Tout' && a.categorie !== categorie) return false
    if (recherche && !a.titre.toLowerCase().includes(recherche.toLowerCase()) && !a.description?.toLowerCase().includes(recherche.toLowerCase())) return false
    if (userPos && a.latitude) {
      const d = distanceKm(userPos.lat, userPos.lon, a.latitude, a.longitude)
      if (d !== null && d > rayonKm) return false
    }
    return true
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-400 rounded-full blur-3xl animate-float-slow"></div>
        <div className="absolute bottom-40 right-20 w-72 h-72 bg-accent-400 rounded-full blur-3xl animate-float" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-400 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <Header user={user} />
      
      {/* Hero Section */}
      <div className="relative backdrop-blur-sm bg-gradient-to-r from-primary-600/90 via-teal-500/90 to-primary-600/90 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-accent-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6 drop-shadow-2xl animate-fadeInUp">
            🌱 Trouvez des trésors <br /> <span className="bg-gradient-to-r from-accent-200 to-teal-200 bg-clip-text text-transparent">GRATUITS</span>
          </h2>
          <p className="text-2xl text-white/90 font-bold drop-shadow-lg max-w-2xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            Donner c'est bien. Trouver c'est mieux. 💚 <br /> Rejoignez la communauté <span className="text-accent-200">anti-gaspillage</span> !
          </p>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Recherche */}
        <div className="mb-12 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
          <Input
            type="search"
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            placeholder="🔍 Cherchez un objet... vélo, meuble, livre..."
            className="text-lg p-5 border-2 border-gray-200 hover:border-primary-400 focus:border-primary-500 shadow-lg hover:shadow-xl transition-all duration-500 backdrop-blur-sm bg-white/80"
          />
        </div>

        {/* Filtres catégorie */}
        <div className="mb-12 p-8 bg-white/80 backdrop-blur-lg rounded-2xl shadow-premium border border-gray-200/50 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
          <p className="text-2xl font-black text-gray-800 mb-6">✨ Parcourez les catégories</p>
          <div className="flex gap-3 flex-wrap">
            {CATEGORIES.map((cat, idx) => (
              <Button
                key={cat}
                onClick={() => setCategorie(cat)}
                variant={categorie === cat ? "secondary" : "outline"}
                size="sm"
                className="animate-slideIn"
                style={{ animationDelay: `${0.5 + idx * 0.05}s` }}
              >
                {cat === 'Tout' ? '🌍' : ''} {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Filtre distance */}
        {userPos && (
          <div className="mb-12 p-8 bg-gradient-to-r from-primary-100 via-teal-100 to-accent-100 rounded-2xl border-2 border-primary-300 shadow-lg animate-fadeInUp" style={{ animationDelay: '0.5s' }}>
            <label className="text-2xl font-black text-primary-900 block mb-6">
              📍 Rayon de recherche : <span className="text-accent-600 animate-glow-pulse">{rayonKm} km</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="100" 
              value={rayonKm} 
              onChange={e => setRayonKm(Number(e.target.value))}
              className="w-full accent-primary-600 h-3 bg-white rounded-lg appearance-none cursor-pointer shadow-inner"
            />
          </div>
        )}

        {/* Résultats */}
        {loading ? (
          <div className="text-center py-32">
            <div className="inline-block text-8xl animate-bounce-light mb-6">📦</div>
            <p className="text-3xl font-bold text-gray-600">Chargement des trésors...</p>
            <p className="text-gray-500 mt-3 text-lg">Patience, de belles choses arrivent ✨</p>
          </div>
        ) : annoncesFiltrees.length === 0 ? (
          <div className="text-center py-32 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border-2 border-dashed border-gray-300">
            <p className="text-6xl mb-4">🔍</p>
            <p className="text-3xl font-black text-gray-700 mb-3">Aucune annonce trouvée</p>
            <p className="text-gray-600 text-lg">Essayez d'ajuster vos filtres ou revenez plus tard</p>
          </div>
        ) : (
          <div className="animate-fadeInUp">
            <div className="mb-12 text-center">
              <p className="text-4xl font-black bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                🎉 {annoncesFiltrees.length} trésors trouvés !
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {annoncesFiltrees.map((annonce, idx) => (
                <div key={annonce.id} className="animate-fadeInUp" style={{ animationDelay: `${0.1 * idx}s` }}>
                  <AnnonceCard 
                    annonce={annonce} 
                    userPos={userPos}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}