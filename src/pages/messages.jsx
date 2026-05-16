import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'

// Usage: /messages/:annonce_id/:destinataire_id
export default function Messages() {
  const { annonce_id, destinataire_id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [texte, setTexte] = useState('')
  const [annonce, setAnnonce] = useState(null)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    init()
  }, [annonce_id, destinataire_id])

  async function init() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { navigate('/login'); return }
    setUser(user)

    // Charger l'annonce concernée
    const { data: ann } = await supabase.from('annonces').select('titre').eq('id', annonce_id).single()
    setAnnonce(ann)

    // Charger les messages existants
    await fetchMessages(user.id)
    setLoading(false)

    // Écouter les nouveaux messages en temps réel
    const channel = supabase
      .channel('messages-' + annonce_id)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `annonce_id=eq.${annonce_id}`
      }, () => fetchMessages(user.id))
      .subscribe()

    return () => supabase.removeChannel(channel)
  }

  async function fetchMessages(userId) {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('annonce_id', annonce_id)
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
      annonce_id,
      expediteur_id: user.id,
      destinataire_id,
      contenu: texte.trim(),
    })

    if (!error) setTexte('')
    else alert('Erreur : ' + error.message)
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#888' }}>Chargement...</div>

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '12px', background: '#fff' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>←</button>
        <div>
          <div style={{ fontWeight: '500', fontSize: '14px' }}>{annonce?.titre || 'Discussion'}</div>
          <div style={{ fontSize: '12px', color: '#888' }}>À propos de cette annonce</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', background: '#f9f9f9' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#aaa', fontSize: '13px', marginTop: '40px' }}>
            Commencez la conversation !
          </div>
        )}
        {messages.map(msg => {
          const isMine = msg.expediteur_id === user?.id
          return (
            <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '75%', padding: '10px 14px', borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: isMine ? '#1D9E75' : '#fff',
                color: isMine ? '#fff' : '#222',
                fontSize: '14px', lineHeight: '1.4',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
              }}>
                {msg.contenu}
                <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '4px', textAlign: 'right' }}>
                  {new Date(msg.created_at).toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={envoyerMessage} style={{ padding: '12px 16px', borderTop: '1px solid #eee', display: 'flex', gap: '8px', background: '#fff' }}>
        <input
          value={texte}
          onChange={e => setTexte(e.target.value)}
          placeholder="Votre message..."
          style={{ flex: 1, padding: '10px 14px', borderRadius: '20px', border: '1px solid #ddd', fontSize: '14px', outline: 'none' }}
        />
        <button
          type="submit"
          style={{ background: '#1D9E75', color: '#fff', border: 'none', borderRadius: '20px', padding: '10px 18px', cursor: 'pointer', fontSize: '14px' }}
        >
          Envoyer
        </button>
      </form>
    </div>
  )
}