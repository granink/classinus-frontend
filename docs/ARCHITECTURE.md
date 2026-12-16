# Frontend architecture

[English version] · [Français](ARCHITECTURE.fr.md)

## Purpose

This repository contains the Classinus interface. It does not contain the main API engine: business operations and server-side functions are provided by [classinus-backend](https://github.com/granink/classinus-backend).

The Next.js project serves the web app. A separate build configuration produces a static export for the Capacitor native projects. The Windows app uses Electron and the same interface components.

## Overview

```mermaid
flowchart TD
    U[User] --> W[Next.js frontend]
    W -->|HTTP API and chat stream| A[FastAPI backend]
    W -->|Auth and permitted services| S[Supabase]
    W --> C[Capacitor Android / iOS]
    W --> E[Electron Windows]
    A --> S
```

The browser, mobile apps, and Windows app share most of the interface. Platform-specific capabilities are handled by the corresponding native layers.

## Repository structure

| Path | Responsibility |
|---|---|
| `app/` | Next.js routes, public pages, authenticated screens, and layouts |
| `components/` | Shared interface components |
| `components/chat/` | Conversation, input, attachments, and response rendering |
| `components/mobile/` | Navigation and behavior specific to mobile interfaces |
| `lib/` | Client-side logic, shared state, API access, configuration, and utilities |
| `types/` | Shared TypeScript types |
| `public/` | Logos, icons, fonts, and static assets |
| `android/`, `ios/` | Capacitor native projects |
| `electron/` | Windows desktop integration and main process |
| `packages/` | Local Capacitor extensions, including Electron plugins |
| `tests/` | Automated checks and frontend safeguards |

## Service communication

- `NEXT_PUBLIC_API_URL` defines the FastAPI address.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` configure the browser Supabase client.
- `NEXT_PUBLIC_APP_URL` is used to build absolute site URLs.
- Private AI provider keys and backend secrets must never be added to the frontend.

The variables are listed in [.env.local.example](../.env.local.example) and the [development guide](DEVELOPPEMENT.md).

## Build configuration

`next.config.mjs` distinguishes the normal web build from the static export used by Capacitor. Without `CAPACITOR_BUILD=true`, Next.js keeps its standard web behavior. The `build:capacitor` script enables the export and then syncs the output into the native projects.

Capacitor is configured in `capacitor.config.ts`. Electron is configured in `electron/`, with desktop-specific extensions in `packages/`.

## MCP-UI widgets in the chat

`components/chat/WidgetMcpUi.tsx` displays the widgets received through the `ressources_ui` SSE event (see the backend documentation). The content is treated as third-party code: HTML runs in an `iframe` with `sandbox="allow-scripts"` and without `allow-same-origin`, with no page navigation, no popups, no permissions and a bounded size. The widget is shown directly, like the interactive widgets of the chat: no frame, no border, no background, and the full width of the message. `OutilResultatBulle.tsx` renders it outside the tool timeline (never inside `LigneOutil.tsx`), so the 85 % cap and the icon column of the tool line do not shrink it. The protocol (MCP-UI and MCP Apps, JSON-RPC) and the display settings (`NEXT_PUBLIC_MCP_UI_HAUTEUR_INITIALE`, `_HAUTEUR_MIN`, `_HAUTEUR_MAX`, `_DELAI_CHARGEMENT_MS`) live in `lib/mcpUi.ts`. A widget can ask to open an http(s) link, to change its height, or to call a tool of its own MCP server (`tools/call` in MCP Apps, `tool` in MCP-UI). The call is never made by the widget: `WidgetMcpUi.tsx` relays it to `POST /api/widgets/appel-outil` (`appelerOutilDeWidget` in `lib/api.ts`), and the backend only accepts tools of the server that displayed the widget. An action that changes something or costs credits shows the chat's confirmation card (Confirm, Always allow, Cancel); reads run without confirmation. Everything else (`resources/read`, `ui/message`, `prompt`, `intent`) is refused. If it shows no sign of life within the delay, the fallback text appears with a Retry button.

On native and desktop, a third-party address (`text/uri-list`) degrades to an "Open the widget" card, because the Electron CSP only allows YouTube in `frame-src`. Test: `npm run test:widget-mcp-ui`.

## SVG drawings in the chat

`components/chat/DessinSvg.tsx` renders the `svg` code block written by the model (free diagrams and illustrations that do not fit `mermaid`, `chart` or `geometrie`). The drawing is displayed as an image (`<img>` with a data address) and never injected into the page, so it cannot run a script or load an external resource. `lib/preparerSvg.ts` repairs common model mistakes (missing namespace, HTML entities), removes scripts, `foreignObject`, event attributes and external links, then resolves the theme variables (`var(--dj-texte)`, `var(--dj-a)` and the others, see `lib/paletteIframe.ts`) so the drawing follows the light or dark theme without being asked again. The drawing keeps its natural size, is never stretched, and its height is capped. A tap opens it in full screen, and it can be downloaded as a PNG. Texts are in `lib/textesSvg.ts` (French and English). The model learns the format in `INSTRUCTIONS_FORMATS_AFFICHAGE` (backend, `core/profils_agents.py`).

`components/chat/Mermaid.tsx` draws `mermaid` blocks (org charts, flowcharts) and mind maps. A diagram never shrinks until its text is unreadable: it keeps a readable scale (`lib/diagrammeLisible.ts`, minimum 70 %) and scrolls sideways if it is wider than the column. A vertical tree that is too wide is also tried left to right and the more readable version is kept. A tap opens it in full screen with drag, pinch, wheel zoom, "fit" and 1:1 (`VisionneusePanZoom.tsx`). The text font is loaded before Mermaid measures the labels, and boxes never clip their text. Drawn diagrams are cached (`creerMemoireElements`). Mind map branches take automatic hues without yellow, or a hex `couleur` chosen by the model (`FicheCarteMentale.tsx`, `--dj-tmN` variables). Texts are in `lib/textesDiagramme.ts` (French and English). Test: `npm run test:diagrammes-lisibles`.

## Weather, recipe, itinerary, product and step cards in the chat

`components/chat/affichages/` renders the `meteo`, `recette`, `itineraire`, `produits` and `etapes` code blocks. One entry point, `rendreAffichageRiche`, serves both the chat answers and the live channel bubble. Details, formats and tests: [Rich displays in the chat](./AFFICHAGES_RICHES.md).

## Sharing a chat visual by link

A widget, an animation or an SVG drawing can be shared with a link anyone can open without an account. The "Share" button (`components/chat/BoutonPartagerVisuel.tsx`, state in `lib/usePartageVisuel.ts` because `BlocExpansible` rebuilds its action bar on every render) creates the link through `POST /api/partages-visuels` (client in `lib/partagesVisuels.ts`), then copies it or opens the native share sheet. A second click on the same content returns the same link. Once a link exists, a "Stop sharing" button ends it and the link stops working at once. The link is `/partage/<id>` (`app/partage/[id]/page.tsx`, content in `components/partage/PagePartageVisuel.tsx`): it reads the code with `GET /api/partages-visuels/<id>` and displays it in the same components as the chat (`DessinSvg`, `WidgetSandbox`, `AnimationLecteur`, with `partageable` set to false, so no share button). Widgets and animations keep running in their isolated iframe, with no access to anybody's account. The page is never indexed (`robots` metadata, `/partage` in `app/robots.ts`, `X-Robots-Tag` on the API). The visitor sees only the code, never the conversation or the owner. Texts are in `lib/textesPartageVisuel.ts`, error codes are mirrored in `lib/erreurs.ts` (`PARTAGE_VISUEL_*`).

## Maintenance principles

1. Shared interface changes must remain compatible with every environment that reuses the frontend.
2. Business operations and privileged data access stay in the backend.
3. Every new native capability must be tested on its target platform, not only in a browser.
4. Component-level details belong near the component or in a specialized guide, not in the root README.
