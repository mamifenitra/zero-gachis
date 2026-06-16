import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'

const CAT_ICONS = {
  livres: '📚', vêtements: '👕', meubles: '🛋️',
  électronique: '💻', jouets: '🧸', autre: '📦'
}

export default function Annonce() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [annonce, setAnnonce] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
    supabase.from('annonces').select('*').eq('id', id).single()
      .then(({ data }) => { setAnnonce(data); setLoading(false) })
  }, [id])

  const contacter = () => {
    if (!user) { navigate('/login'); return }
    if (user.id === annonce.user_id) { alert("C'est votre propre annonce !"); return }
    navigate(`/messages/${annonce.id}/${annonce.user_id}`)
  }

  if (loading) return (
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-6 h-6 border-2 border-stone-300 border-t-green-600 rounded-full" />
      </div>
    </div>
  )

  if (!annonce) return (
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <p className="text-stone-600 mb-6">Annonce introuvable.</p>
        <button onClick={() => navigate('/')} className="text-sm text-green-700 hover:underline">← Retour à l'accueil</button>
      </div>
    </div>
  )

  const isAvailable = annonce.statut === 'disponible' || annonce.statut === 'actif'

  return (
    <div className="annonce-detail-layout">
      <Header user={user} />
      <div className="annonce-detail-container container">
        <button
          onClick={() => navigate(-1)}
          className="back-btn"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Retour
        </button>

        <div className="detail-grid">
          <div className="detail-main-column">
            <div className="detail-image-box">
              {annonce.image_url
                ? <img src={annonce.image_url} alt={annonce.titre} />
                : <span>{CAT_ICONS[annonce.categorie] || '📦'}</span>
              }
            </div>
            {annonce.description && (
              <div className="detail-description-box">
                <h3 className="detail-section-title">Description</h3>
                <p className="detail-description-text">{annonce.description}</p>
              </div>
            )}
          </div>

          <div className="detail-sidebar-column">
            <div className="detail-sticky-card">
              <div className="detail-badge-row">
                <span className={`status-indicator-badge ${isAvailable ? 'available' : 'claimed'}`}>
                  {isAvailable && <span className="status-pulse animate-pulse"></span>}
                  {isAvailable ? 'Disponible' : 'Déjà donné'}
                </span>
                <span className="badge badge-outline">
                  {CAT_ICONS[annonce.categorie]} {annonce.categorie}
                </span>
              </div>
              <h1 className="detail-title">
                {annonce.titre}
              </h1>
              <p className="detail-date">
                Publié le {new Date(annonce.created_at).toLocaleDateString('fr', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              {isAvailable
                ? <button
                    onClick={contacter}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '0.75rem' }}
                  >
                    Contacter le donateur
                  </button>
                : <div className="empty-state-card" style={{ padding: '1.5rem' }}>
                    <p className="empty-state-title">Cet objet a déjà trouvé preneur</p>
                    <button onClick={() => navigate('/')} className="login-switch-btn" style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
                      Voir d'autres annonces →
                    </button>
                  </div>
              }
            </div>
            <div className="tips-box">
              <p className="tips-title">💡 Bon à savoir</p>
              <p className="tips-text">
                En contactant le donateur, vous participez à réduire le gaspillage. Merci pour votre engagement !
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}