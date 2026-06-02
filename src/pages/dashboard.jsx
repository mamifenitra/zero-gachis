import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mesAnnonces, setMesAnnonces] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { navigate('/login'); return }
      setUser(user)
      supabase.from('annonces')
        .select('*').eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setMesAnnonces(data || [])
          setLoading(false)
        })
    })
  }, [navigate])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const handleStatutChange = async (id, newStatut) => {
    await supabase.from('annonces').update({ statut: newStatut }).eq('id', id)
    setMesAnnonces(prev => prev.map(x => x.id === id ? {...x, statut: newStatut} : x))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
      <Header user={user} />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* User Info */}
        <div className="flex justify-between items-center mb-12">
          <div className="flex-1">
            <h1 className="text-5xl font-black text-gray-800 mb-2">👋 Mon espace</h1>
            <p className="text-xl text-gray-600 font-semibold">{user?.email}</p>
          </div>
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="text-lg"
          >
            🚪 Se déconnecter
          </Button>
        </div>

        {/* Mes annonces */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-black text-gray-800">
              📋 Mes annonces 
              <span className="ml-4 inline-block bg-gradient-to-r from-primary-500 to-teal-500 text-white px-6 py-2 rounded-full text-2xl font-black shadow-lg">
                {mesAnnonces.length}
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block text-6xl animate-bounce mb-4">⏳</div>
              <p className="text-2xl font-bold text-gray-600">Chargement de vos annonces...</p>
            </div>
          ) : mesAnnonces.length === 0 ? (
            <Card className="text-center py-16 bg-gradient-to-br from-primary-50 to-teal-50 border-2 border-primary-200">
              <p className="text-3xl mb-4">📭</p>
              <p className="text-2xl font-bold text-gray-700 mb-4">Vous n'avez pas encore d'annonces</p>
              <p className="text-gray-600 mb-6 text-lg">Partagez vos objets et aidez la communauté !</p>
              <Button size="lg" onClick={() => navigate('/publier')} className="font-black">
                🌱 Créer une annonce
              </Button>
            </Card>
          ) : (
            <div className="grid gap-6">
              {mesAnnonces.map((a, idx) => (
                <Card key={a.id} className="p-8 border-2 border-gray-200 hover:border-primary-400 transition duration-300">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-3">
                        <span className="text-3xl">{idx === 0 ? '🏆' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '📌'}</span>
                        <div className="flex-1">
                          <h3 className="font-black text-2xl text-gray-800 mb-2">{a.titre}</h3>
                          <p className="text-gray-600 line-clamp-2">{a.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 items-center flex-wrap mt-4">
                        <Badge 
                          variant={a.statut === 'disponible' ? 'green' : 'gray'}
                          className="font-bold text-base"
                        >
                          {a.statut === 'disponible' ? '✅ Disponible' : '✓ Donné'}
                        </Badge>
                        {a.image_url && (
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">📷 Image</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-3 ml-auto">
                      {a.statut === 'disponible' && (
                        <Button 
                          size="md"
                          variant="secondary"
                          onClick={() => handleStatutChange(a.id, 'donné')}
                          className="font-black whitespace-nowrap"
                        >
                          ✨ Marquer comme donné
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Action button */}
        <div className="sticky bottom-8 flex justify-center">
          <Button 
            size="lg"
            onClick={() => navigate('/publier')}
            className="shadow-2xl font-black text-xl px-8"
          >
            🌱 Publier une nouvelle annonce
          </Button>
        </div>
      </div>
    </div>
  )
}