import type { QuestionReponse } from "./usagesDecouvrir";
import { MASQUAGE } from "./sectionsMasquees";

export type LienQuestion = { texte: string; href: string };

export type QuestionDecouvrir = QuestionReponse & {
  liens?: LienQuestion[];
};

export type GroupeQuestionsDecouvrir = {
  titre: string;
  questions: QuestionDecouvrir[];
  /** Clé de lib/sectionsMasquees.ts : le groupe disparaît des pages publiques tant que cette partie de l'appli est masquée. */
  masquePar?: keyof typeof MASQUAGE;
};

/** Garde les groupes dont la partie de l'appli n'est pas masquée (02/12/2026, demande Bourama). */
export function groupesVisibles(groupes: GroupeQuestionsDecouvrir[]): GroupeQuestionsDecouvrir[] {
  return groupes.filter((groupe) => !(groupe.masquePar && MASQUAGE[groupe.masquePar]));
}

export const QUESTIONS_DECOUVRIR_BIBLIOTHEQUE: GroupeQuestionsDecouvrir[] = [
  {
    titre: "Documents personnels",
    questions: [
      {
        question: "Qui peut accéder aux documents de ma bibliothèque personnelle ?",
        reponse:
          "La bibliothèque personnelle est réservée à ton compte. Classinus peut s'appuyer sur les documents que tu y ranges lorsque tu lui demandes de travailler à partir de tes ressources.",
      },
      {
        question: "Pourquoi utiliser une bibliothèque personnelle ?",
        reponse:
          "Elle te permet de réunir tes fichiers et ressources dans des dossiers. Tu peux ensuite demander à Classinus de retrouver, analyser ou exploiter ces documents au lieu de repartir de zéro à chaque demande.",
      },
      {
        question: "Les fichiers que j'envoie à Classinus sont-ils ajoutés à ma bibliothèque ?",
        reponse:
          "Les fichiers envoyés à Classinus sont ajoutés à ta bibliothèque personnelle selon le fonctionnement de l'application. Tu peux ensuite les retrouver dans tes documents.",
      },
      {
        question: "Comment ouvrir un fichier ou une image à côté de la conversation ?",
        reponse:
          "Quand Classinus te donne un fichier (PDF, livre numérique, Word, Excel, PowerPoint, texte, code), une image, un audio ou une vidéo, clique dessus : il s'ouvre dans un volet à droite de Classinus, et tu peux continuer à discuter pendant que tu lis. Tire la barre au milieu pour élargir ou rétrécir le volet, la largeur est mémorisée. Le bouton à flèche vers la gauche l'étire vers la gauche sur toute la place en poussant Classinus, le même bouton à flèche vers la droite le ramène à sa largeur, et un nouveau fichier remplace celui qui est ouvert. Les notes de ta bibliothèque s'ouvrent aussi dans ce volet. Dans les autres pages (la bibliothèque par exemple), le fichier prend la place de la page et Classinus reste à droite : la flèche de retour te ramène à la page. Sur ordinateur, à la fin d'une réponse, le premier fichier qu'elle contient s'ouvre tout seul à droite ; tu peux couper cela dans Paramètres > Préférences (Ouverture automatique du lecteur). Sur téléphone, le fichier s'ouvre en plein écran avec une flèche pour revenir à la conversation.",
      },
      {
        question: "Comment Classinus traite-t-il un fichier ZIP ?",
        reponse:
          "Lorsqu'un fichier ZIP est pris en charge, Classinus en extrait les fichiers et les ajoute séparément dans un dossier dédié, afin que tu puisses les retrouver plus facilement.",
      },
    ],
  },
  {
    titre: "Catalogue public",
    questions: [
      {
        question: "Qu'est-ce que la bibliothèque publique de Classinus ?",
        reponse:
          "C'est un catalogue de ressources que les utilisateurs partagent avec la communauté. Tu peux rechercher des documents, consulter les informations sur la ressource et découvrir le profil de la personne qui l'a publiée.",
      },
      {
        question: "Puis-je partager un document avec les autres utilisateurs ?",
        reponse:
          "Oui, à condition de disposer des droits nécessaires pour le partager. Ajoute une ressource avec un titre et les informations utiles pour permettre à la communauté de la retrouver. Avant toute publication, vérifie les conditions d'utilisation et les droits d'auteur.",
        liens: [
          { texte: "Conditions générales d'utilisation", href: "/cgu" },
          { texte: "Politique de copyright", href: "/copyright" },
        ],
      },
      {
        question: "Comment évaluer une ressource partagée ?",
        reponse:
          "Tu peux consulter les informations de la ressource, noter le document et ouvrir le profil de la personne qui l'a partagé. Ces éléments t'aident à apprécier la ressource, sans remplacer la vérification de sa qualité et de sa pertinence pour ton besoin.",
      },
    ],
  },
  {
    titre: "Dossiers du téléphone",
    masquePar: "telephone",
    questions: [
      {
        question: "Dois-je importer mes PDF un par un depuis mon téléphone ?",
        reponse:
          "Sur l'application mobile, tu peux désigner des dossiers du téléphone pour que Classinus les explore. Cette fonction évite d'avoir à sélectionner chaque fichier individuellement ; elle dépend des autorisations que tu accordes à l'application.",
      },
      {
        question: "Classinus peut-il réorganiser les dossiers de mon téléphone ?",
        reponse:
          "La fonction de bibliothèque mobile peut réorganiser les dossiers que tu as explicitement désignés, notamment en créant des sous-dossiers. Vérifie le dossier sélectionné avant de lancer une opération de rangement.",
      },
    ],
  },
];

export const QUESTIONS_DECOUVRIR_GENERAL: GroupeQuestionsDecouvrir[] = [
  {
    titre: "Comprendre Classinus",
    questions: [
      {
        question: "Qu'est-ce que Classinus ?",
        reponse:
          "Classinus est une plateforme qui permet d'accéder aux grands modèles d'IA en Afrique, avec les outils pour s'en servir : agents personnalisables, connecteurs vers des applications, recherche web et documentaire, création de fichiers et exécution de code.",
      },
      {
        question: "Classinus est-il un outil d'étude ou de productivité ?",
        reponse:
          "Non. Classinus est une plateforme d'accès aux grands modèles d'IA et à leurs outils : agents personnalisables, connecteurs, recherche, création de documents, d'images et de vidéos, et code. Les outils d'étude et le plugin Thonny sont facultatifs : ils ne sont pas le cœur de Classinus.",
      },
      {
        question: "Que peut-on faire d'autre avec Classinus ?",
        reponse:
          "Tu peux choisir parmi plusieurs modèles d'IA, personnaliser des agents avec des skills, connecter des applications et services via des intégrations ou MCP, rechercher sur le web, créer des documents, générer du contenu et exécuter du code dans un espace isolé. Des outils facultatifs d'apprentissage et d'organisation existent aussi, sans faire partie du cœur de Classinus.",
      },
      {
        question: "Quels modèles d'IA puis-je utiliser dans Classinus ?",
        reponse:
          "Le sélecteur de modèle affiche les modèles actuellement disponibles, regroupés par fournisseur. La sélection peut évoluer selon les modèles activés et les conditions de ton offre. Les modèles non encore disponibles sont signalés séparément.",
      },
      {
        question: "Où s'affiche Classinus quand je suis sur une autre page de l'application ?",
        reponse:
          "Sur ordinateur, dans les pages de l'application (sauf les paramètres), Classinus s'ouvre dans une colonne à droite de la page : il pousse le contenu au lieu de le recouvrir, et il ne se ferme qu'avec son bouton Fermer. Depuis Classinus en plein écran, un clic sur une section ouvre cette section à gauche et repousse Classinus vers la droite. En haut de Classinus, le titre de la conversation s'affiche sur une seule ligne, coupé par des points de suspension s'il est long. Le bouton à flèche vers la gauche, en haut de Classinus, l'étire vers la gauche jusqu'au plein écran. Quand Classinus est étroit, les boutons du haut se regroupent en un seul bouton à trois points qui ouvre un petit menu, et le nom du modèle est coupé par des points de suspension s'il manque de place. Dans une fenêtre flottante, le haut de Classinus est exactement le même. Tire la barre sur son bord gauche pour l'élargir ou le rétrécir, un double clic remet la largeur d'origine, et ta largeur est retrouvée sur tous tes appareils. Dans les paramètres, sur téléphone et dans une petite fenêtre, Classinus reste une fenêtre flottante. Sur la page de Classinus en plein écran, sur ordinateur, le haut de Classinus a sa propre ligne, comme les autres pages : à gauche le titre de la conversation avec ses trois points (épingler, renommer, supprimer), au centre le choix du modèle, à droite la cloche et le minuteur, et les messages commencent juste en dessous.",
      },
      {
        question: "À qui s'adresse Classinus ?",
        reponse:
          "Classinus s'adresse d'abord aux personnes en Afrique qui veulent accéder à plusieurs grands modèles d'IA, connecter leurs applications, créer, rechercher, programmer ou organiser leurs projets. Il comprend aussi, en option, des outils d'apprentissage. Ces outils sont facultatifs et ne sont pas le cœur de Classinus.",
      },
    ],
  },
];

export const QUESTIONS_DECOUVRIR_PERSONNALISER: GroupeQuestionsDecouvrir[] = [
  {
    titre: "Skills personnelles et publiques",
    questions: [
      {
        question: "Qu'est-ce qu'une skill dans Classinus ?",
        reponse:
          "Une skill est un ensemble de consignes qui aide à orienter les réponses de Classinus. Tu peux créer ou modifier tes propres skills, par exemple pour demander des explications plus progressives ou un format de réponse particulier.",
      },
      {
        question: "Puis-je utiliser une skill partagée par un autre utilisateur ?",
        reponse:
          "Oui. Parcours le catalogue des skills publics et ouvre celui qui t'intéresse pour lire ses fichiers. En l'ajoutant, tu obtiens une copie dans tes skills personnels, que tu peux adapter sans modifier l'original publié par son auteur.",
      },
      {
        question: "Les skills remplacent-elles les consignes d'un code de partage ?",
        reponse:
          "Non. Tes skills personnalisent tes échanges, mais elles ne remplacent pas les consignes ou règles de travail mises en place par l'auteur du code de partage que tu utilises.",
      },
    ],
  },
  {
    titre: "Mémoire",
    questions: [
      {
        question: "À quoi sert la mémoire de Classinus ?",
        reponse:
          "La mémoire regroupe certaines informations retenues au fil des conversations afin de mieux adapter les échanges, notamment sur ton parcours, ta façon de travailler et tes préférences.",
      },
      {
        question: "Puis-je consulter ou supprimer les informations de la mémoire ?",
        reponse:
          "Oui. Depuis la page Mémoire ou les paramètres prévus à cet effet, tu peux consulter les informations enregistrées, modifier ou supprimer un fichier, ou vider la mémoire. Lis les éléments affichés avant de confirmer une suppression.",
      },
      {
        question: "Puis-je importer ma mémoire, mes skills ou ma configuration depuis une autre IA ?",
        reponse:
          "Oui. Les pages Mémoire, Skills et Configuration ont chacune un bouton d'import, et un bandeau collé en haut de la barre de saisie de Classinus y mène aussi : il revient à chaque nouvelle conversation, jusqu'à ce que tu l'aies enlevé dix fois. Tous font le même import. Le bouton ouvre l'autre IA avec un prompt déjà prêt. Elle te donne un zip, tu le déposes dans Classinus, qui range la mémoire, les skills et la configuration au bon endroit en arrière-plan, puis te prévient à la fin. Les applications connectées ne peuvent pas être reliées depuis l'import : Classinus en garde la liste pour te rappeler de les connecter quand tu discuteras avec lui.",
      },
    ],
  },
  {
    titre: "Applications connectées",
    questions: [
      {
        question: "Quelles applications puis-je relier à Classinus ?",
        reponse:
          "Tu peux relier GitHub, Notion, Higgsfield, Railway et Supabase. Chaque connexion se fait avec ton propre compte et seulement si tu l'autorises.",
      },
      {
        question: "Mes autorisations sont-elles partagées avec les autres utilisateurs ?",
        reponse:
          "Non. Les autorisations sont enregistrées séparément pour chaque utilisateur et chaque application. Aucun accès n'est partagé entre comptes.",
      },
      {
        question: "Comment retirer l'accès de Classinus à une application ?",
        reponse:
          "Ouvre Personnaliser puis Applications connectées, et utilise le bouton de déconnexion de l'application concernée. L'autorisation est alors retirée côté Classinus.",
      },
    ],
  },
];

export const QUESTIONS_DECOUVRIR_CONCENTRATION: GroupeQuestionsDecouvrir[] = [
  {
    titre: "Contrôle de session",
    masquePar: "concentration",
    questions: [
      {
        question: "Que fait le contrôle de session ?",
        reponse:
          "Pendant la durée que tu choisis, le contrôle de session active Ne pas déranger et limite les sonneries et notifications. Pour l'utiliser, tu dois d'abord autoriser l'accès nécessaire dans les réglages système du téléphone.",
      },
      {
        question: "Le contrôle de session bloque-t-il les applications distrayantes ?",
        reponse:
          "Non. Il agit sur les interruptions et les notifications ; il ne bloque pas l'ouverture des applications. Tu gardes la responsabilité de ne pas ouvrir les applications qui te distraient.",
      },
    ],
  },
  {
    titre: "Temps d'écran",
    masquePar: "concentration",
    questions: [
      {
        question: "Que permet de voir l'outil Temps d'écran ?",
        reponse:
          "Sur Android, il affiche le temps passé dans les applications pour la journée en cours et l'historique des sept derniers jours. Il faut accorder l'autorisation système demandée pour que les données d'utilisation puissent être consultées.",
      },
    ],
  },
];

export const QUESTIONS_DECOUVRIR_BUREAU: GroupeQuestionsDecouvrir[] = [
  {
    titre: "Codes et programme",
    masquePar: "bureau",
    questions: [
      {
        question: "À quoi sert un code Classinus ?",
        reponse:
          "Un code permet de partager certains éléments de Classinus, comme un comportement, du contenu de bibliothèque ou un texte. Les personnes qui saisissent le code reçoivent les éléments associés à ce partage.",
      },
      {
        question: "Que se passe-t-il lorsque je saisis un code reçu ?",
        reponse:
          "Classinus récupère les éléments que la personne a associés au code. Le contenu reçu dépend donc du type de partage créé par son auteur.",
      },
      {
        question: "À quoi sert le programme pédagogique ?",
        reponse:
          "Réservé aux enseignants, le programme organise les notions à enseigner en matières, chapitres, parties et notions. L'enseignant peut préciser l'avancement, ajouter des sous-notions ou importer un document pour proposer une structure qu'il pourra vérifier et valider.",
      },
    ],
  },
  {
    titre: "Signalements et audit",
    masquePar: "bureau",
    questions: [
      {
        question: "Quelle différence entre Signalements et Audit hebdomadaire ?",
        reponse:
          "Signalements permet à l'enseignant d'examiner un problème remonté par un utilisateur et d'en discuter avec Classinus. L'Audit hebdomadaire fournit un résumé périodique des signalements et met en évidence ceux qui demandent encore une correction. Ces outils sont réservés aux enseignants.",
      },
      {
        question: "Les signalements sont-ils traités automatiquement ?",
        reponse:
          "Non. L'enseignant peut ouvrir un signalement et utiliser Classinus pour l'examiner. La présence d'un signalement ne signifie pas qu'une correction a été décidée ou appliquée automatiquement.",
      },
    ],
  },
  {
    titre: "Éditeur et configuration",
    questions: [
      {
        question: "Quels langages peut-on exécuter dans l'éditeur de code ?",
        reponse:
          "Tu peux écrire du code dans plusieurs langages, mais l'exécution intégrée est actuellement prévue pour Python. L'éditeur permet aussi d'ouvrir et d'enregistrer des fichiers dans ta bibliothèque personnelle.",
      },
      {
        question: "Que peut faire Classinus dans l'éditeur de code ?",
        reponse:
          "Tant que l'éditeur est ouvert, Classinus voit le code affiché, peut l'expliquer, montrer des lignes et proposer ou écrire des modifications dans l'éditeur. Vérifie les changements avant de les conserver.",
      },
      {
        question: "Que peut-on configurer dans Classinus ?",
        reponse:
          "La configuration permet de créer et modifier des procédures, des règles, des comportements et des styles. Ces éléments servent à guider la manière dont Classinus répond dans les situations prévues ; ils peuvent être activés, désactivés ou partagés selon les options disponibles.",
      },
    ],
  },
];

// 30/11/2026 : les questions de la page /decouvrir/produits vivent ici, pour que la page et /llms.txt
// lisent la même liste (avant, elles n'étaient que dans la page).
export const QUESTIONS_PRODUITS: QuestionDecouvrir[] = [
  {
    question: "Qui peut publier un produit sur Classinus ?",
    reponse:
      "Toute personne connectée à un compte Classinus. Le produit est publié tout de suite, sans validation préalable. Un compte peut publier jusqu'à 20 produits.",
  },
  {
    question: "Quels produits puis-je publier ?",
    reponse:
      "Un site web, une application ou une plateforme. Tu renseignes le nom, une accroche, une description, l'adresse du produit, jusqu'à 5 étiquettes, un logo facultatif et jusqu'à 8 images. Le logo et l'image de partage de ton site sont récupérés tout seuls, et tu peux toujours les changer. La description se met en forme avec des boutons ou s'écrit en markdown : gras, italique, liens, titres, listes, citations.",
  },
  {
    question: "Comment ajouter des images à mon produit ?",
    reponse:
      "De deux façons, qui se combinent : envoie tes propres images (8 Mo maximum chacune), ou lance la capture automatique de ton site, qui prend une image en version ordinateur et une en version téléphone à partir de son adresse.",
  },
  {
    question: "Mon produit apparaît-il sur Google ?",
    reponse:
      "Chaque produit a sa propre page publique, lisible par les moteurs de recherche et les IA, avec son nom, sa description et ses images. Le lien vers ton site est marqué pour ne pas servir au référencement, comme tout contenu écrit par les utilisateurs. L'apparition dans les résultats dépend ensuite de chaque moteur de recherche.",
  },
  {
    question: "Mon nom est-il affiché sur la page du produit ?",
    reponse: "Oui, le nom de ton profil est affiché comme créateur du produit, car tous les profils Classinus sont publics.",
  },
  {
    question: "Comment la communauté peut-elle réagir à un produit ?",
    reponse:
      "Avec un compte, chacun peut mettre une étoile (une seule par personne, qu'on peut retirer), partager le produit et laisser un commentaire. Les autres membres peuvent aimer ou ne pas aimer un commentaire. Le créateur peut aussi réagir sur son propre produit.",
  },
  {
    question: "Comment trier les produits ?",
    reponse:
      "La liste est triée par défaut du plus récent au plus ancien. Des onglets permettent de la trier par produits les plus likés (le plus d'étoiles), les plus visités ou les plus commentés.",
  },
  {
    question: "Comment sont comptées les visites ?",
    reponse:
      "Une visite est comptée à chaque clic sur le bouton Visiter de la page du produit. Les compteurs d'étoiles, de commentaires et de visites sont visibles sur chaque ligne de la liste.",
  },
  {
    question: "Puis-je modifier ou supprimer mon produit ?",
    reponse:
      "Oui, à tout moment depuis Perso, puis Produits. La suppression retire aussitôt la page publique. Si tu supprimes ton compte, tes produits sont supprimés avec lui.",
  },
  {
    question: "Que faire si un produit publié pose problème ?",
    reponse:
      "Chaque page produit a un bouton Signaler, accessible sans compte, et chaque commentaire peut aussi être signalé. Un administrateur examine le signalement et peut retirer le produit ou le commentaire.",
  },
];

export const QUESTIONS_DECOUVRIR_PRODUITS: GroupeQuestionsDecouvrir[] = [
  { titre: "Produits publiés par la communauté", questions: QUESTIONS_PRODUITS },
];
