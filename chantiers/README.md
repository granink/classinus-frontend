# Current work register

[English version] · [Français](README.fr.md)

This folder contains work that has not yet been confirmed complete by the project owner. It is a coordination register, not a product feature list.

> **Important:** entries are notes from earlier work sessions. Their status may have changed. Before resuming an item, inspect the current branch, current code, tests, and deployment. A note in this file is not proof that a feature is available to users.

## Working rules

1. Explain technical work in clear language and avoid unnecessary jargon.
2. Do not guess when a product decision or acceptance criterion is missing. Record the uncertainty explicitly.
3. Treat summaries as historical context. Check the actual repository and branch before relying on them.
4. Use the product name **Classinus** in user-facing text. Keep code identifiers unchanged.
5. Remove a work folder from this register only after its result has been merged and verified by the project owner.
6. Delete a work branch only after its changes have been merged and the result has been verified. If deletion is blocked, record the branch in `branches-a-supprimer/`.

## What counts as a work item?

A work item is a multi-step change that has not yet been merged or accepted. A merged item awaiting the project owner's review remains open until that review is complete.

## Folder structure

- One folder per work item, named in lowercase with hyphens.
- Each folder has a `RESUME.md` file with the goal, current status, affected repositories, branches, completed work, and open questions.
- `_modele/RESUME.md` is the template for new items.

## Current entries

- [Bambara page: faster responses](bambara-vitesse/RESUME.md): awaiting the project owner's decision about how to combine the earlier streaming approach with block-based reading.
- [Classinus visibility in AI systems](visibilite-ia-publications/RESUME.md): publication work. The record dated 27 November lists several channels as published and further outreach as remaining. External publication status must be checked before it is described as current.
- [Bambara page: image and video search](page-bambara-visuels/RESUME.md): the notes describe work in `staging`. Do not present it as part of the production code without verifying its presence in `main` and in the deployed app.
- [Readers beside the conversation](lecteurs-volet-cote-chat/RESUME.md): the notes say the work was merged into `main` and `staging` on 27 November, but still awaits visual review by the project owner. It remains open until that review is recorded.
- [Published sites](sites-publies/RESUME.md): the 6 December note records frontend changes on `main`, including site-only public pages and automatic refresh. The recorded browser check has not been rerun in this audit; known limits are documented in the note.
- [Source citations in conversation text](sources-puces-citations/RESUME.md): the 5 December note records code changes on `main` and follow-up visual checks still expected from the project owner. Do not treat the `staging` verification notes as production evidence.
- [Tool-use summary line](resume-outils-chat/RESUME.md): the old note still refers to `feat/resume-outils-participe-passe`, which is not in the exhaustive branch list checked on 6 December. The summary implementation is now present on `main` (`lib/resumeOutils.ts` and `components/chat/OutilResultatBulle.tsx`); the old production-check note must be revalidated before resuming work.
- [Security audit fixes](correctifs-audit-securite/RESUME.md): frontend part of the 7 December repository audit fixes (website security headers, signed phone app updates). Code written; build and device check still to do.

## Source of truth

The current implementation is the code on the branch being inspected, supported by tests and configuration. This register only helps locate unfinished or owner-review work. It must not be used by itself to claim that a product feature is enabled.
