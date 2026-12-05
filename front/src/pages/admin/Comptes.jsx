import { useState } from "react";
import useApi from "../../hooks/useApi";
import { api } from "../../api";
import { useAuth } from "../../auth/useAuth";
import Etat from "../../components/Etat";
import Badge from "../../components/Badge";
import Formulaire from "../../components/Formulaire";
import { useUi } from "../../ui/useUi";

export default function Comptes() {
  const { user: moi } = useAuth();
  const { data: users, erreur, chargement, recharger } = useApi("/admin/users");
  const { data: jockeys } = useApi("/admin/jockeys");
  const [ouvert, setOuvert] = useState(false);
  const { confirmer, notifier } = useUi();

  // Seuls les jockeys sans compte peuvent être choisis
  const jockeysLibres = (jockeys || []).filter((j) => !j.user_id);

  const champs = [
    { nom: "name", label: "Nom affiché", requis: true },
    { nom: "email", label: "Email", type: "email", requis: true },
    { nom: "password", label: "Mot de passe (8 caractères min.)", type: "password", requis: true },
    {
      nom: "role", label: "Rôle", type: "select", requis: true,
      options: [{ valeur: "JOCKEY", texte: "Jockey" }, { valeur: "ADMIN", texte: "Administrateur" }],
    },
    {
      nom: "jockey_id", label: "Fiche jockey", type: "select",
      options: jockeysLibres.map((j) => ({ valeur: j.id, texte: `${j.prenom} ${j.nom} (${j.numero_licence})` })),
      visible: (valeurs) => valeurs.role === "JOCKEY", // champ affiché seulement pour un jockey
    },
  ];

  async function creer(donnees) {
    await api("/admin/users", { method: "POST", body: donnees });
    notifier(`Compte ${donnees.email} créé.`);
    setOuvert(false);
    recharger();
  }

  async function supprimer(u) {
    const ok = await confirmer({ titre: "Supprimer ce compte ?", message: `${u.name} (${u.email}) ne pourra plus se connecter.`, bouton: "Supprimer", danger: true });
    if (!ok) return;
    try {
      await api(`/admin/users/${u.id}`, { method: "DELETE" });
      notifier("Compte supprimé.");
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <section>
      <div className="titre-actions">
        <h1>Comptes</h1>
        {!ouvert && <button className="btn" onClick={() => setOuvert(true)}>+ Nouveau compte</button>}
      </div>
      <p className="sous-titre">Les propriétaires créent eux-mêmes leur compte via l'inscription.</p>

      {ouvert && (
        <div className="encadre">
          <Formulaire champs={champs} initial={{ role: "JOCKEY" }} onSubmit={creer} onAnnuler={() => setOuvert(false)} texteBouton="Créer" />
        </div>
      )}

      <Etat chargement={chargement} erreur={erreur} />

      {users && (
        <table>
          <thead>
            <tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Fiche liée</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><Badge statut={u.role} /></td>
                <td>
                  {u.proprietaire && `Propriétaire : ${u.proprietaire.prenom} ${u.proprietaire.nom}`}
                  {u.jockey && `Jockey : ${u.jockey.prenom} ${u.jockey.nom}`}
                </td>
                <td>
                  {u.id !== moi.id && (
                    <button className="btn-lien danger" onClick={() => supprimer(u)}>Supprimer</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
