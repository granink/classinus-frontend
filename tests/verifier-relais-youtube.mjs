// Relais du lecteur YouTube (19/12/2026) : les iframes YouTube des sites et widgets passent par la page relais,
// sinon YouTube refuse de les lire dans une iframe isolee (pas de Referer, erreur 153).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import vm from 'node:vm';
import { relayerYoutubeDansHtml, relaisDepuisAdresseYoutube, urlLecteurYoutube, estIdYoutubeValide, SCRIPT_RELAIS_YOUTUBE, ORIGINE_RELAIS_YOUTUBE } from '../lib/lecteurYoutube.ts';

const racine = resolve(import.meta.dirname, '..');
const RELAIS = `${ORIGINE_RELAIS_YOUTUBE}/lecteur-youtube.html`;

// 1. Identifiant : 11 caracteres exactement.
assert.equal(estIdYoutubeValide('dQw4w9WgXcQ'), true);
assert.equal(estIdYoutubeValide('court'), false);
assert.equal(estIdYoutubeValide('dQw4w9WgXcQ"><script>'), false);

// 2. Adresses reconnues, avec reprise des reglages.
assert.equal(relaisDepuisAdresseYoutube('https://www.youtube.com/embed/dQw4w9WgXcQ'), `${RELAIS}?v=dQw4w9WgXcQ`);
assert.equal(relaisDepuisAdresseYoutube('//www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=30&autoplay=1'), `${RELAIS}?v=dQw4w9WgXcQ&start=30&autoplay=1`);
assert.equal(relaisDepuisAdresseYoutube('https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0&amp;mute=1'), `${RELAIS}?v=dQw4w9WgXcQ&rel=0&mute=1`);
assert.equal(relaisDepuisAdresseYoutube('https://exemple.com/embed/dQw4w9WgXcQ'), null);
assert.equal(relaisDepuisAdresseYoutube('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), null);

// 3. Remplacement dans le HTML : seulement les iframes YouTube, le reste est intact.
const html = '<body><iframe width="560" src="https://www.youtube.com/embed/dQw4w9WgXcQ?start=5" allowfullscreen></iframe><iframe src=\'https://www.youtube-nocookie.com/embed/abcdefghijk\'></iframe><iframe src="https://exemple.com/x"></iframe><p>https://www.youtube.com/embed/dQw4w9WgXcQ</p></body>';
const sortie = relayerYoutubeDansHtml(html);
assert.ok(sortie.includes(`src="${RELAIS}?v=dQw4w9WgXcQ&amp;start=5"`), sortie);
assert.ok(sortie.includes(`src="${RELAIS}?v=abcdefghijk"`), sortie);
assert.ok(sortie.includes('<iframe src="https://exemple.com/x">'), 'iframe non YouTube modifiee');
assert.ok(sortie.includes('<p>https://www.youtube.com/embed/dQw4w9WgXcQ</p>'), 'texte modifie');
assert.equal(relayerYoutubeDansHtml(sortie), sortie, 'deuxieme passage non neutre');

// 4. Lecteur du chat : direct sur le web, relais dans l'appli native.
globalThis.window = {};
assert.ok(urlLecteurYoutube('dQw4w9WgXcQ').startsWith('https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1'));
globalThis.window = { Capacitor: { isNativePlatform: () => true } };
assert.equal(urlLecteurYoutube('dQw4w9WgXcQ'), `${RELAIS}?v=dQw4w9WgXcQ&autoplay=1`);
delete globalThis.window;

// 5. Script des sites : meme resultat que la version TypeScript, pour une iframe creee apres coup.
const attributs = new Map([['src', 'https://www.youtube.com/embed/dQw4w9WgXcQ?start=5']]);
const iframe = { nodeType: 1, tagName: 'IFRAME', getAttribute: (n) => attributs.get(n), setAttribute: (n, v) => attributs.set(n, v) };
let rappel;
const contexte = { URL, URLSearchParams, document: { documentElement: {} }, MutationObserver: class { constructor(f) { rappel = f; } observe() {} } };
vm.runInNewContext(SCRIPT_RELAIS_YOUTUBE, contexte);
rappel([{ type: 'childList', addedNodes: [iframe] }]);
assert.equal(attributs.get('src'), `${RELAIS}?v=dQw4w9WgXcQ&start=5`);

// 6. En-tetes : la page relais peut etre integree partout, le reste du site reste protege.
const vercel = JSON.parse(await readFile(join(racine, 'vercel.json'), 'utf8'));
const regle = vercel.headers.find((h) => h.source === '/lecteur-youtube.html');
assert.ok(regle, 'regle de la page relais absente');
const csp = regle.headers.find((h) => h.key === 'Content-Security-Policy').value;
assert.ok(csp.includes('frame-src https://www.youtube.com'));
// frame-ancestors * ne convient pas : l'etoile ne couvre pas l'origine opaque (null) d'une iframe isolee de site,
// Chrome affichait "classinus.com refuse la connexion". Sans cette directive, la page s'integre partout.
assert.equal(csp.includes('frame-ancestors'), false, 'frame-ancestors bloque les iframes isolees');
assert.equal(regle.headers.some((h) => h.key === 'X-Frame-Options'), false);
const general = vercel.headers.find((h) => h.headers.some((x) => x.key === 'X-Frame-Options'));
assert.ok(general.source.includes('lecteur-youtube'), 'la regle generale doit exclure la page relais');

console.log('Relais du lecteur YouTube : verifications reussies.');
