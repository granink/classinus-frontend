// Traductions anglaises de la FAQ des affichages riches du chat (04/12/2026, demande de Bourama).
// Même principe que la table EN de lib/i18n/interface.ts : la clé est le texte français exact affiché à
// l'écran, la valeur sa version anglaise. Fusionnée dans INDEX_EN (voir interface.ts).
// Les textes de l'interface des cartes elles-mêmes (Portions, Ingrédients...) sont dans
// lib/affichagesRiches.ts (TEXTES_AFFICHAGES, fr et en côte à côte).
export const EN_AFFICHAGES_RICHES: Record<string, string> = {
  "Classinus peut-il afficher une météo, une recette, un itinéraire ou un comparatif de produits ?":
    "Can Classinus display weather, a recipe, an itinerary or a product comparison?",
  "Oui. Dans la conversation, Classinus peut présenter la météo d'un lieu avec ses prévisions, une recette dont les quantités se recalculent quand tu changes le nombre de portions, un itinéraire jour par jour, un comparatif de 2 à 4 produits côte à côte et une marche à suivre en étapes numérotées. Chaque carte peut être téléchargée en image. Les chiffres et les prix viennent des outils de recherche de Classinus : vérifie-les avant une décision importante.":
    "Yes. In the conversation, Classinus can show the weather of a place with its forecast, a recipe whose quantities update when you change the number of servings, a day by day itinerary, a side by side comparison of 2 to 4 products and a numbered step by step guide. Each card can be downloaded as an image. Figures and prices come from Classinus search tools: check them before an important decision.",
};
