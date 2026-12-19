"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Check, Code2, Copy, Download, Eye, File as IconeFichier, Image as IconeImage, Loader2 } from "lucide-react";
import { IconeExcel, IconePdf, IconePowerPoint, IconeWord } from "@/components/icons/IconesOffice";
import { ContexteEnteteLecteur } from "@/components/lecteurs/ContexteEnteteLecteur";
import { TYPE_MIME_PAR_EXTENSION } from "@/components/chat/contenuLecteurFichier";
import { estFichierMarkdown } from "@/components/VisionneuseBibliotheque";
import { fichierDepuisCode } from "@/lib/partagesVisuels";
import { URL_SITE } from "@/lib/routesProfils";
import { telecharger } from "@/lib/telecharger";
import { textesPartageVisuel } from "@/lib/textesPartageVisuel";
import { textesLecteurs } from "@/lib/lecteurs/textesLecteurs";
import { useLocale } from "@/lib/i18n/useLocale";

// react-pdf touche des API du navigateur dès son import : l'aperçu d'un fichier n'est chargé que dans le navigateur.
const ContenuFichierApercu = dynamic(() => import("@/components/chat/ContenuFichierApercu").then((m) => m.ContenuFichierApercu), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <Loader2 size={20} className="animate-spin text-dj-texte-muet" />
    </div>
  ),
});

// Page publique d'un fichier partagé par lien (19/12/2026, demande de Bourama) : le lien ouvre directement le lecteur
// en plein écran, le même que dans Classinus, sans étape intermédiaire. Il garde les boutons propres au lecteur (zoom
// et « Ouvrir avec » des aperçus Office, Formaté, Brut, Copier) et reçoit ceux des écrans de partage (Télécharger,
// Ouvrir Classinus). Le pied de page « Créé avec Classinus » n'existe plus ici : le lecteur occupe tout l'écran.

const classeBouton =
  "group flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:text-dj-texte";

function IconeDuFichier({ extension, estImage }: { extension: string; estImage: boolean }) {
  if (estImage) return <IconeImage size={18} />;
  if (/^(doc|docx|odt|rtf)$/.test(extension)) return <IconeWord size={18} />;
  if (/^(xls|xlsx|ods)$/.test(extension)) return <IconeExcel size={18} />;
  if (/^(ppt|pptx|odp)$/.test(extension)) return <IconePowerPoint size={18} />;
  if (extension === "pdf") return <IconePdf size={18} />;
  return <IconeFichier size={18} />;
}

export function LecteurFichierPartage({ code, titre }: { code: string; titre: string | null }) {
  const locale = useLocale();
  const t = textesPartageVisuel(locale);
  const textes = textesLecteurs(locale);
  const [emplacementOutils, setEmplacementOutils] = useState<HTMLElement | null>(null);
  const enteteLecteur = useMemo(() => ({ emplacement: emplacementOutils }), [emplacementOutils]);
  const [vueBrute, setVueBrute] = useState(false);
  const [texteCharge, setTexteCharge] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);

  const fichier = fichierDepuisCode(code);
  if (!fichier) return <p className="mt-16 text-center text-sm text-dj-texte-muet">{t.introuvable}</p>;

  const extension = fichier.extension.toLowerCase();
  const typeMime = extension === "pdf" ? "application/pdf" : (TYPE_MIME_PAR_EXTENSION[extension] ?? null);
  const nom = titre || fichier.nom;
  const markdown = estFichierMarkdown(nom, typeMime || "");

  function copierTexte() {
    if (!texteCharge) return;
    navigator.clipboard.writeText(texteCharge).then(() => {
      setCopie(true);
      setTimeout(() => setCopie(false), 1500);
    });
  }

  return (
    <main className="fixed inset-0 z-10 flex animate-dj-fade-in flex-col bg-dj-fond pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-dj-texte">
      <div className="@container flex shrink-0 items-center gap-2 border-b border-dj-bordure px-3 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-dj-accent-1/15 text-dj-accent-1-texte">
          <IconeDuFichier extension={extension} estImage={(typeMime || "").startsWith("image/")} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-dj-texte">{nom}</p>
          <p className="truncate text-[11px] text-dj-texte-muet">{t.titreEnTeteFichier}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {/* Outils de l'aperçu ouvert (zoom, Ouvrir avec) : posés ici par l'aperçu lui même. */}
          <div ref={setEmplacementOutils} className="flex items-center gap-1 empty:hidden" />
          {markdown && (
            <>
              <button
                type="button"
                onClick={() => setVueBrute(false)}
                aria-label={textes.vueFormatee}
                title={textes.vueFormatee}
                className={`${classeBouton} ${!vueBrute ? "text-dj-texte" : ""}`}
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                onClick={() => setVueBrute(true)}
                aria-label={textes.vueBrute}
                title={textes.vueBrute}
                className={`${classeBouton} ${vueBrute ? "text-dj-texte" : ""}`}
              >
                <Code2 size={16} />
              </button>
            </>
          )}
          {texteCharge && (
            <button type="button" onClick={copierTexte} aria-label={textes.copier} title={copie ? textes.copie : textes.copier} className={classeBouton}>
              {copie ? <Check size={16} /> : <Copy size={16} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => void telecharger(fichier.url, fichier.nom)}
            aria-label={t.telechargerFichier}
            title={t.telechargerFichier}
            className={classeBouton}
          >
            <Download size={16} />
          </button>
          <a
            href={URL_SITE}
            className="shrink-0 rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte hover:opacity-90"
          >
            {t.ouvrirDansClassinus}
          </a>
        </div>
      </div>
      <ContexteEnteteLecteur.Provider value={enteteLecteur}>
        {/* data-lecteur-lateral : les aperçus Word, Excel et PowerPoint prennent ici toute la hauteur, comme dans le lecteur. */}
        <div data-lecteur-lateral="" className="relative min-h-0 flex-1">
          <div className="absolute inset-0 animate-dj-fade-in overflow-y-auto overflow-x-hidden font-lecture text-[16px] leading-relaxed">
            <ContenuFichierApercu
              detail={{ url: fichier.url, titre: nom, extension, typeMime }}
              markdownPilote={{ vueBrute, surTexteCharge: setTexteCharge }}
            />
          </div>
        </div>
      </ContexteEnteteLecteur.Provider>
    </main>
  );
}
