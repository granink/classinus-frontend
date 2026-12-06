# Conversation sources: citation markers in message text

[English version] · [Français](RESUME.fr.md)

- **Status:** the work log records the rendering cause as fixed on 4 December and the multi-source panel refinements as merged into `main` on 5 December. A live production check by the project owner remains pending.
- **Last note update:** 5 December 2026.
- **Repositories:** `granink/classinus-frontend` and `granink/classinus-backend`.
- **Historical branch:** the original note refers to `staging`; later changes recorded in the same note were merged into `main`. Do not treat the old branch label as the current state.

## Goal

When the AI uses a source, show a compact badge with the source site's logo and title in the answer text. The AI writes the citation marker; the application renders it. Automatic placement by the application was rejected after it produced incorrect positions.

## Why the original display failed

The `react-markdown` renderer removed link addresses whose protocol was not in its allowed list. The `citation:5` address therefore arrived empty and only a number appeared. The recorded fix adds `transformerAdresse` in `BulleMessage.tsx` and passes it as `urlTransform`. The original check reported that `citation:5` was preserved while `javascript:` links remained blocked. This test was not rerun during the repository cleanup.

## Frontend implementation recorded in the work log

- `transformerAdresse` handles the custom citation address.
- `components/chat/PuceSource.tsx` renders the in-text source badge.
- Multiple sources supporting the same passage are grouped into one badge, with a count and a panel listing the sources.
- The panel is available on hover and click, including for a single source. It displays the page title, domain, passage excerpt, and source indicator.
- Adjacent citation markers such as `[[3]] [[4]]` or `[[3, 4]]` are normalized into a combined citation.
- `ContexteSourcesConversation` restores source information for earlier messages so the AI can cite sources from previous turns.
- The tool row and final “Sources (N)” section use the shared source-list component `BlocSources.tsx` / `PanneauSources.tsx`; this work log says their layout was changed to expand below the row rather than as an overlay.

## Backend dependencies

The backend supplies the citation instructions and source numbering. See [the backend work note](https://github.com/granink/classinus-backend/blob/main/chantiers/sources-puces-citations/RESUME.md), `REGLE_CITATIONS_SOURCES` in `core/profils_agents.py`, and the source-numbering context passed to the model.

## Remaining verification

The original work log asks the project owner to test a real web search on staging and inspect the expanded source panels on desktop and phone. It also notes that some models may not reliably follow citation-marker instructions. These checks are not certified by this repository cleanup.
