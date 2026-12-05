import { Route, Routes } from "react-router-dom";
import Layout, { Contenu } from "./components/Layout";
import RequireRole from "./components/RequireRole";
import Accueil from "./pages/Accueil";
import Programme from "./pages/Programme";
import CourseDetail from "./pages/CourseDetail";
import Chevaux from "./pages/Chevaux";
import ChevalDetail from "./pages/ChevalDetail";
import Classements from "./pages/Classements";
import Connexion from "./pages/Connexion";
import Inscription from "./pages/Inscription";
import MesChevaux from "./pages/proprietaire/MesChevaux";
import MesEngagements from "./pages/proprietaire/MesEngagements";
import MesMontes from "./pages/jockey/MesMontes";
import AdminAccueil from "./pages/admin/AdminAccueil";
import Referentiel from "./pages/admin/Referentiel";
import Reunions from "./pages/admin/Reunions";
import GestionCourse from "./pages/admin/GestionCourse";
import Comptes from "./pages/admin/Comptes";
import MonCompte from "./pages/MonCompte";
import PageIntrouvable from "./pages/PageIntrouvable";

// Chaque <Route> associe une URL à une page.
// Les routes imbriquées héritent du gabarit de leur parent (Layout = navbar + footer, Contenu = page centrée).
export default function App() {
  return (
    <Routes>
      {/* Écrans plein écran, sans navbar */}
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />

      <Route element={<Layout />}>
        <Route path="/" element={<Accueil />} />

        <Route element={<Contenu />}>
          {/* Pages publiques */}
          <Route path="/programme" element={<Programme periode="avenir" />} />
          <Route path="/resultats" element={<Programme periode="passees" />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/chevaux" element={<Chevaux />} />
          <Route path="/chevaux/:id" element={<ChevalDetail />} />
          <Route path="/classements" element={<Classements />} />

          {/* Tous les utilisateurs connectés (pas de rôle précis) */}
          <Route path="/mon-compte" element={<RequireRole><MonCompte /></RequireRole>} />

          {/* Propriétaire */}
          <Route path="/mes-chevaux" element={<RequireRole role="PROPRIETAIRE"><MesChevaux /></RequireRole>} />
          <Route path="/mes-engagements" element={<RequireRole role="PROPRIETAIRE"><MesEngagements /></RequireRole>} />

          {/* Jockey */}
          <Route path="/mes-montes" element={<RequireRole role="JOCKEY"><MesMontes /></RequireRole>} />

          {/* Administrateur */}
          <Route path="/admin" element={<RequireRole role="ADMIN"><AdminAccueil /></RequireRole>} />
          <Route path="/admin/referentiel" element={<RequireRole role="ADMIN"><Referentiel /></RequireRole>} />
          <Route path="/admin/reunions" element={<RequireRole role="ADMIN"><Reunions /></RequireRole>} />
          <Route path="/admin/courses/:id" element={<RequireRole role="ADMIN"><GestionCourse /></RequireRole>} />
          <Route path="/admin/comptes" element={<RequireRole role="ADMIN"><Comptes /></RequireRole>} />

          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Route>
    </Routes>
  );
}
