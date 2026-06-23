import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { useAuth } from '../hooks/useAuth'
import { motion } from 'framer-motion'
import Header from '../components/Header'
import Badge from '../components/Badge'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'
import { STATUT, STATUT_CONFIG, isAvailable } from '../constants'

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
    title: 'Simple & rapide',
    desc: 'Publiez, donnez ou récupérez en quelques clics seulement.',
  },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [annonces, setAnnonces] = useState([])
  const [stats, setStats] = useState({ actives: 0, donnees: 0 })
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return

    async function fetchAnnonces() {
      const { data } = await supabase
        .from('annonces')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        setAnnonces(data)
        setStats({
          actives: data.filter(a => isAvailable(a.statut)).length,
          donnees: data.filter(a => a.statut === STATUT.DONNE).length,
        })
      }
      setLoading(false)
    }

    fetchAnnonces()
  }, [user])

  async function markAsDonne(id) {
    if (!confirm('Marquer cet objet comme donné ?')) return
    const { error } = await supabase
      .from('annonces')
      .update({ statut: STATUT.DONNE })
      .eq('id', id)
    if (error) return
    setAnnonces(prev => {
      const updated = prev.map(a => a.id === id ? { ...a, statut: STATUT.DONNE } : a)
      setStats({
        actives: updated.filter(a => isAvailable(a.statut)).length,
        donnees: updated.filter(a => a.statut === STATUT.DONNE).length,
      })
      return updated
    })
  }

  async function deleteAnnonce(id) {
    if (!confirm('Supprimer cette annonce ?')) return
    await supabase.from('annonces').delete().eq('id', id)
    setAnnonces(prev => {
      const updated = prev.filter(a => a.id !== id)
      setStats({
        actives: updated.filter(a => isAvailable(a.statut)).length,
        donnees: updated.filter(a => a.statut === STATUT.DONNE).length,
      })
      return updated
    })
  }

  if (loading) return <LoadingSpinner fullPage withHeader />

  return (
    <div className="dashboard-layout">
      <Header />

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
            Zéro Gâchis vous aide à donner, partager ou trouver des objets près de chez vous,
            pour une planète <span className="primary-span">plus verte</span> et une vie <span>plus simple</span>.
          </motion.p>
          <div className="dashboard-hero-ctas">
            <Button onClick={() => navigate('/publier')}>+ Déposer un objet</Button>
            <Button variant="outline" onClick={() => navigate('/')}>Trouver un objet</Button>
          </div>
        </motion.div>
        <p className="dashboard-user-email">Connecté en tant que <span>{user?.email}</span></p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.9 }}
        className="stats-section"
      >
        <div className="stats-grid">
          <motion.div whileHover={{ y: -5 }} className="stat-card">
            <span className="stat-number">{annonces.length}</span>
            <span className="stat-label">Annonces publiées</span>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="stat-card">
            <span className="stat-number">{stats.actives}</span>
            <span className="stat-label">En cours</span>
          </motion.div>
          <motion.div whileHover={{ y: -5 }} className="stat-card">
            <span className="stat-number">{stats.donnees}</span>
            <span className="stat-label">Objets donnés</span>
          </motion.div>
        </div>
      </motion.section>

      <motion.section
        className="features-section"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.14, ease: 'easeInOut' }}
      >
        <h3 className="features-title">Pourquoi Zéro Gâchis&nbsp;?</h3>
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

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.55 }}
        className="listings-section"
      >
        <div className="listings-header">
          <h2 className="listings-title">Mes annonces</h2>
          <Button onClick={() => navigate('/publier')}>+ Nouvelle annonce</Button>
        </div>

        {annonces.length === 0 ? (
          <motion.div
            className="empty-state-card"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <div className="empty-state-icon">📭</div>
            <p className="empty-state-title">Aucune annonce pour l&apos;instant</p>
            <p className="empty-state-subtitle">Publiez votre premier objet pour aider à réduire le gaspillage.</p>
            <Button onClick={() => navigate('/publier')}>Publier maintenant</Button>
          </motion.div>
        ) : (
          <div className="listings-list">
            {annonces.map((annonce, idx) => {
              const cfg = STATUT_CONFIG[annonce.statut] || { variant: 'gray', label: annonce.statut }
              return (
                <motion.div
                  key={annonce.id}
                  className="listing-row"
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
                    <p className="listing-meta">
                      {annonce.categorie} · {new Date(annonce.created_at).toLocaleDateString('fr')}
                    </p>
                  </div>
                  <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  <div className="listing-actions">
                    <button type="button" onClick={() => navigate(`/annonce/${annonce.id}`)} className="btn-action view">
                      Voir
                    </button>
                    {isAvailable(annonce.statut) && (
                      <button type="button" onClick={() => markAsDonne(annonce.id)} className="btn-action donate">
                        Donné
                      </button>
                    )}
                    <button type="button" onClick={() => deleteAnnonce(annonce.id)} className="btn-action delete">
                      Supprimer
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.section>
    </div>
  )
}
