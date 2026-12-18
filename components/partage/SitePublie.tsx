"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTheme } from "@/lib/useTheme";
import { useLocale } from "@/lib/i18n/useLocale";
import { envoyerMessageSite } from "@/lib/apiSites";
import { textesSites } from "@/lib/i18n/textesSites";
import { estDocumentComplet, preparerDocumentSite } from "@/lib/scriptRouteurSite";

// Site publié par Classinus, affiché seul dans une iframe isolée qui remplit son conteneur (06/12/2026, demande de
// Bourama). Contrairement à WidgetSandbox, aucune carte ni en-tête autour : le site est la page. L'iframe n'a pas
// accès au compte de personne (pas d'allow-same-origin). allow-popups : les liens externes s'ouvrent dans un nouvel
// onglet. La navigation entre sections et pages est prise en charge par lib/scriptRouteurSite.ts.
export function SitePublie({ code, titre, partageId }: { code: string; titre: string; partageId: string }) {
  const { resolu } = useTheme();
  const locale = useLocale();
  const cadre = useRef<HTMLIFrameElement | null>(null);

  // Le site est isolé et sans accès au réseau de Classinus : c'est cette page qui envoie son formulaire.
  useEffect(() => {
    const recevoir = (e: MessageEvent) => {
      const fenetre = cadre.current?.contentWindow;
      const d = e.data;
      if (!fenetre || e.source !== fenetre || !d || d.type !== "dj-formulaire") return;
      const t = textesSites(locale);
      const repondre = (ok: boolean, texte: string) =>
        fenetre.postMessage({ type: "dj-formulaire-reponse", id: d.id, ok, texte }, "*");
      envoyerMessageSite(partageId, d.champs, String(d.piege ?? ""), Number(d.duree_ms) || 0)
        .then(() => repondre(true, t.messageEnvoye))
        .catch(() => repondre(false, t.envoiImpossible));
    };
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
  }, [partageId, locale]);
  // Le thème ne sert qu'aux fragments de widget, et seulement à la construction : changer de thème ne doit pas
  // recharger le site (la visite en cours serait perdue).
  const resoluRef = useRef(resolu);
  resoluRef.current = resolu;
  const srcDoc = useMemo(() => preparerDocumentSite(code, resoluRef.current), [code]);
  return (
    <iframe
      ref={cadre}
      title={titre}
      sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox"
      srcDoc={srcDoc}
      className={`block h-full w-full border-0 ${estDocumentComplet(code) ? "bg-white" : "bg-transparent"}`}
    />
  );
}
