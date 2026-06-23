import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { CAT_ICONS, STATUT, isAvailable } from '../constants'
import Header from '../components/Header'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Annonce() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [annonce, setAnnonce] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    async function fetchAnnonce() {
      setLoading(true)
      setError('')
      const { data, error: fetchError } = await supabase
        .from('annonces')
        .select('*')
        .eq('id', id)
        .single()

      if (fetchError) {
        setError('Annonce introuvable.')
      } else {
        setAnnonce(data)
      }
      setLoading(false)
    }

    fetchAnnonce()
  }, [id])

  const contacter = () => {
    if (!user) {
      navigate('/login', { state: { from: `/annonce/${id}` } })
      return
    }
    if (user.id === annonce.user_id) return
    navigate(`/messages/${annonce.id}/${annonce.user_id}`)
  }

  async function markAsDonne() {
    if (!confirm('Marquer cet objet comme donné ?')) return
    setActionLoading(true)
    const { error: updateError } = await supabase
      .from('annonces')
      .update({ statut: STATUT.DONNE })
      .eq('id', id)
    if (!updateError) {
      setAnnonce(prev => ({ ...prev, statut: STATUT.DONNE }))
    }
    setActionLoading(false)
  }

  if (loading) return <LoadingSpinner fullPage withHeader />

  if (error || !annonce) {
    return (
      <div className="annonce-detail-layout">
        <Header />
        <div className="annonce-not-found container">
          <p>{error || 'Annonce introuvable.'}</p>
          <Button variant="ghost" onClick={() => navigate('/')}>← Retour à l&apos;accueil</Button>
        </div>
      </div>
    )
  }

  const available = isAvailable(annonce.statut)
  const isOwner = user?.id === annonce.user_id

  return (
    <div className="annonce-detail-layout">
      <Header />
      <div className="annonce-detail-container container">
        <button type="button" onClick={() => navigate(-1)} className="back-btn">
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
                <span className={`status-indicator-badge ${available ? 'available' : 'claimed'}`}>
                  {available && <span className="status-pulse animate-pulse" />}
                  {available ? 'Disponible' : 'Déjà donné'}
                </span>
                <span className="badge badge-outline">
                  {CAT_ICONS[annonce.categorie]} {annonce.categorie}
                </span>
              </div>
              <h1 className="detail-title">{annonce.titre}</h1>
              <p className="detail-date">
                Publié le {new Date(annonce.created_at).toLocaleDateString('fr', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              {isOwner ? (
                <div className="owner-actions">
                  {available && (
                    <Button
                      onClick={markAsDonne}
                      disabled={actionLoading}
                      className="btn-full"
                    >
                      {actionLoading ? 'Mise à jour…' : 'Marquer comme donné'}
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => navigate('/dashboard')} className="btn-full">
                    Gérer mes annonces
                  </Button>
                </div>
              ) : available ? (
                <Button onClick={contacter} className="btn-full btn-lg">
                  Contacter le donateur
                </Button>
              ) : (
                <div className="empty-state-card empty-state-compact">
                  <p className="empty-state-title">Cet objet a déjà trouvé preneur</p>
                  <button type="button" onClick={() => navigate('/')} className="login-switch-btn">
                    Voir d&apos;autres annonces →
                  </button>
                </div>
              )}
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
