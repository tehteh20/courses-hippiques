import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { api } from "../../api";
import Etat from "../../components/Etat";
import Badge from "../../components/Badge";
import { dateLongue, dh, heure, libelle, temps } from "../../utils/format";
import { useUi } from "../../ui/useUi";

// Page de l'administrateur pour UNE course : engagements -> clôture -> résultats
export default function GestionCourse() {
  const { id } = useParams();
  const { data, erreur, chargement, recharger } = useApi(`/admin/courses/${id}/participations`);
  const { data: jockeys } = useApi("/admin/jockeys");
  const { confirmer, notifier } = useUi();

  if (!data) return <Etat chargement={chargement} erreur={erreur} />;

  const { course, participations } = data;
  const engages = participations.filter((p) => p.statut === "ENGAGE");
  const partants = participations.filter((p) => p.statut === "PARTANT");
  const autres = participations.filter((p) => !["ENGAGE", "PARTANT"].includes(p.statut));
  // Prochain numéro libre = plus grand numéro attribué + 1
  const prochainNumero = Math.max(0, ...participations.map((p) => p.numero || 0)) + 1;

  // Demande confirmation, exécute une action (POST), notifie puis recharge la page
  async function action(chemin, dialogue, succes) {
    if (!(await confirmer(dialogue))) return;
    try {
      await api(chemin, { method: "POST" });
      notifier(succes);
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <section>
      <p><Link to="/admin/reunions">← Réunions & courses</Link></p>
      <h1>
        C{course.numero} — {course.nom} <Badge statut={course.statut} />
      </h1>
      <p className="sous-titre">
        R{course.reunion.numero} {course.reunion.hippodrome.nom} · {dateLongue(course.reunion.date)} à {heure(course.heure_depart)} ·{" "}
        {libelle(course.discipline)} {course.distance} m · {dh(course.allocation)} · {course.age_min}–{course.age_max} ans ·{" "}
        {partants.length}/{course.nb_max_partants} partants
      </p>

      <div className="actions">
        {course.statut === "PROGRAMMEE" && (
          <button
            className="btn"
            onClick={() =>
              action(
                `/admin/courses/${course.id}/cloturer`,
                {
                  titre: "Clôturer les engagements ?",
                  message: `La liste des ${partants.length} partants sera figée et les ${engages.length} engagement(s) non validé(s) seront refusés.`,
                  bouton: "Clôturer",
                },
                "Engagements clôturés : vous pouvez saisir l'arrivée après la course.",
              )
            }
          >
            Clôturer les engagements
          </button>
        )}
        {["PROGRAMMEE", "CLOTUREE"].includes(course.statut) && (
          <button className="btn btn-danger" onClick={() =>
              action(
                `/admin/courses/${course.id}/annuler`,
                { titre: "Annuler cette course ?", message: "Elle restera visible comme annulée. Cette action est définitive.", bouton: "Annuler la course", danger: true },
                "Course annulée.",
              )
            }>
            Annuler la course
          </button>
        )}
        <Link className="btn btn-gris" to={`/courses/${course.id}`}>Voir la page publique</Link>
      </div>

      {course.statut === "PROGRAMMEE" && (
        <>
          <h2>Engagements à traiter ({engages.length})</h2>
          {engages.length === 0 ? (
            <p className="info">Aucun engagement en attente.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Cheval</th><th>Propriétaire</th><th>N°</th><th>Jockey</th><th>Poids porté</th><th></th></tr>
              </thead>
              <tbody>
                {/* La clé contient le numéro proposé : après chaque validation, les lignes repartent du nouveau numéro libre */}
                {engages.map((p) => (
                  <LigneEngagement
                    key={`${p.id}-${prochainNumero}`}
                    participation={p}
                    jockeys={jockeys || []}
                    numeroPropose={prochainNumero}
                    onAction={action}
                    onValide={recharger}
                  />
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {course.statut === "CLOTUREE" && (
        <SaisieResultats course={course} partants={partants} onEnregistre={recharger} />
      )}

      {["PROGRAMMEE", "ANNULEE"].includes(course.statut) && (
        <>
          <h2>Partants ({partants.length})</h2>
          <TableParticipations lignes={partants} />
        </>
      )}

      {autres.length > 0 && (
        <>
          <h2>{course.statut === "TERMINEE" ? "Arrivée" : "Retirés et refusés"}</h2>
          <TableParticipations lignes={autres} />
        </>
      )}
    </section>
  );
}

// Une ligne "engagé" : l'admin choisit numéro + jockey (+ poids) puis valide, ou refuse
function LigneEngagement({ participation: p, jockeys, numeroPropose, onAction, onValide }) {
  const { notifier } = useUi();
  const [numero, setNumero] = useState(numeroPropose);
  const [jockeyId, setJockeyId] = useState("");
  const [poids, setPoids] = useState("");

  async function valider() {
    try {
      await api(`/admin/participations/${p.id}/valider`, {
        method: "POST",
        body: { numero: Number(numero), jockey_id: jockeyId, poids_porte: poids === "" ? null : Number(poids) },
      });
      notifier(`${p.cheval.nom} est partant avec le n°${numero}.`);
      onValide();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <tr>
      <td>{p.cheval.nom}</td>
      <td>{p.cheval.proprietaire.prenom} {p.cheval.proprietaire.nom}</td>
      <td><input className="petit" type="number" min="1" value={numero} onChange={(e) => setNumero(e.target.value)} /></td>
      <td>
        <select value={jockeyId} onChange={(e) => setJockeyId(e.target.value)}>
          <option value="">— Jockey —</option>
          {jockeys.map((j) => (
            <option key={j.id} value={j.id}>{j.prenom} {j.nom} ({j.poids} kg)</option>
          ))}
        </select>
      </td>
      <td><input className="petit" type="number" step="0.5" placeholder="kg" value={poids} onChange={(e) => setPoids(e.target.value)} /></td>
      <td className="boutons">
        <button className="btn" onClick={valider} disabled={!jockeyId}>Valider</button>
        <button className="btn-lien danger" onClick={() =>
            onAction(
              `/admin/participations/${p.id}/refuser`,
              { titre: `Refuser ${p.cheval.nom} ?`, message: "Le propriétaire verra son engagement refusé.", bouton: "Refuser", danger: true },
              "Engagement refusé.",
            )
          }>
          Refuser
        </button>
      </td>
    </tr>
  );
}

// Saisie de l'arrivée : un statut, un rang et un temps pour chaque partant
function SaisieResultats({ course, partants, onEnregistre }) {
  const { notifier } = useUi();
  // Au départ : tout le monde "ARRIVE", rang dans l'ordre des numéros
  const [lignes, setLignes] = useState(() =>
    partants.map((p, i) => ({ participation_id: p.id, statut: "ARRIVE", rang: i + 1, temps_realise: "" })),
  );
  const [message, setMessage] = useState(null);

  // Modifie une seule propriété d'une seule ligne (on recrée le tableau : on ne modifie jamais le state directement)
  function modifier(index, champ, valeur) {
    setLignes(lignes.map((l, i) => (i === index ? { ...l, [champ]: valeur } : l)));
  }

  async function enregistrer(e) {
    e.preventDefault();
    setMessage(null);
    const resultats = lignes.map((l) => ({
      participation_id: l.participation_id,
      statut: l.statut,
      rang: l.statut === "ARRIVE" ? Number(l.rang) : null,
      temps_realise: l.statut === "ARRIVE" && l.temps_realise !== "" ? Number(l.temps_realise) : null,
    }));
    try {
      await api(`/admin/courses/${course.id}/resultats`, { method: "POST", body: { resultats } });
      notifier("Arrivée enregistrée : les gains ont été répartis.");
      onEnregistre();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (partants.length === 0) return <p className="info">Aucun partant : annulez la course.</p>;

  return (
    <form onSubmit={enregistrer}>
      <h2>Saisie des résultats</h2>
      <p className="sous-titre">Les rangs des chevaux arrivés doivent aller de 1 à n sans trou. Les gains sont calculés automatiquement.</p>
      <table>
        <thead>
          <tr><th>N°</th><th>Cheval</th><th>Jockey</th><th>Statut</th><th>Rang</th><th>Temps (s)</th></tr>
        </thead>
        <tbody>
          {partants.map((p, i) => (
            <tr key={p.id}>
              <td>{p.numero}</td>
              <td>{p.cheval.nom}</td>
              <td>{p.jockey ? `${p.jockey.prenom} ${p.jockey.nom}` : "—"}</td>
              <td>
                <select value={lignes[i].statut} onChange={(e) => modifier(i, "statut", e.target.value)}>
                  <option value="ARRIVE">Arrivé</option>
                  <option value="NON_CLASSE">Non classé</option>
                  <option value="DISQUALIFIE">Disqualifié</option>
                </select>
              </td>
              <td>
                {lignes[i].statut === "ARRIVE" && (
                  <input className="petit" type="number" min="1" value={lignes[i].rang} onChange={(e) => modifier(i, "rang", e.target.value)} />
                )}
              </td>
              <td>
                {lignes[i].statut === "ARRIVE" && (
                  <input className="petit" type="number" step="0.01" placeholder="ex. 124.35" value={lignes[i].temps_realise} onChange={(e) => modifier(i, "temps_realise", e.target.value)} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {message && <p className="erreur">{message}</p>}
      <button className="btn">Enregistrer l'arrivée</button>
    </form>
  );
}

function TableParticipations({ lignes }) {
  if (lignes.length === 0) return <p className="info">Aucun.</p>;
  return (
    <table>
      <thead>
        <tr><th>Rang</th><th>N°</th><th>Cheval</th><th>Propriétaire</th><th>Jockey</th><th>Statut</th><th>Temps</th><th>Gain</th></tr>
      </thead>
      <tbody>
        {[...lignes]
          .sort((a, b) => (a.rang ?? 99) - (b.rang ?? 99))
          .map((p) => (
            <tr key={p.id}>
              <td>{p.rang ?? "—"}</td>
              <td>{p.numero ?? "—"}</td>
              <td>{p.cheval.nom}</td>
              <td>{p.cheval.proprietaire.prenom} {p.cheval.proprietaire.nom}</td>
              <td>{p.jockey ? `${p.jockey.prenom} ${p.jockey.nom}` : "—"}</td>
              <td><Badge statut={p.statut} /></td>
              <td>{temps(p.temps_realise)}</td>
              <td>{p.gain > 0 ? dh(p.gain) : "—"}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}
