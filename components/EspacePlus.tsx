"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Plug, Code2, Bell, Share2, Star, Compass, Crown, type LucideIcon } from "lucide-react";
import { NoteAgent } from "@/components/NoteAgent";
import { CommentairesAgent } from "@/components/CommentairesAgent";
import { useOuvrirCatalogue } from "@/lib/contexteCatalogue";
import { TRAIT_ICONE_SECTION } from "@/lib/styleLignes";
import { ROUTES_APP } from "@/lib/routesApp";
import { MASQUAGE } from "@/lib/sectionsMasquees";
import { useLienDecouvrir } from "@/lib/useLienDecouvrir";
import { traduireTexteInterface } from "@/lib/i18n/interface";
import { useLocale } from "@/lib/i18n/useLocale";

// Contenu du panneau Plus, partagé par trois endroits : le panneau du bas du chat
// (MenuPlusChatFlottant.tsx), et le menu latéral hors du chat, sur téléphone natif
// (MenuHamburgerNatif.tsx) et sur le web mobile (MenuHamburgerWeb.tsx).
//
// Style C choisi par Bourama le 15/12/2026 : pas de cartes, pas de gros bouton.
// Quatre raccourcis ronds en haut (les actions les plus utilisées), puis une courte
// liste de lignes simples. S'abonner est une ligne comme les autres, avec une
// couronne grise.
//
// Les raccourcis viennent de SECTIONS_BASE (exporté pour que les trois appelants
// partagent la même liste) plus Partager. Rappels est masqué tant que
// MASQUAGE.rappels vaut true. « Pourquoi Classinus ? » est masqué depuis le
// 05/12/2026 (lib/sectionsMasquees.ts).
export const SECTIONS_BASE: { icone: LucideIcon; titre: string; libelleCourt: string; href: string }[] = [
  { icone: Home, titre: "Tableau de bord", libelleCourt: "Tableau de bord", href: ROUTES_APP.tableauDeBord },
  { icone: Plug, titre: "Connecter Claude", libelleCourt: "Claude", href: "/connecter-claude" },
  { icone: Code2, titre: "Connecter Thonny", libelleCourt: "Thonny", href: "/connecter-thonny" },
  ...(MASQUAGE.rappels ? [] : [{ icone: Bell, titre: "Rappels", libelleCourt: "Rappels", href: "/rappels" }]),
];

const AGENT_ID = "clovis";

// Raccourci rond : un cercle avec l'icône, le libellé dessous.
function RaccourciRond({ icone: Icone, libelle, onClick }: { icone: LucideIcon; libelle: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="group flex min-w-0 flex-col items-center gap-1.5 text-center">
      <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-dj-surface-haute text-dj-texte transition-all duration-150 group-hover:bg-dj-bordure group-active:scale-95">
        <Icone size={22} strokeWidth={TRAIT_ICONE_SECTION} />
      </span>
      <span className="w-full truncate text-xs text-dj-texte-muet transition-colors group-hover:text-dj-texte">{libelle}</span>
    </button>
  );
}

// Ligne simple de la liste : icône grise, libellé, sans cadre ni sous-titre.
function LigneSimple({ icone: Icone, libelle, onClick }: { icone: LucideIcon; libelle: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-dj-surface-haute active:bg-dj-surface-haute"
    >
      <Icone size={20} strokeWidth={TRAIT_ICONE_SECTION} className="flex-shrink-0 text-dj-texte-muet" />
      <span className="truncate text-sm font-semibold text-dj-texte">{libelle}</span>
    </button>
  );
}

// onNaviguer, s'il est fourni, remplace le router.push interne : le panneau du bas du
// chat ferme d'abord le chat avant de naviguer, les menus latéraux ferment le chat
// puis remplacent l'adresse.
export function BlocsMenuPlus({
  sectionsNavigation,
  onNaviguer,
}: {
  sectionsNavigation: typeof SECTIONS_BASE;
  onNaviguer?: (href: string) => void;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useCallback((texte: string) => traduireTexteInterface(texte, locale), [locale]);
  const [copie, setCopie] = useState(false);
  const [avisDeplie, setAvisDeplie] = useState(false);
  const ouvrirCatalogue = useOuvrirCatalogue();
  const lienDecouvrir = useLienDecouvrir();
  const naviguer = onNaviguer ?? ((href: string) => router.push(href));

  // Partage le lien de téléchargement, construit depuis NEXT_PUBLIC_APP_URL parce que
  // window.location.origin vaut localhost dans l'appli mobile Capacitor.
  async function partager() {
    const url = `${process.env.NEXT_PUBLIC_APP_URL}/telecharger`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: t("Télécharger Classinus"), url });
      } catch {
        // Annulé par la personne.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      // Presse-papier indisponible.
    }
  }

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-4 gap-2 px-2 pb-3 pt-1">
        {sectionsNavigation.map((s) => (
          <RaccourciRond key={s.href} icone={s.icone} libelle={t(s.libelleCourt)} onClick={() => naviguer(s.href)} />
        ))}
        <RaccourciRond icone={Share2} libelle={copie ? t("Copié !") : t("Partager")} onClick={partager} />
      </div>
      <div className="mx-2 mb-1 h-px bg-dj-bordure" />
      <LigneSimple icone={Crown} libelle={t("S'abonner")} onClick={() => naviguer("/abonnements")} />
      <LigneSimple icone={Star} libelle={t("Avis sur Classinus")} onClick={() => setAvisDeplie((v) => !v)} />
      {avisDeplie && (
        <div className="flex animate-dj-fade-in-rapide flex-col gap-4 p-4">
          <NoteAgent agentId={AGENT_ID} />
          <CommentairesAgent agentId={AGENT_ID} />
        </div>
      )}
      <LigneSimple icone={Compass} libelle={t("Découvrir")} onClick={() => naviguer(lienDecouvrir)} />
      {!MASQUAGE.pourquoi_classinus && (
        <LigneSimple icone={Compass} libelle={t("Pourquoi Classinus ?")} onClick={ouvrirCatalogue} />
      )}
    </div>
  );
}
