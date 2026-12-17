import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function Cgu() {
  return (
    <div className="legal-layout">
      <Header />
      <main className="legal-container container">
        <div className="legal-card">
          <h1 className="legal-title">Conditions générales d'utilisation (CGU)</h1>
          <p className="legal-meta">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <h2 className="legal-section-title">1. Objet</h2>
          <p>Les présentes conditions générales d'utilisation définissent les règles d'accès et d'utilisation de la plateforme Zéro Gâchis.</p>

          <h2 className="legal-section-title">2. Acceptation</h2>
          <p>En accédant au site, vous acceptez sans réserve les présentes CGU.</p>

          <h2 className="legal-section-title">3. Utilisation des annonces</h2>
          <p>Les annonces sont publiées sous la responsabilité de leurs auteurs. L'objet donné doit être offert gratuitement.</p>

          <h2 className="legal-section-title">4. Comportement des utilisateurs</h2>
          <p>Tout comportement abusif, frauduleux ou illégal peut entraîner la suspension du compte.</p>

          <h2 className="legal-section-title">5. Modification des CGU</h2>
          <p>Nous nous réservons le droit de modifier les présentes conditions à tout moment.</p>

          <Link to="/" className="legal-back-btn">← Retour à l'accueil</Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}