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
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 mb-8 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          Retour
        </button>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            {annonce.image_url
              ? <img src={annonce.image_url} alt={annonce.titre} className="w-full rounded-2xl aspect-video object-cover border border-stone-200 shadow-sm" />
              : <div className="w-full aspect-video bg-stone-100 rounded-2xl flex items-center justify-center border border-stone-200">
                  <span className="text-6xl opacity-20">{CAT_ICONS[annonce.categorie] || '📦'}</span>
                </div>
            }
            {annonce.description && (
              <div className="bg-white rounded-xl border border-stone-200 p-6">
                <h3 className="text-sm font-semibold text-stone-800 mb-3">Description</h3>
                <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-wrap">{annonce.description}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-stone-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                  isAvailable ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-stone-100 text-stone-500 border border-stone-200'
                }`}>
                  {isAvailable && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block"></span>}
                  {isAvailable ? 'Disponible' : 'Déjà donné'}
                </span>
                <span className="text-xs text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full border border-stone-200">
                  {CAT_ICONS[annonce.categorie]} {annonce.categorie}
                </span>
              </div>
              <h1 className="text-xl text-stone-900 mb-4 leading-snug" style={{fontFamily: 'var(--font-display)', fontWeight: 400}}>
                {annonce.titre}
              </h1>
              <p className="text-xs text-stone-400 mb-6">
                Publié le {new Date(annonce.created_at).toLocaleDateString('fr', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              {isAvailable
                ? <button onClick={contacter} className="w-full bg-green-600 hover:bg-green-700 text-white font-medium text-sm py-3 rounded-lg transition-all">
                    Contacter le donateur
                  </button>
                : <div className="bg-stone-50 rounded-lg p-4 text-center border border-stone-200">
                    <p className="text-sm text-stone-500">Cet objet a déjà trouvé preneur</p>
                    <button onClick={() => navigate('/')} className="text-xs text-green-700 hover:underline mt-2 inline-block">
                      Voir d'autres annonces →
                    </button>
                  </div>
              }
            </div>
            <div className="bg-green-50 rounded-xl border border-green-100 p-4">
              <p className="text-xs text-green-800 font-medium mb-1">💡 Bon à savoir</p>
              <p className="text-xs text-green-700 leading-relaxed">
                En contactant le donateur, vous participez à réduire le gaspillage. Merci pour votre engagement !
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}