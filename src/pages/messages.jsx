import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Messages() {
  const { annonce_id, destinataire_id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState('');
  const [annonce, setAnnonce] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [newMessageNotify, setNewMessageNotify] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    let channel;

    async function fetchMessages() {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('annonce_id', annonce_id)
        .or(`expediteur_id.eq.${user.id},destinataire_id.eq.${user.id}`)
        .order('created_at', { ascending: true });

      if (data) {
        setMessages(data);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      }

      // Marquer comme lu les messages reçus
      const nonLus = data?.filter((m) => m.destinataire_id === user.id && !m.lu) || [];
      if (nonLus.length > 0) {
        supabase
          .from('messages')
          .update({ lu: true })
          .eq('annonce_id', annonce_id)
          .eq('destinataire_id', user.id)
          .eq('lu', false);
      }
    }

    async function init() {
      const { data: ann } = await supabase
        .from('annonces')
        .select('titre')
        .eq('id', annonce_id)
        .single();
      setAnnonce(ann);
      await fetchMessages();
      setLoading(false);

      channel = supabase
        .channel(`messages-${annonce_id}-${user.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `annonce_id=eq.${annonce_id}`,
          },
          (payload) => {
            const newMsg = payload.new;
            if (newMsg && newMsg.expediteur_id !== user.id) {
              setNewMessageNotify(true);
              setTimeout(() => setNewMessageNotify(false), 4000);
            }
            fetchMessages();
          }
        )
        .subscribe();
    }

    init();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [annonce_id, destinataire_id, user]);

  async function envoyerMessage(e) {
    e.preventDefault();
    if (!texte.trim() || !user || sending) return;
    setSending(true);
    const { error } = await supabase.from('messages').insert({
      annonce_id,
      expediteur_id: user.id,
      destinataire_id,
      contenu: texte.trim(),
    });
    if (!error) setTexte('');
    setSending(false);
  }

  if (loading) {
    return (
      <div className="chat-layout chat-loading">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="chat-layout">
      {newMessageNotify && <div className="new-message-notify">Nouveau message reçu</div>}
      <div className="chat-header">
        <button
          type="button"
          onClick={() => navigate('/messages')}
          className="chat-back-btn"
          aria-label="Retour aux conversations"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div className="chat-header-info">
          <p className="chat-header-title">{annonce?.titre || 'Discussion'}</p>
          <p className="chat-header-subtitle">À propos de cette annonce</p>
        </div>
      </div>

      <div className="chat-messages-container">
        {messages.length === 0 && (
          <div className="chat-empty-state">
            <div className="chat-empty-content">
              <div className="chat-empty-icon">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="chat-empty-title">Démarrez la conversation</p>
              <p className="chat-empty-subtitle">
                Présentez-vous et convenez d&apos;un rendez-vous
              </p>
            </div>
          </div>
        )}
        {messages.map((msg) => {
          const isMine = msg.expediteur_id === user?.id;
          return (
            <div key={msg.id} className={`chat-message-row ${isMine ? 'mine' : 'other'}`}>
              <div className="chat-bubble">
                {msg.contenu}
                <div className="chat-message-time">
                  {new Date(msg.created_at).toLocaleTimeString('fr', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={envoyerMessage} className="chat-input-form">
        <input
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          placeholder="Votre message…"
          className="chat-text-input"
          aria-label="Votre message"
        />
        <button
          type="submit"
          disabled={!texte.trim() || sending}
          className="chat-submit-btn"
          aria-label="Envoyer"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
        </button>
      </form>
    </div>
  );
}
