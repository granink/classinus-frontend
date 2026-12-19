"use client";

import { useCallback, useEffect, useState } from "react";
import { ErreurApi } from "@/lib/erreurs";
import { INTERVALLE_VERSION_PAGE_PUBLIQUE_MS, lirePartageVisuel, type PartagePublic } from "@/lib/partagesVisuels";
import { textesPartageVisuel } from "@/lib/textesPartageVisuel";
import { useLocale } from "@/lib/i18n/useLocale";
import { AnimationLecteur } from "@/components/chat/AnimationLecteur";
import { DessinSvg } from "@/components/chat/DessinSvg";
import { LecteurFichierPartage } from "./LecteurFichierPartage";
import { SitePublie } from "./SitePublie";
import { SignalerSiteModal } from "./SignalerSiteModal";
import { useSurveillanceVersion } from "@/lib/useSurveillanceVersion";
import { URL_SITE } from "@/lib/routesProfils";

// Les liens vers Classinus utilisent l'adresse complète du site (URL_SITE) et jamais "/" : sur une adresse
// <nom>.classinus.com, "/" est la page du site partagé elle même (réécriture dans next.config.mjs), donc un lien "/"
// rouvrait le même partage au lieu d'ouvrir Classinus (19/12/2026, demande de Bourama).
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

  // Un fichier s'ouvre seul dans le lecteur plein écran (19/12/2026, demande de Bourama) : ni en-tête de page ni pied de
  // page, le lecteur porte ses propres boutons et ceux du partage.
  if (lecture.etat === "ok" && lecture.partage.type === "fichier") {
    return <LecteurFichierPartage code={lecture.partage.code} titre={lecture.partage.titre} />;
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
          <a href={URL_SITE} target="_blank" rel="noopener noreferrer" className="hover:underline">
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
          {lecture.etat === "ok" && lecture.partage.titre ? lecture.partage.titre : t.titreEnTete}
        </span>
        <a
          href={URL_SITE}
          className="shrink-0 rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte hover:opacity-90"
        >
          {t.ouvrirDansClassinus}
        </a>
      </header>

      <div className="min-h-0 flex-1">
        {lecture.etat === "ok" && (
          <div className="animate-dj-fade-in">
            {lecture.partage.type === "svg" && <DessinSvg code={lecture.partage.code} partageable={false} />}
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
