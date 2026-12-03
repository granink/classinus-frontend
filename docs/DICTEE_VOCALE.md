# Voice dictation in the input bar

**English version** · [Version française](DICTEE_VOCALE.fr.md)

Interface redone on 3 December 2026, at Bourama's request. The transcription itself did not change.

## What the user sees

- The microphone button of the input bar starts the recording. While it records, a recording zone takes the place of the whole action row (the "+" button, effort, applications, send), without changing the height of the bar.
- The recording zone shows, from left to right: a cancel button (X), a sound wave that follows the voice, a timer with a pulsing dot, and a confirm button (check).
- Cancel throws the recording away and transcribes nothing. Confirm stops the recording and sends it to the transcription. The Escape key also cancels on a keyboard.
- During the transcription, the same place shows a spinner and the text "Transcription en cours..." (English: "Transcribing...") with a light sweep. The text is then added to the field, after what was already written. Nothing is sent automatically.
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
- Server side, `api/uploads.py` (`uploader_audio_chat`) forces the French language for Whisper. This is not part of this change.

## Not done yet

- Text appearing in the field while the person speaks (agreed with Bourama as the next step).
- Language detection or choice for the transcription.
