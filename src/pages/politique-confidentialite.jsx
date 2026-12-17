import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function PolitiqueConfidentialite() {
  return (
    <div className="legal-layout">
      <Header />
      <main className="legal-container container">
        <div className="legal-card">
          <h1 className="legal-title">Politique de confidentialité</h1>
          <p className="legal-meta">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <h2 className="legal-section-title">1. Données collectées</h2>
          <p>Nous collectons votre adresse email et votre mot de passe lors de l'inscription, ainsi que votre position géographique lorsque vous publiez une annonce (avec votre consentement).</p>

          <h2 className="legal-section-title">2. Utilisation des données</h2>
          <p>Vos données sont utilisées pour authentifier votre compte, gérer vos annonces et vous permettre d'échanger avec d'autres utilisateurs.</p>

          <h2 className="legal-section-title">3. Hébergement</h2>
          <p>Les données sont stockées sur <strong>Supabase</strong>, conformément au RGPD.</p>

          <h2 className="legal-section-title">4. Vos droits</h2>
          <p>Vous disposez d'un droit d'accès, de rectification et de suppression de vos données personnelles. Vous pouvez demander la suppression de votre compte depuis votre espace personnel.</p>

          <Link to="/" className="legal-back-btn">← Retour à l'accueil</Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}