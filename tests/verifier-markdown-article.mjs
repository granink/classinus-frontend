// Texte d'un article en markdown (30/11/2026, demande de Bourama).
// Vérifie lib/markdownArticle.ts (module pur) et components/articles/MarkdownArticle.tsx :
// 1. seules les images du dossier d'images d'articles sont acceptées (jamais une image d'un autre site) ;
// 2. l'insertion d'une image dans le texte (ligne à part, curseur placé après) ;
// 3. le texte simple et l'extrait pour Google et les liens partagés (aucune image, aucune marque markdown) ;
// 4. de bout en bout : la page rend les images permises, retire les autres, et ne rend ni HTML brut ni lien dangereux.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Le rendu importe adresseImageAbsolue (lib/apiProduits), qui charge le client Supabase : des valeurs factices suffisent, aucun appel réseau n'est fait.
process.env.NEXT_PUBLIC_SUPABASE_URL ??= 'https://exemple.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??= 'cle-factice';
process.env.NEXT_PUBLIC_API_URL ??= 'https://api.exemple.com';
const racine = resolve(import.meta.dirname, '..');
const dossier = await mkdtemp(join(tmpdir(), 'classinus-markdown-article-'));
const COMPTE = '11111111-1111-1111-1111-111111111111';
const FICHIER = '0123456789abcdef0123456789abcdef';
const BONNE = `https://cdn.exemple.com/articles/${COMPTE}/${FICHIER}.jpg`;

try {
  const sortie = join(dossier, 'markdownArticle.mjs');
  await build({ entryPoints: [join(racine, 'lib/markdownArticle.ts')], outfile: sortie, bundle: true, platform: 'node', format: 'esm' });
  const { imageArticleAutorisee, imageEnMarkdown, insererImageMarkdown, texteSimpleArticle, extraitArticle, premiereImageDuTexte } = await import(pathToFileURL(sortie).href);

  // 1. Images permises
  assert.equal(imageArticleAutorisee(BONNE), BONNE);
  assert.equal(imageArticleAutorisee(`/articles/${COMPTE}/${FICHIER}.png`), `/articles/${COMPTE}/${FICHIER}.png`, 'adresse relative du serveur');
  assert.equal(imageArticleAutorisee(`https://cdn.exemple.com/fichiers/r2/images-publiques/articles/${COMPTE}/${FICHIER}.jpg`) !== null, true, 'avec un préfixe de bucket');
  for (const mauvaise of [
    '', 'https://autre.com/i.png', `https://autre.com/produits/${COMPTE}/${FICHIER}.jpg`, `https://cdn.exemple.com/articles/pas-un-compte/${FICHIER}.jpg`,
    `https://cdn.exemple.com/articles/${COMPTE}/court.jpg`, `https://cdn.exemple.com/articles/${COMPTE}/${FICHIER}.svg`, `https://cdn.exemple.com/articles/${COMPTE}/${FICHIER}.jpg?x=1`,
    'javascript:alert(1)', 'data:image/png;base64,AAAA', '//evil.com/articles/x', 'sans-barre',
  ]) assert.equal(imageArticleAutorisee(mauvaise), null, mauvaise);

  // 2. Insertion
  assert.equal(imageEnMarkdown('Un [beau] chat', BONNE), `![Un beau chat](${BONNE})`);
  let r = insererImageMarkdown({ texte: '', debut: 0, fin: 0 }, 'a', BONNE);
  assert.equal(r.texte, `![a](${BONNE})\n`);
  r = insererImageMarkdown({ texte: 'Avant', debut: 5, fin: 5 }, 'a', BONNE);
  assert.equal(r.texte, `Avant\n\n![a](${BONNE})\n`);
  assert.equal(r.debut, r.texte.length, 'le curseur est après l’image');
  r = insererImageMarkdown({ texte: 'Avant\n\nSuite', debut: 7, fin: 7 }, 'a', BONNE);
  assert.equal(r.texte, `Avant\n\n![a](${BONNE})\n\nSuite`.replace(`)\n\nSuite`, `)\n\nSuite`));
  assert.ok(r.texte.includes(`![a](${BONNE})`) && r.texte.endsWith('Suite') && r.texte.indexOf('Suite') > r.texte.indexOf(')'));
  r = insererImageMarkdown({ texte: 'mot remplacé fin', debut: 4, fin: 12 }, 'a', BONNE);
  assert.ok(!r.texte.includes('remplacé'), 'la sélection est remplacée');

  // 3. Texte simple
  const md = `# Titre\n\nUn **gras** et ![chat](${BONNE}) un [lien](https://a.com).\n\n![](${BONNE})\n\nFin`;
  assert.equal(texteSimpleArticle(md), 'Titre Un gras et un lien. Fin');
  assert.equal(extraitArticle('un deux trois quatre cinq six sept', 14), 'un deux trois…');
  assert.equal(extraitArticle('court', 100), 'court');
  assert.equal(premiereImageDuTexte(`![a](https://autre.com/i.png)\n![b](${BONNE})`), BONNE);
  assert.equal(premiereImageDuTexte('rien'), null);

  // 4. Rendu de la page publique
  const dossierRendu = join(racine, 'node_modules', '.cache', 'classinus-test-markdown-article');
  await mkdir(dossierRendu, { recursive: true });
  const sortieRendu = join(dossierRendu, 'rendu.mjs');
  await build({
    entryPoints: [join(racine, 'components/articles/MarkdownArticle.tsx')],
    outfile: sortieRendu,
    bundle: true,
    platform: 'node',
    format: 'esm',
    jsx: 'automatic',
    external: ['react', 'react-dom', 'react-markdown', 'remark-gfm', 'rehype-sanitize'],
    alias: { '@': racine },
  });
  const { createRequire } = await import('node:module');
  const require = createRequire(join(racine, 'package.json'));
  const { renderToStaticMarkup } = require('react-dom/server');
  const React = require('react');
  const { MarkdownArticle } = await import(pathToFileURL(sortieRendu).href);
  const html = renderToStaticMarkup(
    React.createElement(MarkdownArticle, {
      markdown: `# Grand titre\n\n**gras** [ok](https://a.com) [mal](javascript:alert(1)) <script>alert(1)</script> <b onclick="x()">brut</b>\n\n![bonne](${BONNE})\n\n![pixel](https://traceur.com/p.png)\n\n![vilaine](https://autre.com/articles/${COMPTE}/${FICHIER}x.jpg)`,
    }),
  );
  assert.ok(html.includes('<strong>gras</strong>'), 'le gras est rendu');
  assert.ok(html.includes(`src="${BONNE}"`) && html.includes('alt="bonne"') && html.includes('loading="lazy"'), "l'image permise est rendue");
  assert.ok(!html.includes('traceur.com') && !html.includes('autre.com/articles'), "les images d'ailleurs disparaissent");
  assert.equal((html.match(/<img/g) ?? []).length, 1, 'une seule image rendue');
  assert.ok(/href="https:\/\/a\.com"/.test(html) && /rel="nofollow ugc noopener noreferrer"/.test(html), 'lien sortant avec rel');
  assert.ok(!html.includes('javascript:'), 'aucun lien javascript');
  assert.ok(!html.includes('<script') && !html.includes('onclick'), 'aucun HTML brut');
  assert.ok(!/<h1/.test(html) && /<h2/.test(html), 'le titre de la page reste le seul h1 ; un titre du texte devient h2');

  await rm(dossierRendu, { recursive: true, force: true });
  console.log('OK : markdown article');
} finally {
  await rm(dossier, { recursive: true, force: true });
}
