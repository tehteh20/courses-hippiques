import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import AuthCadre from "../components/AuthCadre";
import Formulaire from "../components/Formulaire";

// Inscription publique = création d'un compte PROPRIETAIRE (les jockeys et admins sont créés par l'admin)
export default function Inscription() {
  const { register } = useAuth();
  const navigate = useNavigate();

  async function inscrire(champs) {
    await register(champs);
    navigate("/mes-chevaux");
  }

  return (
    <AuthCadre
      titre="Créer un compte propriétaire"
      sousTitre="Quelques informations pour ouvrir votre écurie."
      accroche="Votre écurie, en ligne."
      points={["Enregistrez vos chevaux", "Engagez-les sur les courses du programme", "Suivez leurs arrivées et leurs gains"]}
    >
      <Formulaire
        champs={[
          { nom: "prenom", label: "Prénom", requis: true },
          { nom: "nom", label: "Nom", requis: true },
          { nom: "email", label: "Adresse email", type: "email", requis: true },
          { nom: "telephone", label: "Téléphone" },
          { nom: "adresse", label: "Adresse" },
          { nom: "password", label: "Mot de passe (8 caractères min.)", type: "password", requis: true },
          { nom: "password_confirmation", label: "Confirmer le mot de passe", type: "password", requis: true },
        ]}
        onSubmit={inscrire}
        texteBouton="Créer mon compte"
      />
      <p className="auth-lien">
        Déjà inscrit ? <Link to="/connexion">Se connecter</Link>
      </p>
    </AuthCadre>
  );
}
