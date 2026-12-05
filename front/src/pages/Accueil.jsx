import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import { useAuth } from "../auth/useAuth";
import Icone from "../components/Icone";
import Piste from "../components/Piste";
import { dateLongue, dh, heure, libelle } from "../utils/format";

// Les 4 étapes de la vie d'une course (cf. diagramme d'états du dossier de conception)
const ETAPES = [
  {
    icone: "engagement",
    titre: "Engagement",
    texte: "Le propriétaire engage son cheval sur une course programmée. Âge, réunion et nombre de places sont vérifiés automatiquement.",
  },
  {
    icone: "valide",
    titre: "Validation",
    texte: "L'organisation accepte l'engagement, attribue un numéro de dossard et un jockey disponible.",
  },
  {
    icone: "cadenas",
    titre: "Clôture",
    texte: "La liste des partants est figée. Les engagements non validés sont refusés.",
  },
  {
    icone: "drapeau",
    titre: "Arrivée",
    texte: "Le classement est saisi et l'allocation est répartie entre les cinq premiers.",
  },
];

const REPARTITION = [
  { place: "1er", part: 50 },
  { place: "2e", part: 20 },
  { place: "3e", part: 15 },
  { place: "4e", part: 10 },
  { place: "5e", part: 5 },
];

const ESPACES = [
  {
    icone: "utilisateur",
    titre: "Propriétaires",
    points: ["Gérez votre écurie", "Engagez vos chevaux en ligne", "Suivez vos gains course par course"],
  },
  {
    icone: "casque",
    titre: "Jockeys",
    points: ["Consultez vos montes à venir", "Retrouvez vos arrivées", "Victoires, podiums et gains"],
  },
  {
    icone: "bouclier",
    titre: "Organisation",
    points: ["Hippodromes, réunions et courses", "Validation des engagements", "Saisie officielle des arrivées"],
  },
];

export default function Accueil() {
  const { user } = useAuth();
  const { data: reunions } = useApi("/reunions?periode=avenir");
  const { data: hippodromes } = useApi("/hippodromes");
  const { data: chevaux } = useApi("/classements/chevaux");
  const { data: jockeys } = useApi("/classements/jockeys");

  const prochaine = reunions?.[0];
  const allocationsAVenir = reunions
    ?.flatMap((r) => r.courses)
    .filter((c) => c.statut !== "ANNULEE")
    .reduce((total, c) => total + c.allocation, 0);

  const chiffres = [
    { valeur: hippodromes?.length, libelle: "hippodromes" },
    { valeur: chevaux?.length, libelle: "chevaux à l'entraînement" },
    { valeur: jockeys?.length, libelle: "jockeys licenciés" },
    { valeur: allocationsAVenir !== undefined ? dh(allocationsAVenir) : undefined, libelle: "d'allocations à courir" },
  ];

  return (
    <>
      {/* ===== Bandeau principal ===== */}
      <section className="hero">
        <Piste />
        <div className="hero-interieur">
          <div className="hero-texte">
            <span className="surtitre">Saison hippique 2026</span>
            <h1>De l'engagement à l'arrivée, toute la course au même endroit.</h1>
            <p>
              Programme des réunions, engagements des propriétaires, montes des jockeys et résultats officiels avec
              répartition automatique des allocations.
            </p>
            <div className="hero-actions">
              <Link to="/programme" className="btn btn-or btn-grand">
                Voir le programme <Icone nom="fleche" taille={18} />
              </Link>
              {!user && (
                <Link to="/inscription" className="btn btn-contour btn-grand">
                  Espace propriétaire
                </Link>
              )}
            </div>
          </div>

          <aside className="carte-reunion">
            <span className="surtitre">Prochaine réunion</span>
            {prochaine ? (
              <>
                <h2>{prochaine.hippodrome.nom}</h2>
                <p className="meta">
                  <Icone nom="calendrier" taille={16} /> {dateLongue(prochaine.date)}
                  <Icone nom="lieu" taille={16} /> {prochaine.hippodrome.ville}
                </p>
                <ul>
                  {prochaine.courses.map((c) => (
                    <li key={c.id}>
                      <Link to={`/courses/${c.id}`}>
                        <span className="heure">{heure(c.heure_depart)}</span>
                        <span className="nom">
                          {c.nom}
                          <small>{libelle(c.discipline)} · {c.distance} m</small>
                        </span>
                        <span className="montant">{dh(c.allocation)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="meta">{reunions ? "Aucune réunion programmée." : "Chargement…"}</p>
            )}
          </aside>
        </div>
      </section>

      {/* ===== Chiffres clés ===== */}
      <section className="chiffres">
        {chiffres.map((c) => (
          <div key={c.libelle}>
            <strong>{c.valeur ?? "—"}</strong>
            <span>{c.libelle}</span>
          </div>
        ))}
      </section>

      {/* ===== Le parcours d'une course ===== */}
      <section className="bloc">
        <div className="bloc-titre">
          <span className="surtitre">Le parcours d'une course</span>
          <h2>Quatre étapes, des règles appliquées à chaque fois</h2>
        </div>
        <ol className="etapes">
          {ETAPES.map((e, i) => (
            <li key={e.titre}>
              <span className="etape-icone"><Icone nom={e.icone} taille={22} /></span>
              <span className="etape-numero">0{i + 1}</span>
              <h3>{e.titre}</h3>
              <p>{e.texte}</p>
            </li>
          ))}
        </ol>

        <div className="repartition">
          <div>
            <h3>Répartition de l'allocation</h3>
            <p>Calculée automatiquement à la saisie de l'arrivée.</p>
          </div>
          <div className="barre">
            {REPARTITION.map((r) => (
              <span key={r.place} style={{ flexGrow: r.part }}>
                <strong>{r.part} %</strong>
                {r.place}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Les meilleurs de la saison ===== */}
      <section className="bloc bloc-creme">
        <div className="bloc-titre">
          <span className="surtitre">Classements</span>
          <h2>Les meilleurs de la saison</h2>
        </div>
        <div className="podiums">
          <div className="podium">
            <h3><Icone nom="trophee" /> Chevaux</h3>
            <ol>
              {chevaux?.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link to={`/chevaux/${c.id}`}>{c.nom}</Link>
                  <span>{dh(c.gains)}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="podium">
            <h3><Icone nom="casque" /> Jockeys</h3>
            <ol>
              {jockeys?.slice(0, 5).map((j) => (
                <li key={j.id}>
                  {j.prenom} {j.nom}
                  <span>{j.victoires} victoire{j.victoires > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="centre">
          <Link to="/classements" className="lien-fleche">Tous les classements <Icone nom="fleche" taille={16} /></Link>
        </p>
      </section>

      {/* ===== Un espace pour chaque acteur ===== */}
      <section className="bloc">
        <div className="bloc-titre">
          <span className="surtitre">Espaces</span>
          <h2>Un espace pour chaque acteur</h2>
        </div>
        <div className="espaces">
          {ESPACES.map((e) => (
            <div key={e.titre} className="espace">
              <span className="etape-icone"><Icone nom={e.icone} taille={22} /></span>
              <h3>{e.titre}</h3>
              <ul>
                {e.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Appel à l'action ===== */}
      {!user && (
        <section className="appel">
          <Piste />
          <div>
            <h2>Vous êtes propriétaire ?</h2>
            <p>Créez votre compte et engagez votre premier cheval en quelques minutes.</p>
          </div>
          <Link to="/inscription" className="btn btn-or btn-grand">Créer mon compte</Link>
        </section>
      )}
    </>
  );
}
