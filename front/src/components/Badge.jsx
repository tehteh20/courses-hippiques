import { libelle } from "../utils/format";

// Pastille colorée pour un statut (la couleur vient de la classe CSS "badge-<STATUT>")
export default function Badge({ statut }) {
  return <span className={`badge badge-${statut}`}>{libelle(statut)}</span>;
}
