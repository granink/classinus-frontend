// Extensions CodeMirror par langage, pour l'éditeur de code du Bureau
// (voir components/bureau/EditeurCode.tsx). Mêmes clés que
// EXTENSION_PAR_LANGAGE (components/chat/BlocCode.tsx), pour rester
// cohérent avec la détection de langage déjà utilisée côté chat -- un
// langage absent d'ici ne casse rien, l'éditeur reste utilisable sans
// coloration syntaxique (même philosophie que lib/coloration.ts pour
// highlight.js).
import type { Extension } from "@codemirror/state";
import { cpp } from "@codemirror/lang-cpp";
import { css } from "@codemirror/lang-css";
import { go } from "@codemirror/lang-go";
import { html } from "@codemirror/lang-html";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { php } from "@codemirror/lang-php";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { sql } from "@codemirror/lang-sql";
import { yaml } from "@codemirror/lang-yaml";
import { vue } from "@codemirror/lang-vue";
import { StreamLanguage } from "@codemirror/language";
import { csharp, dart, kotlin, scala } from "@codemirror/legacy-modes/mode/clike";
import { diff } from "@codemirror/legacy-modes/mode/diff";
import { dockerFile } from "@codemirror/legacy-modes/mode/dockerfile";
import { lua } from "@codemirror/legacy-modes/mode/lua";
import { powerShell } from "@codemirror/legacy-modes/mode/powershell";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import { r } from "@codemirror/legacy-modes/mode/r";
import { ruby } from "@codemirror/legacy-modes/mode/ruby";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { swift } from "@codemirror/legacy-modes/mode/swift";
import { toml } from "@codemirror/legacy-modes/mode/toml";

const FABRIQUES_PAR_LANGAGE: Record<string, () => Extension> = {
  python: () => python(),
  javascript: () => javascript(),
  typescript: () => javascript({ typescript: true }),
  xml: () => html(),
  css: () => css(),
  sql: () => sql(),
  java: () => java(),
  c: () => cpp(),
  cpp: () => cpp(),
  go: () => go(),
  rust: () => rust(),
  php: () => php(),
  yaml: () => yaml(),
  markdown: () => markdown(),
  json: () => json(),
  // JSX et TSX : même moteur que JavaScript et TypeScript, avec la syntaxe JSX activée.
  jsx: () => javascript({ jsx: true }),
  tsx: () => javascript({ jsx: true, typescript: true }),
  vue: () => vue(),
  // Langages sans paquet dédié : modes en flux de @codemirror/legacy-modes.
  csharp: () => StreamLanguage.define(csharp),
  kotlin: () => StreamLanguage.define(kotlin),
  scala: () => StreamLanguage.define(scala),
  dart: () => StreamLanguage.define(dart),
  swift: () => StreamLanguage.define(swift),
  lua: () => StreamLanguage.define(lua),
  r: () => StreamLanguage.define(r),
  ruby: () => StreamLanguage.define(ruby),
  bash: () => StreamLanguage.define(shell),
  powershell: () => StreamLanguage.define(powerShell),
  dockerfile: () => StreamLanguage.define(dockerFile),
  // Un Makefile est surtout du shell avec des règles : les commentaires, chaînes et
  // variables sont colorés, c'est le plus proche disponible.
  makefile: () => StreamLanguage.define(shell),
  diff: () => StreamLanguage.define(diff),
  toml: () => StreamLanguage.define(toml),
  ini: () => StreamLanguage.define(properties),
  properties: () => StreamLanguage.define(properties),
};

/** Extension(s) CodeMirror pour un langage donné, tableau vide si inconnu. */
export function extensionsLangage(langage: string): Extension[] {
  const fabrique = FABRIQUES_PAR_LANGAGE[(langage || "").toLowerCase()];
  return fabrique ? [fabrique()] : [];
}

const LANGAGE_PAR_EXTENSION: Record<string, string> = {
  py: "python", js: "javascript", ts: "typescript", html: "xml", htm: "xml",
  css: "css", sh: "bash", bash: "bash", sql: "sql", java: "java", c: "c", cpp: "cpp",
  go: "go", rs: "rust", php: "php", rb: "ruby", yml: "yaml", yaml: "yaml",
  md: "markdown", json: "json",
  // Variantes courantes d'un même langage.
  tsx: "tsx", jsx: "jsx", mjs: "javascript", cjs: "javascript",
  h: "c", hpp: "cpp", cc: "cpp", cxx: "cpp", hh: "cpp",
  svg: "xml", xml: "xml", scss: "css", jsonl: "json", geojson: "json", ndjson: "json", ipynb: "json",
  // Langages colorés par @codemirror/legacy-modes (et lang-vue pour vue).
  cs: "csharp", kt: "kotlin", scala: "scala", dart: "dart", swift: "swift", lua: "lua",
  r: "r", vue: "vue", ps1: "powershell",
  // Patchs, configuration et données en texte.
  patch: "diff", diff: "diff", toml: "toml",
  ini: "ini", cfg: "ini", conf: "ini", properties: "properties",
  // Lisibles tels quels, sans coloration : pas de mode CodeMirror pour ces formats.
  rst: "texte", adoc: "texte", lock: "texte", gitignore: "texte", svelte: "texte", bat: "texte",
};

// Fichiers connus sans extension : le nom entier désigne le langage. L'enregistrement
// garde ce nom tel quel (voir DialogueEnregistrerEditeur, extension vide).
const LANGAGE_PAR_NOM_SANS_EXTENSION: Record<string, string> = {
  dockerfile: "dockerfile",
  makefile: "makefile",
};

// Extensions d'enregistrement par défaut des langages propres à l'éditeur, quand la personne
// choisit le langage elle-même (un fichier ouvert garde sa propre extension). Les autres
// langages passent par EXTENSION_PAR_LANGAGE (components/chat/BlocCode.tsx). Chaîne vide :
// fichier sans extension, enregistré sous son nom exact.
export const EXTENSION_EDITEUR_PAR_LANGAGE: Record<string, string> = {
  tsx: "tsx", jsx: "jsx", vue: "vue", csharp: "cs", kotlin: "kt", scala: "scala", dart: "dart",
  swift: "swift", lua: "lua", r: "r", powershell: "ps1", diff: "patch", toml: "toml",
  ini: "ini", properties: "properties", dockerfile: "", makefile: "",
};

/** Nom proposé à l'enregistrement pour un langage sans extension, ou null. */
export function nomParDefautSansExtension(langage: string): string | null {
  if (langage === "dockerfile") return "Dockerfile";
  if (langage === "makefile") return "Makefile";
  return null;
}

/** Langage d'un fichier sans extension (Dockerfile, Makefile), ou null. */
export function langageSansExtension(nomFichier: string): string | null {
  return LANGAGE_PAR_NOM_SANS_EXTENSION[(nomFichier || "").trim().toLowerCase()] ?? null;
}

/** Langage déduit de l'extension (ou du nom, pour Dockerfile et Makefile) d'un fichier ouvert. */
export function detecterLangage(nomFichier: string): string {
  const parNom = langageSansExtension(nomFichier);
  if (parNom) return parNom;
  const extension = nomFichier.split(".").pop()?.toLowerCase() ?? "";
  return LANGAGE_PAR_EXTENSION[extension] ?? "texte";
}

/** Langages proposés dans le sélecteur de l'éditeur, avec un libellé lisible. */
export const LANGAGES_EDITEUR: { valeur: string; libelle: string }[] = [
  { valeur: "python", libelle: "Python" },
  { valeur: "javascript", libelle: "JavaScript" },
  { valeur: "typescript", libelle: "TypeScript" },
  { valeur: "xml", libelle: "HTML" },
  { valeur: "css", libelle: "CSS" },
  { valeur: "sql", libelle: "SQL" },
  { valeur: "java", libelle: "Java" },
  { valeur: "c", libelle: "C" },
  { valeur: "cpp", libelle: "C++" },
  { valeur: "go", libelle: "Go" },
  { valeur: "rust", libelle: "Rust" },
  { valeur: "php", libelle: "PHP" },
  { valeur: "yaml", libelle: "YAML" },
  { valeur: "markdown", libelle: "Markdown" },
  { valeur: "json", libelle: "JSON" },
  { valeur: "bash", libelle: "Bash" },
  { valeur: "ruby", libelle: "Ruby" },
  { valeur: "tsx", libelle: "TSX" },
  { valeur: "jsx", libelle: "JSX" },
  { valeur: "vue", libelle: "Vue" },
  { valeur: "csharp", libelle: "C#" },
  { valeur: "kotlin", libelle: "Kotlin" },
  { valeur: "scala", libelle: "Scala" },
  { valeur: "dart", libelle: "Dart" },
  { valeur: "swift", libelle: "Swift" },
  { valeur: "lua", libelle: "Lua" },
  { valeur: "r", libelle: "R" },
  { valeur: "powershell", libelle: "PowerShell" },
  { valeur: "dockerfile", libelle: "Dockerfile" },
  { valeur: "makefile", libelle: "Makefile" },
  { valeur: "diff", libelle: "Patch (diff)" },
  { valeur: "toml", libelle: "TOML" },
  { valeur: "ini", libelle: "INI / config" },
  { valeur: "texte", libelle: "Texte" },
];
