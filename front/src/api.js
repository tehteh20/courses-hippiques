// Toutes les requêtes vers l'API Laravel passent par cette fonction.
//
// Authentification par SESSION : après la connexion, Laravel crée une session PHP et le navigateur
// garde son cookie. Il suffit de demander au navigateur de l'envoyer à chaque requête
// (credentials: "include"). Rien n'est stocké côté JavaScript.
//
// Protection CSRF : pour toute requête qui modifie des données (POST, PUT, DELETE), Laravel exige
// le jeton du cookie "XSRF-TOKEN" recopié dans l'en-tête "X-XSRF-TOKEN". Un autre site ne peut pas
// lire ce cookie, donc il ne peut pas fabriquer une requête à notre place.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const RACINE = BASE_URL.replace(/\/api$/, ""); // http://localhost:8000

function lireCookie(nom) {
  const ligne = document.cookie.split("; ").find((c) => c.startsWith(nom + "="));
  return ligne ? decodeURIComponent(ligne.split("=")[1]) : null;
}

// Demande à Laravel un cookie XSRF-TOKEN tout neuf
async function preparerCsrf() {
  await fetch(RACINE + "/sanctum/csrf-cookie", { credentials: "include" });
}

export async function api(chemin, { method = "GET", body } = {}, dejaReessaye = false) {
  const modification = method !== "GET";
  if (modification && !lireCookie("XSRF-TOKEN")) await preparerCsrf();

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (modification) headers["X-XSRF-TOKEN"] = lireCookie("XSRF-TOKEN");

  const reponse = await fetch(BASE_URL + chemin, {
    method,
    headers,
    credentials: "include", // envoie le cookie de session
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 419 = jeton CSRF expiré (ex. session expirée) : on en redemande un et on réessaie une seule fois
  if (reponse.status === 419 && !dejaReessaye) {
    await preparerCsrf();
    return api(chemin, { method, body }, true);
  }

  // 204 = succès sans contenu (ex. suppression)
  if (reponse.status === 204) return null;

  const data = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    // Laravel renvoie { message, errors: { champ: [messages] } }
    const erreur = new Error(premierMessage(data) || `Erreur ${reponse.status}`);
    erreur.status = reponse.status;
    erreur.champs = data?.errors || {};
    throw erreur;
  }

  return data;
}

function premierMessage(data) {
  if (!data) return null;
  if (data.errors) {
    const premier = Object.values(data.errors)[0];
    if (premier?.length) return premier[0];
  }
  return data.message;
}
