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
    <div className="min-h-screen bg-stone-50 flex items-center justify-center">
      <div className="animate-spin w-6 h-6 border-2 border-stone-300 border-t-green-600 rounded-full" />
    </div>
  )

  return (
    <div className="flex flex-col h-screen bg-stone-50 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-stone-100 transition-colors text-stone-500">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-stone-900 truncate">{annonce?.titre || 'Discussion'}</p>
          <p className="text-xs text-stone-400">À propos de cette annonce</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-stone-400">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="text-sm text-stone-500 font-medium">Démarrez la conversation</p>
              <p className="text-xs text-stone-400 mt-1">Présentez-vous et convenez d'un rendez-vous</p>
            </div>
          </div>
        )}
        {messages.map(msg => {
          const isMine = msg.expediteur_id === user?.id
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                isMine ? 'bg-green-600 text-white rounded-br-sm' : 'bg-white text-stone-800 border border-stone-200 rounded-bl-sm shadow-sm'
              }`}>
                {msg.contenu}
                <div className={`text-[10px] mt-1 ${isMine ? 'text-green-200' : 'text-stone-400'} text-right`}>
                  {new Date(msg.created_at).toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={envoyerMessage} className="flex-shrink-0 bg-white border-t border-stone-200 px-4 py-3 flex items-center gap-3">
        <input
          value={texte} onChange={e => setTexte(e.target.value)}
          placeholder="Votre message…"
          className="flex-1 px-4 py-2.5 text-sm bg-stone-100 rounded-xl border-none outline-none focus:ring-2 focus:ring-green-200 transition-all placeholder-stone-400"
        />
        <button type="submit" disabled={!texte.trim()}
          className="w-10 h-10 flex items-center justify-center bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all flex-shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>
          </svg>
        </button>
      </form>
    </div>
  )
}