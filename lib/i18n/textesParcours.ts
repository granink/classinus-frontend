import { obtenirLocale } from "./locale";

// Textes du parcours de démarrage (17/12/2026), regroupés sous des identifiants stables. Les clés de
// FR et EN restent alignées (le type de EN l'impose) : un texte ajouté d'un seul côté ne compile pas.
// Même principe que lib/i18n/textesConfiguration.ts.

const FR = {
  "titre": "Personnalise Classinus",
  "sousTitre": "Quelques questions pour que Classinus te connaisse un peu. Tu peux tout passer, et tout modifier plus tard.",
  "progression": "Étape {n} sur {total}",
  "ariaProgression": "Progression du parcours",
  "bouton.continuer": "Continuer",
  "bouton.passer": "Passer",
  "bouton.retour": "Retour",
  "bouton.plusTard": "Plus tard",
  "bouton.enregistrement": "Enregistrement…",
  "bouton.terminer": "Terminer",
  "bouton.commencer": "Commencer à discuter",

  "prenom.titre": "Comment dois-je t'appeler ?",
  "prenom.aide": "Classinus s'en servira pour s'adresser à toi.",
  "prenom.libelle": "Ton prénom",
  "prenom.placeholder": "Ex : Awa",

  "usages.titre": "Qu'aimerais-tu faire avec Classinus ?",
  "usages.aide": "Choisis ce qui te correspond, tu peux en prendre plusieurs.",
  "usages.etudier": "Étudier et réviser",
  "usages.ecrire": "Écrire et rédiger",
  "usages.coder": "Coder",
  "usages.travail": "Travailler sur des documents",
  "usages.apprendre": "Apprendre et me renseigner",
  "usages.creer": "Créer des images et des vidéos",
  "usages.precision.libelle": "Autre chose à ajouter ?",
  "usages.precision.placeholder": "Ex : je prépare un concours en juin",

  "style.titre": "Comment veux-tu que Classinus te réponde ?",
  "style.aide": "Ces choix deviennent des éléments de Style, que tu peux modifier dans Personnaliser Classinus.",
  "style.adresse": "Façon de s'adresser à toi",
  "style.adresse.tu": "Tutoie-moi",
  "style.adresse.vous": "Vouvoie-moi",
  "style.ton": "Ton des réponses",
  "style.ton.chaleureux": "Chaleureux",
  "style.ton.direct": "Direct",
  "style.ton.decontracte": "Décontracté",
  "style.ton.formel": "Formel",
  "style.longueur": "Longueur des réponses",
  "style.longueur.concis": "Courtes",
  "style.longueur.neutre": "Équilibrées",
  "style.longueur.detaille": "Détaillées",
  "style.nom.adresse": "Tutoiement ou vouvoiement",
  "style.nom.ton": "Ton des réponses",
  "style.texte.tu": "Tutoie toujours l'utilisateur.",
  "style.texte.vous": "Vouvoie toujours l'utilisateur.",
  "style.texte.chaleureux": "Adopte un ton chaleureux et encourageant.",
  "style.texte.direct": "Va droit au but, sans formules inutiles.",
  "style.texte.decontracte": "Adopte un ton décontracté, comme une conversation entre amis.",
  "style.texte.formel": "Adopte un ton formel et soigné.",

  "regles.titre": "Y a-t-il des règles que Classinus doit toujours respecter ?",
  "regles.aide": "Il les appliquera dans toutes ses réponses. Choisis des exemples ou écris les tiennes.",
  "regles.guider": "Ne me donne pas la réponse directement, guide-moi pas à pas.",
  "regles.sources": "Cite toujours tes sources quand tu cherches sur internet.",
  "regles.bref": "Sois bref, sauf si je demande des détails.",
  "regles.langue": "Réponds toujours dans la langue de ma question.",
  "regles.libre.libelle": "Ta propre règle",
  "regles.libre.placeholder": "Ex : toujours me proposer un exemple",

  "import.titre": "Tu utilises déjà une autre IA ?",
  "import.aide": "Tu peux importer ta configuration depuis ChatGPT, Claude ou Gemini. C'est facultatif.",

  "fin.titre": "C'est prêt",
  "fin.titreNom": "C'est prêt, {nom}",
  "fin.aide": "Tu peux tout retrouver et modifier dans Personnaliser Classinus.",
  "fin.fait": "Enregistré",
  "fin.passe": "Passé, à faire plus tard",
  "fin.etape.prenom": "Ton prénom",
  "fin.etape.usages": "Ce que tu veux faire",
  "fin.etape.style": "Le style des réponses",
  "fin.etape.regles": "Tes règles",
  "fin.etape.import": "L'import depuis une autre IA",
  "fin.nonRenseigne": "Pas encore renseigné",

  "amorce.etudier": "Aide-moi à réviser un cours. Par où commencer ?",
  "amorce.ecrire": "Aide-moi à écrire un texte. Je t'explique ce qu'il me faut.",
  "amorce.coder": "Aide-moi sur un projet de code. Je te le décris.",
  "amorce.travail": "Aide-moi à préparer un document de travail.",
  "amorce.apprendre": "Je voudrais comprendre un sujet. Peux-tu me l'expliquer simplement ?",
  "amorce.creer": "Aide-moi à créer une image. Voici mon idée.",

  // Textes écrits dans la mémoire de la personne : formulés comme un fait court, à la suite de « Veut utiliser Classinus pour : ».
  "memoire.etudier": "étudier et réviser",
  "memoire.ecrire": "écrire et rédiger",
  "memoire.coder": "coder",
  "memoire.travail": "travailler sur des documents et des présentations",
  "memoire.apprendre": "apprendre et me renseigner",
  "memoire.creer": "créer des images et des vidéos",

  "invitation.nouveau.titre": "Personnalise Classinus en une minute",
  "invitation.nouveau.texte": "Dis-lui comment t'appeler et comment te répondre. Tu peux tout passer.",
  "invitation.nouveau.bouton": "Commencer",
  "invitation.reprise.titre": "Reprends ta configuration",
  "invitation.reprise.texte": "Tu t'étais arrêté en cours de route. Tout ce que tu as déjà fait est gardé.",
  "invitation.reprise.bouton": "Reprendre",
  "invitation.reste.titre": "Termine ta configuration",
  "invitation.reste.un": "Il reste 1 étape que tu as passée.",
  "invitation.reste.plusieurs": "Il reste {n} étapes que tu as passées.",
  "invitation.reste.bouton": "Continuer",
  "invitation.fermer": "Pas maintenant",

  "erreur.generique": "Impossible d'enregistrer pour le moment. Réessaie dans un instant.",
} as const;

export type IdTexteParcours = keyof typeof FR;

const EN: Record<IdTexteParcours, string> = {
  "titre": "Personalize Classinus",
  "sousTitre": "A few questions so Classinus gets to know you a little. You can skip everything, and change it all later.",
  "progression": "Step {n} of {total}",
  "ariaProgression": "Setup progress",
  "bouton.continuer": "Continue",
  "bouton.passer": "Skip",
  "bouton.retour": "Back",
  "bouton.plusTard": "Later",
  "bouton.enregistrement": "Saving…",
  "bouton.terminer": "Finish",
  "bouton.commencer": "Start chatting",

  "prenom.titre": "What should I call you?",
  "prenom.aide": "Classinus will use it to address you.",
  "prenom.libelle": "Your first name",
  "prenom.placeholder": "Eg: Awa",

  "usages.titre": "What would you like to do with Classinus?",
  "usages.aide": "Pick what fits you, you can choose several.",
  "usages.etudier": "Study and revise",
  "usages.ecrire": "Write",
  "usages.coder": "Code",
  "usages.travail": "Work on documents",
  "usages.apprendre": "Learn and research",
  "usages.creer": "Create images and videos",
  "usages.precision.libelle": "Anything else to add?",
  "usages.precision.placeholder": "Eg: I'm preparing an exam in June",

  "style.titre": "How should Classinus answer you?",
  "style.aide": "These choices become Style items, which you can edit in Personalize Classinus.",
  "style.adresse": "How to address you",
  "style.adresse.tu": "Informal",
  "style.adresse.vous": "Formal",
  "style.ton": "Tone of the answers",
  "style.ton.chaleureux": "Warm",
  "style.ton.direct": "Direct",
  "style.ton.decontracte": "Casual",
  "style.ton.formel": "Formal",
  "style.longueur": "Length of the answers",
  "style.longueur.concis": "Short",
  "style.longueur.neutre": "Balanced",
  "style.longueur.detaille": "Detailed",
  "style.nom.adresse": "Informal or formal address",
  "style.nom.ton": "Tone of the answers",
  "style.texte.tu": "Always address the user informally.",
  "style.texte.vous": "Always address the user formally.",
  "style.texte.chaleureux": "Use a warm, encouraging tone.",
  "style.texte.direct": "Get straight to the point, without unnecessary phrases.",
  "style.texte.decontracte": "Use a casual tone, like a conversation between friends.",
  "style.texte.formel": "Use a formal, polished tone.",

  "regles.titre": "Are there rules Classinus should always follow?",
  "regles.aide": "It will apply them in all its answers. Pick examples or write your own.",
  "regles.guider": "Don't give me the answer straight away, guide me step by step.",
  "regles.sources": "Always cite your sources when you search the web.",
  "regles.bref": "Keep it short unless I ask for details.",
  "regles.langue": "Always answer in the language of my question.",
  "regles.libre.libelle": "Your own rule",
  "regles.libre.placeholder": "Eg: always give me an example",

  "import.titre": "Already using another AI?",
  "import.aide": "You can import your setup from ChatGPT, Claude or Gemini. It's optional.",

  "fin.titre": "You're all set",
  "fin.titreNom": "You're all set, {nom}",
  "fin.aide": "You can find and edit everything in Personalize Classinus.",
  "fin.fait": "Saved",
  "fin.passe": "Skipped, to do later",
  "fin.etape.prenom": "Your first name",
  "fin.etape.usages": "What you want to do",
  "fin.etape.style": "The style of the answers",
  "fin.etape.regles": "Your rules",
  "fin.etape.import": "Import from another AI",
  "fin.nonRenseigne": "Not filled in yet",

  "amorce.etudier": "Help me revise a course. Where should we start?",
  "amorce.ecrire": "Help me write a text. Let me explain what I need.",
  "amorce.coder": "Help me with a coding project. Let me describe it.",
  "amorce.travail": "Help me prepare a work document.",
  "amorce.apprendre": "I'd like to understand a topic. Can you explain it simply?",
  "amorce.creer": "Help me create an image. Here is my idea.",

  "memoire.etudier": "studying and revising",
  "memoire.ecrire": "writing",
  "memoire.coder": "coding",
  "memoire.travail": "working on documents and presentations",
  "memoire.apprendre": "learning and researching",
  "memoire.creer": "creating images and videos",

  "invitation.nouveau.titre": "Personalize Classinus in one minute",
  "invitation.nouveau.texte": "Tell it what to call you and how to answer you. You can skip everything.",
  "invitation.nouveau.bouton": "Start",
  "invitation.reprise.titre": "Pick up your setup",
  "invitation.reprise.texte": "You stopped along the way. Everything you already did is saved.",
  "invitation.reprise.bouton": "Resume",
  "invitation.reste.titre": "Finish your setup",
  "invitation.reste.un": "1 step you skipped is left.",
  "invitation.reste.plusieurs": "{n} steps you skipped are left.",
  "invitation.reste.bouton": "Continue",
  "invitation.fermer": "Not now",

  "erreur.generique": "Could not save right now. Please try again in a moment.",
};

export function texteParcours(id: IdTexteParcours, valeurs?: Record<string, string | number>): string {
  const modele = obtenirLocale() === "en" ? EN[id] : FR[id];
  if (!valeurs) return modele;
  return Object.entries(valeurs).reduce((texte, [cle, valeur]) => texte.split(`{${cle}}`).join(String(valeur)), modele as string);
}

/** Le texte d'une langue précise, pour ce qui s'écrit dans les données de la personne (Style, Règle, mémoire). */
export function texteParcoursEn(id: IdTexteParcours, langue: "fr" | "en"): string {
  return langue === "en" ? EN[id] : FR[id];
}
