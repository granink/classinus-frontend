// La carte de confirmation reste sous la réponse qui la demande, et la question glisse en haut à l'envoi
// (défauts signalés le 30/12/2026).
import { readFileSync } from "node:fs";

const chat = readFileSync("components/chat/ChatIA.tsx", "utf8");
const montee = readFileSync("components/chat/useQuestionEnHaut.ts", "utf8");
const erreurs = [];

const carte = chat.indexOf("<ConfirmationOutil");
if (carte === -1 || carte > chat.indexOf("</ContexteSourcesConversation.Provider>")) {
  erreurs.push("ChatIA.tsx : la carte de confirmation doit rester dans le bloc du dernier message, pas après la liste.");
}
if (!montee.includes("glisserJusquA(")) {
  erreurs.push("useQuestionEnHaut.ts : la question doit glisser jusqu'en haut, sans saut.");
}
if (!chat.includes("dataset.montee")) {
  erreurs.push("ChatIA.tsx : le suivi du bas ne doit pas couper le glissement de la question.");
}

if (erreurs.length) {
  console.error(erreurs.join("\n"));
  process.exit(1);
}
console.log("Carte de confirmation et montée de la question : OK");
