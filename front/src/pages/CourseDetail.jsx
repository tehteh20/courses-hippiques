import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import { api } from "../api";
import { useAuth } from "../auth/useAuth";
import Etat from "../components/Etat";
import Badge from "../components/Badge";
import { dateLongue, dh, heure, libelle, temps } from "../utils/format";
import { useUi } from "../ui/useUi";

export default function CourseDetail() {
  const { id } = useParams(); // l'id vient de l'URL /courses/:id
  const { user } = useAuth();
  const { data: course, erreur, chargement, recharger } = useApi(`/courses/${id}`);

  if (!course) return <Etat chargement={chargement} erreur={erreur} />;

  const terminee = course.statut === "TERMINEE";

  return (
    <section>
      <p>
        <Link to={terminee ? "/resultats" : "/programme"}>← Retour</Link>
      </p>
      <h1>
        C{course.numero} — {course.nom} <Badge statut={course.statut} />
      </h1>
      <p className="sous-titre">
        R{course.reunion.numero} {course.reunion.hippodrome.nom} · {dateLongue(course.reunion.date)} à{" "}
        {heure(course.heure_depart)}
      </p>

      <div className="fiche">
        <div><span>Discipline</span>{libelle(course.discipline)}</div>
        <div><span>Distance</span>{course.distance} m</div>
        <div><span>Allocation</span>{dh(course.allocation)}</div>
        <div><span>Âge</span>{course.age_min} à {course.age_max} ans</div>
        <div><span>Partants max.</span>{course.nb_max_partants}</div>
        {course.statut === "PROGRAMMEE" && <div><span>Places restantes</span>{course.places_restantes}</div>}
      </div>

      {user?.role === "ADMIN" && (
        <p>
          <Link className="btn" to={`/admin/courses/${course.id}`}>Gérer cette course</Link>
        </p>
      )}

      {user?.role === "PROPRIETAIRE" && course.statut === "PROGRAMMEE" && (
        <EngagerCheval courseId={course.id} onEngage={recharger} />
      )}

      <h2>{terminee ? "Arrivée" : "Partants et engagés"}</h2>
      {course.participations.length === 0 ? (
        <p className="info">Aucun cheval engagé.</p>
      ) : (
        <table>
          <thead>
            <tr>
              {terminee && <th>Rang</th>}
              <th>N°</th>
              <th>Cheval</th>
              <th>Propriétaire</th>
              <th>Jockey</th>
              <th>Poids</th>
              <th>Statut</th>
              {terminee && <th>Temps</th>}
              {terminee && <th>Gain</th>}
            </tr>
          </thead>
          <tbody>
            {course.participations.map((p) => (
              <tr key={p.id}>
                {terminee && <td><strong>{p.rang ?? "—"}</strong></td>}
                <td>{p.numero ?? "—"}</td>
                <td><Link to={`/chevaux/${p.cheval.id}`}>{p.cheval.nom}</Link></td>
                <td>{p.cheval.proprietaire.prenom} {p.cheval.proprietaire.nom}</td>
                <td>{p.jockey ? `${p.jockey.prenom} ${p.jockey.nom}` : "—"}</td>
                <td>{p.poids_porte ? `${p.poids_porte} kg` : "—"}</td>
                <td><Badge statut={p.statut} /></td>
                {terminee && <td>{temps(p.temps_realise)}</td>}
                {terminee && <td>{p.gain > 0 ? dh(p.gain) : "—"}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

// Petit formulaire affiché aux propriétaires : choisir un de ses chevaux et l'engager
function EngagerCheval({ courseId, onEngage }) {
  const { data: chevaux } = useApi("/mes-chevaux");
  const { notifier } = useUi();
  const [chevalId, setChevalId] = useState("");

  async function engager(e) {
    e.preventDefault();
    try {
      await api("/engagements", { method: "POST", body: { course_id: courseId, cheval_id: chevalId } });
      notifier("Engagement enregistré : en attente de validation par l'organisation.");
      setChevalId("");
      onEngage();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  return (
    <form className="encadre en-ligne" onSubmit={engager}>
      <strong>Engager un de mes chevaux :</strong>
      <select value={chevalId} onChange={(e) => setChevalId(e.target.value)} required>
        <option value="">— Choisir —</option>
        {chevaux?.map((c) => (
          <option key={c.id} value={c.id}>{c.nom}</option>
        ))}
      </select>
      <button className="btn">Engager</button>
    </form>
  );
}
