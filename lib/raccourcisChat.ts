import { FileText, Globe, LayoutTemplate, Plug, ScrollText, type LucideIcon } from "lucide-react";
import { IconeExcel, IconePowerPoint, IconeWord } from "@/components/icons/IconesOffice";

// 05/12/2026, demande Bourama : les raccourcis de l'écran vide du chat (voir
// components/chat/RaccourcisChat.tsx) ne mènent plus vers des pages. Chacun
// remplit la zone de saisie avec un prompt structuré, sans rien envoyer et sans
// forcer d'outil (c'est le routeur automatique qui choisit, règle du 28/10).
// Comme le chat est vide, aucun contexte n'existe : chaque prompt demande
// d'abord à l'IA de poser ses questions à la personne, puis d'agir.
// Une seule liste pour PC et mobile. Chaque texte existe en français et en
// anglais (règle du 07/11) : l'écran choisit selon la langue des Réglages.
export type RaccourciChat = {
  id: string;
  label: string;
  labelEn: string;
  prompt: string;
  promptEn: string;
  Icone: LucideIcon;
  // Couleur de l'icône (06/12/2026, demande Bourama : une couleur différente par raccourci). Tons moyens,
  // lisibles sur le thème clair comme sur le thème sombre.
  couleur: string;
  // Logos fixes montrés devant le nom, à la place de l'icône.
  logos?: readonly LucideIcon[];
  // Montre devant le nom quelques logos d'applications connectées, pris au hasard.
  avecLogosApplis?: boolean;
};

export const RACCOURCIS_CHAT: readonly RaccourciChat[] = [
  {
    id: "recherche-web",
    label: "Recherche web",
    labelEn: "Web search",
    Icone: Globe,
    couleur: "#3B82F6",
    prompt:
      "Je veux que tu fasses une recherche sur le web.\n\n" +
      "Avant de chercher, pose-moi les questions nécessaires :\n" +
      "1. Le sujet précis de la recherche\n" +
      "2. Mon but (comprendre, comparer, décider, écrire)\n" +
      "3. La période ou les sources à privilégier\n" +
      "4. Le format de réponse voulu (résumé court, rapport détaillé, liste de sources)\n\n" +
      "Quand tu as mes réponses, lance la recherche et cite tes sources.",
    promptEn:
      "I want you to run a web search.\n\n" +
      "Before searching, ask me the questions you need:\n" +
      "1. The exact topic of the search\n" +
      "2. My goal (understand, compare, decide, write)\n" +
      "3. The time period or the sources to favor\n" +
      "4. The answer format I want (short summary, detailed report, list of sources)\n\n" +
      "Once you have my answers, run the search and cite your sources.",
  },
  {
    id: "documents",
    label: "Docs",
    labelEn: "Docs",
    Icone: FileText,
    couleur: "#F97316",
    logos: [IconeWord, IconeExcel, IconePowerPoint],
    prompt:
      "Je veux créer un document (Word, Excel ou PowerPoint).\n\n" +
      "Avant de le générer, pose-moi les questions nécessaires :\n" +
      "1. Le format voulu (Word, Excel ou PowerPoint), ou conseille-moi\n" +
      "2. Le sujet, le but et à qui il s'adresse\n" +
      "3. Le contenu à inclure (texte, chiffres, tableaux, plan imposé)\n" +
      "4. La longueur et le style visuel\n\n" +
      "Quand tu as mes réponses, génère le fichier.",
    promptEn:
      "I want to create a document (Word, Excel or PowerPoint).\n\n" +
      "Before generating it, ask me the questions you need:\n" +
      "1. The format I want (Word, Excel or PowerPoint), or advise me\n" +
      "2. The topic, the goal and who it is for\n" +
      "3. The content to include (text, figures, tables, required outline)\n" +
      "4. The length and the visual style\n\n" +
      "Once you have my answers, generate the file.",
  },
  {
    id: "skills",
    label: "Skills",
    labelEn: "Skills",
    Icone: ScrollText,
    couleur: "#A855F7",
    prompt:
      "Je veux créer un skill pour personnaliser Classinus.\n\n" +
      "Avant de le rédiger, pose-moi les questions nécessaires :\n" +
      "1. Ce que le skill doit faire et dans quelles situations il doit s'activer\n" +
      "2. Le ton et le style de réponse attendus\n" +
      "3. Les règles à toujours respecter et ce qu'il doit éviter\n" +
      "4. Un exemple de bonne réponse\n\n" +
      "Quand tu as mes réponses, rédige le skill et propose-le-moi pour validation.",
    promptEn:
      "I want to create a skill to personalize Classinus.\n\n" +
      "Before writing it, ask me the questions you need:\n" +
      "1. What the skill must do and in which situations it should apply\n" +
      "2. The tone and style of answer I expect\n" +
      "3. The rules it must always follow and what it must avoid\n" +
      "4. An example of a good answer\n\n" +
      "Once you have my answers, write the skill and submit it to me for approval.",
  },
  {
    id: "creation-site",
    label: "Création de site",
    labelEn: "Site creation",
    Icone: LayoutTemplate,
    couleur: "#10B981",
    prompt:
      "Je veux créer un site web.\n\n" +
      "Avant de le générer, pose-moi les questions nécessaires :\n" +
      "1. Le type de site (vitrine, portfolio, boutique, blog) et son objectif\n" +
      "2. Le public visé et les pages souhaitées\n" +
      "3. Le style visuel (couleurs, ambiance, exemples de sites que j'aime)\n" +
      "4. Le contenu disponible (textes, logo, images)\n\n" +
      "Quand tu as mes réponses, génère le site.",
    promptEn:
      "I want to create a website.\n\n" +
      "Before generating it, ask me the questions you need:\n" +
      "1. The type of site (showcase, portfolio, shop, blog) and its goal\n" +
      "2. The audience and the pages I want\n" +
      "3. The visual style (colors, mood, examples of sites I like)\n" +
      "4. The content I already have (texts, logo, images)\n\n" +
      "Once you have my answers, generate the site.",
  },
  {
    id: "mcp",
    label: "MCP",
    labelEn: "MCP",
    Icone: Plug,
    couleur: "#EC4899",
    avecLogosApplis: true,
    prompt:
      "Je veux connecter un MCP à Classinus.\n\n" +
      "Avant de commencer, pose-moi les questions nécessaires :\n" +
      "1. L'application ou le service à connecter (GitHub, Notion, Vercel, Railway, Supabase, ou un serveur MCP à moi)\n" +
      "2. Si c'est un serveur à moi : son adresse et sa méthode de connexion (autorisation en ligne ou jeton)\n" +
      "3. Ce que je veux pouvoir faire avec une fois connecté\n" +
      "4. Si Classinus doit seulement consulter mes données ou aussi pouvoir les modifier\n\n" +
      "Quand tu as mes réponses, guide-moi pas à pas pour le connecter.",
    promptEn:
      "I want to connect an MCP to Classinus.\n\n" +
      "Before we start, ask me the questions you need:\n" +
      "1. The app or service to connect (GitHub, Notion, Vercel, Railway, Supabase, or an MCP server of my own)\n" +
      "2. If it is my own server: its address and its sign-in method (online authorization or token)\n" +
      "3. What I want to be able to do with it once connected\n" +
      "4. Whether Classinus should only read my data or also be allowed to change it\n\n" +
      "Once you have my answers, guide me step by step to connect it.",
  },
];
