import { Link } from "react-router-dom";
import { LogoMarque } from "../components/Logo";

// Affichée pour toute URL qui ne correspond à aucune route
export default function PageIntrouvable() {
  return (
    <section className="introuvable">
      <LogoMarque taille={64} />
      <span className="surtitre">Erreur 404</span>
      <h1>Ce cheval s'est égaré hors de la piste.</h1>
      <p>La page demandée n'existe pas ou a été déplacée.</p>
      <div className="actions">
        <Link to="/" className="btn">Retour à l'accueil</Link>
        <Link to="/programme" className="btn btn-gris">Voir le programme</Link>
      </div>
    </section>
  );
}
