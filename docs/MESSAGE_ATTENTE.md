# Chat waiting message

**English version** · [Version française](MESSAGE_ATTENTE.fr.md)

Requested on 27 November 2026.

## What the user sees

- Between sending a question and the first sign of an answer (tool, reasoning or text), a short message is shown. It contains no agent name.
- The text changes among twelve: all of them show, in a shuffled order, before any one comes back (even from one message to the next). Each one stays between 2 and 5 seconds, picked at random (`DUREE_ATTENTE_MIN_MS` and `DUREE_ATTENTE_MAX_MS` settings).
- A single animation, the same as the tools wheel: the new line rises 5 px while appearing, the old one rises 5 px while fading out.
- Three dots always bounce after the text.
- If the person asked their device to reduce motion, movements are replaced by a simple fade.
- A screen reader hears a single announcement.

## Code

- `lib/messageAttente.ts`: texts, duration and shuffle.
- `components/IndicateurReflexion.tsx`: display.
- `tailwind.config.ts`: animations (`dj-roue-fondu-entree` and `dj-roue-fondu-sortie`, shared with the tools wheel).
- `lib/i18n/interface.ts`: English for the texts. Every new text needs its English version there.

## "Go to bottom" button

Request of 16 December 2026. When there is content left to read below the visible area, a round button with a down arrow appears just above the input bar (`components/chat/BoutonAllerEnBas.tsx`, placed in the bar's wrapper in `components/chat/ChatIA.tsx`, its place relative to the bar never changes). Its visibility follows the content actually shown (`components/chat/useContenuSousLEcran.ts`), not the gesture: it disappears as soon as the end is visible. While Classinus is working or still showing its answer, the arrow is replaced by the reasoning animation (`IconeReflexion.tsx`, the same seven animations, bouncing three dots included), so it is clear the answer is not finished. When it is finished, the arrow comes back. A click scrolls down smoothly; while the text is still being revealed, it only gives back to the list the following of the answer (`EVENEMENT_REPRISE_SUIVI` in `lib/revelationContinue.ts`). On hover (or keyboard focus) the arrow replaces the animation, so the person sees what a click does. The button fades in and out, and its texts exist in French and English.

## Waiting cube

While an answer is being produced, a small single gold 2 × 2 cube (`components/chat/CubeAttente.tsx`) goes with it. It sits in front of the waiting texts, then stays on the line right after the last line written (text or tool), sliding down as the answer grows. It disappears when the answer is finished, and is hidden while the app waits for the person to authorize an action. Its rhythm keeps changing (very fast, very slow, both directions, pauses). With reduced motion, the cube stays still. Screen readers ignore it.
