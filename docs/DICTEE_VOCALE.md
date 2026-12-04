# Voice dictation in the input bar

**English version** · [Version française](DICTEE_VOCALE.fr.md)

Interface redone on 3 December 2026, at Bourama's request. The same day, live text (text appearing while the person speaks, in any language) was added.

## What the user sees

- The microphone button of the input bar starts the recording. While it records, a recording zone takes the place of the whole action row (the "+" button, effort, applications, send), without changing the height of the bar.
- The recording zone shows, from left to right: a cancel button (X), a sound wave that follows the voice, a timer with a pulsing dot, and a confirm button (check).
- Cancel throws the recording away and transcribes nothing. Confirm stops the recording and sends it to the transcription. The Escape key also cancels on a keyboard.
- During the transcription, the same place shows a spinner and the text "Transcription en cours..." (English: "Transcribing...") with a light sweep. The text is then added to the field, after what was already written. Nothing is sent automatically.
- Live text: while it records, the recognized text appears in the field after what was already written, in a muted color, and refreshes about every 3 seconds. The field is read only during the dictation. When the person confirms, the final transcription replaces this provisional text and is added to the field. Cancel erases it.
- Any language: the language is detected automatically, the person does not choose it.
- Errors are shown in a banner above the action row, not in a browser alert. It opens and closes smoothly, closes by itself after 6 seconds, and has a close button. Cases: microphone denied, no microphone found, microphone unavailable, and the server errors (empty audio, nothing understood, transcription failed, not signed in).
- Every text exists in French and English.

## How it is built

- `lib/useDicteeBarre.ts`: All the logic: microphone, `MediaRecorder`, cancel and confirm, the call to `transcrireAudioChat`, errors, release of the microphone when the page is left. It exposes the `AnalyserNode` but does not read the sound level itself.
- `components/chat/barre/ZoneDictee.tsx`: The recording zone (listening and transcription views). It reads the sound level about 14 times per second in its own state, so the input bar (more than 2000 lines) is not redrawn each time.
- `components/chat/barre/BandeauErreurDictee.tsx`: The error banner, with its smooth open and close.
- `lib/textesDictee.ts`: The French and English texts and the microphone error messages.
- `components/chat/BarreDeSaisie.tsx`: Plugs everything in, in the desktop and mobile composers.

Notes for whoever edits this part:

- The input bar mounts the desktop and the mobile composers at the same time, one of them hidden by CSS. The two groups of action buttons are only hidden during a dictation (class `hidden`), never unmounted, to keep their state and references. In the hidden composer, the sound reading and the timer pause by themselves (`offsetParent` is null).
- If the browser has no `AudioContext`, the dictation still works: the bars stay flat and only the pulsing dot and the timer show that it records.
- `lib/useDicteeVocale.ts` is a separate hook used by the live channel. It was not changed.
- Live text is a preview made of repeated Whisper calls, not true streaming. Every 3 seconds (`INTERVALLE_APERCU_MS`), everything recorded so far is sent with `langue=auto` (file `dictee-apercu.webm`, never stored). Only one preview runs at a time, a late preview is dropped (dictation number), a failed preview is ignored silently, and no more previews are asked after 45 seconds (`DUREE_APERCU_MAX_MS`). The final transcription at confirmation always runs and stays the reference.
- The recorder cuts its data every second (`start(1000)`), which is what makes the cumulative previews possible.
- In `BarreDeSaisie.tsx`, `texteAffiche` is the text plus the preview. On desktop, the colored overlay shows the preview in a muted span. On mobile, the whole text turns muted while a preview is displayed.
- Server side, `api/uploads.py` (`uploader_audio_chat`) takes an optional `langue` field (`auto`, a language code, or nothing for French). See `docs/chantiers/DICTEE_LANGUE_AUTO.md` in the backend repository.

## Not done yet

- Real streaming (word by word) instead of a refreshed preview.
- A manual choice of language. Automatic detection can be wrong on very short sentences.
- The video route of the backend still forces French.
