"use client";

import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, MoreVertical, X } from "lucide-react";
import { ContexteChat, type FilConversation } from "@/lib/contexteChat";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";
import { useLocale } from "@/lib/i18n/useLocale";
import { useContenuLecteur } from "@/lib/lecteurLateral";
import { HAUTEUR_MENU_PX, LARGEUR_MENU_PX, LONGUEUR_MAX_TITRE, MenuFil } from "./ListeHistorique";

// Ligne réservée du haut du chat plein écran, sur PC (28/11/2026, demande de Bourama).
//
// Avant, le bouton du modèle flottait au milieu du haut, par-dessus la liste des
// messages. Maintenant le chat a sa vraie ligne, comme toutes les autres pages
// (même hauteur, même trait du bas que EnTeteApp.tsx), et les messages commencent
// en dessous. Dans cette ligne :
// - à gauche, le titre de la conversation ouverte avec ses trois points (le même
//   menu que dans l'historique : Épingler, Renommer, Supprimer) ;
// - au centre, l'emplacement du bouton du modèle (ChatIA.tsx y affiche son bouton
//   par un portail, comme dans le chat collé) ;
// - à droite, la place est gardée pour la cloche et le minuteur, qui restent les
//   boutons globaux posés par AppShell.tsx, exactement comme sur les autres pages.
//
// Téléphone : rien ne change, cette ligne n'est montée que sur PC (voir ChatSection.tsx).

type Mode = "normal" | "renommer";

export function EnTeteChatPleinEcran({
  fil,
  onEmplacementModele,
  onSupprimee,
}: {
  // Conversation ouverte dans l'historique. Absent tant qu'elle n'a pas de titre
  // (nouvelle conversation) : la ligne n'affiche alors que le modèle.
  fil: FilConversation | undefined;
  onEmplacementModele: (element: HTMLElement | null) => void;
  onSupprimee: (fil: FilConversation) => void;
}) {
  const locale = useLocale();
  const en = locale === "en";
  const ctx = useContext(ContexteChat);
  // Tant que le lecteur est ouvert, la cloche et le minuteur sont masqués (MasquerSiLecteurOuvert.tsx) :
  // on ne garde plus leur place à droite.
  const lecteurOuvert = useContenuLecteur() !== null;
  const [mode, setMode] = useState<Mode>("normal");
  const [titreSaisi, setTitreSaisi] = useState("");
  const [menu, setMenu] = useState<{ haut: number; gauche: number } | null>(null);
  const [confirmation, setConfirmation] = useState<{ haut: number; gauche: number } | null>(null);
  const boutonMenuRef = useRef<HTMLButtonElement>(null);
  const champRef = useRef<HTMLInputElement>(null);
  const { enSortie: menuEnSortie, demarrerFermeture: fermerMenuAnime } = useFermetureAnimee();
  const { enSortie: confirmationEnSortie, demarrerFermeture: fermerConfirmationAnime } = useFermetureAnimee();

  const cleFil = fil?.conversation_id ?? null;

  // Changer de conversation remet la ligne à zéro (renommage ou confirmation d'une autre).
  useEffect(() => {
    setMode("normal");
    setMenu(null);
    setConfirmation(null);
  }, [cleFil]);

  useEffect(() => {
    if (mode === "renommer") {
      champRef.current?.focus();
      champRef.current?.select();
    }
  }, [mode]);

  const fermerMenu = useCallback(
    (apres?: () => void) => {
      fermerMenuAnime(() => {
        setMenu(null);
        apres?.();
      });
    },
    [fermerMenuAnime]
  );

  const fermerConfirmation = useCallback(() => {
    fermerConfirmationAnime(() => setConfirmation(null));
  }, [fermerConfirmationAnime]);

  function positionSousBouton(largeur: number, hauteur: number) {
    const bouton = boutonMenuRef.current;
    if (!bouton) return null;
    const r = bouton.getBoundingClientRect();
    const gauche = Math.max(8, Math.min(r.left, window.innerWidth - largeur - 8));
    const haut = r.bottom + 4 + hauteur > window.innerHeight ? r.top - hauteur - 4 : r.bottom + 4;
    return { haut: Math.max(8, haut), gauche };
  }

  function ouvrirMenu() {
    const position = positionSousBouton(LARGEUR_MENU_PX, HAUTEUR_MENU_PX);
    if (position) setMenu(position);
  }

  function validerRenommage() {
    const titre = titreSaisi.replace(/\s+/g, " ").trim();
    if (!ctx || !fil || !titre) return;
    setMode("normal");
    if (titre !== fil.titre) ctx.renommerFil(fil, titre);
  }

  function confirmerSuppression() {
    if (!fil) return;
    ctx?.supprimerFil(fil);
    setConfirmation(null);
    onSupprimee(fil);
  }

  const titre = fil?.titre ?? "";

  return (
    <header
      className={`relative hidden h-[calc(2.5rem_+_var(--safe-top,0px))] shrink-0 items-center gap-1 border-b border-dj-bordure bg-dj-fond px-4 pb-1 pt-[calc(0.5rem_+_var(--safe-top,0px))] transition-[padding] duration-200 md:flex ${
        lecteurOuvert ? "pr-4" : "pr-20"
      }`}
    >
      {fil && titre && mode === "renommer" && (
        <div className="flex min-w-0 max-w-[30%] flex-1 items-center gap-1">
          <input
            ref={champRef}
            value={titreSaisi}
            maxLength={LONGUEUR_MAX_TITRE}
            onChange={(e) => setTitreSaisi(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") validerRenommage();
              if (e.key === "Escape") {
                e.stopPropagation();
                setMode("normal");
              }
            }}
            aria-label={en ? "New conversation title" : "Nouveau titre de la conversation"}
            className="min-w-0 flex-1 rounded-lg border border-dj-bordure bg-dj-fond px-2 py-0.5 text-sm text-dj-texte outline-none transition-colors focus:border-dj-texte-muet"
          />
          <button
            onClick={validerRenommage}
            disabled={!titreSaisi.trim()}
            aria-label={en ? "Confirm title" : "Valider le titre"}
            className="shrink-0 rounded-lg p-1 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte disabled:opacity-40"
          >
            <Check size={16} />
          </button>
          <button
            onClick={() => setMode("normal")}
            aria-label={en ? "Cancel" : "Annuler"}
            className="shrink-0 rounded-lg p-1 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {fil && titre && mode === "normal" && (
        <div className="flex min-w-0 max-w-[30%] items-center gap-0.5">
          <span key={titre} title={titre} className="min-w-0 animate-dj-fade-in-rapide truncate whitespace-nowrap text-sm font-medium text-dj-texte">
            {titre}
          </span>
          <button
            ref={boutonMenuRef}
            onClick={() => (menu ? fermerMenu() : ouvrirMenu())}
            aria-label={en ? "Conversation options" : "Options de la conversation"}
            aria-haspopup="menu"
            aria-expanded={menu !== null}
            title="Options"
            className={`shrink-0 rounded-md p-1 transition-colors hover:bg-dj-surface-haute hover:text-dj-texte ${
              menu || confirmation ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet"
            }`}
          >
            <MoreVertical size={16} strokeWidth={2.25} />
          </button>
        </div>
      )}

      {/* Emplacement du bouton du modèle : toujours au centre de la ligne, posé par-dessus
          (il laisse passer les clics, seul le bouton les reçoit), donc centré quel que soit
          le titre. Même principe que l'en-tête du chat collé (ChatFlottant.tsx). */}
      <div
        ref={onEmplacementModele}
        className="pointer-events-none absolute inset-x-0 bottom-0 top-[var(--safe-top,0px)] z-20 flex items-center justify-center"
      />

      {fil && menu && (
        <MenuFil
          position={menu}
          enSortie={menuEnSortie}
          epingle={Boolean(fil.epingle)}
          onFermer={() => fermerMenu()}
          onEpingler={() => {
            ctx?.epinglerFil(fil, !fil.epingle);
            fermerMenu();
          }}
          onRenommer={() =>
            fermerMenu(() => {
              setTitreSaisi(fil.titre);
              setMode("renommer");
            })
          }
          onSupprimer={() =>
            fermerMenu(() => {
              const position = positionSousBouton(LARGEUR_CONFIRMATION_PX, HAUTEUR_CONFIRMATION_PX);
              if (position) setConfirmation(position);
            })
          }
        />
      )}

      {fil && confirmation && (
        <ConfirmationSuppression
          position={confirmation}
          enSortie={confirmationEnSortie}
          titre={fil.titre}
          en={en}
          onConfirmer={confirmerSuppression}
          onFermer={fermerConfirmation}
        />
      )}
    </header>
  );
}

const LARGEUR_CONFIRMATION_PX = 288;
const HAUTEUR_CONFIRMATION_PX = 128;

// Confirmation de suppression, en petite carte sous les trois points : la ligne du haut est
// trop étroite pour la poser dedans sans chevaucher le bouton du modèle au centre.
function ConfirmationSuppression({
  position,
  enSortie,
  titre,
  en,
  onConfirmer,
  onFermer,
}: {
  position: { haut: number; gauche: number };
  enSortie: boolean;
  titre: string;
  en: boolean;
  onConfirmer: () => void;
  onFermer: () => void;
}) {
  const carteRef = useRef<HTMLDivElement>(null);
  const [monte, setMonte] = useState(false);
  useLayoutEffect(() => setMonte(true), []);

  useEffect(() => {
    function surPointeur(e: PointerEvent) {
      if (carteRef.current && !carteRef.current.contains(e.target as Node)) onFermer();
    }
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onFermer();
      }
    }
    window.addEventListener("pointerdown", surPointeur, true);
    window.addEventListener("keydown", surTouche, true);
    window.addEventListener("resize", onFermer);
    return () => {
      window.removeEventListener("pointerdown", surPointeur, true);
      window.removeEventListener("keydown", surTouche, true);
      window.removeEventListener("resize", onFermer);
    };
  }, [onFermer]);

  if (!monte) return null;

  return createPortal(
    <div
      ref={carteRef}
      role="alertdialog"
      style={{ position: "fixed", top: position.haut, left: position.gauche, width: LARGEUR_CONFIRMATION_PX }}
      className={`z-[170] rounded-xl border border-dj-bordure bg-dj-surface p-3 shadow-lg ${
        enSortie ? "animate-cgpt-sortie-modal" : "animate-dj-fade-in-rapide"
      }`}
    >
      <p className="text-sm text-dj-texte">{en ? "Permanently delete this conversation?" : "Supprimer définitivement cette conversation ?"}</p>
      <p className="truncate pt-0.5 text-xs text-dj-texte-muet">{titre}</p>
      <div className="flex items-center gap-2 pt-2.5">
        <button
          onClick={onConfirmer}
          className="rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          {en ? "Delete" : "Supprimer"}
        </button>
        <button
          onClick={onFermer}
          className="rounded-lg px-3 py-1.5 text-sm text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
        >
          {en ? "Cancel" : "Annuler"}
        </button>
      </div>
    </div>,
    document.body
  );
}
