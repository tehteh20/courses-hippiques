import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import Etat from "../../components/Etat";
import Icone from "../../components/Icone";
import { dateCourte, dh, heure } from "../../utils/format";

const SECTIONS = [
  { lien: "/admin/reunions", icone: "calendrier", titre: "Réunions & courses", texte: "Journées de courses, programme, engagements et arrivées." },
  { lien: "/admin/referentiel", icone: "lieu", titre: "Référentiel", texte: "Hippodromes, entraîneurs et jockeys." },
  { lien: "/admin/comptes", icone: "utilisateur", titre: "Comptes", texte: "Comptes administrateur et jockey." },
];

// Tableau de bord : ce qui demande une action de l'organisation, puis les accès aux sections
export default function AdminAccueil() {
  const { data, erreur, chargement } = useApi("/admin/tableau-de-bord");

  return (
    <section>
      <span className="surtitre">Espace organisation</span>
      <h1>Tableau de bord</h1>

      {!data && <Etat chargement={chargement} erreur={erreur} />}

      {data && (
        <>
          <div className="stats">
            <div className={data.chiffres.engagements_en_attente > 0 ? "a-traiter" : ""}>
              <strong>{data.chiffres.engagements_en_attente}</strong>engagements à valider
            </div>
            <div className={data.chiffres.courses_a_cloturer > 0 ? "a-traiter" : ""}>
              <strong>{data.chiffres.courses_a_cloturer}</strong>courses à clôturer
            </div>
            <div className={data.chiffres.resultats_a_saisir > 0 ? "a-traiter" : ""}>
              <strong>{data.chiffres.resultats_a_saisir}</strong>arrivées à saisir
            </div>
            <div>
              <strong>{dh(data.chiffres.gains_distribues)}</strong>gains distribués
            </div>
          </div>

          <div className="deux-colonnes">
            <ListeActions
              titre="Engagements en attente"
              vide="Aucun engagement à valider."
              courses={data.a_valider}
              detail={(c) => `${c.en_attente} en attente`}
            />
            <ListeActions
              titre="Courses à clôturer ou à saisir"
              vide="Rien à clôturer ni à saisir."
              courses={[...data.a_cloturer, ...data.a_saisir]}
              detail={(c) => (c.statut === "CLOTUREE" ? "Saisir l'arrivée" : "Clôturer")}
            />
          </div>
        </>
      )}

      <h2>Gestion</h2>
      <div className="grille">
        {SECTIONS.map((s) => (
          <Link key={s.lien} to={s.lien} className="carte">
            <span className="etape-icone"><Icone nom={s.icone} taille={22} /></span>
            <strong>{s.titre}</strong>
            <p>{s.texte}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ListeActions({ titre, vide, courses, detail }) {
  return (
    <div className="encadre">
      <h2>{titre}</h2>
      {courses.length === 0 ? (
        <p className="info">{vide}</p>
      ) : (
        <ul className="liste-actions">
          {courses.map((c) => (
            <li key={`${c.statut}-${c.id}`}>
              <Link to={`/admin/courses/${c.id}`}>
                <span>
                  <strong>{c.nom}</strong>
                  <small>
                    {c.reunion.hippodrome.nom} · {dateCourte(c.reunion.date)} à {heure(c.heure_depart)}
                  </small>
                </span>
                <span className="pastille">{detail(c)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
