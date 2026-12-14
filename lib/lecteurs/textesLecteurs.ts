// Textes des lecteurs propres à Classinus (05/12/2026, demande de Bourama) : lecteur audio, lecteur vidéo et
// aperçus Word, Excel et PowerPoint. Français et anglais, comme tout texte visible.
import type { Locale } from "@/lib/erreurs";
import { obtenirLocale } from "@/lib/i18n/locale";
import type { Elargir } from "@/lib/i18n/types";

const TEXTES_FR = {
  // Lecteur audio et vidéo
  lire: "Lire",
  pause: "Pause",
  reculer: "Reculer de 10 secondes",
  avancer: "Avancer de 10 secondes",
  couperSon: "Couper le son",
  remettreSon: "Remettre le son",
  volume: "Volume",
  vitesse: "Vitesse de lecture",
  vitesseNormale: "Normale",
  pleinEcran: "Plein écran",
  quitterPleinEcran: "Quitter le plein écran",
  imageDansImage: "Image dans l’image",
  quitterImageDansImage: "Quitter l’image dans l’image",
  positionDansLecture: "Position dans la lecture",
  tampon: "Chargement de la lecture",
  lectureDemarreeA: (temps: string) => `Lecture démarrée à ${temps}`,
  // Aperçus Office
  ouvrirAvec: (application: string) => `Ouvrir avec ${application}`,
  ouvrirAvecIndice: (application: string) =>
    `Rien ne s’est ouvert ? Vérifie que ${application} est installé sur cet appareil, ou télécharge le fichier.`,
  zoomAvant: "Zoom avant",
  zoomArriere: "Zoom arrière",
  ajusterLargeur: "Ajuster à la largeur",
  feuilles: "Feuilles du classeur",
  diapositives: (total: number) => (total > 1 ? `${total} diapositives` : "1 diapositive"),
  pages: (total: number) => (total > 1 ? `${total} pages` : "1 page"),
  lignesAffichees: (affichees: number, total: number) => `${affichees} lignes affichées sur ${total}`,
  afficherPlus: "Afficher la suite",
  feuilleVide: "Cette feuille est vide.",
  colonnesCoupees: (affichees: number, total: number) => `${affichees} colonnes affichées sur ${total}`,
  serieNumero: (numero: number) => `Série ${numero}`,
  graphiqueSansValeurs: "Les valeurs de ce graphique ne sont pas enregistrées dans le fichier. Ouvre le fichier avec Excel pour le voir.",
  graphiqueNonAffichable: "Ce type de graphique ne peut pas encore être affiché ici. Ouvre le fichier avec Excel pour le voir.",
  graphiquesIllisibles: "Les graphiques de ce classeur n’ont pas pu être lus. Ouvre le fichier avec Excel pour les voir.",
  graphiqueMasque: (nombre: number) => (nombre > 1 ? `${nombre} graphiques plus bas, affichés avec la suite des lignes` : "1 graphique plus bas, affiché avec la suite des lignes"),
  ouvertureEnCours: "Ouverture du fichier",
  fichierTropLourd: "Ce fichier est trop lourd pour être affiché ici.",
  fichierIllisible: "Ce fichier n’a pas pu être lu. Il est peut-être protégé par un mot de passe ou abîmé.",
  fichierIntrouvable: "Ce fichier n’a pas pu être chargé. Réessaie dans un instant.",
  reessayer: "Réessayer",
  telecharger: "Télécharger",
} as const;

export type TextesLecteurs = Elargir<typeof TEXTES_FR>;

const TEXTES_EN: Elargir<typeof TEXTES_FR> = {
  lire: "Play",
  pause: "Pause",
  reculer: "Back 10 seconds",
  avancer: "Forward 10 seconds",
  couperSon: "Mute",
  remettreSon: "Unmute",
  volume: "Volume",
  vitesse: "Playback speed",
  vitesseNormale: "Normal",
  pleinEcran: "Full screen",
  quitterPleinEcran: "Exit full screen",
  imageDansImage: "Picture in picture",
  quitterImageDansImage: "Exit picture in picture",
  positionDansLecture: "Playback position",
  tampon: "Loading playback",
  lectureDemarreeA: (temps: string) => `Playback started at ${temps}`,
  ouvrirAvec: (application: string) => `Open with ${application}`,
  ouvrirAvecIndice: (application: string) =>
    `Nothing opened? Check that ${application} is installed on this device, or download the file.`,
  zoomAvant: "Zoom in",
  zoomArriere: "Zoom out",
  ajusterLargeur: "Fit to width",
  feuilles: "Workbook sheets",
  diapositives: (total: number) => (total > 1 ? `${total} slides` : "1 slide"),
  pages: (total: number) => (total > 1 ? `${total} pages` : "1 page"),
  lignesAffichees: (affichees: number, total: number) => `${affichees} rows shown out of ${total}`,
  afficherPlus: "Show more",
  feuilleVide: "This sheet is empty.",
  colonnesCoupees: (affichees: number, total: number) => `${affichees} columns shown out of ${total}`,
  serieNumero: (numero: number) => `Series ${numero}`,
  graphiqueSansValeurs: "The values of this chart are not saved in the file. Open the file with Excel to see it.",
  graphiqueNonAffichable: "This type of chart can't be displayed here yet. Open the file with Excel to see it.",
  graphiquesIllisibles: "The charts of this workbook couldn’t be read. Open the file with Excel to see them.",
  graphiqueMasque: (nombre: number) => (nombre > 1 ? `${nombre} charts further down, shown with the next rows` : "1 chart further down, shown with the next rows"),
  ouvertureEnCours: "Opening the file",
  fichierTropLourd: "This file is too large to be displayed here.",
  fichierIllisible: "This file couldn’t be read. It may be password protected or damaged.",
  fichierIntrouvable: "This file couldn’t be loaded. Try again in a moment.",
  reessayer: "Try again",
  telecharger: "Download",
};

const TEXTES: Record<Locale, Elargir<typeof TEXTES_FR>> = { fr: TEXTES_FR, en: TEXTES_EN };

export function textesLecteurs(locale: Locale = obtenirLocale()): TextesLecteurs {
  return TEXTES[locale] ?? TEXTES_FR;
}
