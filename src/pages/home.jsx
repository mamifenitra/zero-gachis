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
    <div className="home-layout">
      <Header user={user} />

      {/* Hero */}
      <div className="hero-section">
        <div className="hero-container container">
          <div>
            <div className="hero-badge">
              <span className="hero-pulse animate-pulse"></span>
              Plateforme anti-gaspillage
            </div>
            <h1 className="hero-title">
              Donnez une seconde vie<br />à vos objets
            </h1>
            <p className="hero-subtitle">
              Des milliers d'objets disponibles gratuitement près de chez vous. Rejoignez la communauté qui refuse le gaspillage.
            </p>
            <div className="search-bar-wrapper">
              <svg className="search-bar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="search"
                value={recherche}
                onChange={e => setRecherche(e.target.value)}
                placeholder="Chercher un objet… vélo, meuble, livre…"
                className="search-bar-input"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="home-container container">
        {/* Filters */}
        <div className="filters-section">
          <div className="category-pills">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategorie(cat)}
                className={`category-pill ${categorie === cat ? 'active' : ''}`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {userPos && (
            <div className="rayon-selector">
              <svg className="rayon-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <label className="rayon-label">
                Rayon : <span>{rayonKm} km</span>
              </label>
              <input
                type="range" min="1" max="100" value={rayonKm}
                onChange={e => setRayonKm(Number(e.target.value))}
                className="rayon-input"
              />
            </div>
          )}
        </div>

        {!loading && (
          <p className="results-count">
            {annoncesFiltrees.length === 0
              ? 'Aucune annonce trouvée'
              : <><span className="font-semibold text-stone-900">{annoncesFiltrees.length}</span> annonce{annoncesFiltrees.length > 1 ? 's' : ''} disponible{annoncesFiltrees.length > 1 ? 's' : ''}</>
            }
          </p>
        )}

        {/* Results */}
        {loading ? (
          <div className="results-grid">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="skeleton-card card">
                <div className="skeleton skeleton-image" style={{height: '12rem'}} />
                <div style={{padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                  <div className="skeleton skeleton-line" style={{height: '1rem', width: '75%'}} />
                  <div className="skeleton skeleton-line" style={{height: '0.75rem', width: '100%'}} />
                  <div className="skeleton skeleton-line" style={{height: '0.75rem', width: '66%'}} />
                </div>
              </div>
            ))}
          </div>
        ) : annoncesFiltrees.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">🔍</div>
            <p className="empty-state-title">Aucune annonce trouvée</p>
            <p className="empty-state-subtitle">Essayez d'ajuster vos filtres</p>
          </div>
        ) : (
          <div className="results-grid">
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