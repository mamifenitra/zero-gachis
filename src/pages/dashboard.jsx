import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { motion } from 'framer-motion'
import Header from '../components/Header'
import Badge from '../components/Badge'

const STATUT_CONFIG = {
  actif:       { variant: 'success', label: 'Active' },
  donné:       { variant: 'gray',    label: 'Donnée' },
  disponible:  { variant: 'success', label: 'Disponible' },
  trouvé:      { variant: 'amber',   label: 'Trouvée' },
}

const features = [
  {
    icon: '🌱',
    title: 'Réduisez le gaspillage',
    desc: 'Donnez une seconde vie à vos objets inutilisés et agissez pour la planète.',
  },
  {
    icon: '🤝',
    title: 'Communauté engagée',
    desc: 'Rejoignez une communauté bienveillante et partagez dans la bonne humeur.',
  },
  {
    icon: '🚀',
    title: 'Simple & Rapide',
    desc: 'Publiez, donnez ou récupérez en quelques clics seulement.',
  },
];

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
    <div className="min-h-screen bg-[#fdfaf0] flex flex-col">
      <Header user={user} />
      <div className="flex items-center justify-center flex-1">
        <div className="animate-spin w-10 h-10 border-4 border-[#dbd7cc] border-t-[#10b981] rounded-full" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#fdfaf0]">
      <Header user={user} />
      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="max-w-4xl mx-auto px-4 sm:px-8 mt-6 sm:mt-12 mb-10 flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-white/60 backdrop-blur-sm shadow-xl rounded-3xl px-5 sm:px-12 py-10 sm:py-14 border border-[#ece7db] flex flex-col gap-6 items-center"
        >
          <motion.h1
            className="text-[2rem] md:text-4xl font-extrabold tracking-tight text-[#047857] mb-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Réinventer le don, <span className="text-[#10b981]">ensemble.</span>
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl text-[#111827] max-w-2xl mb-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
          >
            Zero Gachis vous aide à donner, partager ou trouver des objets près de chez vous,
            pour une planète <span className="font-medium text-[#10b981]">plus verte</span> et une vie <span className="font-medium text-[#047857]">plus simple</span>.
          </motion.p>
          <div className="flex flex-col sm:flex-row gap-4 mt-3">
            <motion.button
              whileHover={{ scale: 1.045 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/publier')}
              className="bg-[#10b981] hover:bg-[#047857] text-white text-lg font-semibold px-7 py-3 rounded-3xl shadow-md transition-all outline-none"
            >
              + Déposer un objet
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/annonces')}
              className="bg-[#fff] border-2 border-[#10b981] text-[#047857] font-semibold text-lg px-7 py-3 rounded-3xl shadow transition-all hover:bg-[#fdfaf0]"
            >
              Trouver un objet
            </motion.button>
          </div>
          <div className="mt-4">
            <button
              onClick={handleLogout}
              className="text-sm text-[#53544a] hover:text-[#047857] px-4 py-2 rounded-2xl border border-[#ece7db] bg-white/60 transition-all"
            >
              Déconnexion
            </button>
          </div>
        </motion.div>
        <p className="mt-6 text-[#8ca08d] text-sm md:text-base hidden sm:block">Connecté en tant que <span className="text-[#047857] font-medium">{user?.email}</span></p>
      </motion.section>

      {/* STATS */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.9 }}
        className="max-w-4xl mx-auto px-4 sm:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.07)" }}
            className="rounded-3xl bg-white/60 shadow backdrop-blur border border-[#ece7db] px-7 py-8 flex flex-col items-center"
          >
            <span className="text-3xl md:text-4xl font-bold text-[#047857]">{annonces.length}</span>
            <span className="text-md mt-2 text-[#4c755d]">Annonces publiées</span>
          </motion.div>
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.13)" }}
            className="rounded-3xl bg-white/60 shadow backdrop-blur border border-[#ece7db] px-7 py-8 flex flex-col items-center"
          >
            <span className="text-3xl md:text-4xl font-bold text-[#10b981]">{stats.actives}</span>
            <span className="text-md mt-2 text-[#4c755d]">En cours</span>
          </motion.div>
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.06)" }}
            className="rounded-3xl bg-white/60 shadow backdrop-blur border border-[#ece7db] px-7 py-8 flex flex-col items-center"
          >
            <span className="text-3xl md:text-4xl font-bold text-[#b9bdad]">{stats.donnees}</span>
            <span className="text-md mt-2 text-[#756e68]">Objets donnés</span>
          </motion.div>
        </div>
      </motion.section>

      {/* FEATURES */}
      <motion.section
        className="max-w-5xl mx-auto px-4 sm:px-8 mb-16"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.14, ease: 'easeInOut' }}
      >
        <h3 className="text-center text-2xl md:text-3xl font-bold mb-8 text-[#047857]" style={{fontFamily: 'var(--font-display)'}}>Pourquoi Zero Gachis&nbsp;?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="rounded-3xl bg-[#fff] shadow-lg hover:shadow-xl border border-[#f2ecde] px-7 py-8 flex flex-col items-center space-y-2 transition-all"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.12 * i }}
            >
              <div className="text-4xl mb-2">{f.icon}</div>
              <h4 className="text-lg font-semibold text-[#047857]">{f.title}</h4>
              <p className="text-sm text-[#433f3c]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* MES ANNONCES */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.55 }}
        className="max-w-4xl mx-auto px-4 sm:px-8 pb-16"
      >
        <div className="flex items-center justify-between mb-7">
          <h2 className="text-xl sm:text-2xl font-bold text-[#047857] tracking-tight" style={{fontFamily: 'var(--font-display)'}}>Mes annonces</h2>
          <motion.button
            onClick={() => navigate('/publier')}
            className="bg-[#10b981] hover:bg-[#047857] text-white font-semibold px-6 py-3 rounded-3xl text-base shadow transition-all"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            + Nouvelle annonce
          </motion.button>
        </div>
        {annonces.length === 0 ? (
          <motion.div
            className="text-center py-16 bg-white/60 rounded-3xl border border-dashed border-[#ece7db] shadow"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <div className="text-6xl mb-4 opacity-15">📭</div>
            <p className="text-[#7e968c] font-medium mb-1">Aucune annonce pour l'instant</p>
            <p className="text-[#b3bbb6] text-sm mb-7">Publiez votre premier objet pour aider à réduire le gaspillage.</p>
            <button
              onClick={() => navigate('/publier')}
              className="bg-[#10b981] hover:bg-[#047857] text-white font-semibold text-base px-7 py-2.5 rounded-3xl shadow transition-all"
            >
              Publier maintenant
            </button>
          </motion.div>
        ) : (
          <motion.div
            className="space-y-5"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.09,
                }
              }
            }}
          >
            {annonces.map((annonce, idx) => {
              const cfg = STATUT_CONFIG[annonce.statut] || { variant: 'gray', label: annonce.statut }
              return (
                <motion.div
                  key={annonce.id}
                  className="bg-white/80 rounded-3xl border border-[#ece7db] shadow-sm p-5 flex items-center gap-5 hover:shadow-md transition-all group"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.35 }}
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#fdfaf0] overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {annonce.image_url
                      ? <img src={annonce.image_url} alt={annonce.titre} className="w-full h-full object-cover rounded-2xl" />
                      : <div className="text-3xl opacity-20">📦</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-[#047857] truncate">{annonce.titre}</p>
                    <p className="text-xs text-[#7a857f] mt-0.5">{annonce.categorie} · {new Date(annonce.created_at).toLocaleDateString('fr')}</p>
                  </div>
                  <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => navigate(`/annonce/${annonce.id}`)}
                      className="text-xs text-[#047857] hover:text-[#10b981] px-3 py-1.5 rounded-xl hover:bg-[#f1fce7] transition-all border border-[#e0f6e5]"
                    >
                      Voir
                    </button>
                    <button
                      onClick={() => deleteAnnonce(annonce.id)}
                      className="text-xs text-red-500 hover:text-red-700 px-3 py-1.5 rounded-xl hover:bg-red-50 transition-all border border-[#ffebeb]"
                    >
                      Supprimer
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </motion.section>
    </div>
  )
}