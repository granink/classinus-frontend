import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

// Vérifie la logique des filtres du panneau des modèles (lib/filtresModeles.ts), sans navigateur.
// L'import de lib/effortModele (qui dépend de la langue de l'interface) est remplacé par un double simple :
// ce test ne vérifie que le filtrage, pas le choix de la langue.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = (await readFile(new URL("../lib/filtresModeles.ts", import.meta.url), "utf8")).replace(
  /import \{ libelleParLangue \} from "@\/lib\/effortModele";/,
  'const libelleParLangue = (libelles) => (libelles && (libelles.fr ?? Object.values(libelles)[0])) || "";'
);
const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
const { FILTRE_VIDE, filtresAffichables, texteFiltre, libellePuissance, modeleCorrespond, cleAnimationFiltre } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);

const catalogue = {
  specialites: [
    { id: "code", libelles: { fr: "Code", en: "Code" } },
    { id: "design", libelles: { fr: "Design", en: "Design" } },
  ],
  puissances: [
    { groupe: 1, libelles: { fr: "Élite", en: "Elite" } },
    { groupe: 2, libelles: { fr: "Puissant", en: "Powerful" } },
  ],
  textes: { tous: { fr: "Tous", en: "All" }, disponible: { fr: "Disponible", en: "Available" } },
};

// Sans catalogue, ou catalogue vide : aucun filtre affiché, le panneau reste comme avant.
assert.equal(filtresAffichables(null), false);
assert.equal(filtresAffichables(undefined), false);
assert.equal(filtresAffichables({ specialites: [], puissances: [], textes: {} }), false);
assert.equal(filtresAffichables(catalogue), true);
assert.equal(filtresAffichables({ specialites: [], puissances: catalogue.puissances, textes: {} }), true);

// Sans filtre actif, tout correspond, même un modèle sans spécialité ni groupe.
assert.equal(modeleCorrespond({}, FILTRE_VIDE), true);

// Un modèle a plusieurs spécialités : il correspond dès qu'il a celle choisie.
const polyvalent = { specialites: ["code", "design"], groupe: 2 };
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, specialite: "code" }), true);
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, specialite: "design" }), true);
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, specialite: "redaction" }), false);
// Un modèle pas encore classé disparaît dès qu'une spécialité est choisie.
assert.equal(modeleCorrespond({ groupe: 1 }, { ...FILTRE_VIDE, specialite: "code" }), false);

// Puissance : le groupe doit être exactement celui choisi ; un modèle sans groupe disparaît.
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, puissance: 2 }), true);
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, puissance: 1 }), false);
assert.equal(modeleCorrespond({ specialites: ["code"] }, { ...FILTRE_VIDE, puissance: 1 }), false);
assert.equal(modeleCorrespond({ groupe: null }, { ...FILTRE_VIDE, puissance: 1 }), false);

// Les deux filtres se cumulent.
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, specialite: "code", puissance: 2 }), true);
assert.equal(modeleCorrespond(polyvalent, { ...FILTRE_VIDE, specialite: "code", puissance: 1 }), false);

// Disponible ne cache jamais rien : il ne change que l'ordre.
assert.equal(modeleCorrespond({}, { ...FILTRE_VIDE, disponibleSeulement: true }), true);

// Noms de puissance : connus, inconnus, groupe absent.
assert.equal(libellePuissance(catalogue, 1), "Élite");
assert.equal(libellePuissance(catalogue, 2), "Puissant");
assert.equal(libellePuissance(catalogue, 5), "");
assert.equal(libellePuissance(catalogue, null), "");
assert.equal(libellePuissance(null, 1), "");

// Mots des onglets : vides quand Supabase n'en donne pas (jamais de mot de repli écrit dans le code).
assert.equal(texteFiltre(catalogue, "tous"), "Tous");
assert.equal(texteFiltre(catalogue, "aucun_resultat"), "");
assert.equal(texteFiltre(null, "tous"), "");

// La clé de l'animation change à chaque changement de filtre, et seulement à ce moment.
const cles = new Set([
  cleAnimationFiltre(FILTRE_VIDE),
  cleAnimationFiltre({ ...FILTRE_VIDE, specialite: "code" }),
  cleAnimationFiltre({ ...FILTRE_VIDE, puissance: 1 }),
  cleAnimationFiltre({ ...FILTRE_VIDE, disponibleSeulement: true }),
  cleAnimationFiltre({ specialite: "code", puissance: 1, disponibleSeulement: true }),
]);
assert.equal(cles.size, 5);
assert.equal(cleAnimationFiltre(FILTRE_VIDE), cleAnimationFiltre({ specialite: null, puissance: null, disponibleSeulement: false }));
console.log("OK : filtres du panneau des modèles");
