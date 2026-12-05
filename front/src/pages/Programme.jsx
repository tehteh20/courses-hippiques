import { useState } from "react";
import useApi from "../hooks/useApi";
import Etat from "../components/Etat";
import CourseCard from "../components/CourseCard";
import { dateLongue, libelle } from "../utils/format";

const DISCIPLINES = ["PLAT", "TROT_ATTELE", "TROT_MONTE", "OBSTACLE"];

// Liste des réunions et de leurs courses.
// periode = "avenir" (programme) ou "passees" (résultats)
export default function Programme({ periode = "avenir" }) {
  const { data: reunions, erreur, chargement } = useApi(`/reunions?periode=${periode}`);
  const [hippodrome, setHippodrome] = useState("");
  const [discipline, setDiscipline] = useState("");

  // Hippodromes présents dans les réunions chargées (sans doublon) pour le menu de filtre
  const hippodromes = [...new Map((reunions || []).map((r) => [r.hippodrome.id, r.hippodrome])).values()];

  // Filtrage côté navigateur : on garde les réunions de l'hippodrome choisi,
  // puis dans chacune les courses de la discipline choisie ; une réunion vide disparaît.
  const visibles = (reunions || [])
    .filter((r) => !hippodrome || r.hippodrome.id === Number(hippodrome))
    .map((r) => ({ ...r, courses: r.courses.filter((c) => !discipline || c.discipline === discipline) }))
    .filter((r) => r.courses.length > 0);

  return (
    <section>
      <span className="surtitre">{periode === "avenir" ? "Programme" : "Résultats"}</span>
      <h1>{periode === "avenir" ? "Programme des courses" : "Résultats des courses"}</h1>

      <div className="filtres">
        <select value={hippodrome} onChange={(e) => setHippodrome(e.target.value)} aria-label="Hippodrome">
          <option value="">Tous les hippodromes</option>
          {hippodromes.map((h) => <option key={h.id} value={h.id}>{h.nom}</option>)}
        </select>
        <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} aria-label="Discipline">
          <option value="">Toutes les disciplines</option>
          {DISCIPLINES.map((d) => <option key={d} value={d}>{libelle(d)}</option>)}
        </select>
        {(hippodrome || discipline) && (
          <button className="btn-lien" onClick={() => { setHippodrome(""); setDiscipline(""); }}>
            Effacer les filtres
          </button>
        )}
      </div>

      <Etat chargement={chargement} erreur={erreur} />

      {reunions && visibles.length === 0 && (
        <div className="vide">
          <strong>Aucune course</strong>
          <p>{reunions.length === 0 ? "Aucune réunion pour le moment." : "Aucune course ne correspond à ces filtres."}</p>
        </div>
      )}

      {visibles.map((reunion) => (
        <article key={reunion.id} className="reunion">
          <h2>
            R{reunion.numero} — {reunion.hippodrome.nom}
            <small>
              {dateLongue(reunion.date)} · {reunion.hippodrome.ville}
            </small>
          </h2>
          <div className="grille">
            {reunion.courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
