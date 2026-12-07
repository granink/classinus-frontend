"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ExternalLink, Loader2, Plus, ScrollText, Star, TriangleAlert, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { ajouterSkillPublic, obtenirSkillPublic } from "@/lib/api";
import { ajouterSkillGithub, apercuSkillGithub } from "@/lib/apiSkillsGithub";
import { cleSkill, TEXTES_SKILLS, type SkillAffiche } from "@/lib/affichageSkills";
import { extraireCorpsSkill } from "@/lib/corpsSkill";
import { useFermetureAuRetour } from "@/lib/contexteRetour";
import { messageErreur } from "@/lib/erreurs";
import { useLocale } from "@/lib/i18n/useLocale";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";

// Fenêtre d'aperçu d'un skill montré par Classinus dans le chat (06/12/2026). La personne lit le skill
// puis clique elle-même sur Ajouter : c'est le seul endroit qui ajoute, Classinus n'a pas ce pouvoir.
// Même langage visuel que VoirSkillRecuModal : feuille du bas sur téléphone, fenêtre centrée sur ordinateur.

type Apercu = {
  nom: string;
  description: string;
  contenu: string;
  fichiers: { chemin: string; taille: number }[];
  scripts: string[];
  auteur?: string;
  etoiles?: number;
  licence?: string;
  lien?: string;
};

type EtatAjout = "non" | "encours" | "fait" | "deja";

// Skills ajoutés depuis une carte pendant cette session : une carte remontée garde l'état Ajouté.
const dejaAjoutes = new Set<string>();

export function skillEstAjoute(skill: SkillAffiche): boolean {
  return dejaAjoutes.has(cleSkill(skill));
}

async function chargerApercu(skill: SkillAffiche): Promise<Apercu> {
  if (skill.source === "github") {
    const v = await apercuSkillGithub(skill.depot ?? "", skill.dossier);
    return {
      nom: v.nom, description: v.description, contenu: v.contenu, scripts: v.scripts,
      fichiers: v.fichiers.map((f) => ({ chemin: f.chemin, taille: f.taille_octets })),
      auteur: v.auteur, etoiles: v.etoiles, licence: v.licence, lien: v.url,
    };
  }
  const v = await obtenirSkillPublic(skill.id ?? "");
  return {
    nom: v.nom, description: v.description, contenu: v.skill_md, scripts: [],
    fichiers: v.fichiers.map((f) => ({ chemin: f.chemin, taille: f.taille_octets })),
    etoiles: v.etoiles_count,
  };
}

export function ApercuSkillModal({
  skill,
  onFermer,
  onAjoute,
}: {
  skill: SkillAffiche;
  onFermer: () => void;
  onAjoute: (skill: SkillAffiche) => void;
}) {
  const locale = useLocale();
  const t = TEXTES_SKILLS[locale];
  const [apercu, setApercu] = useState<Apercu | null>(null);
  const [erreurApercu, setErreurApercu] = useState<string | null>(null);
  const [ajout, setAjout] = useState<EtatAjout>(() => (dejaAjoutes.has(cleSkill(skill)) ? "deja" : "non"));
  const [erreurAjout, setErreurAjout] = useState<string | null>(null);
  const [ignores, setIgnores] = useState<string[]>([]);
  const { enSortie, demarrerFermeture } = useFermetureAnimee();
  const fermer = () => demarrerFermeture(onFermer);
  // Le bouton retour du téléphone ferme l'aperçu au lieu de quitter la page.
  useFermetureAuRetour(true, fermer);

  useEffect(() => {
    let annule = false;
    chargerApercu(skill)
      .then((v) => { if (!annule) setApercu(v); })
      .catch((e) => { if (!annule) setErreurApercu(messageErreur(e)); });
    return () => { annule = true; };
  }, [skill]);

  async function ajouter() {
    if (ajout !== "non") return;
    setAjout("encours");
    setErreurAjout(null);
    try {
      if (skill.source === "github") {
        const r = await ajouterSkillGithub(skill.depot ?? "", skill.dossier);
        setIgnores(r.fichiers_ignores);
        setAjout(r.deja_ajoute ? "deja" : "fait");
      } else {
        const r = await ajouterSkillPublic(skill.id ?? "");
        setAjout(r.deja_ajoute ? "deja" : "fait");
      }
      dejaAjoutes.add(cleSkill(skill));
      onAjoute(skill);
    } catch (e) {
      setAjout("non");
      setErreurAjout(messageErreur(e));
    }
  }

  const nom = apercu?.nom || skill.nom;
  const termine = ajout === "fait" || ajout === "deja";

  // Montée dans le body : une fenêtre fixe dans une bulle de message pourrait être découpée ou décalée par elle.
  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 pb-[var(--dj-barre-onglets-web,0px)] backdrop-blur-sm sm:items-center sm:p-6 sm:pb-6 ${
        enSortie ? "opacity-0 transition-opacity duration-150 ease-in" : "animate-dj-fade-in-rapide"
      }`}
      onClick={fermer}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={nom}
        className={`flex max-h-[85vh] w-full flex-col gap-3 overflow-hidden rounded-t-2xl border border-dj-bordure bg-dj-surface p-5 shadow-[0_8px_40px_rgba(0,0,0,0.45)] sm:max-w-xl sm:rounded-cgpt-carte ${
          enSortie ? "animate-cgpt-sortie-modal" : "animate-cgpt-entree-modal"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-dj-texte">
            <ScrollText size={15} className="flex-shrink-0" />
            <span className="truncate">{nom}</span>
          </h4>
          <button onClick={fermer} aria-label={t.fermer} className="flex-shrink-0 text-dj-texte-muet transition-colors hover:text-dj-texte">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dj-texte-muet">
          <span className="rounded-full border border-dj-bordure px-2 py-0.5">
            {skill.source === "github" ? t.sourceGithub : t.sourceClassinus}
          </span>
          {(apercu?.auteur || skill.auteur) && <span>{t.par((apercu?.auteur || skill.auteur) as string)}</span>}
          {(apercu?.etoiles ?? skill.etoiles) !== undefined && (
            <span className="inline-flex items-center gap-1">
              <Star size={12} aria-hidden />
              {t.etoiles((apercu?.etoiles ?? skill.etoiles) as number)}
            </span>
          )}
          {apercu?.licence && <span>{t.licence} : {apercu.licence}</span>}
          {apercu?.lien && (
            <a href={apercu.lien} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 transition-colors hover:text-dj-texte">
              {t.voirSurGithub}
              <ExternalLink size={12} aria-hidden />
            </a>
          )}
        </div>

        {skill.source === "github" && (
          <div className="flex gap-2 rounded-xl border border-dj-bordure bg-dj-surface-haute px-3 py-2 text-xs text-dj-texte">
            <TriangleAlert size={14} className="mt-0.5 flex-shrink-0" aria-hidden />
            <div className="min-w-0 break-words">
              <p>{t.inconnu}</p>
              {apercu && apercu.scripts.length > 0 && <p className="mt-1">{t.scripts(apercu.scripts.slice(0, 6).join(", "))}</p>}
            </div>
          </div>
        )}

        <div className="min-h-[8rem] flex-1 overflow-y-auto rounded-xl border border-dj-bordure bg-dj-surface-haute px-4 py-3">
          {erreurApercu ? (
            <p className="text-sm text-[var(--dj-erreur)]">{erreurApercu}</p>
          ) : !apercu ? (
            <div className="flex h-full items-center justify-center py-8 text-dj-texte-muet">
              <Loader2 size={20} className="animate-spin" aria-hidden />
            </div>
          ) : (
            <div className="animate-dj-fade-in">
              <div className="dj-markdown break-words text-sm [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 last:[&_p]:mb-0 [&_hr]:my-3 [&_hr]:border-dj-bordure [&_pre]:overflow-x-auto [&_h1]:mb-2 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mb-1.5 [&_h3]:mt-2 [&_h3]:font-semibold">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[[rehypeSanitize, defaultSchema]]}
                  disallowedElements={["img"]}
                  components={{
                    a: ({ href, children }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                        {children}
                      </a>
                    ),
                  }}
                >
                  {extraireCorpsSkill(apercu.contenu || "")}
                </ReactMarkdown>
              </div>
              {apercu.fichiers.length > 1 && (
                <div className="mt-3 border-t border-dj-bordure pt-2">
                  <p className="mb-1 text-xs font-semibold text-dj-texte-muet">{t.fichiers}</p>
                  <ul className="space-y-0.5 text-xs text-dj-texte-muet">
                    {apercu.fichiers.slice(0, 30).map((f) => (
                      <li key={f.chemin} className="break-all">{f.chemin}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {erreurAjout && <p className="text-xs text-[var(--dj-erreur)]">{erreurAjout}</p>}
        {ajout === "fait" && <p className="animate-dj-fade-in text-xs text-dj-texte-muet">{t.reussi(nom)}</p>}
        {ignores.length > 0 && <p className="animate-dj-fade-in break-words text-xs text-dj-texte-muet">{t.ignores(ignores.slice(0, 6).join(", "))}</p>}

        <div className="flex items-center justify-end gap-2 pb-[env(safe-area-inset-bottom,0px)]">
          <button
            onClick={fermer}
            className="rounded-full border border-dj-bordure px-4 py-2 text-sm text-dj-texte transition-colors hover:bg-dj-surface-haute"
          >
            {t.fermer}
          </button>
          <button
            onClick={ajouter}
            disabled={!apercu || ajout !== "non"}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 disabled:cursor-default ${
              termine ? "border border-dj-bordure text-dj-texte" : "bg-dj-accent-1 text-[#1A0D02] enabled:hover:opacity-90 disabled:opacity-50"
            }`}
          >
            {ajout === "encours" ? <Loader2 size={14} className="animate-spin" aria-hidden /> : termine ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
            {ajout === "encours" ? t.ajoutEnCours : ajout === "fait" ? t.ajoute : ajout === "deja" ? t.dejaAjoute : t.ajouter}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
