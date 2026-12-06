"use client";

import { ReactNode } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { BoutonOuvrirAvec } from "@/components/lecteurs/BoutonOuvrirAvec";
import { useLocale } from "@/lib/i18n/useLocale";
import { textesLecteurs } from "@/lib/lecteurs/textesLecteurs";
import { ZOOM_MAX, ZOOM_MIN } from "./useZoomOffice";

// Barre d'outils commune aux aperçus Word, Excel et PowerPoint : à gauche une information sur le fichier (pages,
// diapositives), à droite le zoom et le bouton « Ouvrir avec ... ». Posée dans l'aperçu lui même, elle est donc la
// même dans le chat, la bibliothèque et le lecteur à côté de la conversation.

const CLASSE_BOUTON =
  "flex h-8 w-8 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-dj-texte-muet outline-none focus-visible:bg-dj-surface-haute";

export function BarreApercuOffice({
  info,
  zoom,
  onZoomAvant,
  onZoomArriere,
  onAjuster,
  nomFichier,
  typeMime,
  adresse,
}: {
  info?: ReactNode;
  zoom: number;
  onZoomAvant: () => void;
  onZoomArriere: () => void;
  onAjuster: () => void;
  nomFichier: string;
  typeMime?: string | null;
  adresse: string;
}) {
  const t = textesLecteurs(useLocale());
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-dj-bordure bg-dj-surface px-3 py-2">
      <div className="min-w-0 truncate text-xs text-dj-texte-muet">{info}</div>
      <div className="flex items-center gap-1">
        <button type="button" onClick={onZoomArriere} disabled={zoom <= ZOOM_MIN} aria-label={t.zoomArriere} title={t.zoomArriere} className={CLASSE_BOUTON}>
          <Minus size={15} />
        </button>
        <span className="w-10 text-center text-xs tabular-nums text-dj-texte-muet">{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={onZoomAvant} disabled={zoom >= ZOOM_MAX} aria-label={t.zoomAvant} title={t.zoomAvant} className={CLASSE_BOUTON}>
          <Plus size={15} />
        </button>
        <button type="button" onClick={onAjuster} aria-label={t.ajusterLargeur} title={t.ajusterLargeur} className={`${CLASSE_BOUTON} mr-1.5`}>
          <Maximize size={14} />
        </button>
        <BoutonOuvrirAvec nomFichier={nomFichier} typeMime={typeMime} adresse={adresse} />
      </div>
    </div>
  );
}
