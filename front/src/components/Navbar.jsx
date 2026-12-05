import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { libelle } from "../utils/format";
import Logo from "./Logo";
import Icone from "./Icone";

// Initiales pour la pastille du compte : "Hicham El Mansouri" -> "HE"
function initiales(nom) {
  return nom
    .split(" ")
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Sur téléphone, les liens sont cachés derrière le bouton "menu"
  const [ouvert, setOuvert] = useState(false);

  async function deconnexion() {
    setOuvert(false);
    // On quitte d'abord la page : si elle est protégée, RequireRole renverrait sinon vers /connexion
    navigate("/");
    await logout();
  }

  return (
    <header className={`navbar ${ouvert ? "navbar-ouverte" : ""}`}>
      <div className="navbar-interieur">
        <Link to="/" aria-label="Accueil" onClick={() => setOuvert(false)}>
          <Logo taille={38} />
        </Link>

        <button
          className="btn-icone bouton-menu"
          onClick={() => setOuvert(!ouvert)}
          aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={ouvert}
        >
          <Icone nom={ouvert ? "fermer" : "menu"} />
        </button>

        {/* Un clic sur n'importe quel lien referme le menu mobile */}
        <div className="navbar-liens" onClick={(e) => e.target.closest("a") && setOuvert(false)}>
          <nav>
            <NavLink to="/programme">Programme</NavLink>
            <NavLink to="/resultats">Résultats</NavLink>
            <NavLink to="/chevaux">Chevaux</NavLink>
            <NavLink to="/classements">Classements</NavLink>

            {user?.role === "PROPRIETAIRE" && (
              <>
                <NavLink to="/mes-chevaux">Mes chevaux</NavLink>
                <NavLink to="/mes-engagements">Mes engagements</NavLink>
              </>
            )}
            {user?.role === "JOCKEY" && <NavLink to="/mes-montes">Mes montes</NavLink>}
            {user?.role === "ADMIN" && <NavLink to="/admin">Administration</NavLink>}
          </nav>

          <div className="compte">
            {user ? (
              <>
                <Link to="/mon-compte" className="compte-lien" title="Mon compte">
                  <span className="avatar">{initiales(user.name)}</span>
                  <span className="compte-nom">
                    {user.name}
                    <small>{libelle(user.role)}</small>
                  </span>
                </Link>
                <button className="btn-icone" onClick={deconnexion} title="Déconnexion" aria-label="Déconnexion">
                  <Icone nom="sortie" />
                </button>
              </>
            ) : (
              <>
                <Link to="/connexion" className="lien-clair">Connexion</Link>
                <Link to="/inscription" className="btn btn-or">Créer un compte</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
