import { Link, useParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import Etat from "../components/Etat";
import Badge from "../components/Badge";
import { age, dateCourte, dh, libelle, temps } from "../utils/format";

export default function ChevalDetail() {
  const { id } = useParams();
  const { data: cheval, erreur, chargement } = useApi(`/chevaux/${id}`);

  if (!cheval) return <Etat chargement={chargement} erreur={erreur} />;

  const gains = cheval.participations.reduce((total, p) => total + p.gain, 0);
  const victoires = cheval.participations.filter((p) => p.rang === 1).length;

  return (
    <section>
      <p><Link to="/chevaux">← Tous les chevaux</Link></p>
      <h1>{cheval.nom}</h1>

      <div className="fiche">
        <div><span>Âge</span>{age(cheval.date_naissance)} ans (né le {dateCourte(cheval.date_naissance)})</div>
        <div><span>Sexe</span>{libelle(cheval.sexe)}</div>
        <div><span>Race</span>{libelle(cheval.race)}</div>
        <div><span>Robe</span>{cheval.robe || "—"}</div>
        <div><span>Propriétaire</span>{cheval.proprietaire.prenom} {cheval.proprietaire.nom}</div>
        <div><span>Entraîneur</span>{cheval.entraineur ? `${cheval.entraineur.prenom} ${cheval.entraineur.nom}` : "—"}</div>
        <div><span>Victoires</span>{victoires}</div>
        <div><span>Gains</span>{dh(gains)}</div>
      </div>

      <h2>Historique des courses</h2>
      {cheval.participations.length === 0 ? (
        <p className="info">Ce cheval n'a encore jamais été engagé.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Course</th>
              <th>Hippodrome</th>
              <th>Jockey</th>
              <th>Statut</th>
              <th>Rang</th>
              <th>Temps</th>
              <th>Gain</th>
            </tr>
          </thead>
          <tbody>
            {cheval.participations.map((p) => (
              <tr key={p.id}>
                <td>{dateCourte(p.course.reunion.date)}</td>
                <td><Link to={`/courses/${p.course.id}`}>{p.course.nom}</Link></td>
                <td>{p.course.reunion.hippodrome.nom}</td>
                <td>{p.jockey ? `${p.jockey.prenom} ${p.jockey.nom}` : "—"}</td>
                <td><Badge statut={p.statut} /></td>
                <td>{p.rang ?? "—"}</td>
                <td>{temps(p.temps_realise)}</td>
                <td>{p.gain > 0 ? dh(p.gain) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
