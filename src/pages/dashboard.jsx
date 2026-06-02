import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import Button from '../components/Button'
import Badge from '../components/Badge'
import Card from '../components/Card'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [annonces, setAnnonces] = useState([])
  const [stats, setStats] = useState({ actives: 0, donnees: 0, trouvees: 0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  async function checkAuth() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/login')
      return
    }
    setUser(user)
    fetchAnnonces(user.id)
  }

  async function fetchAnnonces(userId) {
    const { data } = await supabase
      .from('annonces')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (data) {
      setAnnonces(data)
      setStats({
        actives: data.filter(a => a.statut === 'actif').length,
        donnees: data.filter(a => a.statut === 'donné').length,
        trouvees: data.filter(a => a.statut === 'trouvé').length
      })
    }
    setLoading(false)
  }

  async function deleteAnnonce(id) {
    if (confirm('Êtes-vous sûr ?')) {
      await supabase.from('annonces').delete().eq('id', id)
      setAnnonces(annonces.filter(a => a.id !== id))
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50">
        <Header user={user} />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="text-8xl animate-bounce-light mb-6">📊</div>
            <p className="text-2xl font-bold text-gray-600">Chargement de votre tableau de bord...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-primary-50 to-accent-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-40 right-20 w-80 h-80 bg-primary-400 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-40 left-20 w-80 h-80 bg-accent-400 rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '0.5s' }}></div>
      </div>

      <Header user={user} />

      {/* Profile Header */}
      <div className="relative backdrop-blur-sm bg-gradient-to-r from-primary-600/90 via-teal-500/90 to-accent-600/90 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-8 animate-fadeInUp">
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 bg-gradient-to-br from-accent-300 to-primary-400 rounded-full shadow-2xl flex items-center justify-center text-5xl border-4 border-white">
                👤
              </div>
              <div>
                <h1 className="text-4xl font-black text-white drop-shadow-lg mb-2">
                  Bienvenue, {user?.email?.split('@')[0]} ! 🎉
                </h1>
                <p className="text-lg text-white/90 font-semibold drop-shadow-md">
                  Vous êtes un champion de l'anti-gaspillage 💚
                </p>
              </div>
            </div>
            <Button 
              onClick={handleLogout}
              variant="outline"
              className="text-white border-white hover:bg-white/10"
            >
              🚪 Se déconnecter
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: '📢', label: 'Actives', value: stats.actives, color: 'from-blue-400 to-blue-600', delay: '0.1s' },
              { icon: '✅', label: 'Données', value: stats.donnees, color: 'from-green-400 to-green-600', delay: '0.2s' },
              { icon: '🎯', label: 'Trouvées', value: stats.trouvees, color: 'from-purple-400 to-purple-600', delay: '0.3s' }
            ].map((stat, idx) => (
              <div 
                key={idx}
                className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-500 animate-fadeInUp"
                style={{ animationDelay: stat.delay }}
              >
                <div className="text-5xl mb-3">{stat.icon}</div>
                <p className="text-white/80 font-semibold mb-2">{stat.label}</p>
                <p className={`text-4xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {annonces.length === 0 ? (
          <div className="text-center py-24 bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg border-2 border-dashed border-gray-300 animate-fadeInUp">
            <p className="text-6xl mb-6 animate-bounce-light">📭</p>
            <p className="text-3xl font-black text-gray-700 mb-4">Pas d'annonces encore</p>
            <p className="text-lg text-gray-600 mb-8">Lancez-vous et publiez votre première annonce !</p>
            <Button 
              onClick={() => navigate('/publier')} 
              variant="secondary"
              className="px-12 py-4 text-lg"
            >
              ✨ Créer une annonce
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-12 animate-fadeInUp">
              <h2 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                🎁 Vos annonces
              </h2>
              <Button onClick={() => navigate('/publier')} variant="secondary" size="lg">
                ➕ Nouvelle annonce
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {annonces.map((annonce, idx) => (
                <Card 
                  key={annonce.id}
                  className="animate-fadeInUp overflow-hidden group hover:shadow-2xl transition-all duration-500"
                  style={{ animationDelay: `${0.05 * idx}s` }}
                >
                  {/* Image */}
                  {annonce.image_url && (
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={annonce.image_url} 
                        alt={annonce.titre}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-6 flex flex-col gap-4">
                    <div>
                      <div className="flex justify-between items-start gap-3 mb-3">
                        <h3 className="text-xl font-black text-gray-800 line-clamp-2 group-hover:text-primary-600 transition-colors duration-500">
                          {annonce.titre}
                        </h3>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                        {annonce.description}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <Badge 
                      variant={
                        annonce.statut === 'actif' ? 'success' : 
                        annonce.statut === 'donné' ? 'warning' : 
                        'info'
                      }
                      className="w-fit animate-glow-pulse"
                    >
                      {annonce.statut === 'actif' ? '📢' : annonce.statut === 'donné' ? '✅' : '🎯'} {annonce.statut}
                    </Badge>

                    {/* Category */}
                    <Badge variant="outline" className="w-fit">
                      {annonce.categorie}
                    </Badge>

                    {/* Buttons */}
                    <div className="flex gap-3 mt-auto pt-4 border-t border-gray-200">
                      <Button 
                        onClick={() => navigate(`/annonce/${annonce.id}`)}
                        variant="primary"
                        size="sm"
                        className="flex-1"
                      >
                        👁️ Voir
                      </Button>
                      <Button 
                        onClick={() => deleteAnnonce(annonce.id)}
                        variant="outline"
                        size="sm"
                        className="flex-1 hover:bg-red-100 transition-colors duration-300"
                      >
                        🗑️ Supprimer
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-8 right-8 animate-bounce-light">
        <Button 
          onClick={() => navigate('/publier')}
          className="px-8 py-4 text-lg shadow-2xl hover:shadow-2xl"
          variant="secondary"
        >
          ✨ Publier maintenant
        </Button>
      </div>
    </div>
  )
}