import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { CATEGORIES_WITH_ALL, formatCategory } from '../constants'
import { distanceKm } from '../utils/distance'
import Header from '../components/Header'
import AnnonceCard from '../components/AnnonceCard'
import Button from '../components/Button'

export default function Home() {
  const [annonces, setAnnonces] = useState([])
  const [userPos, setUserPos] = useState(null)
  const [categorie, setCategorie] = useState('Tout')
  const [rayonKm, setRayonKm] = useState(50)
  const [recherche, setRecherche] = useState('')
  const [debouncedRecherche, setDebouncedRecherche] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const LIMIT = 12

  useEffect(() => {
    setPage(1)
    setAnnonces([])
  }, [categorie, debouncedRecherche, sortBy])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedRecherche(recherche)
    }, 300)
    return () => clearTimeout(timer)
  }, [recherche])

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {},
    )
  }, [])

  useEffect(() => {
    async function fetchPage() {
      setLoading(true)
      setError('')
      const from = (page - 1) * LIMIT
      const to = from + LIMIT - 1

      let query = supabase
        .from('annonces')
        .select('*', { count: 'exact', head: true })
        .eq('statut', 'disponible')

      if (categorie !== 'Tout') {
        query = query.eq('categorie', categorie)
      }
      if (debouncedRecherche) {
        query = query.ilike('titre', `%${debouncedRecherche}%`)
      }

      query = query.order('created_at', { ascending: false })

      const { data, error: fetchError, count } = await query.range(from, to)

      if (fetchError) {
        setError('Impossible de charger les annonces.')
        setAnnonces([])
        setTotalCount(0)
      } else {
        if (page === 1) {
          setAnnonces(data ?? [])
        } else {
          setAnnonces(prev => [...prev, ...(data ?? [])])
        }
        setTotalCount(count ?? 0)
      }
      setLoading(false)
    }

    fetchPage()
  }, [page, categorie, debouncedRecherche, sortBy])

  const annoncesFiltrees = annonces.filter(a => {
    if (userPos && a.latitude) {
      const d = distanceKm(userPos.lat, userPos.lon, a.latitude, a.longitude)
      if (d !== null && d > rayonKm) return false
    }
    return true
  })

  const sortedAnnonces = [...annoncesFiltrees].sort((a, b) => {
    if (sortBy === 'distance' && userPos && a.latitude && b.latitude) {
      const da = distanceKm(userPos.lat, userPos.lon, a.latitude, a.longitude) || Infinity
      const db = distanceKm(userPos.lat, userPos.lon, b.latitude, b.longitude) || Infinity
      return da - db
    }
    return 0
  })

  const totalPages = Math.ceil(totalCount / LIMIT)

  return (
    <div className="home-layout">
      <Header />

      <section className="hero-section">
        <div className="hero-container container">
          <div className="hero-badge">
            <span className="hero-pulse animate-pulse" />
            Plateforme anti-gaspillage
          </div>
          <h1 className="hero-title">
            Donnez une seconde vie<br />à vos objets
          </h1>
          <p className="hero-subtitle">
            Des objets disponibles gratuitement près de chez vous. Rejoignez la communauté qui refuse le gaspillage.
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
              aria-label="Rechercher une annonce"
            />
          </div>
        </div>
      </section>

      <div className="home-container container">
        <div className="filters-section">
          <div className="category-pills" role="tablist" aria-label="Filtrer par catégorie">
            {CATEGORIES_WITH_ALL.map(cat => (
              <button
                key={cat}
                role="tab"
                aria-selected={categorie === cat}
                onClick={() => setCategorie(cat)}
                className={`category-pill ${categorie === cat ? 'active' : ''}`}
              >
                {formatCategory(cat)}
              </button>
            ))}
          </div>

          {userPos && (
            <div className="rayon-selector">
              <svg className="rayon-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <label className="rayon-label" htmlFor="rayon-range">
                Rayon : <span>{rayonKm} km</span>
              </label>
              <input
                id="rayon-range"
                type="range"
                min="1"
                max="100"
                value={rayonKm}
                onChange={e => setRayonKm(Number(e.target.value))}
                className="rayon-input"
              />
            </div>
          )}

          <div className="sort-selector">
            <label className="sort-label">Trier par :</label>
            <button
              type="button"
              onClick={() => setSortBy('date')}
              className={`sort-pill ${sortBy === 'date' ? 'active' : ''}`}
            >
              Plus récent
            </button>
            {userPos && (
              <button
                type="button"
                onClick={() => setSortBy('distance')}
                className={`sort-pill ${sortBy === 'distance' ? 'active' : ''}`}
              >
                Plus proche
              </button>
            )}
          </div>
        </div>

        {error && <div className="alert-box alert-error">{error}</div>}

        {!loading && !error && (
          <p className="results-count">
            {sortedAnnonces.length === 0
              ? 'Aucune annonce trouvée'
              : <><span>{sortedAnnonces.length}</span> annonce{sortedAnnonces.length > 1 ? 's' : ''} disponible{sortedAnnonces.length > 1 ? 's' : ''}</>
            }
          </p>
        )}

        {loading ? (
          <div className="results-grid">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="skeleton-card card">
                <div className="skeleton skeleton-image" style={{ height: '12rem' }} />
                <div className="skeleton-body">
                  <div className="skeleton skeleton-line" style={{ height: '1rem', width: '75%' }} />
                  <div className="skeleton skeleton-line" style={{ height: '0.75rem', width: '100%' }} />
                  <div className="skeleton skeleton-line" style={{ height: '0.75rem', width: '66%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : sortedAnnonces.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">🔍</div>
            <p className="empty-state-title">Aucune annonce trouvée</p>
            <p className="empty-state-subtitle">Essayez d&apos;ajuster vos filtres ou revenez plus tard</p>
          </div>
        ) : (
          <>
            <div className="results-grid">
              {sortedAnnonces.map((annonce, idx) => (
                <div
                  key={annonce.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${Math.min(idx * 0.04, 0.4)}s`, opacity: 0, animationFillMode: 'forwards' }}
                >
                  <AnnonceCard annonce={annonce} userPos={userPos} />
                </div>
              ))}
            </div>
            {sortedAnnonces.length < totalCount && (
              <div className="load-more-wrapper">
                <Button onClick={() => setPage(prev => prev + 1)}>Charger plus</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}