import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Questions de suite sous la réponse (05/12/2026) : lecture du bloc ```suivi et retrait du texte copié.
const lire = (c) => readFile(new URL(c, import.meta.url), "utf8");
const source = await lire("../lib/suggestionsSuivi.ts");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

// --- Lecture du JSON : objet, tableau seul, doublons, vides, plafond de 4, longueur bornée.
assert.deepEqual(m.analyserSuggestionsSuivi({ questions: ["A ?", "B ?"] }), ["A ?", "B ?"]);
assert.deepEqual(m.analyserSuggestionsSuivi(["A ?", "B ?"]), ["A ?", "B ?"]);
assert.deepEqual(m.analyserSuggestionsSuivi({ questions: ["A ?", "a ?", "  ", 3, null, "B ?"] }), ["A ?", "B ?"]);
assert.equal(m.analyserSuggestionsSuivi({ questions: ["1", "2", "3", "4", "5", "6"] }).length, 4);
assert.equal(m.analyserSuggestionsSuivi({ questions: ["x".repeat(500)] })[0].length, m.LONGUEUR_MAX_SUGGESTION);
assert.deepEqual(m.analyserSuggestionsSuivi({ questions: ["Une   question\nsur deux lignes ?"] }), ["Une question sur deux lignes ?"]);
assert.equal(m.analyserSuggestionsSuivi({ questions: [] }), null);
assert.equal(m.analyserSuggestionsSuivi({ autre: 1 }), null);
assert.equal(m.analyserSuggestionsSuivi("texte"), null);
assert.equal(m.analyserSuggestionsSuivi(null), null);

// --- Extraction depuis le texte du message.
const reponse = "Voici la réponse.\n\n```suivi\n{\"questions\": [\"Et pour l'Afrique ?\", \"Quels prix ?\"]}\n```";
assert.deepEqual(m.extraireSuggestionsSuivi(reponse), ["Et pour l'Afrique ?", "Quels prix ?"]);
assert.equal(m.extraireSuggestionsSuivi("Pas de bloc ici."), null);
assert.equal(m.extraireSuggestionsSuivi(""), null);
// Bloc encore ouvert (réponse en train d'arriver) : jamais de suggestion.
assert.equal(m.extraireSuggestionsSuivi("Texte\n\n```suivi\n{\"questions\": [\"A ?\"]}"), null);
// JSON cassé : rien, pas d'erreur.
assert.equal(m.extraireSuggestionsSuivi("Texte\n\n```suivi\n{questions: oups}\n```"), null);
// Deux blocs : le dernier lisible gagne.
assert.deepEqual(
  m.extraireSuggestionsSuivi("a\n```suivi\n[\"Premier ?\"]\n```\nb\n```suivi\n[\"Second ?\"]\n```"),
  ["Second ?"]
);
// Un autre bloc de code n'est pas touché.
assert.equal(m.extraireSuggestionsSuivi("```js\nconst x = 1;\n```"), null);

// --- Retrait du texte copié ou lu à voix haute.
assert.equal(m.retirerBlocSuivi(reponse), "Voici la réponse.");
assert.equal(m.retirerBlocSuivi("Texte seul"), "Texte seul");
assert.equal(m.retirerBlocSuivi("Texte\n\n```suivi\n{\"questions\": [\"A ?\"]}"), "Texte", "bloc ouvert retiré aussi");
assert.equal(m.retirerBlocSuivi("```js\nx\n```\n\n```suivi\n[\"A ?\"]\n```"), "```js\nx\n```", "le code normal reste");

// --- Textes de l'interface en français et en anglais.
assert.ok(m.TEXTES_SUIVI.fr.liste && m.TEXTES_SUIVI.en.liste);
assert.ok(!m.TEXTES_SUIVI.fr.liste.includes("--") && !m.TEXTES_SUIVI.en.liste.includes("--"));

// --- Câblage : le bloc est invisible dans le texte et affiché sous la réponse.
const markdown = await lire("../components/chat/composantsMarkdownRiches.tsx");
assert.match(markdown, /case "suivi":\s*(\/\/[^\n]*\n\s*)*return null;/);
const autonome = await lire("../components/chat/RenduMarkdownAutonome.tsx");
assert.match(autonome, /case "suivi":\s*(\/\/[^\n]*\n\s*)*return null;/);
const bulle = await lire("../components/chat/BulleMessage.tsx");
assert.match(bulle, /<SuggestionsSuivi\s+questions=\{suggestionsSuivi\}/);
assert.match(bulle, /writeText\(retirerBlocSuivi\(message\.content\)\)/);
assert.match(bulle, /precedent\.peutSuggererSuivi === suivant\.peutSuggererSuivi/);
const chat = await lire("../components/chat/ChatIA.tsx");
assert.match(chat, /peutSuggererSuivi=\{/);
assert.match(chat, /texteAInserer=\{suggestionASaisir\}/);
assert.match(chat, /onApercuSuggestion=\{apercuSuggestionSuivi\}/);
const suggestions = await lire("../components/chat/SuggestionsSuivi.tsx");
assert.match(suggestions, /onMouseEnter=\{\(\) => onApercu\?\.\(q\)\}/);
assert.match(suggestions, /onMouseLeave=\{\(\) => onFinApercu\?\.\(\)\}/);
const saisie = await lire("../components/chat/BarreDeSaisie.tsx");
assert.match(saisie, /mode === "apercu"/);
assert.match(saisie, /mode === "fin"/);
assert.match(saisie, /\}, \[texteAffiche\]\);/, "la hauteur suit le texte");
assert.match(saisie, /new ResizeObserver/, "la hauteur suit la largeur");
assert.match(saisie, /function ajusterHauteurTexte\(\) \{[^}]*?if \(avantApercuRef\.current !== null\) return;/s, "hauteur gelée pendant le survol, sinon la page tremble");

console.log("suggestions de suite : OK");
