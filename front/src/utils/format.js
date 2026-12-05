// Fonctions d'affichage partagées par toutes les pages

export function dh(montant) {
  return `${Number(montant || 0).toLocaleString("fr-FR")} DH`;
}

export function dateLongue(iso) {
  if (!iso) return "";
  // "2026-12-15" -> "mardi 15 décembre 2026" (on fixe midi pour éviter les décalages de fuseau)
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function dateCourte(iso) {
  if (!iso) return "";
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString("fr-FR");
}

export function heure(h) {
  return h ? h.slice(0, 5) : ""; // MySQL renvoie "15:00:00", on garde "15:00"
}

export function temps(secondes) {
  if (secondes === null || secondes === undefined) return "—";
  const m = Math.floor(secondes / 60);
  const s = (secondes - m * 60).toFixed(2).padStart(5, "0");
  return `${m}'${s}"`;
}

export function age(dateNaissance) {
  return new Date().getFullYear() - Number(dateNaissance.slice(0, 4));
}

export const LIBELLES = {
  PLAT: "Plat",
  TROT_ATTELE: "Trot attelé",
  TROT_MONTE: "Trot monté",
  OBSTACLE: "Obstacle",
  GAZON: "Gazon",
  SABLE: "Sable",
  MALE: "Mâle",
  FEMELLE: "Femelle",
  HONGRE: "Hongre",
  PUR_SANG_ARABE: "Pur-sang arabe",
  PUR_SANG_ANGLAIS: "Pur-sang anglais",
  TROTTEUR: "Trotteur",
  PROGRAMMEE: "Programmée",
  CLOTUREE: "Clôturée",
  TERMINEE: "Terminée",
  ANNULEE: "Annulée",
  ENGAGE: "Engagé",
  REFUSE: "Refusé",
  PARTANT: "Partant",
  NON_PARTANT: "Non-partant",
  ARRIVE: "Arrivé",
  NON_CLASSE: "Non classé",
  DISQUALIFIE: "Disqualifié",
  ADMIN: "Administrateur",
  PROPRIETAIRE: "Propriétaire",
  JOCKEY: "Jockey",
};

export function libelle(code) {
  return LIBELLES[code] || code;
}

// Transforme une liste de codes en options de <select> : ["GAZON","SABLE"] -> [{valeur:"GAZON", texte:"Gazon"}, ...]
export function options(codes) {
  return codes.map((c) => ({ valeur: c, texte: libelle(c) }));
}
