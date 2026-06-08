import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import Header from '../components/Header'
import Badge from '../components/Badge'

const STATUT_CONFIG = {
  actif:       { variant: 'success', label: 'Active' },
  donné:       { variant: 'gray',    label: 'Donnée' },
  disponible:  { variant: 'success', label: 'Disponible' },
  trouvé:      { variant: 'amber',   label: 'Trouvée' },
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [annonces, setAnnonces] = useState([])
  const [stats, setStats] = useState({ actives: 0, donnees: 0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { checkAuth() }, [])

  async function checkAuth() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { navigate('/login'); return }
    setUser(user)
    fetchAnnonces(user.id)
  }

  async function fetchAnnonces(userId) {
    const { data } = await supabase
      .from('annonces').select('*').eq('user_id', userId).order('created_at', { ascending: false })
    if (data) {
      setAnnonces(data)
      setStats({
        actives: data.filter(a => a.statut === 'actif' || a.statut === 'disponible').length,
        donnees: data.filter(a => a.statut === 'donné').length,
      })
    }
    setLoading(false)
  }

  async function deleteAnnonce(id) {
    if (!confirm('Supprimer cette annonce ?')) return
    await supabase.from('annonces').delete().eq('id', id)
    setAnnonces(annonces.filter(a => a.id !== id))
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (loading) return (
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-6 h-6 border-2 border-stone-300 border-t-green-600 rounded-full" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-stone-50">
      <Header user={user} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl text-stone-900 mb-0.5" style={{fontFamily: 'var(--font-display)', fontWeight: 400}}>Mon espace</h1>
            <p className="text-sm text-stone-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-stone-500 hover:text-stone-800 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-all border border-stone-200"
          >
            Déconnexion
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <p className="text-2xl font-light text-stone-900 mb-0.5">{annonces.length}</p>
            <p className="text-xs text-stone-500">Annonces publiées</p>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <p className="text-2xl font-light text-green-700 mb-0.5">{stats.actives}</p>
            <p className="text-xs text-stone-500">En cours</p>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <p className="text-2xl font-light text-stone-400 mb-0.5">{stats.donnees}</p>
            <p className="text-xs text-stone-500">Objets donnés</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-stone-800">Vos annonces</h2>
          <button
            onClick={() => navigate('/publier')}
            className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all font-medium"
          >
            + Nouvelle annonce
          </button>
        </div>

        {annonces.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-stone-200 border-dashed">
            <div className="text-5xl mb-4 opacity-20">📭</div>
            <p className="text-stone-600 font-medium mb-1">Aucune annonce pour l'instant</p>
            <p className="text-stone-400 text-sm mb-6">Publiez votre premier objet gratuitement</p>
            <button
              onClick={() => navigate('/publier')}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-all"
            >
              Publier maintenant
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {annonces.map(annonce => {
              const cfg = STATUT_CONFIG[annonce.statut] || { variant: 'gray', label: annonce.statut }
              return (
                <div key={annonce.id} className="bg-white rounded-xl border border-stone-200 p-4 flex items-center gap-4 hover:border-stone-300 transition-all group">
                  <div className="w-16 h-16 rounded-lg bg-stone-100 overflow-hidden flex-shrink-0">
                    {annonce.image_url
                      ? <img src={annonce.image_url} alt={annonce.titre} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-2xl opacity-30">📦</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">{annonce.titre}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{annonce.categorie} · {new Date(annonce.created_at).toLocaleDateString('fr')}</p>
                  </div>
                  <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => navigate(`/annonce/${annonce.id}`)}
                      className="text-xs text-stone-600 hover:text-stone-900 px-2.5 py-1.5 rounded-md hover:bg-stone-100 transition-all border border-stone-200"
                    >
                      Voir
                    </button>
                    <button
                      onClick={() => deleteAnnonce(annonce.id)}
                      className="text-xs text-red-500 hover:text-red-700 px-2.5 py-1.5 rounded-md hover:bg-red-50 transition-all border border-stone-200"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}