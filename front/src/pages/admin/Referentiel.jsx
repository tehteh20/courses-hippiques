import { useState } from "react";
import Crud from "../../components/Crud";
import { dateCourte, libelle, options } from "../../utils/format";

// Chaque onglet = un <Crud> configuré avec ses champs et ses colonnes
const ONGLETS = {
  hippodromes: {
    titre: "Hippodromes",
    chemin: "/admin/hippodromes",
    champs: [
      { nom: "nom", label: "Nom", requis: true },
      { nom: "ville", label: "Ville", requis: true },
      { nom: "type_piste", label: "Piste", type: "select", requis: true, options: options(["GAZON", "SABLE"]) },
    ],
    colonnes: [
      { titre: "Nom", valeur: (h) => h.nom },
      { titre: "Ville", valeur: (h) => h.ville },
      { titre: "Piste", valeur: (h) => libelle(h.type_piste) },
    ],
  },
  entraineurs: {
    titre: "Entraîneurs",
    chemin: "/admin/entraineurs",
    champs: [
      { nom: "prenom", label: "Prénom", requis: true },
      { nom: "nom", label: "Nom", requis: true },
      { nom: "telephone", label: "Téléphone" },
    ],
    colonnes: [
      { titre: "Nom", valeur: (e) => `${e.prenom} ${e.nom}` },
      { titre: "Téléphone", valeur: (e) => e.telephone || "—" },
      { titre: "Chevaux", valeur: (e) => e.chevaux_count },
    ],
  },
  jockeys: {
    titre: "Jockeys",
    chemin: "/admin/jockeys",
    champs: [
      { nom: "prenom", label: "Prénom", requis: true },
      { nom: "nom", label: "Nom", requis: true },
      { nom: "numero_licence", label: "N° de licence", requis: true },
      { nom: "poids", label: "Poids (kg)", type: "number", step: "0.5", requis: true },
      { nom: "date_naissance", label: "Date de naissance", type: "date", requis: true },
    ],
    colonnes: [
      { titre: "Nom", valeur: (j) => `${j.prenom} ${j.nom}` },
      { titre: "Licence", valeur: (j) => j.numero_licence },
      { titre: "Poids", valeur: (j) => `${j.poids} kg` },
      { titre: "Naissance", valeur: (j) => dateCourte(j.date_naissance) },
      { titre: "Compte", valeur: (j) => j.user?.email || "—" },
    ],
  },
};

export default function Referentiel() {
  const [onglet, setOnglet] = useState("hippodromes");
  const config = ONGLETS[onglet];

  return (
    <section>
      <h1>Référentiel</h1>
      <div className="onglets">
        {Object.entries(ONGLETS).map(([cle, o]) => (
          <button key={cle} className={onglet === cle ? "actif" : ""} onClick={() => setOnglet(cle)}>
            {o.titre}
          </button>
        ))}
      </div>
      {/* key={onglet} : un Crud tout neuf pour chaque onglet */}
      <Crud key={onglet} {...config} />
    </section>
  );
}
