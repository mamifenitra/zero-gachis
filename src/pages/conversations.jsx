import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import Header from '../components/Header'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Conversations() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    async function loadConversations() {
      const { data } = await supabase
        .from('messages')
        .select('id, annonce_id, expediteur_id, destinataire_id, contenu, created_at, annonces(titre)')
        .or(`expediteur_id.eq.${user.id},destinataire_id.eq.${user.id}`)
        .order('created_at', { ascending: false })

      if (data) {
        const seen = new Map()
        for (const msg of data) {
          const otherId = msg.expediteur_id === user.id ? msg.destinataire_id : msg.expediteur_id
          const key = `${msg.annonce_id}-${otherId}`
          if (!seen.has(key)) {
            seen.set(key, {
              id: key,
              annonce_id: msg.annonce_id,
              otherId,
              titre: msg.annonces?.titre || 'Annonce',
              lastMessage: msg.contenu,
              lastDate: msg.created_at,
            })
          }
        }
        setConversations([...seen.values()])
      }
      setLoading(false)
    }

    loadConversations()
  }, [user])

  if (loading) return <LoadingSpinner fullPage withHeader />

  return (
    <div className="conversations-layout">
      <Header />
      <div className="conversations-container container">
        <div className="conversations-header">
          <h1 className="conversations-title">Mes messages</h1>
          <p className="conversations-subtitle">Vos conversations avec les donateurs et bénéficiaires</p>
        </div>

        {conversations.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">💬</div>
            <p className="empty-state-title">Aucune conversation</p>
            <p className="empty-state-subtitle">
              Contactez un donateur depuis une annonce pour démarrer une discussion.
            </p>
          </div>
        ) : (
          <div className="conversations-list">
            {conversations.map(conv => (
              <button
                key={conv.id}
                type="button"
                className="conversation-row"
                onClick={() => navigate(`/messages/${conv.annonce_id}/${conv.otherId}`)}
              >
                <div className="conversation-icon">💬</div>
                <div className="conversation-info">
                  <p className="conversation-title">{conv.titre}</p>
                  <p className="conversation-preview">{conv.lastMessage}</p>
                </div>
                <time className="conversation-time">
                  {new Date(conv.lastDate).toLocaleDateString('fr', { day: 'numeric', month: 'short' })}
                </time>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
