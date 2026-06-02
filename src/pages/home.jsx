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
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-primary-600 via-teal-500 to-primary-600 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-accent-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-lg">
            🌱 Trouvez des trésors gratuits
          </h2>
          <p className="text-xl text-white/90 font-semibold drop-shadow-md max-w-2xl mx-auto">
            Donner c'est bien. Trouver c'est mieux. 💚 Rejoignez la communauté anti-gaspillage !
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Recherche */}
        <div className="mb-8">
          <Input
            type="search"
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            placeholder="🔍 Cherchez un objet... vélo, meuble, livre..."
            className="text-lg p-4 border-2 border-gray-200 hover:border-primary-400 focus:border-primary-500"
          />
        </div>

        {/* Filtres catégorie */}
        <div className="mb-8 p-6 bg-white rounded-xl shadow-lg border border-gray-100">
          <p className="text-lg font-black text-gray-800 mb-4">✨ Parcourez les catégories</p>
          <div className="flex gap-3 flex-wrap">
            {CATEGORIES.map(cat => (
              <Button
                key={cat}
                onClick={() => setCategorie(cat)}
                variant={categorie === cat ? "secondary" : "outline"}
                size="sm"
              >
                {cat === 'Tout' ? '🌍' : ''} {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Filtre distance */}
        {userPos && (
          <div className="mb-8 p-6 bg-gradient-to-r from-primary-100 to-teal-100 rounded-xl border border-primary-200 shadow-lg">
            <label className="text-lg font-black text-primary-900 block mb-4">
              📍 Rayon de recherche : <span className="text-accent-600">{rayonKm} km</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="100" 
              value={rayonKm} 
              onChange={e => setRayonKm(Number(e.target.value))}
              className="w-full accent-primary-600 h-3 bg-white rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}

        {/* Résultats */}
        {loading ? (
          <div className="text-center py-24">
            <div className="inline-block text-6xl animate-bounce mb-4">📦</div>
            <p className="text-2xl font-bold text-gray-600">Chargement des trésors...</p>
          </div>
        ) : annoncesFiltrees.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-300">
            <p className="text-3xl mb-2">🔍</p>
            <p className="text-2xl font-bold text-gray-600 mb-2">Aucune annonce trouvée</p>
            <p className="text-gray-500">Essayez d'ajuster vos filtres ou revenez plus tard</p>
          </div>
        ) : (
          <div>
            <p className="text-2xl font-black text-gray-800 mb-8">
              🎉 {annoncesFiltrees.length} trésors trouvés !
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {annoncesFiltrees.map(annonce => (
                <AnnonceCard 
                  key={annonce.id} 
                  annonce={annonce} 
                  userPos={userPos}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}