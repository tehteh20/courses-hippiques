import { createContext, useContext } from "react";

// Contexte de l'interface : boîte de confirmation + notifications ("toasts").
export const UiContext = createContext(null);

// Dans un composant :
//   const { confirmer, notifier } = useUi();
//   if (!(await confirmer({ titre: "Supprimer ?", message: "…", danger: true }))) return;
//   notifier("Cheval ajouté.");
export function useUi() {
  return useContext(UiContext);
}
