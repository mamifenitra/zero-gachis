import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function MentionsLegales() {
  return (
    <div className="legal-layout">
      <Header />
      <main className="legal-container container">
        <div className="legal-card">
          <h1 className="legal-title">Mentions légales</h1>
          <p className="legal-meta">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <h2 className="legal-section-title">1. Éditeur du site</h2>
          <p>Le site Zéro Gâchis est édité à titre personnel.</p>

          <h2 className="legal-section-title">2. Hébergement</h2>
          <p>Le site est hébergé sur les services de <strong>Supabase</strong> et <strong>Vercel</strong>.</p>

          <h2 className="legal-section-title">3. Contact</h2>
          <p>Pour toute question, vous pouvez nous contacter via le formulaire de contact ou par email à l'adresse indiquée sur le site.</p>

          <h2 className="legal-section-title">4. Responsabilité</h2>
          <p>L'éditeur ne saurait être tenu responsable des échanges entre utilisateurs, ni du contenu des annonces publiées.</p>

          <Link to="/" className="legal-back-btn">← Retour à l'accueil</Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}