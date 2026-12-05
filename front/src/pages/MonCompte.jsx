import { useState } from "react";
import { useAuth } from "../auth/useAuth";
import { useUi } from "../ui/useUi";
import { api } from "../api";
import Formulaire from "../components/Formulaire";
import Badge from "../components/Badge";
import { dh } from "../utils/format";

// Page "Mon compte" (tous les rôles) : profil + changement de mot de passe
export default function MonCompte() {
  const { user, setUser } = useAuth();
  const { notifier } = useUi();
  const estProprietaire = user.role === "PROPRIETAIRE";
  // Changer la "key" d'un composant le recrée à neuf : c'est ce qui vide le formulaire du mot de passe
  const [versionMdp, setVersionMdp] = useState(0);

  const champsProfil = [
    { nom: "name", label: "Nom affiché", requis: true },
    { nom: "email", label: "Adresse email", type: "email", requis: true },
    // Les coordonnées n'existent que pour un propriétaire
    ...(estProprietaire ? [{ nom: "telephone", label: "Téléphone" }, { nom: "adresse", label: "Adresse" }] : []),
  ];

  async function enregistrerProfil(donnees) {
    const misAJour = await api("/me", { method: "PUT", body: donnees });
    setUser(misAJour); // la navbar affiche tout de suite le nouveau nom
    notifier("Profil mis à jour.");
  }

  async function changerMotDePasse(donnees) {
    await api("/me/mot-de-passe", { method: "PUT", body: donnees });
    notifier("Mot de passe modifié.");
    setVersionMdp((v) => v + 1);
  }

  return (
    <section>
      <span className="surtitre">Mon compte</span>
      <h1>
        {user.name} <Badge statut={user.role} />
      </h1>
      {estProprietaire && (
        <p className="sous-titre">Gains totaux de votre écurie : <strong>{dh(user.gains_totaux)}</strong></p>
      )}
      {user.jockey && (
        <p className="sous-titre">Fiche jockey : licence {user.jockey.numero_licence} · {user.jockey.poids} kg</p>
      )}

      <div className="deux-colonnes">
        <div className="encadre">
          <h2>Profil</h2>
          <Formulaire
            champs={champsProfil}
            initial={{ ...user, telephone: user.proprietaire?.telephone, adresse: user.proprietaire?.adresse }}
            onSubmit={enregistrerProfil}
          />
        </div>

        <div className="encadre">
          <h2>Mot de passe</h2>
          <Formulaire
            key={versionMdp}
            champs={[
              { nom: "mot_de_passe_actuel", label: "Mot de passe actuel", type: "password", requis: true },
              { nom: "password", label: "Nouveau mot de passe (8 caractères min.)", type: "password", requis: true },
              { nom: "password_confirmation", label: "Confirmer le nouveau mot de passe", type: "password", requis: true },
            ]}
            onSubmit={changerMotDePasse}
            texteBouton="Changer le mot de passe"
          />
        </div>
      </div>
    </section>
  );
}
