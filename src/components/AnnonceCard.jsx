import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { CAT_ICONS } from '../constants'
import { distanceKm } from '../utils/distance'

export default function AnnonceCard({ annonce, userPos }) {
  const { user } = useAuth()
  const [isFav, setIsFav] = useState(false)
  const [favLoading, setFavLoading] = useState(false)

  const distance = userPos && annonce.latitude
    ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude)
    : null

  useEffect(() => {
    if (!user) return
    async function checkFav() {
      const { data } = await supabase
        .from('favoris')
        .select('id')
        .eq('user_id', user.id)
        .eq('annonce_id', annonce.id)
        .maybeSingle()
      setIsFav(!!data)
    }
    checkFav()
  }, [user, annonce.id])

  async function toggleFav() {
    if (!user) return
    setFavLoading(true)
    if (isFav) {
      await supabase.from('favoris').delete().eq('user_id', user.id).eq('annonce_id', annonce.id)
      setIsFav(false)
    } else {
      await supabase.from('favoris').insert({ user_id: user.id, annonce_id: annonce.id })
      setIsFav(true)
    }
    setFavLoading(false)
  }

  return (
    <article className="annonce-card-wrapper" style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Link
        to={`/annonce/${annonce.id}`}
        className="annonce-card"
        aria-label={`Voir l'annonce : ${annonce.titre}`}
      >
        <div className="card-image-wrapper">
          {annonce.image_url
            ? <img src={annonce.image_url} alt={annonce.titre} className="card-image" loading="lazy" />
            : <div className="card-placeholder-icon">
                <span>{CAT_ICONS[annonce.categorie] || '📦'}</span>
              </div>
          }
          <div className="card-badge-container">
            <span className="card-badge">
              {CAT_ICONS[annonce.categorie] || '📦'} {annonce.categorie}
            </span>
          </div>
        </div>

        <div className="card-body">
          <h3 className="card-title">{annonce.titre}</h3>
          <p className="card-description">{annonce.description || 'Aucune description.'}</p>
          <div className="card-footer">
            {distance
              ? <span className="distance-tag">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {distance.toFixed(0)} km
                </span>
              : <span className="distance-tag">Local</span>
            }
            <span className="link-arrow">Voir →</span>
          </div>
        </div>
      </Link>

      {user && (
        <button
          type="button"
          onClick={toggleFav}
          disabled={favLoading}
          className={`fav-btn ${isFav ? 'active' : ''}`}
          aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        >
          <span>{isFav ? '♥' : '♡'}</span>
        </button>
      )}
    </article>
  )
}