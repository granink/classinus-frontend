# Conversation tool-use summary

[English version] · [Français](README.fr.md)

> Historical work note, updated during the repository cleanup. The original note refers to branch `feat/resume-outils-participe-passe`, which is not present in the exhaustive branch listing checked on 6 December 2026. The implementation is now visible on `main` in `lib/resumeOutils.ts`, imported by `components/chat/OutilResultatBulle.tsx`. The original production-verification item has not been independently rechecked here.

## Intended behavior

Replace the generic “X tools used” label with a short past-participle summary, for example: “Read 2 documents, searched the web, ran 1 command.”

The summary should:
- Always start with a verb, never a number.
- Use no icon; the expand/collapse arrow remains.
- Collapse the previous tool group as soon as the AI starts speaking again.
- Keep only the latest group, not yet followed by message text, in its working state.

## Tool families

Recognized families include reading, searching, executing, creating, generating, and consulting a connected application whose tool family is not known. Show at most three families; group the rest under “and other actions”. Singular/plural forms and French/English wording are handled. A custom connector keeps its tool's known family or falls back to “Consulted ConnectorName”.

## Relevant source files

- `lib/resumeOutils.ts`: tool-family classification and summary sentence.
- `components/chat/OutilResultatBulle.tsx`: displays the summary instead of the previous generic label.
- `components/chat/BulleMessage.tsx`: ends a tool group when the AI starts speaking again.
- `lib/i18n/interface.ts`: translations for the previous “tools used” wording were removed.

## Known limitation in the original note

A failed tool call may be counted like a successful one because the tool row does not expose a separate failure detail to this summary. This limitation was recorded in the original note and has not been re-tested as part of this cleanup.

## Verification boundary

The source implementation exists on `main`. The old note says production verification was still required after a push to `staging`; whether that verification has since happened was not established here.
