import { useNavigate } from 'react-router-dom'

const CAT_ICONS = {
  livres: '📚', vêtements: '👕', meubles: '🛋️',
  électronique: '💻', jouets: '🧸', autre: '📦'
}

function distanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lat2) return null
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

export default function AnnonceCard({ annonce, userPos }) {
  const navigate = useNavigate()
  const distance = userPos && annonce.latitude 
    ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude) 
    : null

  return (
    <article 
      className="annonce-card"
      onClick={() => navigate(`/annonce/${annonce.id}`)}
    >
      {/* Image */}
      <div className="card-image-wrapper">
        {annonce.image_url 
          ? <img 
              src={annonce.image_url} 
              alt={annonce.titre}
              className="card-image"
            />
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

      {/* Content */}
      <div className="card-body">
        <h3 className="card-title">
          {annonce.titre}
        </h3>
        <p className="card-description">
          {annonce.description || 'Aucune description.'}
        </p>
        <div className="card-footer">
          {distance 
            ? <span className="distance-tag">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {distance.toFixed(0)} km
              </span>
            : <span className="distance-tag">Local</span>
          }
          <span className="link-arrow">
            Voir →
          </span>
        </div>
      </div>
    </article>
  )
}