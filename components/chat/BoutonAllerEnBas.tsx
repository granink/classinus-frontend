"use client";

import { ArrowDown } from "lucide-react";
import { traduireTexteInterface } from "@/lib/i18n/interface";
import { useLocale } from "@/lib/i18n/useLocale";
import { IconeReflexion } from "./IconeReflexion";

// Bouton « aller en bas » du chat (16/12/2026, demande de Bourama) : il apparaît quand la personne a
// remonté la conversation. Pendant que Classinus travaille, la flèche laisse la place à l'animation
// de réflexion (la même que celle de la réflexion, voir IconeReflexion.tsx) : on sait que ce n'est pas
// fini sans avoir à redescendre. Une fois terminé, la flèche revient. Au survol (ou au focus clavier),
// la flèche remplace toujours l'animation : on voit ce que fait le bouton avant de cliquer.
//
// L'ancre sticky de hauteur 0 doit être le DERNIER enfant de la zone qui défile, comme dans
// BoutonReplierReflexion.tsx : elle se colle au bas de la zone de lecture, au dessus de la barre de
// saisie grâce à --dj-bas-reflexion (posée par ChatIA.tsx quand la barre recouvre le bas du chat), moins
// 0.25rem pour que ce bouton se tienne plus près de la barre que la flèche des réflexions.
export function BoutonAllerEnBas({
  visible,
  enCours,
  onAller,
}: {
  visible: boolean;
  /** Classinus est en train de travailler ou d'afficher sa réponse. */
  enCours: boolean;
  onAller: () => void;
}) {
  const locale = useLocale();
  const libelle = traduireTexteInterface(enCours ? "Aller en bas, réponse en cours" : "Aller en bas", locale);

  return (
    <div className="pointer-events-none sticky bottom-[calc(var(--dj-bas-reflexion,0.75rem)_-_0.25rem)] z-20 !mt-0 h-0">
      <button
        type="button"
        onClick={onAller}
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        aria-label={libelle}
        title={libelle}
        className={
          "group absolute bottom-0 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-dj-bordure bg-dj-fond text-dj-texte-muet shadow-md transition duration-200 ease-out hover:text-dj-texte focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dj-bordure motion-reduce:transition-none " +
          (visible ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0")
        }
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          {enCours && (
            <span className="absolute inset-0 flex items-center justify-center transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0">
              <IconeReflexion enCours taille={16} />
            </span>
          )}
          <span
            className={
              "absolute inset-0 flex items-center justify-center transition-opacity duration-150 " +
              (enCours ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" : "opacity-100")
            }
          >
            <ArrowDown size={16} />
          </span>
        </span>
      </button>
    </div>
  );
}
