"use client";

import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { ContexteStatutUtilisateur } from "@/lib/contexteStatutUtilisateur";
import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours } from "@/lib/i18n/textesParcours";
import { CLE_INVITATION_MASQUEE } from "@/lib/parcoursDemarrage";
import { ROUTES_APP } from "@/lib/routesApp";

// Invitation douce vers le parcours de démarrage (17/12/2026), affichée en haut du chat :
// compte qui ne l'a jamais vu, parcours laissé en route, ou étapes passées qu'il reste à remplir.
// Fermer la masque jusqu'à la prochaine session ; un compte qui ne l'avait jamais vu est alors
// marqué « reporté » pour ne pas réapparaître comme un compte neuf.
export function InvitationParcours() {
  useLocale();
  const { chargement, connecte, parcoursDemarrage, definirParcoursDemarrage } = useContext(ContexteStatutUtilisateur);
  const [masquee, setMasquee] = useState(true); // masquée tant que la session n'a pas été lue : pas de flash

  useEffect(() => {
    try {
      setMasquee(sessionStorage.getItem(CLE_INVITATION_MASQUEE) === "1");
    } catch {
      setMasquee(false);
    }
  }, []);

  if (chargement || !connecte || masquee) return null;
  if (parcoursDemarrage?.etat === "termine" && parcoursDemarrage.passees.length === 0) return null;

  const jamaisVu = parcoursDemarrage === null;
  const restantes = parcoursDemarrage?.passees.length ?? 0;
  const termine = parcoursDemarrage?.etat === "termine";
  const prefixe = jamaisVu ? "invitation.nouveau" : termine ? "invitation.reste" : "invitation.reprise";
  const titre = texteParcours(`${prefixe}.titre` as "invitation.nouveau.titre");
  const texte = termine
    ? texteParcours(restantes === 1 ? "invitation.reste.un" : "invitation.reste.plusieurs", { n: restantes })
    : texteParcours(`${prefixe}.texte` as "invitation.nouveau.texte");
  const bouton = texteParcours(`${prefixe}.bouton` as "invitation.nouveau.bouton");

  function fermer() {
    setMasquee(true);
    try {
      sessionStorage.setItem(CLE_INVITATION_MASQUEE, "1");
    } catch {
      // stockage indisponible : elle pourra se réafficher, sans conséquence
    }
    if (jamaisVu) definirParcoursDemarrage({ etat: "reporte", etape: 0, passees: [] }).catch(() => {});
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center px-3 pt-[calc(var(--dj-chat-haut)+0.5rem)] md:pt-3">
      <div
        role="region"
        aria-label={titre}
        className="pointer-events-auto flex w-full max-w-xl animate-dj-fade-up items-start gap-3 rounded-xl border border-dj-bordure bg-dj-surface p-3 shadow-sm"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm font-semibold text-dj-texte">{titre}</p>
          <p className="text-xs text-dj-texte-muet">{texte}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <Link
              href={ROUTES_APP.demarrage}
              className="rounded-lg bg-dj-accent-1 px-3 py-1.5 text-xs font-bold text-[#1A0D02] transition-colors hover:bg-dj-accent-2"
            >
              {bouton}
            </Link>
            <button
              type="button"
              onClick={fermer}
              className="rounded-lg px-3 py-1.5 text-xs text-dj-texte-muet transition-colors hover:text-dj-texte"
            >
              {texteParcours("invitation.fermer")}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={fermer}
          aria-label={texteParcours("invitation.fermer")}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
