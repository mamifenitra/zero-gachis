import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Card from '../components/Card'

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
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="inline-block text-6xl animate-bounce mb-4">📦</div>
        <p className="text-2xl font-bold text-gray-600">Chargement de l'annonce...</p>
      </div>
    </div>
  )
  
  if (!annonce) return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <p className="text-2xl font-bold text-gray-600 mb-6">Annonce introuvable.</p>
        <Button onClick={() => navigate('/')} size="lg">🏠 Retour à l'accueil</Button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back button */}
        <button 
          onClick={() => navigate(-1)} 
          className="text-primary-600 hover:text-primary-700 mb-8 font-bold text-lg transition hover:scale-110"
        >
          ← Retour
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Image */}
          <div className="lg:col-span-2">
            {annonce.image_url
              ? <img 
                  src={annonce.image_url} 
                  alt={annonce.titre} 
                  className="w-full rounded-2xl max-h-96 object-cover shadow-2xl border-4 border-white"
                />
              : <div className="w-full h-96 bg-gradient-to-br from-gray-200 to-gray-400 rounded-2xl flex items-center justify-center text-8xl shadow-2xl border-4 border-white">
                  📦
                </div>
            }

            {/* Description */}
            {annonce.description && (
              <Card className="mt-8 p-8 bg-gradient-to-br from-primary-50 to-teal-50 border-2 border-primary-200">
                <h3 className="text-2xl font-black text-gray-800 mb-4">📝 Description</h3>
                <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {annonce.description}
                </p>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div>
            {/* Header */}
            <Card className="p-8 mb-8 border-2 border-primary-200 shadow-2xl">
              <h1 className="text-3xl font-black text-gray-800 mb-4">{annonce.titre}</h1>
              
              <div className="flex gap-2 items-center mb-6 flex-wrap">
                <Badge variant="green" className="font-bold text-lg">📦 {annonce.categorie}</Badge>
                <Badge 
                  variant={annonce.statut === 'disponible' ? 'green' : 'gray'}
                  className="font-bold text-lg"
                >
                  {annonce.statut === 'disponible' ? '✅ Disponible' : '✓ Donné'}
                </Badge>
              </div>

              <p className="text-sm text-gray-600 font-semibold">
                📅 {new Date(annonce.created_at).toLocaleDateString('fr', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </Card>

            {/* CTA */}
            {annonce.statut === 'disponible' && (
              <Button
                onClick={contacter}
                size="lg"
                className="w-full font-black text-xl mb-6 shadow-2xl"
              >
                💬 Contacter
              </Button>
            )}

            {annonce.statut !== 'disponible' && (
              <Card className="text-center py-12 bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-gray-300 shadow-lg">
                <p className="text-3xl mb-3">✨</p>
                <p className="text-lg font-black text-gray-700">
                  Cet objet a trouvé preneur !
                </p>
                <p className="text-sm text-gray-600 mt-2 font-semibold">Bravo au nouveau propriétaire ! 🎉</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}