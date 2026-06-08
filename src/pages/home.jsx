import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import AnnonceCard from '../components/AnnonceCard'

const CATEGORIES = ['Tout', 'livres', 'vêtements', 'meubles', 'électronique', 'jouets', 'autre']

function distanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lat2) return null
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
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
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />

      {/* Hero */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-green-200 mb-6">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block"></span>
              Plateforme anti-gaspillage
            </div>
            <h1 className="text-4xl md:text-5xl leading-tight text-stone-900 mb-4" style={{fontFamily: 'var(--font-display)', fontWeight: 400}}>
              Donnez une seconde vie<br />à vos objets
            </h1>
            <p className="text-lg text-stone-500 leading-relaxed mb-8">
              Des milliers d'objets disponibles gratuitement près de chez vous. Rejoignez la communauté qui refuse le gaspillage.
            </p>
            <div className="relative max-w-lg">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="search"
                value={recherche}
                onChange={e => setRecherche(e.target.value)}
                placeholder="Chercher un objet… vélo, meuble, livre…"
                className="w-full pl-10 pr-4 py-3 text-sm border border-stone-300 rounded-xl bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategorie(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  categorie === cat
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {userPos && (
            <div className="ml-auto flex items-center gap-3 bg-white border border-stone-200 rounded-lg px-4 py-2">
              <svg className="w-4 h-4 text-green-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <label className="text-xs text-stone-600 whitespace-nowrap">
                Rayon : <span className="font-semibold text-stone-900">{rayonKm} km</span>
              </label>
              <input
                type="range" min="1" max="100" value={rayonKm}
                onChange={e => setRayonKm(Number(e.target.value))}
                className="w-24 accent-green-600"
              />
            </div>
          )}
        </div>

        {!loading && (
          <p className="text-sm text-stone-500 mb-6">
            {annoncesFiltrees.length === 0
              ? 'Aucune annonce trouvée'
              : <><span className="font-semibold text-stone-900">{annoncesFiltrees.length}</span> annonce{annoncesFiltrees.length > 1 ? 's' : ''} disponible{annoncesFiltrees.length > 1 ? 's' : ''}</>
            }
          </p>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="skeleton h-48" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : annoncesFiltrees.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-xl border border-stone-200 border-dashed">
            <div className="text-5xl mb-4 opacity-30">🔍</div>
            <p className="text-stone-600 font-medium mb-1">Aucune annonce trouvée</p>
            <p className="text-stone-400 text-sm">Essayez d'ajuster vos filtres</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {annoncesFiltrees.map((annonce, idx) => (
              <div
                key={annonce.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(idx * 0.04, 0.4)}s`, opacity: 0, animationFillMode: 'forwards' }}
              >
                <AnnonceCard annonce={annonce} userPos={userPos} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}