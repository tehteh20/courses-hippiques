import { useCallback, useEffect, useState } from "react";
import { api } from "../api";

// Charge une ressource de l'API au montage du composant (et quand le chemin change).
// Renvoie { data, erreur, chargement, recharger }.
export default function useApi(chemin) {
  const [etat, setEtat] = useState({ data: null, erreur: null, chargement: true });
  // Augmenter ce compteur relance l'effet, donc recharge les données
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let annule = false; // si le composant disparaît (ou le chemin change) avant la réponse, on l'ignore

    api(chemin)
      .then((data) => {
        if (!annule) setEtat({ data, erreur: null, chargement: false });
      })
      .catch((e) => {
        if (!annule) setEtat((ancien) => ({ ...ancien, erreur: e.message, chargement: false }));
      });

    return () => {
      annule = true;
    };
  }, [chemin, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);

  return { ...etat, recharger };
}
