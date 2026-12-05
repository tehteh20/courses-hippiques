import { useEffect, useState } from "react";
import { api } from "../api";
import { AuthContext } from "./useAuth";

// Fournit { user, pret, login, register, logout, rafraichir, setUser } à toute l'application
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pret, setPret] = useState(false); // false tant qu'on ne sait pas si une session est ouverte

  // Au chargement de la page : si le navigateur a un cookie de session valide, /me renvoie l'utilisateur.
  // Sinon Laravel répond 401 : on reste simplement "visiteur".
  useEffect(() => {
    api("/me")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setPret(true));
  }, []);

  async function login(email, password) {
    const user = await api("/login", { method: "POST", body: { email, password } });
    setUser(user);
    return user;
  }

  async function register(champs) {
    const user = await api("/register", { method: "POST", body: champs });
    setUser(user);
    return user;
  }

  async function logout() {
    try {
      await api("/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }

  async function rafraichir() {
    setUser(await api("/me"));
  }

  return (
    <AuthContext.Provider value={{ user, pret, login, register, logout, rafraichir, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
