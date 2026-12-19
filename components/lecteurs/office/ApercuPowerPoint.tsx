"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/useLocale";
import { documentModifiable } from "@/lib/lecteurs/documentModifiable";
import { masquerPucesDeSelection } from "@/lib/lecteurs/pucesDiapositive";
import { textesLecteurs } from "@/lib/lecteurs/textesLecteurs";
import { BarreApercuOffice } from "./BarreApercuOffice";
import { BarreReecriture } from "./BarreReecriture";
import { IndiceModification } from "./IndiceModification";
import { useZoomOffice } from "./useZoomOffice";
import { ZoneZoom } from "./ZoneZoom";
import type { PropsApercuOffice } from "./typesApercuOffice";

// Aperçu d'une présentation PowerPoint (.pptx) dessinée par Classinus, sans le lecteur en ligne de Microsoft
// (05/12/2026, demande de Bourama). Le moteur est pptx-preview : toutes les diapositives sont reconstruites les
// unes sous les autres, à la largeur naturelle ci dessous, puis mises à l'échelle par le zoom.
// Sur une présentation créée par Classinus, un passage de texte sélectionné sur une diapositive peut être réécrit,
// comme dans l'aperçu Word (19/12/2026, demande de Bourama) : voir components/lecteurs/office/BarreReecriture.tsx.

const LARGEUR_DIAPOSITIVE = 960;

export function ApercuPowerPoint({ tampon, nomFichier, typeMime, adresse, surErreur, surNouvelleVersion }: PropsApercuOffice) {
  const t = textesLecteurs(useLocale());
  const zoneRef = useRef<HTMLDivElement>(null);
  const diapositivesRef = useRef<HTMLDivElement>(null);
  const [nombre, setNombre] = useState(0);
  // Modifier un passage : seulement pour les présentations créées par Classinus, que le serveur sait relire et
  // dont il peut enregistrer une copie. Le double toucher sert alors à sélectionner un mot, il ne zoome pas.
  const modifiable = documentModifiable(adresse);
  const zoom = useZoomOffice(zoneRef, 24, { doubleToucher: !modifiable });

  useEffect(() => {
    let annule = false;
    const conteneur = diapositivesRef.current;
    if (!conteneur) return;
    let previewer: { destroy: () => void; slideCount: number } | null = null;
    import("pptx-preview")
      .then(async ({ init }) => {
        const instance = init(conteneur, { width: LARGEUR_DIAPOSITIVE, mode: "list" });
        previewer = instance;
        await instance.preview(tampon);
        if (annule) return;
        // Une puce n'est pas du texte du fichier : elle ne doit pas partir avec un passage sélectionné.
        masquerPucesDeSelection(conteneur);
        setNombre(instance.slideCount);
      })
      .catch(() => !annule && surErreur());
    return () => {
      annule = true;
      try {
        previewer?.destroy();
      } catch {
        // Déjà démonté par la bibliothèque : rien à faire.
      }
      conteneur.replaceChildren();
    };
  }, [tampon, surErreur]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <BarreApercuOffice
        info={nombre > 0 ? t.diapositives(nombre) : null}
        zoom={zoom.zoom}
        onZoomAvant={zoom.zoomAvant}
        onZoomArriere={zoom.zoomArriere}
        onAjuster={zoom.ajuster}
        nomFichier={nomFichier}
        typeMime={typeMime}
        adresse={adresse}
      />
      <div className="relative min-h-0 flex-1">
        <div ref={zoneRef} className="h-full overflow-auto bg-dj-surface-haute px-3 py-4">
          <ZoneZoom zoom={zoom.zoom} onMesure={zoom.onMesure}>
            <div
              ref={diapositivesRef}
              className="select-text [&_.pptx-preview-wrapper]:!bg-transparent [&_.pptx-preview-wrapper>div]:mb-4 [&_.pptx-preview-wrapper>div]:overflow-hidden [&_.pptx-preview-wrapper>div]:rounded-md [&_.pptx-preview-wrapper>div]:shadow-md"
            />
          </ZoneZoom>
        </div>
        {modifiable && surNouvelleVersion && nombre > 0 && <IndiceModification conteneurRef={diapositivesRef} />}
      </div>
      {modifiable && surNouvelleVersion && <BarreReecriture conteneurRef={diapositivesRef} adresse={adresse} surNouvelleVersion={surNouvelleVersion} />}
    </div>
  );
}
