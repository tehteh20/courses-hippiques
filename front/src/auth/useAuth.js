import { createContext, useContext } from "react";

// Le "contexte" rend l'utilisateur connecté accessible à tous les composants,
// sans le passer de parent en enfant par les props.
export const AuthContext = createContext(null);

// Dans n'importe quel composant : const { user, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
