import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Bloc ```skills du chat : lecture prudente (lib/affichageSkills.ts), textes et câblage.
const lire = (c) => readFile(new URL(c, import.meta.url), "utf8");
const source = await lire("../lib/affichageSkills.ts");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

const id = "123e4567-e89b-12d3-a456-426614174000";
const gh = { source: "github", nom: "PDF", depot: "alice/pdf", dossier: "/pdf/", etoiles: 3.7 };
const lu = m.analyserSkills({ titre: "T", skills: [gh, gh, { source: "classinus", nom: "C", id }] });
assert.equal(lu.skills.length, 2, "un doublon est écarté");
assert.equal(lu.skills[0].dossier, "pdf");
assert.equal(lu.skills[0].etoiles, 3);

for (const mauvais of [
  { ...gh, depot: "alice" },
  { ...gh, depot: "https://evil.test/x" },
  { ...gh, dossier: "../secret" },
  { source: "classinus", nom: "C", id: "1" },
  { ...gh, nom: "  " },
]) assert.equal(m.analyserSkills({ skills: [mauvais] }), null, JSON.stringify(mauvais));
assert.equal(m.analyserSkills(null), null);
assert.equal(m.analyserSkills({ skills: Array.from({ length: 30 }, (_, i) => ({ ...gh, dossier: "d" + i })) }).skills.length, m.NB_SKILLS_MAX);

assert.deepEqual(Object.keys(m.TEXTES_SKILLS.fr), Object.keys(m.TEXTES_SKILLS.en));

const carte = await lire("../components/chat/affichages/CarteSkills.tsx");
const apercu = await lire("../components/chat/affichages/ApercuSkillModal.tsx");
const rendu = await lire("../components/chat/affichages/rendreAffichageRiche.tsx");
const erreurs = await lire("../lib/erreurs.ts");
assert.ok(!/ajouterSkill/.test(carte), "la liste n'ajoute jamais rien");
assert.ok(rendu.includes("CarteSkills"));
for (const code of ["AFFICHAGE_SKILLS_INVALIDE", "SKILLS_GITHUB_INDISPONIBLE", "SKILLS_GITHUB_LIMITE", "SKILL_GITHUB_INTROUVABLE", "SKILL_GITHUB_REFERENCE_INVALIDE", "SKILL_GITHUB_ILLISIBLE"])
  assert.equal(erreurs.split(`    ${code}:`).length - 1, 2, `${code} en français et en anglais`);
for (const [nom, texte] of Object.entries({ source, carte, apercu })) {
  assert.ok(!/(^|\s)--(\s|$)|—/m.test(texte), `${nom} : pas de double tiret ni de tiret long`);
  const couleurs = (texte.match(/#[0-9a-fA-F]{6}\b/g) || []).filter((c) => c !== "#1A0D02");
  assert.deepEqual(couleurs, [], `${nom} : pas de couleur en dur`);
}
console.log("Skills GitHub : OK");
