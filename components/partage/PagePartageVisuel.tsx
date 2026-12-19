"use client";

import { useCallback, useEffect, useState } from "react";
import { ErreurApi } from "@/lib/erreurs";
import dynamic from "next/dynamic";
import { Download } from "lucide-react";
import { INTERVALLE_VERSION_PAGE_PUBLIQUE_MS, fichierDepuisCode, lirePartageVisuel, type PartagePublic } from "@/lib/partagesVisuels";
import { telecharger } from "@/lib/telecharger";
import { TYPE_MIME_PAR_EXTENSION } from "@/components/chat/contenuLecteurFichier";
import { textesPartageVisuel } from "@/lib/textesPartageVisuel";
import { useLocale } from "@/lib/i18n/useLocale";
import { Skeleton } from "@/components/Skeleton";
import { AnimationLecteur } from "@/components/chat/AnimationLecteur";
import { DessinSvg } from "@/components/chat/DessinSvg";
import { SitePublie } from "./SitePublie";
import { SignalerSiteModal } from "./SignalerSiteModal";
import { useSurveillanceVersion } from "@/lib/useSurveillanceVersion";

// react-pdf touche des API du navigateur dès son import : l'aperçu d'un fichier n'est chargé que dans le navigateur.
const ContenuFichierApercu = dynamic(() => import("@/components/chat/ContenuFichierApercu").then((m) => m.ContenuFichierApercu), {
  ssr: false,
  loading: () => <Skeleton className="h-[320px] w-full rounded-xl" />,
});

// Un fichier partagé (document, tableur, image...) : aperçu du fichier avec son nom, son type et un bouton Télécharger.
function FichierPartage({ code, titre }: { code: string; titre: string | null }) {
  const t = textesPartageVisuel(useLocale());
  const fichier = fichierDepuisCode(code);
  if (!fichier) return <p className="mt-16 text-center text-sm text-dj-texte-muet">{t.introuvable}</p>;
  const extension = fichier.extension.toLowerCase();
  const typeMime = extension === "pdf" ? "application/pdf" : (TYPE_MIME_PAR_EXTENSION[extension] ?? null);
  const nom = titre || fichier.nom;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-dj-texte">{nom}</span>
        <button
          type="button"
          onClick={() => void telecharger(fichier.url, fichier.nom)}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte hover:opacity-90"
        >
          <Download size={14} />
          {t.telechargerFichier}
        </button>
      </div>
      <div data-lecteur-lateral="" className="relative h-[75vh] overflow-y-auto overflow-x-hidden rounded-xl border border-dj-bordure bg-dj-surface">
        <ContenuFichierApercu detail={{ url: fichier.url, titre: nom, extension, typeMime }} />
      </div>
    </div>
  );
}

// Contenu de /partage/[id] : lit le lien puis affiche le visuel dans le composant du chat qui lui correspond, sans
// bouton de partage (partageable faux : le visiteur n'a pas forcément de compte, et ce n'est pas son visuel).
type Lecture =
  | { etat: "chargement" }
  | { etat: "ok"; partage: PartagePublic }
  | { etat: "introuvable" }
  | { etat: "erreur" };

function titreDuCode(code: string): string {
  const m = /<title[^>]*>([^<]{1,120})<\/title>/i.exec(code);
  return m ? m[1].trim() : "";
}

export function PagePartageVisuel({ id }: { id: string }) {
  const t = textesPartageVisuel(useLocale());
  const [signalement, setSignalement] = useState(false);
  const [lecture, setLecture] = useState<Lecture>({ etat: "chargement" });

  const charger = useCallback(() => {
    // Adresse factice du build statique : aucun appel réseau.
    if (id === "placeholder") {
      setLecture({ etat: "introuvable" });
      return;
    }
    setLecture({ etat: "chargement" });
    lirePartageVisuel(id)
      .then((partage) => setLecture({ etat: "ok", partage }))
      .catch((e) => setLecture(e instanceof ErreurApi && e.statusCode === 404 ? { etat: "introuvable" } : { etat: "erreur" }));
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  // Site mis à jour au même lien : la page se recharge toute seule, sans écran de chargement entre les deux.
  const versionVue = lecture.etat === "ok" ? lecture.partage.version : null;
  useSurveillanceVersion(id, versionVue, INTERVALLE_VERSION_PAGE_PUBLIQUE_MS, () => {
    lirePartageVisuel(id)
      .then((partage) => setLecture({ etat: "ok", partage }))
      .catch(() => {});
  });

  const titreSite = lecture.etat === "ok" ? lecture.partage.titre || titreDuCode(lecture.partage.code) : "";
  useEffect(() => {
    if (titreSite) document.title = titreSite;
  }, [titreSite]);

  // Pendant la lecture du lien, on ne sait pas encore si c'est un site : rien de Classinus n'est dessiné (18/12/2026,
  // demande de Bourama), seulement le fond de la couleur du thème. La page habituelle ou le site apparaît ensuite.
  if (lecture.etat === "chargement") {
    return <main role="status" aria-label={t.chargement} className="fixed inset-0 bg-dj-fond" />;
  }

  // Un site (widget) s'ouvre seul, plein écran : ni en-tête ni pied de page de Classinus, seulement une petite
  // mention (06/12/2026, demande de Bourama). Les dessins et animations gardent la page habituelle.
  if (lecture.etat === "ok" && lecture.partage.type === "widget") {
    return (
      <main className="fixed inset-0 bg-dj-fond">
        <SitePublie partageId={lecture.partage.id} code={lecture.partage.code} titre={titreSite || t.titreEnTete} />
        <div
          style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))", right: "max(0.5rem, env(safe-area-inset-right))" }}
          className="fixed z-10 flex items-center gap-2 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur"
        >
          <a href="/" target="_blank" rel="noopener noreferrer" className="hover:underline">
            {t.creeAvec}
          </a>
          <span aria-hidden>·</span>
          <button type="button" onClick={() => setSignalement(true)} className="hover:underline">
            {t.signaler}
          </button>
        </div>
        {signalement && (
          <SignalerSiteModal partageId={lecture.partage.id} textes={t} onFermer={() => setSignalement(false)} />
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-4 flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-dj-texte-muet">
          {lecture.etat === "ok" && lecture.partage.titre
            ? lecture.partage.titre
            : lecture.etat === "ok" && lecture.partage.type === "fichier"
              ? t.titreEnTeteFichier
              : t.titreEnTete}
        </span>
        <a
          href="/"
          className="shrink-0 rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte hover:opacity-90"
        >
          {t.ouvrirDansClassinus}
        </a>
      </header>

      <div className="min-h-0 flex-1">
        {lecture.etat === "ok" && (
          <div className="animate-dj-fade-in">
            {lecture.partage.type === "svg" && <DessinSvg code={lecture.partage.code} partageable={false} />}
            {lecture.partage.type === "fichier" && <FichierPartage code={lecture.partage.code} titre={lecture.partage.titre} />}
            {lecture.partage.type === "animation" && (
              <AnimationLecteur code={lecture.partage.code} partageable={false} />
            )}
          </div>
        )}
        {lecture.etat === "introuvable" && (
          <p className="mt-16 animate-dj-fade-in text-center text-sm text-dj-texte-muet">{t.introuvable}</p>
        )}
        {lecture.etat === "erreur" && (
          <div className="mt-16 flex animate-dj-fade-in flex-col items-center gap-3 text-center">
            <p className="text-sm text-dj-texte-muet">{t.indisponible}</p>
            <button
              type="button"
              onClick={charger}
              className="rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte"
            >
              {t.reessayer}
            </button>
          </div>
        )}
      </div>

      <footer className="mt-6 text-center text-[11px] text-dj-texte-muet">{t.creeAvec}</footer>
    </main>
  );
}
