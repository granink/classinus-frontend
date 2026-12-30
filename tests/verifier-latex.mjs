// Vérifie la réparation des écritures LaTeX avant le lecteur Markdown (lib/reparerLatex.ts).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dossier = mkdtempSync(path.join(process.cwd(), ".test-latex-"));
try {
  execFileSync("npx", ["tsc", "lib/reparerLatex.ts", "lib/formulesDollar.ts", "lib/langageBloc.ts", "lib/formulesMermaid.ts", "lib/aFormule.ts", "--outDir", dossier, "--module", "commonjs", "--moduleResolution", "node", "--target", "es2022", "--skipLibCheck", "--esModuleInterop"], { stdio: "ignore", shell: process.platform === "win32" });
} catch (erreur) {
  console.debug("tsc a signalé des types, le code émis est testé quand même", erreur.status);
}
try {
  const { writeFileSync } = await import("node:fs");
  writeFileSync(path.join(dossier, "package.json"), '{"type":"commonjs"}');
  const { reparerLatex } = (await import(pathToFileURL(path.join(dossier, "reparerLatex.js")).href)).default;
  const cas = [
    ["\\begin{align} a&=b \\end{align}", "$$\n\\begin{align} a&=b \\end{align}\n$$"],
    ["$ \\frac{1}{2} $", "$\\frac{1}{2}$"],
    ["$$x^2$$", "$$\nx^2\n$$"],
    ["\\[x^2\\]", "$$\nx^2\n$$"],
    ["| $|x|$ |", "| $\\vert{}x\\vert{}$ |"],
    ["$$\n\\begin{matrix}a\\end{matrix}\n$$", "$$\n\\begin{matrix}a\\end{matrix}\n$$"],
    ["```latex\n\\begin{align}a\\end{align}\n```", "```latex\n\\begin{align}a\\end{align}\n```"],
    ["`\\(x\\)`", "`\\(x\\)`"],
    ["de 5 $ à 10 $", "de 5 $ à 10 $"],
    ["| $5 | $10 |", "| $5 | $10 |"],
  ];
  for (const [entree, attendu] of cas) assert.equal(reparerLatex(entree), attendu, entree);
  const charger = async (nom) => (await import(pathToFileURL(path.join(dossier, nom)).href)).default;
  const { langageEffectif } = await charger("langageBloc.js");
  assert.equal(langageEffectif("", "flowchart TD\n A-->B"), "mermaid");
  assert.equal(langageEffectif("Mermaid", "graph TD"), "mermaid");
  assert.equal(langageEffectif("organigramme", "flowchart TD\n A-->B"), "mermaid");
  assert.equal(langageEffectif("json", '{"type":"formules"}'), "fiche");
  assert.equal(langageEffectif("", "graph = {}"), "");
  assert.equal(langageEffectif("python", "gantt\n"), "python");
  const { formulesPourMermaid } = await charger("formulesMermaid.js");
  assert.equal(formulesPourMermaid('A["$x^2$"] --> B["\\(y\\)"]'), 'A["$$x^2$$"] --> B["$$y$$"]');
  assert.equal(formulesPourMermaid('A["5 $ puis 10 $"]'), 'A["5 $ puis 10 $"]');
  assert.ok(formulesPourMermaid("mindmap\n  root((\"Séries\"))\n    n1[\"$u_n$\"]").startsWith("flowchart LR"));
  assert.ok(formulesPourMermaid("mindmap\n  root((A))").startsWith("mindmap"));
  console.log(`LaTeX : ${cas.length} cas conformes, blocs et diagrammes conformes.`);
} finally {
  rmSync(dossier, { recursive: true, force: true });
}
