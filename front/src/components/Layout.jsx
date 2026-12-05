import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Logo from "./Logo";

// Gabarit commun : barre de navigation + la page demandée (<Outlet />) + pied de page.
// <Outlet /> est l'endroit où React Router affiche la route "enfant" qui correspond à l'URL.
export default function Layout() {
  const { pathname } = useLocation();

  // À chaque changement de page, on remonte en haut
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="site">
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}

// Les pages "normales" sont centrées avec une largeur maximale (la page d'accueil, elle, prend toute la largeur)
export function Contenu() {
  return (
    <main className="contenu">
      <Outlet />
    </main>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-interieur">
        <div>
          <Logo taille={34} />
          <p>Programme, engagements, montes et résultats des réunions hippiques.</p>
        </div>
        <div>
          <h4>Courses</h4>
          <Link to="/programme">Programme</Link>
          <Link to="/resultats">Résultats</Link>
          <Link to="/classements">Classements</Link>
        </div>
        <div>
          <h4>Espaces</h4>
          <Link to="/connexion">Connexion</Link>
          <Link to="/inscription">Devenir propriétaire</Link>
          <Link to="/chevaux">Chevaux</Link>
        </div>
      </div>
      <p className="footer-bas">© 2026 Galop · Projet académique, EMSI Marrakech, 3IIR</p>
    </footer>
  );
}
