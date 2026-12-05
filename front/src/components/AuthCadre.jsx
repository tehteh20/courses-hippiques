import { Link } from "react-router-dom";
import Logo from "./Logo";
import Icone from "./Icone";
import Piste from "./Piste";

// Mise en page des écrans de connexion / inscription :
// à gauche un panneau aux couleurs de l'application, à droite le formulaire (children).
export default function AuthCadre({ titre, sousTitre, accroche, points, children }) {
  return (
    <div className="auth">
      <aside className="auth-panneau">
        <Piste />
        <Link to="/" aria-label="Accueil"><Logo taille={44} /></Link>
        <div className="auth-accroche">
          <h2>{accroche}</h2>
          <ul>
            {points.map((p) => (
              <li key={p}><Icone nom="valide" taille={18} /> {p}</li>
            ))}
          </ul>
        </div>
        <p className="auth-bas">© 2026 Galop</p>
      </aside>

      <main className="auth-formulaire">
        <div className="auth-boite">
          <Link to="/" className="auth-logo-mobile"><Logo taille={36} /></Link>
          <h1>{titre}</h1>
          <p className="sous-titre">{sousTitre}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
