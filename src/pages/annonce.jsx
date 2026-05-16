import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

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

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>Chargement...</div>
  if (!annonce) return <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>Annonce introuvable.</div>

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', marginBottom: '16px', fontSize: '14px' }}>
        ← Retour
      </button>

      {annonce.image_url
        ? <img src={annonce.image_url} alt={annonce.titre} style={{ width: '100%', borderRadius: '12px', maxHeight: '350px', objectFit: 'cover', marginBottom: '20px' }} />
        : <div style={{ width: '100%', height: '200px', background: '#f5f5f5', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '60px', marginBottom: '20px' }}>📦</div>
      }

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h1 style={{ margin: 0, fontSize: '22px' }}>{annonce.titre}</h1>
        <span style={{
          padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500',
          background: annonce.statut === 'disponible' ? '#E1F5EE' : '#f0f0f0',
          color: annonce.statut === 'disponible' ? '#0F6E56' : '#888'
        }}>
          {annonce.statut === 'disponible' ? 'Disponible' : 'Déjà donné'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', fontSize: '13px', color: '#888' }}>
        <span style={{ background: '#E1F5EE', color: '#0F6E56', borderRadius: '10px', padding: '3px 10px' }}>{annonce.categorie}</span>
        <span>📅 {new Date(annonce.created_at).toLocaleDateString('fr')}</span>
      </div>

      {annonce.description && (
        <p style={{ color: '#444', lineHeight: '1.6', marginBottom: '24px', background: '#fafafa', padding: '14px', borderRadius: '10px', fontSize: '14px' }}>
          {annonce.description}
        </p>
      )}

      {annonce.statut === 'disponible' && (
        <button
          onClick={contacter}
          style={{ width: '100%', background: '#1D9E75', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', fontSize: '15px', fontWeight: '500', cursor: 'pointer' }}
        >
          💬 Contacter le donneur
        </button>
      )}

      {annonce.statut !== 'disponible' && (
        <div style={{ textAlign: 'center', color: '#aaa', padding: '14px', background: '#f5f5f5', borderRadius: '10px' }}>
          Cet objet a déjà trouvé preneur 🎉
        </div>
      )}
    </div>
  )
}