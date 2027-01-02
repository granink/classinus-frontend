# Rich displays in the chat: weather, recipe, itinerary, products, steps

[English version] · [Français](AFFICHAGES_RICHES.fr.md)

Added on 4 December 2026 at Bourama's request ("Classinus must be able to display everything"). The chat already knew how to show diagrams, charts, maps, quizzes, study sheets and widgets. Five more displays now exist, each one a code block of the message that contains JSON.

| Block | What it shows | Component |
| --- | --- | --- |
| `meteo` | Weather of a place: current conditions and a forecast tile per day | `components/chat/affichages/CarteMeteo.tsx` |
| `recette` | Recipe with a servings control that recalculates the quantities | `CarteRecette.tsx` |
| `itineraire` | Day by day program, one tab per day when there are several | `CarteItineraire.tsx` |
| `produits` | 2 to 4 products side by side with aligned attribute rows | `CarteProduits.tsx` |
| `etapes` | Numbered step by step guide | `CarteEtapes.tsx` |

## How it is wired

- `lib/affichagesRiches.ts` holds everything that is not drawing: the careful reading of the JSON (`analyserMeteo`, `analyserRecette`, `analyserItineraire`, `analyserProduits`, `analyserEtapes`), the weather icon choice, the recipe quantity maths and the interface texts in French and English (`TEXTES_AFFICHAGES`). It has no React code, so it is tested without a browser.
- `components/chat/affichages/AffichageRiche.tsx` is the shared base: it reads the JSON only after 500 ms without change (so a JSON still arriving by streaming is not mistaken for a broken one), keeps what was read in memory (a card that is remounted reappears at once), shows a shimmer while loading, shows a clear French or English message when the JSON is invalid (never raw JSON), and offers "Download as image".
- `components/chat/affichages/rendreAffichageRiche.tsx` is the single entry point that maps a block name to its card. It is called by both places that turn a code block into a rich element: `composantsMarkdownRiches.tsx` (chat answers) and `RenduMarkdownAutonome.tsx` (live channel bubble). To add a sixth display, add it there and it appears everywhere.
- The error messages are `AFFICHAGE_METEO_INVALIDE`, `AFFICHAGE_RECETTE_INVALIDE`, `AFFICHAGE_ITINERAIRE_INVALIDE`, `AFFICHAGE_PRODUITS_INVALIDE` and `AFFICHAGE_ETAPES_INVALIDE` in `lib/erreurs.ts`, in French and English.

## What the model must write

The model learns the formats from `INSTRUCTIONS_FORMATS_AFFICHAGE` in the backend (`core/profils_agents.py`, section `formats_enrichis`). The field names there and in `lib/affichagesRiches.ts` must stay identical; the backend test `test_affichages_riches_prompt.py` checks the names. The Thonny client never receives these blocks because it cannot display them.

- `meteo`: `{ "lieu", "unite"?, "actuel"?: { "temperature", "condition"?, "ressenti"?, "humidite"?, "vent"? }, "jours"?: [{ "jour", "min"?, "max"?, "condition"?, "pluie"? }] }`. The place is required, plus the current weather or at least one day. The icon comes from the words of `condition` (French or English) or from an optional `icone`.
- `recette`: `{ "titre", "description"?, "portions"?, "duree"?: { "preparation"?, "cuisson"?, "repos"?, "total"? }, "ingredients": [{ "nom", "quantite"?, "unite"? }], "etapes": [...], "notes"? }`. A quantity written as a number is rescaled; a quantity written in words ("a pinch") never changes. Servings are limited to 1 to 99.
- `itineraire`: `{ "titre"?, "jours": [{ "libelle"?, "etapes": [{ "nom", "heure"?, "description"?, "lien"? }] }] }`.
- `produits`: `{ "titre"?, "produits": [{ "nom", "prix"?, "lien"?, "resume"?, "recommande"?, "attributs"?: [{ "label", "valeur" }], "avantages"?, "inconvenients"? }] }`. At least two products are needed; more than four are cut. The rows are the union of the labels, aligned by product; a yes or no value shows a tick or a cross.
- `etapes`: `{ "titre"?, "etapes": [{ "titre", "description"? }] }` (a step can also be a plain string).

## Follow-up questions (`suivi`)

Added on 2026-12-05. Under the latest answer of a finished turn, Classinus can show 2 to 4 follow-up questions, one per line with an arrow, with no card or frame. The model writes them itself as a last ```` ```suivi ```` block of its answer, in the same stream (no second model call, so nothing waits): `{ "questions": ["...", "..."] }`.

- The block is never shown in the text. `components/chat/BulleMessage.tsx` reads it with `lib/suggestionsSuivi.ts` and draws `components/chat/SuggestionsSuivi.tsx` under the answer, only when `ChatIA.tsx` says it is the last answer, the turn is finished, and there is no error or tool confirmation. An unfinished or broken block shows nothing, never raw JSON.
- A click sends the question right away (`ChatIA.tsx`, `envoyerChoix`). Text already started in the input box stays there. The shortcuts of the empty screen send the same way.
- Sending any message makes the answer no longer the last one, so the list disappears.
- Copying and reading aloud an answer leave the block out. The live channel bubble never shows it.
- Questions are cut to 160 characters, duplicates are dropped, and at most 4 are kept.

## Skills found (`skills`)

Added in December 2026. When the person asks (or accepts its offer), Classinus searches the public catalogue or GitHub for skills and shows them as a list (`CarteSkills.tsx`). A click opens the preview in the right-hand reader panel, like a file (`ContenuSkillLecteur.tsx` in `VoletLecteur.tsx`, genre `skill` of `lib/lecteurLateral.ts`); where that panel does not exist, the old window (`ApercuSkillModal.tsx`) takes over. Only the Add button of the preview adds the skill (`lib/apercuSkill.ts`). The Skills shortcut of the empty chat screen (`lib/raccourcisChat.ts`) now covers both creating a skill and searching for published ones (public catalogue and GitHub). A GitHub skill is flagged as unverified, with its scripts. Adding the same skill twice creates no copy. The block is read in `lib/affichageSkills.ts`, the error is `AFFICHAGE_SKILLS_INVALIDE`, the test is `npm run test:skills-github`.

## Domain names written without https

Added on 10 December 2026. When the model writes a bare domain in a sentence (`exemple.ai`, `site.com/page`), the chat turns it into a real link: underlined, clickable, with the same preview as any other link. The Markdown reader alone (remark-gfm) only links addresses that start with `http(s)://` or `www.`, so `lib/remarkDomainesNus.ts` adds the missing case as the last step of `PLUGINS_REMARK` in `BulleMessage.tsx` (also used by `RenduMarkdownAutonome.tsx`). The text shown stays as written; only the address behind it gets `https://`.

Only a closed list of domain endings is recognized, so file names such as `script.sh`, `notes.md` or `main.py` stay plain text. Nothing is linked inside code, inside an existing link, in an image, in raw HTML or in a formula. A domain glued to a word, to an `@` (e-mail address) or to a preceding `.` or `/` is left alone, and the final punctuation of a sentence stays outside the link. To recognize a new ending, add it to `EXTENSIONS` in that file.

## Safety and limits

The content comes from a language model, so it is never trusted. Texts are cut to a sensible length, lists are capped, and links keep only `http` and `https` (a `javascript:` or `data:` link is dropped). Nothing is injected as HTML and no storage is used. The cards use only the theme colors and have no horizontal scroll, on phone and desktop.

## Tests

- `npm run test:affichages-riches`: reading and limits of each format, weather icons, recipe maths, link filtering, French and English texts with the same keys, and the wiring of the two dispatchers.
- `node tests/verifier-gestion-erreurs.mjs`: the five error messages exist in both languages.
- `node tests/verifier-i18n.mjs`: the English version of the FAQ entry about these cards.
- `npm run test:suggestions-suivi`: reading of the `suivi` block, limits, removal from copied text, and the wiring.
- `npm run test:domaines-nus`: bare domains become links, final punctuation, file names, e-mails and code left untouched.

## Chat font in widgets and 2D/3D animations, wrapped chart labels (16 December 2026)

- **Default font.** Widgets and animations shown in the chat use the chat font (Literata, family `Classinus Chat`) so they blend into the messages. It is only a default: the code written by Classinus can pick another font on its own elements when that suits the request better. Widgets on published sites keep their own font. The downloaded video of an animation uses the same font, because the font travels inside the document sent to the server.
- **How it works.** An animation or widget lives in an isolated iframe that cannot load files from the app, so `lib/policeIframe.ts` reads the three font files once and injects them as `data:` URLs (allowed by the desktop app's `font-src 'self' data:`). The display waits for the font before it starts; if the files cannot be read, the text falls back to Georgia.
- **Chart labels.** Bar titles on charts wrap onto up to three lines (`components/chat/graphique/TickNom.tsx`) instead of being cut at the chart edge. The label column and the row height follow the number of lines.

## Question width and document rows (2 January 2027)

- A ```question or ```qcm card takes the width of its content (at least 18rem, never wider than the message) instead of filling the whole width.
- Neighbouring documents sit side by side even when each has a short title ending with a colon (80 characters at most): the title stays above its card. A real sentence still separates them. See `lib/remarkRangeesFichiers.ts`. All cards of a row have the same size, and they wrap when the chat is narrow (reader open).
