// Les variables déclarées dans installer doivent être visibles depuis animer (27/12/2026).
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync("components/chat/animation/runtimeAnimation.ts", "utf8");
const debut = source.indexOf("  var publies = {};");
const fin = source.indexOf("  function lancer() {");
if (debut < 0 || fin < 0) throw new Error("Code de publication des variables introuvable");

function executer(modele) {
  const contexte = vm.createContext({ console });
  contexte.window = contexte;
  vm.runInContext(
    "var etat = { mode: '2d', parties: [], installeur: null, S: { racine: {} } };" +
      "function installer(f) { etat.installeur = f; }" +
      "function animer(f) { etat.parties.push(f); }",
    contexte,
  );
  vm.runInContext(source.slice(debut, fin), contexte);
  vm.runInContext(modele, contexte);
  vm.runInContext("installerScene(); etat.parties.forEach(function (f) { f(0.5); });", contexte);
}

executer("installer(function(S){ var n1 = { v: 1 }, n2 = { v: 2 }; var vide = null; for (var i=0;i<2;i++){} }); animer(function(){ n1.v = n2.v; vide = vide || null; });");
executer("var balle; installer(function(S){ balle = { x: 0 }; }); animer(function(p){ balle.x = p; });");
executer("(function(){ var base = 3; installer(function(S){ var a = base; }); animer(function(){}); })();");
console.log("Variables des animations : OK");
