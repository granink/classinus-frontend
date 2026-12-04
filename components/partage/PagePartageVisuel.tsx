"use client";

import { useCallback, useEffect, useState } from "react";
import { ErreurApi } from "@/lib/erreurs";
import { lirePartageVisuel, type PartagePublic } from "@/lib/partagesVisuels";
import { textesPartageVisuel } from "@/lib/textesPartageVisuel";
import { useLocale } from "@/lib/i18n/useLocale";
import { Skeleton } from "@/components/Skeleton";
import { AnimationLecteur } from "@/components/chat/AnimationLecteur";
import { DessinSvg } from "@/components/chat/DessinSvg";
import { WidgetSandbox } from "@/components/chat/WidgetSandbox";

// Contenu de /partage/[id] : lit le lien puis affiche le visuel dans le composant du chat qui lui correspond, sans
// bouton de partage (partageable faux : le visiteur n'a pas forcément de compte, et ce n'est pas son visuel).
type Lecture =
  | { etat: "chargement" }
  | { etat: "ok"; partage: PartagePublic }
  | { etat: "introuvable" }
  | { etat: "erreur" };

export function PagePartageVisuel({ id }: { id: string }) {
  const t = textesPartageVisuel(useLocale());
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

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="mb-4 flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-dj-texte-muet">
          {lecture.etat === "ok" && lecture.partage.titre ? lecture.partage.titre : t.titreEnTete}
        </span>
        <a
          href="/"
          className="shrink-0 rounded-lg border border-dj-bordure bg-dj-surface-haute px-3 py-1.5 text-xs text-dj-texte hover:opacity-90"
        >
          {t.ouvrirDansClassinus}
        </a>
      </header>

      <div className="min-h-0 flex-1">
        {lecture.etat === "chargement" && (
          <div role="status" aria-label={t.chargement}>
            <Skeleton className="h-[320px] w-full rounded-xl" />
          </div>
        )}
        {lecture.etat === "ok" && (
          <div className="animate-dj-fade-in">
            {lecture.partage.type === "svg" && <DessinSvg code={lecture.partage.code} partageable={false} />}
            {lecture.partage.type === "widget" && <WidgetSandbox code={lecture.partage.code} partageable={false} />}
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
