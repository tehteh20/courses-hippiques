import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import Etat from "../../components/Etat";
import Badge from "../../components/Badge";
import { dateCourte, dh, heure, temps } from "../../utils/format";

export default function MesMontes() {
  const { data, erreur, chargement } = useApi("/mes-montes");

  if (!data) return <Etat chargement={chargement} erreur={erreur} />;

  const { jockey, statistiques, montes } = data;

  return (
    <section>
      <h1>Mes montes</h1>
      <p className="sous-titre">
        {jockey.prenom} {jockey.nom} · licence {jockey.numero_licence} · {jockey.poids} kg
      </p>

      <div className="stats">
        <div><strong>{statistiques.montes}</strong>courses courues</div>
        <div><strong>{statistiques.victoires}</strong>victoires</div>
        <div><strong>{statistiques.podiums}</strong>podiums</div>
        <div><strong>{dh(statistiques.gains)}</strong>gains</div>
      </div>

      {montes.length === 0 ? (
        <p className="info">Aucune monte pour le moment.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Heure</th><th>Course</th><th>Hippodrome</th><th>Cheval</th><th>N°</th><th>Statut</th><th>Rang</th><th>Temps</th></tr>
          </thead>
          <tbody>
            {montes.map((m) => (
              <tr key={m.id}>
                <td>{dateCourte(m.course.reunion.date)}</td>
                <td>{heure(m.course.heure_depart)}</td>
                <td><Link to={`/courses/${m.course.id}`}>{m.course.nom}</Link></td>
                <td>{m.course.reunion.hippodrome.nom}</td>
                <td>{m.cheval.nom}</td>
                <td>{m.numero ?? "—"}</td>
                <td><Badge statut={m.statut} /></td>
                <td>{m.rang ?? "—"}</td>
                <td>{temps(m.temps_realise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
