"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { appelerApi } from "@/lib/api";
import { AGENT_INVITE_ID, useOuvrirConversationDepuisPage, type FilConversation } from "@/lib/contexteChat";
import { useLocale } from "@/lib/i18n/useLocale";
import {
  CELLULE_ICONE_RAIL,
  CELLULE_ICONE_TACTILE,
  ECART_ELEMENTS_RAIL,
  ECART_ELEMENTS_TIROIR,
  ECART_LIBELLE_TIROIR,
  RAPPROCHE_LIBELLE_RAIL,
  TAILLE_ICONE_RAIL,
  TRAIT_ICONE_RAIL,
} from "@/lib/styleBarreLaterale";

// Recherche dans l'historique des conversations (21/12/2026, demande de Bourama) : un bouton comme
// Tableau de bord ou Éditeur (même style de ligne que la barre latérale), dans l'historique en plein écran (HistoriquePleinEcran.tsx), qui ouvre une fenêtre de recherche. La recherche est faite par le serveur sur
// les titres de TOUT l'historique, pas seulement sur ce qui est déjà chargé dans la liste.
// onSelectionner : ce qu'il faut faire quand une conversation est choisie ; sans lui, la
// conversation s'ouvre dans le chat (comme depuis les pages autres que le chat).

const TEXTES = {
  fr: {
    bouton: "Rechercher",
    titre: "Rechercher dans l'historique",
    champ: "Titre de la conversation",
    fermer: "Fermer",
    invite: "Écris quelques mots du titre.",
    aucun: "Aucune conversation trouvée.",
    erreur: "Impossible de lancer la recherche.",
    chargement: "Recherche…",
  },
  en: {
    bouton: "Search",
    titre: "Search history",
    champ: "Conversation title",
    fermer: "Close",
    invite: "Type a few words from the title.",
    aucun: "No conversation found.",
    erreur: "Could not run the search.",
    chargement: "Searching…",
  },
} as const;

type Resultat = FilConversation & { cle: string };

export function RechercheHistorique({
  onSelectionner,
  onFermee,
  variante = "tiroir",
}: {
  onSelectionner?: (fil: FilConversation) => void;
  onFermee?: () => void;
  // rail : barre latérale d'ordinateur ; tiroir : menus du téléphone et historique en plein écran.
  variante?: "rail" | "tiroir";
}) {
  const t = TEXTES[useLocale() === "en" ? "en" : "fr"];
  const ouvrirParDefaut = useOuvrirConversationDepuisPage();
  const [ouvert, setOuvert] = useState(false);
  const [saisie, setSaisie] = useState("");
  const [resultats, setResultats] = useState<Resultat[]>([]);
  const [etat, setEtat] = useState<"repos" | "chargement" | "fait" | "erreur">("repos");
  // Seule la dernière recherche lancée a le droit d'afficher son résultat.
  const numero = useRef(0);

  function fermer() {
    setOuvert(false);
    setSaisie("");
    setResultats([]);
    setEtat("repos");
    onFermee?.();
  }

  useEffect(() => {
    if (!ouvert) return;
    const mots = saisie.trim();
    numero.current += 1;
    const monNumero = numero.current;
    if (!mots) {
      setResultats([]);
      setEtat("repos");
      return;
    }
    setEtat("chargement");
    const minuteur = setTimeout(async () => {
      try {
        const liste: Resultat[] = await appelerApi(
          `/api/historique/${AGENT_INVITE_ID}/fils-recherche?q=${encodeURIComponent(mots)}`,
        );
        if (numero.current !== monNumero) return;
        setResultats(Array.isArray(liste) ? liste : []);
        setEtat("fait");
      } catch {
        if (numero.current !== monNumero) return;
        setResultats([]);
        setEtat("erreur");
      }
    }, 300);
    return () => clearTimeout(minuteur);
  }, [saisie, ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") fermer();
    }
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
    // fermer ne dépend que de setters et de onFermee.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);

  function choisir(fil: Resultat) {
    if (onSelectionner) onSelectionner(fil);
    else ouvrirParDefaut(fil.conversation_id);
    fermer();
  }

  return (
    <>
      <div className={variante === "rail" ? ECART_ELEMENTS_RAIL : ECART_ELEMENTS_TIROIR}>
        <button
          type="button"
          onClick={() => setOuvert(true)}
          aria-label={t.titre}
          className={`group flex w-full items-center rounded-xl text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte ${
            variante === "rail" ? "gap-2" : `${ECART_LIBELLE_TIROIR} px-2`
          }`}
        >
          <span className={variante === "rail" ? CELLULE_ICONE_RAIL : CELLULE_ICONE_TACTILE}>
            <Search size={TAILLE_ICONE_RAIL} strokeWidth={TRAIT_ICONE_RAIL} aria-hidden />
          </span>
          <span className={`text-sm font-medium ${variante === "rail" ? RAPPROCHE_LIBELLE_RAIL : ""}`}>{t.bouton}</span>
        </button>
      </div>
      {ouvert &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[200] flex items-start justify-center bg-black/40 px-4 pt-[12vh]" onMouseDown={fermer}>
            <div
              role="dialog"
              aria-label={t.titre}
              onMouseDown={(e) => e.stopPropagation()}
              className="flex max-h-[70vh] w-full max-w-md flex-col overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface"
            >
              <div className="flex items-center gap-2 border-b border-dj-bordure px-3 py-2">
                <Search size={16} className="shrink-0 text-dj-texte-muet" aria-hidden />
                <input
                  autoFocus
                  value={saisie}
                  onChange={(e) => setSaisie(e.target.value)}
                  maxLength={100}
                  placeholder={t.champ}
                  aria-label={t.champ}
                  className="min-w-0 flex-1 bg-transparent py-1 text-base text-dj-texte outline-none"
                />
                <button
                  type="button"
                  onClick={fermer}
                  aria-label={t.fermer}
                  className="rounded-md p-1 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto py-1">
                {etat === "repos" && <p className="px-4 py-3 text-sm text-dj-texte-muet">{t.invite}</p>}
                {etat === "chargement" && <p className="px-4 py-3 text-sm text-dj-texte-muet">{t.chargement}</p>}
                {etat === "erreur" && <p className="px-4 py-3 text-sm text-dj-texte-muet">{t.erreur}</p>}
                {etat === "fait" && resultats.length === 0 && <p className="px-4 py-3 text-sm text-dj-texte-muet">{t.aucun}</p>}
                {resultats.map((fil) => (
                  <button
                    key={fil.cle}
                    type="button"
                    onClick={() => choisir(fil)}
                    className="block w-full truncate px-4 py-2.5 text-left text-sm text-dj-texte transition-colors hover:bg-dj-surface-haute"
                  >
                    {fil.titre}
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
