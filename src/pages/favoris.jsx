import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { motion } from 'framer-motion'
import Header from '../components/Header'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'
import { distanceKm } from '../utils/distance'

export default function Favoris() {
  const { user } = useAuth()
  const [favoris, setFavoris] = useState([])
  const [userPos, setUserPos] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return

    async function fetchFavoris() {
      const { data } = await supabase
        .from('favoris')
        .select('annonce_id, created_at, annonces(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        const annonces = data
          .filter(f => f.annonces)
          .map(f => ({ ...f.annonces, favorisAt: f.created_at }))
        setFavoris(annonces)
      }
      setLoading(false)
    }

    fetchFavoris()
  }, [user])

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {},
    )
  }, [])

  async function removeFav(annonceId) {
    if (!user) return
    await supabase.from('favoris').delete().eq('user_id', user.id).eq('annonce_id', annonceId)
    setFavoris(prev => prev.filter(a => a.id !== annonceId))
  }

  if (loading) return <LoadingSpinner fullPage withHeader />

  return (
    <div className="favoris-layout">
      <Header />

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="favoris-hero"
      >
        <div className="container">
          <h1 className="favoris-title">Mes favoris</h1>
          <p className="favoris-subtitle">
            Vos objets préférés, enregistrés pour les retrouver facilement.
          </p>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="favoris-container container"
      >
        {favoris.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">♡</div>
            <p className="empty-state-title">Aucun favori pour l’instant</p>
            <p className="empty-state-subtitle">Ajoutez des objets à vos favoris en cliquant sur le cœur depuis l’accueil.</p>
            <Button onClick={() => navigate('/')}>Découvrir les annonces</Button>
          </div>
        ) : (
          <div className="results-grid">
            {favoris.map((annonce, idx) => {
              const distance = userPos && annonce.latitude
                ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude)
                : null
              return (
                <motion.div
                  key={annonce.id}
                  className="animate-fade-up"
                  style={{ animationDelay: `${Math.min(idx * 0.04, 0.4)}s`, opacity: 0, animationFillMode: 'forwards' }}
                >
                  <article className="annonce-card" style={{ cursor: 'default' }}>
                    <div className="card-image-wrapper">
                      {annonce.image_url
                        ? <img src={annonce.image_url} alt={annonce.titre} className="card-image" loading="lazy" />
                        : <div className="card-placeholder-icon">
                            <span>📦</span>
                          </div>
                      }
                      <div className="card-badge-container">
                        <span className="card-badge">
                          ♡ {annonce.categorie}
                        </span>
                      </div>
                    </div>
                    <div className="card-body">
                      <h3 className="card-title">{annonce.titre}</h3>
                      <p className="card-description">{annonce.description || 'Aucune description.'}</p>
                      <div className="card-footer">
                        {distance
                          ? <span className="distance-tag">
                              {distance.toFixed(0)} km
                            </span>
                          : <span className="distance-tag">Local</span>
                        }
                        <button
                          type="button"
                          onClick={() => removeFav(annonce.id)}
                          className="btn-action delete"
                          title="Retirer des favoris"
                        >
                          Retirer
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/annonce/${annonce.id}`)}
                          className="btn-action view"
                          title="Voir l’annonce"
                        >
                          Voir
                        </button>
                      </div>
                    </div>
                  </article>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.section>
    </div>
  )
}