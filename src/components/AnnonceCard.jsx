import { useNavigate } from 'react-router-dom'
import Card from './Card'
import Badge from './Badge'

export default function AnnonceCard({ annonce, userPos }) {
  const navigate = useNavigate()

  function distanceKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lat2) return null
    const R = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }

  const distance = userPos && annonce.latitude ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude) : null

  return (
    <Card 
      className="cursor-pointer group overflow-hidden transform hover:scale-110 transition duration-300"
      onClick={() => navigate(`/annonce/${annonce.id}`)}
    >
      {annonce.image_url && (
        <div className="mb-4 h-48 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg overflow-hidden relative">
          <img 
            src={annonce.image_url} 
            alt={annonce.titre}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition"></div>
        </div>
      )}
      
      <div className="flex justify-between items-start gap-2 mb-3">
        <h3 className="font-black text-lg text-gray-800 line-clamp-2 group-hover:text-primary-600 transition">{annonce.titre}</h3>
      </div>

      <div className="mb-2">
        <Badge variant="green" className="font-bold">{annonce.categorie}</Badge>
      </div>

      <p className="text-gray-600 text-sm line-clamp-2 mb-4 group-hover:text-gray-800 transition">{annonce.description}</p>

      <div className="flex justify-between items-center text-xs font-semibold">
        <div className="flex items-center gap-1">
          {distance ? (
            <span className="text-primary-600">📍 {distance.toFixed(1)} km</span>
          ) : (
            <span className="text-gray-500">📍 Local</span>
          )}
        </div>
        <span className="text-primary-600 group-hover:text-accent-500 transition">Voir plus →</span>
      </div>
    </Card>
  )
}
