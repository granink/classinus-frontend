"use client";

import { RefObject, useEffect, useState } from "react";
import { Pencil, X } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { LONGUEUR_MIN_PASSAGE } from "@/lib/lecteurs/documentModifiable";
import { textesLecteurs } from "@/lib/lecteurs/textesLecteurs";

// Indication de l'aperçu Word (19/12/2026, demande de Bourama) : un document créé par Classinus se modifie en
// sélectionnant un passage (BarreReecriture.tsx), mais rien ne le laisse deviner. Une petite mention apparaît donc
// en bas de l'aperçu. Elle disparaît dès que la personne sélectionne un passage, ou qu'elle la ferme, et ne revient
// plus ensuite : le choix est retenu dans ce navigateur.

const CLE_MEMOIRE = "classinus:indice-modifier-passage-vu";

function dejaVu(): boolean {
  try {
    return window.localStorage.getItem(CLE_MEMOIRE) === "1";
  } catch {
    return false;
  }
}

function retenirVu() {
  try {
    window.localStorage.setItem(CLE_MEMOIRE, "1");
  } catch {
    // Mémoire du navigateur indisponible (navigation privée) : l'indication reviendra à la prochaine ouverture.
  }
}

export function IndiceModification({ conteneurRef }: { conteneurRef: RefObject<HTMLElement | null> }) {
  const t = textesLecteurs(useLocale());
  const [visible, setVisible] = useState(false);

  // Lu après le montage : le navigateur seul sait si l'indication a déjà été vue.
  useEffect(() => {
    if (!dejaVu()) setVisible(true);
  }, []);

  // Un passage sélectionné dans le document : la personne a trouvé, l'indication n'a plus lieu d'être.
  useEffect(() => {
    if (!visible) return;
    function surSelection() {
      const selection = window.getSelection();
      const conteneur = conteneurRef.current;
      if (!selection || selection.isCollapsed || !conteneur) return;
      if (!conteneur.contains(selection.anchorNode)) return;
      if (selection.toString().trim().length < LONGUEUR_MIN_PASSAGE) return;
      retenirVu();
      setVisible(false);
    }
    document.addEventListener("selectionchange", surSelection);
    return () => document.removeEventListener("selectionchange", surSelection);
  }, [visible, conteneurRef]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
      <div className="pointer-events-auto flex max-w-full animate-dj-fade-in items-center gap-2 rounded-full border border-dj-bordure bg-dj-surface py-1.5 pl-3 pr-1.5 text-xs text-dj-texte shadow-lg">
        <Pencil size={13} className="shrink-0 text-dj-texte-muet" aria-hidden />
        <span className="min-w-0">{t.indiceModifierPassage}</span>
        <button
          type="button"
          aria-label={t.indiceModifierFermer}
          title={t.indiceModifierFermer}
          onClick={() => {
            retenirVu();
            setVisible(false);
          }}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte outline-none focus-visible:bg-dj-surface-haute"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
