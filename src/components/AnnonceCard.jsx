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
      className="bg-white rounded-xl border border-stone-200 overflow-hidden cursor-pointer group hover:border-stone-300 hover:shadow-md transition-all duration-200 flex flex-col h-full"
      onClick={() => navigate(`/annonce/${annonce.id}`)}
    >
      {/* Image */}
      <div className="relative h-48 bg-stone-100 overflow-hidden flex-shrink-0">
        {annonce.image_url 
          ? <img 
              src={annonce.image_url} 
              alt={annonce.titre}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          : <div className="w-full h-full flex items-center justify-center">
              <span className="text-4xl opacity-30">{CAT_ICONS[annonce.categorie] || '📦'}</span>
            </div>
        }
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm text-stone-700 text-xs font-medium px-2.5 py-1 rounded-full border border-stone-200/50">
            {CAT_ICONS[annonce.categorie] || '📦'} {annonce.categorie}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-stone-900 text-sm leading-snug line-clamp-2 mb-2 group-hover:text-green-700 transition-colors" style={{fontFamily: 'var(--font-body)'}}>
          {annonce.titre}
        </h3>
        <p className="text-stone-500 text-xs line-clamp-2 mb-3 flex-1 leading-relaxed">
          {annonce.description || 'Aucune description.'}
        </p>
        <div className="flex items-center justify-between">
          {distance 
            ? <span className="text-xs text-stone-400 flex items-center gap-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {distance.toFixed(0)} km
              </span>
            : <span className="text-xs text-stone-400">Local</span>
          }
          <span className="text-green-600 text-xs font-medium group-hover:translate-x-0.5 transition-transform">
            Voir →
          </span>
        </div>
      </div>
    </article>
  )
}