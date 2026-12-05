import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { api } from "../../api";
import Etat from "../../components/Etat";
import Badge from "../../components/Badge";
import Formulaire from "../../components/Formulaire";
import { dateLongue, dh, heure, libelle, options } from "../../utils/format";
import { useUi } from "../../ui/useUi";

const CHAMPS_COURSE = [
  { nom: "numero", label: "N° de course", type: "number", requis: true },
  { nom: "nom", label: "Nom (Prix …)", requis: true },
  { nom: "heure_depart", label: "Heure de départ", type: "time", requis: true },
  {
    nom: "discipline", label: "Discipline", type: "select", requis: true,
    options: options(["PLAT", "TROT_ATTELE", "TROT_MONTE", "OBSTACLE"]),
  },
  { nom: "distance", label: "Distance (m)", type: "number", requis: true },
  { nom: "allocation", label: "Allocation (DH)", type: "number", requis: true },
  { nom: "age_min", label: "Âge minimum", type: "number", requis: true },
  { nom: "age_max", label: "Âge maximum", type: "number", requis: true },
  { nom: "nb_max_partants", label: "Partants max.", type: "number", requis: true },
];

export default function Reunions() {
  const { data: reunions, erreur, chargement, recharger } = useApi("/admin/reunions");
  const { data: hippodromes } = useApi("/hippodromes");
  // Ce qui est en cours d'édition :
  //   { type: "reunion", valeur: {...} }  ou  { type: "course", reunionId, valeur: {...} }
  const [edition, setEdition] = useState(null);
  const { confirmer, notifier } = useUi();

  const champsReunion = [
    {
      nom: "hippodrome_id", label: "Hippodrome", type: "select", requis: true,
      options: (hippodromes || []).map((h) => ({ valeur: h.id, texte: h.nom })),
    },
    { nom: "date", label: "Date", type: "date", requis: true },
    { nom: "numero", label: "N° de réunion", type: "number", requis: true },
  ];

  async function enregistrerReunion(donnees) {
    const id = edition.valeur.id;
    if (id) await api(`/admin/reunions/${id}`, { method: "PUT", body: donnees });
    else await api("/admin/reunions", { method: "POST", body: donnees });
    notifier(id ? "Réunion modifiée." : "Réunion créée.");
    setEdition(null);
    recharger();
  }

  async function enregistrerCourse(donnees) {
    const id = edition.valeur.id;
    const body = { ...donnees, reunion_id: edition.reunionId }; // la réunion n'est pas un champ du formulaire
    if (id) await api(`/admin/courses/${id}`, { method: "PUT", body });
    else await api("/admin/courses", { method: "POST", body });
    notifier(id ? "Course modifiée." : "Course ajoutée au programme.");
    setEdition(null);
    recharger();
  }

  async function supprimer(chemin, quoi) {
    const ok = await confirmer({ titre: `Supprimer ${quoi} ?`, message: "Cette action est définitive.", bouton: "Supprimer", danger: true });
    if (!ok) return;
    try {
      await api(chemin, { method: "DELETE" });
      notifier("Suppression effectuée.");
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <section>
      <div className="titre-actions">
        <h1>Réunions & courses</h1>
        {!edition && (
          <button className="btn" onClick={() => setEdition({ type: "reunion", valeur: { numero: 1 } })}>
            + Nouvelle réunion
          </button>
        )}
      </div>

      {edition && (
        <div className="encadre">
          <h2>
            {edition.type === "reunion"
              ? edition.valeur.id ? "Modifier la réunion" : "Nouvelle réunion"
              : edition.valeur.id ? "Modifier la course" : "Nouvelle course"}
          </h2>
          <Formulaire
            key={`${edition.type}-${edition.valeur.id || "nouveau"}`}
            champs={edition.type === "reunion" ? champsReunion : CHAMPS_COURSE}
            initial={edition.valeur}
            onSubmit={edition.type === "reunion" ? enregistrerReunion : enregistrerCourse}
            onAnnuler={() => setEdition(null)}
          />
        </div>
      )}

      <Etat chargement={chargement} erreur={erreur} />

      {reunions?.map((r) => (
        <article key={r.id} className="reunion">
          <div className="titre-actions">
            <h2>
              R{r.numero} — {r.hippodrome.nom}
              <small>{dateLongue(r.date)}</small>
            </h2>
            <div className="boutons">
              <button
                className="btn-lien"
                onClick={() => setEdition({ type: "course", reunionId: r.id, valeur: { numero: r.courses.length + 1 } })}
              >
                + Course
              </button>
              <button
                className="btn-lien"
                onClick={() => setEdition({ type: "reunion", valeur: { ...r, date: r.date.slice(0, 10) } })}
              >
                Modifier
              </button>
              <button className="btn-lien danger" onClick={() => supprimer(`/admin/reunions/${r.id}`, "cette réunion et ses courses")}>
                Supprimer
              </button>
            </div>
          </div>

          {r.courses.length === 0 ? (
            <p className="info">Aucune course dans cette réunion.</p>
          ) : (
            <table>
              <thead>
                <tr><th>N°</th><th>Course</th><th>Heure</th><th>Discipline</th><th>Allocation</th><th>Statut</th><th></th></tr>
              </thead>
              <tbody>
                {r.courses.map((c) => (
                  <tr key={c.id}>
                    <td>C{c.numero}</td>
                    <td>{c.nom}</td>
                    <td>{heure(c.heure_depart)}</td>
                    <td>{libelle(c.discipline)} · {c.distance} m</td>
                    <td>{dh(c.allocation)}</td>
                    <td><Badge statut={c.statut} /></td>
                    <td className="boutons">
                      <Link to={`/admin/courses/${c.id}`}>Gérer</Link>
                      {c.statut === "PROGRAMMEE" && (
                        <button
                          className="btn-lien"
                          onClick={() =>
                            setEdition({ type: "course", reunionId: r.id, valeur: { ...c, heure_depart: heure(c.heure_depart) } })
                          }
                        >
                          Modifier
                        </button>
                      )}
                      <button className="btn-lien danger" onClick={() => supprimer(`/admin/courses/${c.id}`, `la course ${c.nom}`)}>
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
      ))}
    </section>
  );
}
