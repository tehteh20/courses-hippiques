import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import Etat from "../components/Etat";
import { age, dh, libelle } from "../utils/format";

export default function Chevaux() {
  const { data: chevaux, erreur, chargement } = useApi("/chevaux");
  const [recherche, setRecherche] = useState("");

  // Filtre côté client : on garde les chevaux dont le nom contient le texte tapé
  const visibles = chevaux?.filter((c) => c.nom.toLowerCase().includes(recherche.toLowerCase()));

  return (
    <section>
      <h1>Chevaux</h1>
      <input
        className="recherche"
        placeholder="Rechercher un cheval…"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />
      <Etat chargement={chargement} erreur={erreur} />

      {visibles && (
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Âge</th>
              <th>Sexe</th>
              <th>Race</th>
              <th>Propriétaire</th>
              <th>Entraîneur</th>
              <th>Victoires</th>
              <th>Gains</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/chevaux/${c.id}`}>{c.nom}</Link></td>
                <td>{age(c.date_naissance)} ans</td>
                <td>{libelle(c.sexe)}</td>
                <td>{libelle(c.race)}</td>
                <td>{c.proprietaire.prenom} {c.proprietaire.nom}</td>
                <td>{c.entraineur ? `${c.entraineur.prenom} ${c.entraineur.nom}` : "—"}</td>
                <td>{c.victoires}</td>
                <td>{dh(c.gains)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
