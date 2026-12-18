import type { Locale } from "@/lib/erreurs";
import { obtenirLocale } from "./locale";

const FR = {
  messageEnvoye: "Message envoyé, merci !",
  envoiImpossible: "Le message n’a pas pu être envoyé. Réessaie dans un instant.",
  vide: "Aucun site publié pour l’instant. Demande à Classinus d’en créer un et de le mettre en ligne.",
  erreur: "Impossible de charger tes sites.",
  reessayer: "Réessayer",
  chargement: "Chargement",
  ouvrir: "Voir le site",
  copierLien: "Copier le lien",
  copie: "Copié",
  unMessage: "message",
  desMessages: "messages",
  nouveaux: "nouveaux",
  nouveau: "Nouveau",
  retour: "Mes sites",
  aucunMessage: "Aucun message pour l’instant. Ils arriveront ici dès qu’un visiteur remplira le formulaire de ton site.",
  repondre: "Répondre",
  copier: "Copier",
  supprimer: "Supprimer",
  confirmer: "Confirmer",
  annuler: "Annuler",
  plus: "Voir plus",
  visiteur: "Visiteur",
  echecAction: "L’action a échoué. Réessaie.",
};

const EN: typeof FR = {
  messageEnvoye: "Message sent, thank you!",
  envoiImpossible: "The message couldn’t be sent. Try again in a moment.",
  vide: "No published site yet. Ask Classinus to build one and put it online.",
  erreur: "Could not load your sites.",
  reessayer: "Try again",
  chargement: "Loading",
  ouvrir: "View site",
  copierLien: "Copy link",
  copie: "Copied",
  unMessage: "message",
  desMessages: "messages",
  nouveaux: "new",
  nouveau: "New",
  retour: "My sites",
  aucunMessage: "No message yet. They will show up here as soon as a visitor fills in your site’s form.",
  repondre: "Reply",
  copier: "Copy",
  supprimer: "Delete",
  confirmer: "Confirm",
  annuler: "Cancel",
  plus: "Show more",
  visiteur: "Visitor",
  echecAction: "That didn’t work. Try again.",
};

export function textesSites(locale: Locale = obtenirLocale()) {
  return locale === "en" ? EN : FR;
}
