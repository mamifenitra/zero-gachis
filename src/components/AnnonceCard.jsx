import { useNavigate } from 'react-router-dom'
import { CAT_ICONS } from '../constants'
import { distanceKm } from '../utils/distance'

export default function AnnonceCard({ annonce, userPos }) {
  const navigate = useNavigate()
  const distance = userPos && annonce.latitude
    ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude)
    : null

  return (
    <article
      className="annonce-card"
      onClick={() => navigate(`/annonce/${annonce.id}`)}
      onKeyDown={e => e.key === 'Enter' && navigate(`/annonce/${annonce.id}`)}
      role="button"
      tabIndex={0}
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
    </article>
  )
}
