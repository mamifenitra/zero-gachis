import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Badge from '../components/Badge';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { STATUT, STATUT_CONFIG, isAvailable } from '../constants';

export default function Profile() {
  const { user } = useAuth();
  const [annonces, setAnnonces] = useState([]);
  const [stats, setStats] = useState({ total: 0, actives: 0, donnees: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    async function fetchProfile() {
      const { data } = await supabase
        .from('annonces')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setAnnonces(data);
        setStats({
          total: data.length,
          actives: data.filter((a) => isAvailable(a.statut)).length,
          donnees: data.filter((a) => a.statut === STATUT.DONNE).length,
        });
      }
      setLoading(false);
    }

    fetchProfile();
  }, [user]);

  async function markAsDonne(id) {
    if (!confirm('Marquer cet objet comme donné ?')) return;
    const { error } = await supabase.from('annonces').update({ statut: STATUT.DONNE }).eq('id', id);
    if (error) return;
    setAnnonces((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, statut: STATUT.DONNE } : a));
      setStats({
        total: updated.length,
        actives: updated.filter((a) => isAvailable(a.statut)).length,
        donnees: updated.filter((a) => a.statut === STATUT.DONNE).length,
      });
      return updated;
    });
  }

  async function deleteAnnonce(id) {
    if (!confirm('Supprimer cette annonce ?')) return;
    await supabase.from('annonces').delete().eq('id', id);
    setAnnonces((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      setStats({
        total: updated.length,
        actives: updated.filter((a) => isAvailable(a.statut)).length,
        donnees: updated.filter((a) => a.statut === STATUT.DONNE).length,
      });
      return updated;
    });
  }

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
    : 'Inconnu';

  if (loading) return <LoadingSpinner fullPage withHeader />;

  return (
    <div className="profile-layout">
      <Header />

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="profile-hero"
      >
        <div className="profile-header-card">
          <div className="profile-avatar">{user?.email?.charAt(0).toUpperCase() || 'U'}</div>
          <div className="profile-info">
            <h1 className="profile-name">{user?.email || 'Utilisateur'}</h1>
            <p className="profile-email">{user?.email}</p>
            <p className="profile-member">Membre depuis {memberSince}</p>
          </div>
          <div className="profile-actions">
            <Button onClick={() => navigate('/publier')}>+ Publier une annonce</Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Tableau de bord
            </Button>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="profile-stats"
      >
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Annonces publiées</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.actives}</span>
            <span className="stat-label">En cours</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.donnees}</span>
            <span className="stat-label">Objets donnés</span>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="profile-listings"
      >
        <div className="listings-header">
          <h2 className="listings-title">Mes annonces</h2>
        </div>

        {annonces.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-state-icon">📭</div>
            <p className="empty-state-title">Aucune annonce pour l’instant</p>
            <p className="empty-state-subtitle">
              Publiez votre premier objet pour aider à réduire le gaspillage.
            </p>
            <Button onClick={() => navigate('/publier')}>Publier maintenant</Button>
          </div>
        ) : (
          <div className="listings-list">
            {annonces.map((annonce, idx) => {
              const cfg = STATUT_CONFIG[annonce.statut] || {
                variant: 'gray',
                label: annonce.statut,
              };
              return (
                <motion.div
                  key={annonce.id}
                  className="listing-row"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.35 }}
                >
                  <div className="listing-thumbnail-wrapper">
                    {annonce.image_url ? (
                      <img
                        src={annonce.image_url}
                        alt={annonce.titre}
                        className="listing-thumbnail"
                      />
                    ) : (
                      <div className="listing-thumbnail-placeholder">📦</div>
                    )}
                  </div>
                  <div className="listing-info">
                    <p className="listing-title">{annonce.titre}</p>
                    <p className="listing-meta">
                      {annonce.categorie} · {new Date(annonce.created_at).toLocaleDateString('fr')}
                    </p>
                  </div>
                  <Badge variant={cfg.variant}>{cfg.label}</Badge>
                  <div className="listing-actions">
                    <button
                      type="button"
                      onClick={() => navigate(`/annonce/${annonce.id}`)}
                      className="btn-action view"
                    >
                      Voir
                    </button>
                    {isAvailable(annonce.statut) && (
                      <button
                        type="button"
                        onClick={() => markAsDonne(annonce.id)}
                        className="btn-action donate"
                      >
                        Donné
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAnnonce(annonce.id)}
                      className="btn-action delete"
                    >
                      Supprimer
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>
    </div>
  );
}
