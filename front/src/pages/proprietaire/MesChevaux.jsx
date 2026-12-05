import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { api } from "../../api";
import Etat from "../../components/Etat";
import Formulaire from "../../components/Formulaire";
import { age, dh, libelle, options } from "../../utils/format";
import { useUi } from "../../ui/useUi";

export default function MesChevaux() {
  const { data: chevaux, erreur, chargement, recharger } = useApi("/mes-chevaux");
  const { data: entraineurs } = useApi("/entraineurs");
  // null = aucun formulaire ouvert, {} = nouveau cheval, un cheval = modification
  const [edition, setEdition] = useState(null);
  const { confirmer, notifier } = useUi();

  const champs = [
    { nom: "nom", label: "Nom", requis: true },
    { nom: "date_naissance", label: "Date de naissance", type: "date", requis: true },
    { nom: "sexe", label: "Sexe", type: "select", requis: true, options: options(["MALE", "FEMELLE", "HONGRE"]) },
    {
      nom: "race", label: "Race", type: "select", requis: true,
      options: options(["PUR_SANG_ARABE", "PUR_SANG_ANGLAIS", "TROTTEUR"]),
    },
    { nom: "robe", label: "Robe" },
    {
      nom: "entraineur_id", label: "Entraîneur", type: "select",
      options: (entraineurs || []).map((e) => ({ valeur: e.id, texte: `${e.prenom} ${e.nom}` })),
    },
  ];

  async function enregistrer(donnees) {
    if (edition.id) await api(`/mes-chevaux/${edition.id}`, { method: "PUT", body: donnees });
    else await api("/mes-chevaux", { method: "POST", body: donnees });
    notifier(edition.id ? `${donnees.nom} a été modifié.` : `${donnees.nom} a rejoint votre écurie.`);
    setEdition(null);
    recharger();
  }

  async function supprimer(cheval) {
    const ok = await confirmer({
      titre: `Supprimer ${cheval.nom} ?`,
      message: "Le cheval sera retiré de votre écurie. Impossible s'il a déjà été engagé.",
      bouton: "Supprimer",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`/mes-chevaux/${cheval.id}`, { method: "DELETE" });
      notifier(`${cheval.nom} a été supprimé.`);
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <section>
      <div className="titre-actions">
        <h1>Mes chevaux</h1>
        {!edition && <button className="btn" onClick={() => setEdition({})}>+ Ajouter un cheval</button>}
      </div>

      {edition && (
        <div className="encadre">
          <h2>{edition.id ? `Modifier ${edition.nom}` : "Nouveau cheval"}</h2>
          {/* key : force un nouveau formulaire (valeurs remises à zéro) quand on change de cheval */}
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

      {chevaux?.length === 0 && <p className="info">Vous n'avez encore aucun cheval.</p>}

      {chevaux?.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nom</th><th>Âge</th><th>Sexe</th><th>Race</th><th>Entraîneur</th><th>Victoires</th><th>Gains</th><th></th>
            </tr>
          </thead>
          <tbody>
            {chevaux.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/chevaux/${c.id}`}>{c.nom}</Link></td>
                <td>{age(c.date_naissance)} ans</td>
                <td>{libelle(c.sexe)}</td>
                <td>{libelle(c.race)}</td>
                <td>{c.entraineur ? `${c.entraineur.prenom} ${c.entraineur.nom}` : "—"}</td>
                <td>{c.victoires}</td>
                <td>{dh(c.gains)}</td>
                <td className="boutons">
                  <button className="btn-lien" onClick={() => setEdition(c)}>Modifier</button>
                  <button className="btn-lien danger" onClick={() => supprimer(c)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
