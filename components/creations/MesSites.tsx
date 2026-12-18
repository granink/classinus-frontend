"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronRight, Copy, ExternalLink, Globe, Inbox, Link2, Reply, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/Skeleton";
import { listerMesSites, listerMessagesSite, marquerMessagesLus, supprimerMessageSite, type MessageSite, type MonSite } from "@/lib/apiSites";
import { adressePartageVisuel } from "@/lib/partagesVisuels";
import { textesSites } from "@/lib/i18n/textesSites";
import { useLocale } from "@/lib/i18n/useLocale";

// Onglet Sites de Mes créations (18/12/2026, demande de Bourama) : les sites publiés et, pour chacun, les messages
// envoyés par les visiteurs.

const BOUTON =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dj-bordure px-3 text-xs text-dj-texte transition-colors hover:bg-dj-surface-haute";
const CARTE = "rounded-cgpt-carte border border-dj-bordure bg-dj-surface-haute/40";
const EMAIL = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/;

function date(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale === "en" ? "en-GB" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

function useCopie() {
  const [copie, setCopie] = useState<string | null>(null);
  const copier = (cle: string, texte: string) => {
    void navigator.clipboard?.writeText(texte).then(() => {
      setCopie(cle);
      setTimeout(() => setCopie(null), 2000);
    });
  };
  return { copie, copier };
}

function Attente({ libelle }: { libelle: string }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label={libelle}>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-24 w-full rounded-cgpt-carte" />
      ))}
    </div>
  );
}

function Vide({ texte }: { texte: string }) {
  return (
    <div className={`${CARTE} flex animate-dj-fade-in flex-col items-center gap-3 px-6 py-12 text-center`}>
      <Inbox className="h-8 w-8 text-dj-texte-muet" aria-hidden />
      <p className="max-w-sm text-sm text-dj-texte-muet">{texte}</p>
    </div>
  );
}

function Echec({ texte, bouton, onClick }: { texte: string; bouton: string; onClick: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 px-1 py-4 text-sm text-dj-texte-muet">
      <p role="alert">{texte}</p>
      <button type="button" onClick={onClick} className={BOUTON}>
        {bouton}
      </button>
    </div>
  );
}

export function MesSites() {
  const locale = useLocale();
  const t = textesSites(locale);
  const [sites, setSites] = useState<MonSite[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [choisi, setChoisi] = useState<MonSite | null>(null);
  const { copie, copier } = useCopie();

  const charger = useCallback(() => {
    setErreur(false);
    listerMesSites().then(setSites).catch(() => setErreur(true));
  }, []);
  useEffect(charger, [charger]);

  if (choisi) {
    return (
      <Messages
        site={choisi}
        onRetour={() => {
          setChoisi(null);
          charger();
        }}
      />
    );
  }
  if (erreur && !sites) return <Echec texte={t.erreur} bouton={t.reessayer} onClick={charger} />;
  if (!sites) return <Attente libelle={t.chargement} />;
  if (sites.length === 0) return <Vide texte={t.vide} />;

  return (
    <ul className="grid animate-dj-fade-in gap-3 sm:grid-cols-2">
      {sites.map((site) => {
        const lien = adressePartageVisuel(site.slug ?? site.id);
        return (
          <li key={site.id} className={`${CARTE} flex min-w-0 flex-col overflow-hidden transition-transform hover:-translate-y-0.5`}>
            <button type="button" onClick={() => setChoisi(site)} className="flex items-center gap-3 p-4 text-left">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-dj-surface-haute text-dj-texte">
                <Globe className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-dj-texte">{site.titre || site.slug || site.id}</span>
                <span className="block text-xs text-dj-texte-muet">
                  {site.messages} {site.messages > 1 ? t.desMessages : t.unMessage}
                </span>
              </span>
              {site.non_lus > 0 && (
                <span className="shrink-0 rounded-full bg-dj-texte px-2 py-0.5 text-[11px] font-semibold text-dj-surface-haute">
                  {site.non_lus} {t.nouveaux}
                </span>
              )}
              <ChevronRight className="h-4 w-4 shrink-0 text-dj-texte-muet" aria-hidden />
            </button>
            <div className="flex flex-wrap gap-2 border-t border-dj-bordure px-4 py-3">
              <a href={lien} target="_blank" rel="noopener noreferrer" className={BOUTON}>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                {t.ouvrir}
              </a>
              <button type="button" onClick={() => copier(site.id, lien)} className={BOUTON}>
                {copie === site.id ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Link2 className="h-3.5 w-3.5" aria-hidden />}
                {copie === site.id ? t.copie : t.copierLien}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Messages({ site, onRetour }: { site: MonSite; onRetour: () => void }) {
  const locale = useLocale();
  const t = textesSites(locale);
  const [messages, setMessages] = useState<MessageSite[] | null>(null);
  const [suivant, setSuivant] = useState<number | null>(null);
  const [erreur, setErreur] = useState(false);
  const [aSupprimer, setASupprimer] = useState<number | null>(null);
  const [echec, setEchec] = useState(false);
  const { copie, copier } = useCopie();

  const charger = useCallback(
    (page: number) => {
      setErreur(false);
      listerMessagesSite(site.id, page)
        .then((r) => {
          setMessages((avant) => {
            if (page === 0 || !avant) return r.messages;
            const connus = new Set(avant.map((m) => m.id));
            return [...avant, ...r.messages.filter((m) => !connus.has(m.id))];
          });
          setSuivant(r.suivant);
          // Les messages affichés gardent leur repère « Nouveau » jusqu'à la prochaine ouverture.
          if (page === 0 && r.messages.some((m) => !m.lu_a)) marquerMessagesLus(site.id).catch(() => {});
        })
        .catch(() => setErreur(true));
    },
    [site.id],
  );
  useEffect(() => charger(0), [charger]);

  const supprimer = (id: number) => {
    setEchec(false);
    supprimerMessageSite(id)
      .then(() => setMessages((avant) => avant?.filter((m) => m.id !== id) ?? null))
      .catch(() => setEchec(true))
      .finally(() => setASupprimer(null));
  };

  return (
    <div className="flex animate-dj-fade-in flex-col gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onRetour} className={`${BOUTON} shrink-0`}>
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          {t.retour}
        </button>
        <h2 className="min-w-0 truncate text-sm font-medium text-dj-texte">{site.titre || site.slug}</h2>
      </div>

      {echec && <p role="alert" className="text-xs text-dj-texte-muet">{t.echecAction}</p>}
      {erreur && <Echec texte={t.erreur} bouton={t.reessayer} onClick={() => charger(messages ? (suivant ?? 0) : 0)} />}
      {!messages && !erreur && <Attente libelle={t.chargement} />}
      {messages?.length === 0 && <Vide texte={t.aucunMessage} />}

      {messages?.map((m) => {
        const entrees = Object.entries(m.champs);
        const email = entrees.map(([, v]) => v).find((v) => EMAIL.test(v));
        const nom = entrees.find(([k]) => /^(nom|name|pr[ée]nom|full.?name)/i.test(k))?.[1] || email || t.visiteur;
        const texte = entrees.map(([k, v]) => `${k} : ${v}`).join("\n");
        return (
          <article key={m.id} className={`${CARTE} animate-dj-fade-in p-4`}>
            <header className="mb-3 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-dj-surface-haute text-sm font-semibold uppercase text-dj-texte">
                {nom.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-dj-texte">{nom}</span>
                <span className="block text-xs text-dj-texte-muet">{date(m.cree_a, locale)}</span>
              </span>
              {!m.lu_a && (
                <span className="shrink-0 rounded-full bg-dj-texte px-2 py-0.5 text-[11px] font-semibold text-dj-surface-haute">
                  {t.nouveau}
                </span>
              )}
            </header>
            <dl className="flex flex-col gap-2">
              {entrees.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11px] uppercase tracking-wide text-dj-texte-muet">{k}</dt>
                  <dd className="whitespace-pre-wrap break-words text-sm text-dj-texte">{v}</dd>
                </div>
              ))}
            </dl>
            <footer className="mt-4 flex flex-wrap gap-2">
              {email && (
                <a href={`mailto:${email}`} className={BOUTON}>
                  <Reply className="h-3.5 w-3.5" aria-hidden />
                  {t.repondre}
                </a>
              )}
              <button type="button" onClick={() => copier(String(m.id), texte)} className={BOUTON}>
                {copie === String(m.id) ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                {copie === String(m.id) ? t.copie : t.copier}
              </button>
              {aSupprimer === m.id ? (
                <>
                  <button type="button" onClick={() => supprimer(m.id)} className={`${BOUTON} font-semibold`}>
                    {t.confirmer}
                  </button>
                  <button type="button" onClick={() => setASupprimer(null)} className={BOUTON}>
                    {t.annuler}
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setASupprimer(m.id)} className={BOUTON}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  {t.supprimer}
                </button>
              )}
            </footer>
          </article>
        );
      })}

      {suivant !== null && !erreur && (
        <button type="button" onClick={() => charger(suivant)} className={`${BOUTON} self-center`}>
          {t.plus}
        </button>
      )}
    </div>
  );
}
