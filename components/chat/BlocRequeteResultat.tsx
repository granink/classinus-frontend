"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, Copy } from "lucide-react";
import { useLocale } from "@/lib/i18n/useLocale";
import { traduireTexteInterface } from "@/lib/i18n/interface";
import { formaterRequete, analyserTronquage } from "@/lib/formaterRequeteOutil";

// Ce que l'outil a reçu (Requête) et ce qu'il a renvoyé (Résultat), en entier, pour la ligne d'outil
// du chat (LigneOutil.tsx). Deux blocs dépliables, l'un sous l'autre, chacun avec un bouton copier
// réduit à son icône. Depuis le 04/12/2026 (demande Bourama), ni cadre, ni fond, ni séparateur : le
// texte est posé directement dans la page. La hauteur suit celle de l'écran au lieu d'une valeur
// fixe. Pendant que le modèle écrit sa requête (enDirect), le texte arrive au fil de l'eau et le
// bloc reste collé en bas tant que la personne n'a pas remonté.

const DUREE_COPIE_MS = 1500;

function BoutonCopier({ texte, libelle }: { texte: string; libelle: string }) {
  const locale = useLocale();
  const [copie, setCopie] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (minuteur.current) clearTimeout(minuteur.current);
  }, []);

  async function copier() {
    try {
      await navigator.clipboard.writeText(texte);
    } catch {
      const zone = document.createElement("textarea");
      zone.value = texte;
      zone.style.position = "fixed";
      zone.style.opacity = "0";
      document.body.appendChild(zone);
      zone.select();
      try {
        document.execCommand("copy");
      } finally {
        document.body.removeChild(zone);
      }
    }
    setCopie(true);
    if (minuteur.current) clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setCopie(false), DUREE_COPIE_MS);
  }

  const etiquette = copie ? traduireTexteInterface("Copié !", locale) : libelle;
  return (
    <button
      type="button"
      onClick={copier}
      aria-label={etiquette}
      title={etiquette}
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
    >
      <span className="relative h-3.5 w-3.5">
        <Copy size={14} className={`absolute inset-0 transition-all duration-200 ${copie ? "scale-50 opacity-0" : "scale-100 opacity-100"}`} />
        <Check size={14} className={`absolute inset-0 text-dj-succes transition-all duration-200 ${copie ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
      </span>
    </button>
  );
}

function Section({
  titre,
  detail,
  texte,
  libelleCopie,
  hauteurMax,
  enDirect = false,
  note,
}: {
  titre: string;
  detail?: string;
  texte: string;
  libelleCopie: string;
  hauteurMax: string;
  enDirect?: boolean;
  note?: string;
}) {
  const [ouvert, setOuvert] = useState(true);
  const zone = useRef<HTMLPreElement | null>(null);
  const collee = useRef(true);

  // En direct : reste collé en bas tant que la personne n'a pas remonté le texte elle-même.
  useLayoutEffect(() => {
    const el = zone.current;
    if (enDirect && el && collee.current) el.scrollTop = el.scrollHeight;
  }, [texte, enDirect]);

  function surDefilement() {
    const el = zone.current;
    if (!el) return;
    collee.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  }

  return (
    <div className="mt-1 first:mt-0">
      <div className="flex items-center gap-2 py-1">
        <button
          type="button"
          onClick={() => setOuvert((precedent) => !precedent)}
          aria-expanded={ouvert}
          className="flex items-center gap-1.5 rounded-md px-1 py-0.5 text-[13px] font-medium text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          {ouvert ? <ChevronDown size={14} className="shrink-0" /> : <ChevronRight size={14} className="shrink-0" />}
          {titre}
        </button>
        {detail && <span className="text-[12px] text-dj-texte-muet">{detail}</span>}
        <span className="ml-auto">
          <BoutonCopier texte={texte} libelle={libelleCopie} />
        </span>
      </div>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${ouvert ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <pre
            ref={zone}
            onScroll={surDefilement}
            className={`m-0 overflow-auto whitespace-pre-wrap break-words px-1 py-1 font-mono text-[13px] leading-relaxed text-dj-texte-muet ${hauteurMax}`}
          >
            {texte}
            {enDirect && <span aria-hidden className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-dj-texte-muet" />}
          </pre>
          {note && <p className="mt-1.5 text-[12px] text-dj-texte-muet">{note}</p>}
        </div>
      </div>
    </div>
  );
}

export function BlocRequeteResultat({
  requete,
  resultat,
  resultatComplet,
  resultatTaille,
  enDirect = false,
}: {
  requete?: string;
  resultat?: string;
  resultatComplet?: string;
  resultatTaille?: number;
  enDirect?: boolean;
}) {
  const locale = useLocale();
  const t = (texte: string) => traduireTexteInterface(texte, locale);

  const texteRequete = requete ? formaterRequete(requete) : "";
  const brutResultat = resultatComplet || resultat || "";
  const { texte: texteResultat, affiches, total } = analyserTronquage(brutResultat, resultatTaille);
  const noteTronque =
    total > affiches
      ? locale === "en"
        ? `Display truncated, ${affiches.toLocaleString("en")} of ${total.toLocaleString("en")} characters.`
        : `Affichage tronqué, ${affiches.toLocaleString("fr")} sur ${total.toLocaleString("fr")} caractères.`
      : undefined;
  const nombreCaracteres = (n: number) =>
    locale === "en" ? `${n.toLocaleString("en")} characters` : `${n.toLocaleString("fr")} caractères`;

  if (!texteRequete && !texteResultat) return null;

  return (
    <div className="mt-1.5">
      {texteRequete && (
        <Section
          titre={t("Requête")}
          detail={enDirect ? undefined : nombreCaracteres(texteRequete.length)}
          texte={texteRequete}
          libelleCopie={t("Copier la requête")}
          hauteurMax="max-h-[30dvh]"
          enDirect={enDirect}
        />
      )}
      {texteResultat && !enDirect && (
        <Section
          titre={t("Résultat")}
          detail={nombreCaracteres(total)}
          texte={texteResultat}
          libelleCopie={t("Copier le résultat")}
          hauteurMax="max-h-[45dvh]"
          note={noteTronque}
        />
      )}
    </div>
  );
}
