import { useState } from "react";

// Formulaire générique décrit par une liste de champs :
//   [{ nom: "ville", label: "Ville", type: "text" | "number" | "date" | "time" | "password" | "email" | "select",
//      options: [{ valeur, texte }], requis: true }]
// Il gère lui-même les valeurs saisies, l'envoi et l'affichage des erreurs renvoyées par Laravel.
export default function Formulaire({ champs, initial = {}, onSubmit, texteBouton = "Enregistrer", onAnnuler }) {
  const [valeurs, setValeurs] = useState(() => {
    const depart = {};
    for (const c of champs) depart[c.nom] = initial[c.nom] ?? "";
    return depart;
  });
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  function changer(e) {
    setValeurs({ ...valeurs, [e.target.name]: e.target.value });
  }

  async function envoyer(e) {
    e.preventDefault(); // empêche le rechargement de la page
    setEnvoi(true);
    setErreurs({});
    setMessage(null);
    try {
      // Les champs vides partent en null (Laravel les accepte pour les champs "nullable")
      const donnees = {};
      for (const [cle, val] of Object.entries(valeurs)) donnees[cle] = val === "" ? null : val;
      await onSubmit(donnees);
    } catch (err) {
      setErreurs(err.champs || {});
      setMessage(err.message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form className="formulaire" onSubmit={envoyer}>
      <div className="champs">
        {champs
          .filter((c) => !c.visible || c.visible(valeurs))
          .map((c) => (
            <label key={c.nom} className={erreurs[c.nom] ? "en-erreur" : ""}>
              <span>
                {c.label}
                {c.requis && " *"}
              </span>
              {c.type === "select" ? (
                <select name={c.nom} value={valeurs[c.nom]} onChange={changer} required={c.requis}>
                  <option value="">— Choisir —</option>
                  {c.options.map((o) => (
                    <option key={o.valeur} value={o.valeur}>
                      {o.texte}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={c.nom}
                  type={c.type || "text"}
                  step={c.step}
                  value={valeurs[c.nom]}
                  onChange={changer}
                  required={c.requis}
                />
              )}
              {erreurs[c.nom] && <small>{erreurs[c.nom][0]}</small>}
            </label>
          ))}
      </div>

      {message && <p className="erreur">{message}</p>}

      <div className="actions">
        <button className="btn" disabled={envoi}>
          {envoi ? "Envoi…" : texteBouton}
        </button>
        {onAnnuler && (
          <button type="button" className="btn btn-gris" onClick={onAnnuler}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}

