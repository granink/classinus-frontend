// À lancer AVANT de dire qu'un travail est terminé, et avant tout push (npm run avant-livraison).
//
// Enchaîne : les règles strictes, la vérification des types, les contrôles du thème et des
// composants natifs, puis tous les scripts "test:*" de package.json.
// Affiche LIVRAISON AUTORISÉE seulement si tout passe. Sinon affiche LIVRAISON INTERDITE : il est
// alors interdit de pousser, de fusionner et de dire que c'est terminé. On corrige d'abord.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const racine = resolve(import.meta.dirname, '..');
const paquet = JSON.parse(readFileSync(resolve(racine, 'package.json'), 'utf8'));

const etapes = [
  ['Règles strictes', 'node', ['tests/verifier-regles.mjs']],
  ['Types', 'npx', ['tsc', '--noEmit', '-p', '.']],
  ['Couleurs du thème', 'node', ['tests/verifier-couleurs-theme.mjs']],
  ['Composants natifs', 'node', ['tests/verifier-composants-natifs.mjs']],
  ...Object.keys(paquet.scripts)
    .filter((nom) => nom.startsWith('test:') && nom !== 'test:regles' && !/couleurs-theme|composants-natifs/.test(nom))
    .map((nom) => [nom, 'npm', ['run', '--silent', nom]]),
];

const echecs = [];
for (const [titre, commande, args] of etapes) {
  console.log(`\n=== ${titre} ===`);
  const r = spawnSync(commande, args, { cwd: racine, stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) echecs.push(titre);
}
console.log();
if (echecs.length) {
  console.log('LIVRAISON INTERDITE. À corriger d\'abord :', echecs.join(', '));
  console.log('Ne pas pousser, ne pas fusionner, ne pas dire que c\'est terminé.');
  process.exit(1);
}
console.log('LIVRAISON AUTORISÉE');
