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
    <div className="dashboard-layout flex-col" style={{ display: 'flex' }}>
      <Header user={user} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <div className="spinner" />
      </div>
    </div>
  )

  return (
    <div className="dashboard-layout">
      <Header user={user} />
      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="dashboard-hero"
      >
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="dashboard-hero-container"
        >
          <motion.h1
            className="dashboard-title"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Réinventer le don, <span>ensemble.</span>
          </motion.h1>
          <motion.p
            className="dashboard-subtitle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
          >
            Zero Gachis vous aide à donner, partager ou trouver des objets près de chez vous,
            pour une planète <span className="primary-span">plus verte</span> et une vie <span>plus simple</span>.
          </motion.p>
          <div className="dashboard-hero-ctas">
            <motion.button
              whileHover={{ scale: 1.045 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/publier')}
              className="btn btn-primary"
            >
              + Déposer un objet
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/')}
              className="btn btn-outline"
            >
              Trouver un objet
            </motion.button>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button
              onClick={handleLogout}
              className="btn btn-outline btn-sm"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.6)' }}
            >
              Déconnexion
            </button>
          </div>
        </motion.div>
        <p className="dashboard-user-email">Connecté en tant que <span>{user?.email}</span></p>
      </motion.section>

      {/* STATS */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.9 }}
        className="stats-section"
      >
        <div className="stats-grid">
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.07)" }}
            className="stat-card"
          >
            <span className="stat-number">{annonces.length}</span>
            <span className="stat-label">Annonces publiées</span>
          </motion.div>
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.13)" }}
            className="stat-card"
          >
            <span className="stat-number">{stats.actives}</span>
            <span className="stat-label">En cours</span>
          </motion.div>
          <motion.div
            whileHover={{ y: -5, boxShadow: "0 8px 24px rgba(16,185,129,.06)" }}
            className="stat-card"
          >
            <span className="stat-number">{stats.donnees}</span>
            <span className="stat-label">Objets donnés</span>
          </motion.div>
        </div>
      </motion.section>

      {/* FEATURES */}
      <motion.section
        className="features-section"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.14, ease: 'easeInOut' }}
      >
        <h3 className="features-title">Pourquoi Zero Gachis&nbsp;?</h3>
        <div className="features-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.03 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.12 * i }}
            >
              <div className="feature-icon">{f.icon}</div>
              <h4 className="feature-title">{f.title}</h4>
              <p className="feature-desc">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* MES ANNONCES */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.55 }}
        className="listings-section"
      >
        <div className="listings-header">
          <h2 className="listings-title">Mes annonces</h2>
          <motion.button
            onClick={() => navigate('/publier')}
            className="btn btn-primary"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            + Nouvelle annonce
          </motion.button>
        </div>
        {annonces.length === 0 ? (
          <motion.div
            className="empty-state-card"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <div className="empty-state-icon" style={{ opacity: 0.2 }}>📭</div>
            <p className="empty-state-title">Aucune annonce pour l'instant</p>
            <p className="empty-state-subtitle" style={{ marginBottom: '1.5rem' }}>Publiez votre premier objet pour aider à réduire le gaspillage.</p>
            <button
              onClick={() => navigate('/publier')}
              className="btn btn-primary"
            >
              Publier maintenant
            </button>
          </motion.div>
        ) : (
          <motion.div
            className="listings-list"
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
                  className="listing-row group"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.35 }}
                >
                  <div className="listing-thumbnail-wrapper">
                    {annonce.image_url
                      ? <img src={annonce.image_url} alt={annonce.titre} className="listing-thumbnail" />
                      : <div className="listing-thumbnail-placeholder">📦</div>
                    }
                  </div>
                  <div className="listing-info">
                    <p className="listing-title">{annonce.titre}</p>
                    <p className="listing-meta">{annonce.categorie} · {new Date(annonce.created_at).toLocaleDateString('fr')}</p>
                  </div>
                  <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  <div className="listing-actions">
                    <button
                      onClick={() => navigate(`/annonce/${annonce.id}`)}
                      className="btn-action view"
                    >
                      Voir
                    </button>
                    <button
                      onClick={() => deleteAnnonce(annonce.id)}
                      className="btn-action delete"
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