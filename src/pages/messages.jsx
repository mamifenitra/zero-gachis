import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

export default function Messages() {
  const { annonce_id, destinataire_id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [texte, setTexte] = useState('')
  const [annonce, setAnnonce] = useState(null)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => { init() }, [annonce_id, destinataire_id])

  async function init() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { navigate('/login'); return }
    setUser(user)
    const { data: ann } = await supabase.from('annonces').select('titre').eq('id', annonce_id).single()
    setAnnonce(ann)
    await fetchMessages(user.id)
    setLoading(false)
    const channel = supabase
      .channel('messages-' + annonce_id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `annonce_id=eq.${annonce_id}` },
        () => fetchMessages(user.id))
      .subscribe()
    return () => supabase.removeChannel(channel)
  }

  async function fetchMessages(userId) {
    const { data } = await supabase
      .from('messages').select('*').eq('annonce_id', annonce_id)
      .or(`expediteur_id.eq.${userId},destinataire_id.eq.${userId}`)
      .order('created_at', { ascending: true })
    if (data) {
      setMessages(data)
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
    }
  }

  async function envoyerMessage(e) {
    e.preventDefault()
    if (!texte.trim() || !user) return
    const { error } = await supabase.from('messages').insert({
      annonce_id, expediteur_id: user.id, destinataire_id, contenu: texte.trim(),
    })
    if (!error) setTexte('')
  }

  if (loading) return (
    <div className="chat-layout" style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div className="spinner" />
    </div>
  )

  return (
    <div className="chat-layout">
      {/* Header */}
      <div className="chat-header">
        <button onClick={() => navigate(-1)} className="chat-back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div className="chat-header-info">
          <p className="chat-header-title">{annonce?.titre || 'Discussion'}</p>
          <p className="chat-header-subtitle">À propos de cette annonce</p>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages-container">
        {messages.length === 0 && (
          <div className="chat-empty-state">
            <div style={{ textAlign: 'center' }}>
              <div className="chat-empty-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="chat-empty-title">Démarrez la conversation</p>
              <p className="chat-empty-subtitle">Présentez-vous et convenez d'un rendez-vous</p>
            </div>
          </div>
        )}
        {messages.map(msg => {
          const isMine = msg.expediteur_id === user?.id
          return (
            <div key={msg.id} className={`chat-message-row ${isMine ? 'mine' : 'other'}`}>
              <div className="chat-bubble">
                {msg.contenu}
                <div className="chat-message-time">
                  {new Date(msg.created_at).toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={envoyerMessage} className="chat-input-form">
        <input
          value={texte} onChange={e => setTexte(e.target.value)}
          placeholder="Votre message…"
          className="chat-text-input"
        />
        <button type="submit" disabled={!texte.trim()}
          className="chat-submit-btn"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>
          </svg>
        </button>
      </form>
    </div>
  )
}