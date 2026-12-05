import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import AuthCadre from "../components/AuthCadre";
import Formulaire from "../components/Formulaire";

// Où envoyer l'utilisateur après connexion, selon son rôle
const ACCUEIL = { ADMIN: "/admin", PROPRIETAIRE: "/mes-chevaux", JOCKEY: "/mes-montes" };

export default function Connexion() {
  const { login } = useAuth();
  const navigate = useNavigate();

  async function connecter({ email, password }) {
    const user = await login(email, password);
    navigate(ACCUEIL[user.role] || "/");
  }

  return (
    <AuthCadre
      titre="Connexion"
      sousTitre="Accédez à votre espace propriétaire, jockey ou organisation."
      accroche="Bon retour au paddock."
      points={["Vos engagements et leur statut", "Vos montes et vos résultats", "Vos gains mis à jour à chaque arrivée"]}
    >
      <Formulaire
        champs={[
          { nom: "email", label: "Adresse email", type: "email", requis: true },
          { nom: "password", label: "Mot de passe", type: "password", requis: true },
        ]}
        onSubmit={connecter}
        texteBouton="Se connecter"
      />
      <p className="auth-lien">
        Pas encore de compte ? <Link to="/inscription">Créer un compte propriétaire</Link>
      </p>
    </AuthCadre>
  );
}
