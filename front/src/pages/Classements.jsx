import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import Etat from "../components/Etat";
import { dh } from "../utils/format";

export default function Classements() {
  const [onglet, setOnglet] = useState("chevaux");

  return (
    <section>
      <h1>Classements</h1>
      <div className="onglets">
        <button className={onglet === "chevaux" ? "actif" : ""} onClick={() => setOnglet("chevaux")}>
          Chevaux (gains)
        </button>
        <button className={onglet === "jockeys" ? "actif" : ""} onClick={() => setOnglet("jockeys")}>
          Jockeys (victoires)
        </button>
      </div>

      {/* Un seul des deux composants existe à la fois : changer d'onglet le remplace */}
      {onglet === "chevaux" ? <ClassementChevaux /> : <ClassementJockeys />}
    </section>
  );
}

function ClassementChevaux() {
  const { data: chevaux, erreur, chargement } = useApi("/classements/chevaux");
  if (!chevaux) return <Etat chargement={chargement} erreur={erreur} />;

  return (
    <table>
      <thead>
        <tr><th>#</th><th>Cheval</th><th>Propriétaire</th><th>Courses</th><th>Victoires</th><th>Gains</th></tr>
      </thead>
      <tbody>
        {chevaux.map((c, i) => (
          <tr key={c.id}>
            <td>{i + 1}</td>
            <td><Link to={`/chevaux/${c.id}`}>{c.nom}</Link></td>
            <td>{c.proprietaire.prenom} {c.proprietaire.nom}</td>
            <td>{c.courses_courues}</td>
            <td>{c.victoires}</td>
            <td><strong>{dh(c.gains)}</strong></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ClassementJockeys() {
  const { data: jockeys, erreur, chargement } = useApi("/classements/jockeys");
  if (!jockeys) return <Etat chargement={chargement} erreur={erreur} />;

  return (
    <table>
      <thead>
        <tr><th>#</th><th>Jockey</th><th>Licence</th><th>Montes</th><th>Victoires</th><th>Podiums</th><th>Gains</th></tr>
      </thead>
      <tbody>
        {jockeys.map((j, i) => (
          <tr key={j.id}>
            <td>{i + 1}</td>
            <td>{j.prenom} {j.nom}</td>
            <td>{j.numero_licence}</td>
            <td>{j.montes}</td>
            <td><strong>{j.victoires}</strong></td>
            <td>{j.podiums}</td>
            <td>{dh(j.gains)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
