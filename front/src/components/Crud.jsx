import { useState } from "react";
import useApi from "../hooks/useApi";
import { api } from "../api";
import Etat from "./Etat";
import Formulaire from "./Formulaire";
import { useUi } from "../ui/useUi";

// Bloc "liste + ajout + modification + suppression" pour une ressource simple de l'API.
//   chemin   : "/admin/hippodromes"
//   champs   : la description des champs du formulaire (voir Formulaire.jsx)
//   colonnes : [{ titre: "Ville", valeur: (ligne) => ligne.ville }]
export default function Crud({ titre, chemin, champs, colonnes }) {
  const { data: lignes, erreur, chargement, recharger } = useApi(chemin);
  const [edition, setEdition] = useState(null); // null | {} (nouveau) | ligne existante
  const { confirmer, notifier } = useUi();

  async function enregistrer(donnees) {
    if (edition.id) await api(`${chemin}/${edition.id}`, { method: "PUT", body: donnees });
    else await api(chemin, { method: "POST", body: donnees });
    notifier(edition.id ? "Modifications enregistrées." : "Élément ajouté.");
    setEdition(null);
    recharger();
  }

  async function supprimer(ligne) {
    const ok = await confirmer({ titre: "Supprimer cet élément ?", message: "Cette action est définitive.", bouton: "Supprimer", danger: true });
    if (!ok) return;
    try {
      await api(`${chemin}/${ligne.id}`, { method: "DELETE" });
      notifier("Élément supprimé.");
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <div className="crud">
      <div className="titre-actions">
        <h2>{titre}</h2>
        {!edition && <button className="btn" onClick={() => setEdition({})}>+ Ajouter</button>}
      </div>

      {edition && (
        <div className="encadre">
          <Formulaire
            key={edition.id || "nouveau"}
            champs={champs}
            initial={edition}
            onSubmit={enregistrer}
            onAnnuler={() => setEdition(null)}
          />
        </div>
      )}

      <Etat chargement={chargement} erreur={erreur} />

      {lignes && (
        <table>
          <thead>
            <tr>
              {colonnes.map((c) => <th key={c.titre}>{c.titre}</th>)}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((ligne) => (
              <tr key={ligne.id}>
                {colonnes.map((c) => <td key={c.titre}>{c.valeur(ligne)}</td>)}
                <td className="boutons">
                  <button className="btn-lien" onClick={() => setEdition(ligne)}>Modifier</button>
                  <button className="btn-lien danger" onClick={() => supprimer(ligne)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
