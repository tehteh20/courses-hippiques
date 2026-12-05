import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import Etat from "./Etat";

// Protège une page : seul un utilisateur connecté avec le bon rôle peut la voir
export default function RequireRole({ role, children }) {
  const { user, pret } = useAuth();

  if (!pret) return <Etat chargement />;
  if (!user) return <Navigate to="/connexion" replace />;
  if (role && user.role !== role) return <p className="erreur">Cette page est réservée au rôle {role}.</p>;

  return children;
}
