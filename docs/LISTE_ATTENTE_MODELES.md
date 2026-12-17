# Waiting list for models reserved for subscribers

**English version** · [Version française](LISTE_ATTENTE_MODELES.fr.md)

Added on 16 November 2026 at Bourama's request. A fake door measures real demand before Claude, GPT and Gemini are plugged in. In the model picker at the top of the chat, these models stay greyed out with a **lock** (the word "Coming soon" is gone since 17 November 2026), and are never selectable. The frontier models (group 1) carry a **Max** badge in place of the lock, on the same greyed row. A click on one now opens the `/abonnements` page, a real page (since 18 November 2026, it used to be a window with its own scrolling) which, since 19 November 2026, is a payment page: each plan card has a **Pay** button. The waiting list form, the "no payment" note and the sign-up states are gone from this page (the tables, the routes and the code in `lib/listeAttente.ts` are untouched). The Pay button is not yet connected to a payment service: it does nothing for now. The backend side is described in the backend documentation (`docs/chantiers/LISTE_ATTENTE_MODELES.md`).

## What the person sees

1. They open the model picker. This is the first funnel step (`selecteur_ouvert`), written only when the picker shows at least one locked model.
2. They click a greyed out model (`modele_grise_clique`). The picker closes and the `/abonnements?modele=...&nom=...` page opens (`formulaire_ouvert`). A visitor without an account sees it too; the account is only asked for when they join the list, through the "Account required" window. Opened by a direct address, without a model, the page sends the value `page_abonnements` as the model.
3. The page shows a skeleton while it loads, then, under a single title (no intro and no section titles, since 19 November 2026): the three plans as side by side cards, laid out like Claude's pricing page (name, short phrase, big price, a "Pay" button, then the list of what is included; the amount of credit given with each plan is not shown, since 19 November 2026), then a comparison table of the plans (component `TableauComparaison.tsx`, like Claude's: one column per plan, one row per feature, two sections, Features and Models and credit; a tick means included, "No", a short value such as "Unlimited", or "Coming soon").
4. The model in the address (`modele`, `nom`) is no longer read by the page, and the page no longer records the `formulaire_ouvert` step.
5. The new texts (key `attente_abo_titre` and `attente_abo_payer`, French and English, in `textes_modeles_llm`) come from the server. They keep the `attente_` prefix because it is the one the backend returns.
6. Since 25 November 2026 the page is sent with its data: the server reads the configuration itself (`app/(app)/abonnements/page.tsx`, refreshed every hour) and gives it to the page as `configInitiale`, so that search engine and AI robots, which do not run JavaScript, receive the plans, the table and the models in the HTML instead of the loading skeleton. The page title and description come from the keys `attente_abo_titre` and `attente_abo_intro` (French). The page is listed in the sitemap (`app/sitemap.ts`). If the server cannot read the configuration, the page works as before: skeleton, then loading by the browser.

The page scrolls like any page, with a "Back" button at the top that returns to the chat. On a computer the three plan cards sit in a row, with the same height and the button and the list at the same level from one card to the next; on a phone they scroll sideways, the next card peeking in, and each card keeps the same content. Since 20 November 2026, the plan that has a badge in the database is highlighted (accent border, badge, filled button, the others have an outline button), the cards appear one after the other and lift on hover. In `_inclus`, a line starting with `~` is a coming feature: clock and the word "Coming soon". The card button is the Pay button of that plan. From the second plan, the list starts with "Everything in <previous plan>, plus:" and only shows what is added. These texts are the keys `attente_palier_<price>_accroche`, `_inclus_titre` and `_inclus`. There is no bar stuck to the bottom (removed on 19 November 2026).

## Where things live

| File | Role |
| --- | --- |
| `app/(app)/abonnements/page.tsx` | The `/abonnements` route. |
| `components/abonnements/PageAbonnements.tsx` | The payment page: plan cards with their Pay button and the comparison table, with its loading state. |
| `components/abonnements/LibelleAvecLogos.tsx` | The label of a table row: text, then the list in brackets with a logo in front of each recognised model or connector. To add a connector, add its name and logo to the `CONNECTEURS` table in this file. |
| `components/abonnements/SqueletteAbonnements.tsx` | The loading skeleton, block by block like the real page: the three cards (name, phrase, price, button, check list) and the table (title rows, 24 + 8 rows, four columns, with check, clock and text cells), with the same containers and line heights so nothing jumps when the content arrives. If the real content changes a lot, adjust the widths and row counts in this file. |
| `components/chat/CartePalierListeAttente.tsx` | One plan card: name, phrase, price, Pay button, included list ("Coming soon" lines with `~`) and an optional badge that highlights the plan. It also exports the layout classes shared with the skeleton. |
| `components/chat/SelecteurModeleHaut.tsx` | The picker: a greyed out model now opens the plans page, and the first funnel steps are noted here. |
| `components/abonnements/ChampTelephone.tsx` | The phone number field of the last payment step: a country picker (flag and dial code) on the left, the number on the right. The dial code is read once, in the picker; the field only shows the number. The list has a search box: type a country name (French or English, accents ignored) or a dial code to find it, and Enter picks the first result. Picking a country puts its dial code in the full number kept by the parent; typing or pasting a dial code (+221...) in the field shows the country by itself and moves the dial code into the picker. No native `<select>`: the list opens with `FlottantAncre`. It loads only when this step opens (with a skeleton), because it carries every flag. |
| `components/abonnements/DrapeauPays.tsx` | The flag images of all countries (package `country-flag-icons`). A country added to `lib/paysTelephone.ts` must also be added here. |
| `lib/paysTelephone.ts` | All 245 countries and territories of the world with their dial codes (taken from the phone number reference data, libphonenumber), and the small functions that read a typed number. Countries that share a dial code (+1, +7, +44...) are told apart by longer number starts (`prefixes`). |
| `lib/listeAttente.ts` | Backend calls, funnel steps, the source (web, android, ios, pc) and the country name helper. |
| `lib/erreurs.ts` | The `LISTE_ATTENTE_*` error codes, in French and English. |

## Nothing is hard coded

- Plans (price and monthly credit) come from the backend, from the `paliers_liste_attente` table. Only the price is shown on the page; the credit amount stays in the data but is never displayed.
- Every text of the form comes from the backend, from `textes_modeles_llm` (keys starting with `attente_`), in French and English. If a key is missing in the chosen language, the French text is used; a raw key is never shown. The comparison table comes from `attente_comp_ordre`'s sections: `attente_comp_<id>_titre` and `attente_comp_<id>_lignes`, one row per `|`, written `label#value column 1#value column 2#...` with one value per column (the columns are the names in `attente_comp_colonnes`, for example `Free|Pro|Max|Ultra` since 17 December 2026: Free has no card, only its column; without this text, one column per paid plan) (a value is `oui`, `non`, `bientot` or a short text). A label with a list in brackets, such as the model names or the connectors, is shown as the text with the list below it, items separated by a thin vertical line, each recognised item having its logo in front of its name (the AI's logo for a model, found by its name from the models the server returns; the connector's logo for GitHub, Notion, Google, Vercel, Supabase and MCP). An item with no known logo, such as "and more", stays plain text. The old keys `attente_cap_*` and `attente_palier_<price>_points` are no longer read. An optional badge on a plan comes from `attente_palier_<price>_badge`: no text, no badge.
- Country names come from the browser (`Intl.DisplayNames`) in the interface language, so none is translated by hand. Only the ISO codes and dial codes of the proposed countries are in `lib/paysTelephone.ts`. The server keeps the country code and the full number (dial code included, for example `+221 771234567`) as they arrive and does not check them against a list. Flags are images, not emoji, because Windows does not draw emoji flags.

## Funnel steps are never blocking

`noterEtapeListeAttente` ignores any error, including a missing account. A failed note never slows or interrupts the person. The last step, `inscription_validee`, is written by the backend when the sign up succeeds; the client cannot send it.

## Lock and Max badge

`SelecteurModeleHaut.tsx` shows a lock icon on every locked model, except group 1 models where the Max badge takes its place. The tooltip and accessible name come from the backend (`libelles_reserve_abonnement`, the text under the key `reserve_abonnement`; renamed from `libelles_bientot` and `bientot` on 7 December 2026, the old field is still read when the new one is missing, for the sake of old installed apps). That badge, on the right in place of the lock, comes from `libelles_badge` (text `badge_groupe_1`, "Max"), sent only for group 1 models. The names of the reasoning effort levels shown at the top of the same panel (None, Low, High, Max and so on) and the title of that row come from `libelles_efforts` and `libelle_effort_titre` (texts `effort_<level>` and `effort_titre`), read by `libelleEffort` in `lib/effortModele.ts`. All of these texts live in Supabase in French and English, none is written in the code, and a missing text is simply shown empty.

## Model panel filters

Added on 7 December 2026 and reworked on 8, 9 and 10 December 2026, at Bourama's request, in `SelecteurModeleHaut.tsx`. There are three filters: **specialty** (Code, Design, Writing...), **power** (Elite, Powerful, Advanced, Standard, Basic) and **provider** (with its logo). There are two layouts, chosen by the device (`lib/useSurvolDisponible.ts`):

- **Computer (mouse), cascading menu** (`components/chat/PanneauFiltresModeles.tsx`, taken back from the `feat/filtres-modeles-cascade` branch). A single Filters button sits in the same row as the effort levels, at the top right of the model panel. Without an effort row, it stays alone on that row, with its name; next to the efforts only its icon shows (the name stays in the tooltip). Hovering the button opens a small menu next to the model panel (anchored with `FlottantAncre`: right first, then left, then below or above when there is no room): **All**, then one row per filter. Hovering a row opens its list right next to it, like the sub-menus of the "Add context" button of the "+" menu. The menu stays open while the pointer is on the button or on one of the panels; a click on the button pins it open (click elsewhere, Escape, or a second click closes it). The hover logic is in `useOuvertureAuSurvol`. The button shows a small counter of the active filters.
- **Phone (touch), tabs in the header** (`components/chat/OngletsFiltresModeles.tsx`, the first version of 7 December 2026): three rows of tabs at the top of the model panel, one per filter, each starting with **All**. A row scrolls sideways without a visible bar when there is not enough room. As long as tabs are hidden on the right, a fade and a small arrow at the right edge of the row tell you to swipe right (`RangeeDefilante`); they fade out when you reach the end, and the arrow stays still when the system asks for reduced motion.

Common rules:

- The specialties and the providers have their icon or logo (`components/chat/IconesFiltresModeles.tsx`, `components/abonnements/IconeEntreprise.tsx`: the logo of the company, such as Anthropic, Google or Alibaba, not the logo of the model such as Claude, Gemini or Qwen, which stays on the rows of the model list); the powers and **All** are plain text. There is no power star any more (removed on 10 December 2026): neither in the filters nor on the right of the models in the list. A specialty with no drawing in `IconesFiltresModeles.tsx` (one added later in Supabase) gets a fallback icon.
- The providers come from the models themselves, in the usual display order, with the name sent by the backend. The Provider filter only shows when the text `filtre_aria_fournisseurs` exists in Supabase.
- A click applies the filter at once on the model list; a second click on the same filter removes it. Each of the three filters has its own **All**, which clears only that filter; the others stay. Choosing a filter never closes the panel, so a specialty, a power and a provider can be combined.
- A model can have several specialties. Picking a specialty hides the models that do not have it, usable or locked. A model not classified yet disappears as soon as a specialty is picked. Picking a power hides the models of another group. Picking a provider hides the models of the other providers.
- **Available is no longer a filter** (10 December 2026): the usable models are always at the top, and the locked ones always below, under a line and without provider titles (the logo of each row is enough).
- There are no provider titles in the list (10 December 2026), with or without a filter: the models stay in the usual provider order and the logo of each row is enough.
- Escape closes the filters menu first, then the model panel. Filters go back to zero every time the model panel closes. The list fades on every filter change. With no result, a message says so.
- Without a catalogue (backend not updated yet, or texts missing), no filter is shown and the panel stays as before.

Where the data comes from, all in Supabase, in French and English, nothing in the code:

| Data | Where |
|---|---|
| A model's specialties | column `specialites` (text list) of `modeles_llm`, empty at first, to be filled model by model |
| Order of the specialty tabs | text `specialites_ordre` of `textes_modeles_llm` (identifiers separated by a vertical bar) |
| A specialty's name | text `specialite_<id>` |
| A power's name | text `puissance_groupe_<n>`, group 1 being the most powerful; a model's power is its `groupe` |
| Filter words | texts `filtre_tous`, `filtre_aucun_resultat`, `filtre_aria_specialites`, `filtre_aria_puissances`, `filtre_aria_fournisseurs` (name of the Provider filter, added on 10 December 2026; without it the filter is not shown) and `filtre_bouton` (name of the Filters button, added on 8 December 2026; without it the button only shows its icon) |

The backend (`core/fournisseurs_llm.py`, function `filtres_modeles`) reads these texts from the configuration cache, never making the chat wait, and sends them in the `filtres_modeles` field of the agent record; each model carries its `specialites` list. On the frontend, the logic is in `lib/filtresModeles.ts`, checked by `npm run test:filtres-modeles`. To classify a model, just fill its `specialites` column in Supabase. A specialty is added with its text `specialite_<id>` and its identifier in `specialites_ordre`.

## Known limits

- A visitor without an account sees the page, but not a registration (they have none); their funnel steps are not noted. To join the list, they must sign in.
- The Thonny plugin panel has its own model button, which still shows locked models as disabled. It does not open the page.
- The Android app has no deep link for `/abonnements` in its manifest yet: the page opens fine from the picker, not from an external link.
- Not yet checked on a real device: phone browser, installed Android and iOS apps, installed PC app. The checks to do are listed in the staging test list of the branch description.
