import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { api } from "../../api";
import Etat from "../../components/Etat";
import Badge from "../../components/Badge";
import { dateCourte, dh } from "../../utils/format";
import { useUi } from "../../ui/useUi";

export default function MesEngagements() {
  const { data: engagements, erreur, chargement, recharger } = useApi("/mes-engagements");
  const { confirmer, notifier } = useUi();

  // Le propriétaire peut retirer son cheval tant que la course n'est pas courue
  async function nonPartant(p) {
    const ok = await confirmer({
      titre: `Déclarer ${p.cheval.nom} non-partant ?`,
      message: `Il ne courra pas le ${p.course.nom}. Son numéro et son jockey seront libérés.`,
      bouton: "Déclarer non-partant",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`/engagements/${p.id}/non-partant`, { method: "POST" });
      notifier(`${p.cheval.nom} est déclaré non-partant.`);
      recharger();
    } catch (err) {
      notifier(err.message, "erreur");
    }
  }

  const gainsTotaux = engagements?.reduce((total, p) => total + p.gain, 0) ?? 0;

  return (
    <section>
      <div className="titre-actions">
        <h1>Mes engagements</h1>
        <Link className="btn" to="/programme">+ Engager sur une course</Link>
      </div>
      <p className="sous-titre">
        Pour engager un cheval, ouvrez une course du programme. Gains totaux : <strong>{dh(gainsTotaux)}</strong>
      </p>

      <Etat chargement={chargement} erreur={erreur} />
      {engagements?.length === 0 && <p className="info">Aucun engagement pour le moment.</p>}

      {engagements?.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Course</th><th>Hippodrome</th><th>Cheval</th><th>N°</th><th>Jockey</th><th>Statut</th><th>Rang</th><th>Gain</th><th></th>
            </tr>
          </thead>
          <tbody>
            {engagements.map((p) => {
              const retirable =
                ["ENGAGE", "PARTANT"].includes(p.statut) && ["PROGRAMMEE", "CLOTUREE"].includes(p.course.statut);
              return (
                <tr key={p.id}>
                  <td>{dateCourte(p.course.reunion.date)}</td>
                  <td><Link to={`/courses/${p.course.id}`}>{p.course.nom}</Link></td>
                  <td>{p.course.reunion.hippodrome.nom}</td>
                  <td>{p.cheval.nom}</td>
                  <td>{p.numero ?? "—"}</td>
                  <td>{p.jockey ? `${p.jockey.prenom} ${p.jockey.nom}` : "—"}</td>
                  <td><Badge statut={p.statut} /></td>
                  <td>{p.rang ?? "—"}</td>
                  <td>{p.gain > 0 ? dh(p.gain) : "—"}</td>
                  <td>
                    {retirable && (
                      <button className="btn-lien danger" onClick={() => nonPartant(p)}>Non-partant</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
