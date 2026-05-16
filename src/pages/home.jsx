import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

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
  const navigate = useNavigate()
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
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>🌱 Zéro Gâchis</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          {user
            ? <><button onClick={() => navigate('/publier')} style={{ background: '#1D9E75', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>+ Publier</button>
               <button onClick={() => navigate('/dashboard')} style={{ background: '#eee', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>Mon espace</button></>
            : <button onClick={() => navigate('/login')} style={{ background: '#1D9E75', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}>Se connecter</button>
          }
        </div>
      </div>

      {/* Recherche */}
      <input
        value={recherche}
        onChange={e => setRecherche(e.target.value)}
        placeholder="🔍 Rechercher un objet..."
        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '14px', marginBottom: '16px', boxSizing: 'border-box' }}
      />

      {/* Filtres catégorie */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategorie(cat)}
            style={{
              padding: '6px 14px', borderRadius: '20px', border: '1px solid',
              borderColor: categorie === cat ? '#1D9E75' : '#ddd',
              background: categorie === cat ? '#E1F5EE' : '#fff',
              color: categorie === cat ? '#0F6E56' : '#666',
              cursor: 'pointer', fontSize: '13px'
            }}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Filtre distance */}
      {userPos && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', fontSize: '13px', color: '#666' }}>
          <span>📍 Rayon :</span>
          <input type="range" min="1" max="100" value={rayonKm} onChange={e => setRayonKm(Number(e.target.value))} style={{ width: '120px' }} />
          <span>{rayonKm} km</span>
        </div>
      )}

      {/* Résultats */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>Chargement...</div>
      ) : annoncesFiltrees.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>Aucune annonce trouvée.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
          {annoncesFiltrees.map(annonce => {
            const dist = userPos && annonce.latitude
              ? distanceKm(userPos.lat, userPos.lon, annonce.latitude, annonce.longitude)
              : null
            return (
              <div
                key={annonce.id}
                style={{ border: '1px solid #eee', borderRadius: '12px', overflow: 'hidden', background: '#fff', cursor: 'pointer', transition: 'box-shadow 0.15s' }}
                onClick={() => navigate(`/annonce/${annonce.id}`)}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                {annonce.image_url
                  ? <img src={annonce.image_url} alt={annonce.titre} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                  : <div style={{ width: '100%', height: '160px', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px' }}>📦</div>
                }
                <div style={{ padding: '12px' }}>
                  <div style={{ fontWeight: '500', fontSize: '14px', marginBottom: '4px' }}>{annonce.titre}</div>
                  <div style={{ fontSize: '12px', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ background: '#E1F5EE', color: '#0F6E56', borderRadius: '10px', padding: '2px 8px' }}>{annonce.categorie}</span>
                    {dist !== null && <span>📍 {dist.toFixed(1)} km</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}