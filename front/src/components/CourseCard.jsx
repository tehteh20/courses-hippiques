import { Link } from "react-router-dom";
import Badge from "./Badge";
import { dh, heure, libelle } from "../utils/format";

// Une course dans le programme d'une réunion
export default function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course.id}`} className="carte carte-course">
      <div className="carte-entete">
        <strong>
          C{course.numero} — {course.nom}
        </strong>
        <Badge statut={course.statut} />
      </div>
      <p>
        {heure(course.heure_depart)} · {libelle(course.discipline)} · {course.distance} m · {course.age_min}–{course.age_max} ans
      </p>
      <p className="carte-pied">
        <span>Allocation : {dh(course.allocation)}</span>
        <span>
          Partants : {course.nb_partants ?? "—"} / {course.nb_max_partants}
        </span>
      </p>
    </Link>
  );
}
