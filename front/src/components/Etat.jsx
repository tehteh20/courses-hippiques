// Affiche un indicateur de chargement ou un message d'erreur pendant un appel à l'API
export default function Etat({ chargement, erreur }) {
  if (chargement) {
    return (
      <div className="chargement" role="status">
        <span className="roue" aria-hidden="true" />
        Chargement…
      </div>
    );
  }
  if (erreur) return <p className="erreur">{erreur}</p>;
  return null;
}
