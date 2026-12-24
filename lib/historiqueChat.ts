// Ce que Classinus renvoie au serveur comme historique d'une conversation (sorti de ChatIA.tsx).
import type { MessageAffiche } from "@/components/chat/BulleMessage";

// Une réponse coupée avant d'avoir écrit quoi que ce soit n'est pas envoyée au serveur comme
// historique : un message d'assistant vide serait refusé par certains fournisseurs.
export function garderDansHistorique(m: MessageAffiche) {
  return !((m.erreurTour || m.interrompue) && !m.content.trim());
}

// Ce qui a été ajouté au texte affiché d'une question avant son envoi (textes collés et blocs
// des pièces jointes avec leur lien réel). Sert à renvoyer la même question sans perdre ses fichiers.
export function blocsJoints(m: MessageAffiche) {
  return m.contenuEnvoye?.startsWith(m.content) ? m.contenuEnvoye.slice(m.content.length) : "";
}

// Ce que le modèle doit revoir d'un message assistant au tour suivant : pour chaque outil, son résultat
// et, quand ils existent, les arguments de l'appel et le résultat complet (celui qui est affiché à
// l'écran est coupé). Sans eux, le modèle ne sait plus ce qu'il a lancé et le refait.
// Borné aux plafonds du modèle de requête api/chat.py : au delà de 50 outils par message, ou avec des
// libellés trop longs, le serveur refuse tout l'envoi en 422 et la conversation reste bloquée pour
// toujours, puisque tout l'historique est renvoyé à chaque message. On garde les outils les plus
// récents et on tronque les libellés. L'affichage local et les données enregistrées ne changent pas.
const PLAFOND_OUTILS_PAR_MESSAGE_API = 50;
const PLAFOND_NOM_OUTIL_API = 120;
const PLAFOND_NOM_LISIBLE_OUTIL_API = 160;

export function outilsPourHistorique(m: MessageAffiche) {
  if (m.role !== "assistant" || !m.outilsResultats || m.outilsResultats.length === 0) return undefined;
  return m.outilsResultats.slice(-PLAFOND_OUTILS_PAR_MESSAGE_API).map((r) => ({
    nomOutil: r.nomOutil.slice(0, PLAFOND_NOM_OUTIL_API),
    nomLisible: r.nomLisible.slice(0, PLAFOND_NOM_LISIBLE_OUTIL_API),
    resultat: r.resultat,
    ...(r.resultatComplet ? { resultatComplet: r.resultatComplet } : {}),
    ...(r.arguments ? { arguments: r.arguments } : {}),
  }));
}
