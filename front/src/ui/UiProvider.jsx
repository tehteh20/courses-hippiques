import { useCallback, useEffect, useRef, useState } from "react";
import { UiContext } from "./useUi";
import Icone from "../components/Icone";

export function UiProvider({ children }) {
  const [dialogue, setDialogue] = useState(null); // { titre, message, bouton, danger, repondre }
  const [toasts, setToasts] = useState([]); // [{ id, texte, type }]
  const compteur = useRef(0);

  // Ouvre la boîte et renvoie une Promise résolue par true (Confirmer) ou false (Annuler).
  // C'est ce qui permet d'écrire : if (!(await confirmer(...))) return;
  const confirmer = useCallback(
    ({ titre = "Confirmer", message = "", bouton = "Confirmer", danger = false } = {}) =>
      new Promise((resolve) => {
        setDialogue({
          titre,
          message,
          bouton,
          danger,
          repondre: (reponse) => {
            setDialogue(null);
            resolve(reponse);
          },
        });
      }),
    [],
  );

  // Affiche un message en bas à droite pendant 4 secondes
  const notifier = useCallback((texte, type = "succes") => {
    const id = ++compteur.current;
    setToasts((liste) => [...liste, { id, texte, type }]);
    setTimeout(() => setToasts((liste) => liste.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <UiContext.Provider value={{ confirmer, notifier }}>
      {children}
      {dialogue && <Dialogue {...dialogue} />}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <Icone nom={t.type === "succes" ? "valide" : "drapeau"} taille={18} />
            {t.texte}
          </div>
        ))}
      </div>
    </UiContext.Provider>
  );
}

function Dialogue({ titre, message, bouton, danger, repondre }) {
  // Échap = Annuler, Entrée = Confirmer
  useEffect(() => {
    function clavier(e) {
      if (e.key === "Escape") repondre(false);
      if (e.key === "Enter") repondre(true);
    }
    window.addEventListener("keydown", clavier);
    return () => window.removeEventListener("keydown", clavier);
  }, [repondre]);

  return (
    <div className="voile" onClick={() => repondre(false)}>
      {/* stopPropagation : un clic DANS la boîte ne doit pas la fermer */}
      <div className="dialogue" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{titre}</h2>
        {message && <p>{message}</p>}
        <div className="actions">
          <button className="btn btn-gris" onClick={() => repondre(false)}>Annuler</button>
          <button className={`btn ${danger ? "btn-danger" : ""}`} onClick={() => repondre(true)} autoFocus>
            {bouton}
          </button>
        </div>
      </div>
    </div>
  );
}
