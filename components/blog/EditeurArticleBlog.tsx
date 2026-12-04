"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Trash2 } from "lucide-react";
import {
  creerArticleBlogAdmin,
  envoyerCouvertureBlogAdmin,
  lireArticleBlogAdmin,
  modifierArticleBlogAdmin,
  type ArticleBlogComplet,
  type ArticleBlogEnvoye,
  type ArticleBlogResume,
  type StatutArticleBlog,
} from "@/lib/api";
import { messageErreur } from "@/lib/erreurs";
import { clesRequetes } from "@/lib/clesRequetes";
import { Bouton } from "../Bouton";
import { SelectPersonnalise } from "../SelectPersonnalise";
import { Skeleton } from "../Skeleton";
import { MarkdownArticle } from "./MarkdownArticle";

// Formulaire d'écriture d'un article du blog (03/12/2026, demande de Bourama). Les deux langues sont toujours
// enregistrées ensemble (règle : tout texte visible existe en français et en anglais). L'adresse (slug) se choisit
// à la création et ne change plus. Les couvertures partent dans R2 par le backend : l'article ne garde que leur adresse.
type Formulaire = {
  slug: string;
  statut: StatutArticleBlog;
  parent_id: string;
  ordre: string;
  publie_le: string;
  titre_fr: string;
  titre_en: string;
  resume_fr: string;
  resume_en: string;
  contenu_fr: string;
  contenu_en: string;
  image_couverture_url: string;
  image_couverture_sombre_url: string;
  image_couverture_alt_fr: string;
  image_couverture_alt_en: string;
};

const VIDE: Formulaire = {
  slug: "",
  statut: "brouillon",
  parent_id: "",
  ordre: "0",
  publie_le: "",
  titre_fr: "",
  titre_en: "",
  resume_fr: "",
  resume_en: "",
  contenu_fr: "",
  contenu_en: "",
  image_couverture_url: "",
  image_couverture_sombre_url: "",
  image_couverture_alt_fr: "",
  image_couverture_alt_en: "",
};

const MOTIF_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_LONGUEUR_MAX = 80;
const CHAMPS_TEXTE = ["titre_fr", "titre_en", "resume_fr", "resume_en", "contenu_fr", "contenu_en"] as const;

// Une date ISO devient la valeur d'un champ datetime-local (heure locale), et inversement.
function versChampDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const decale = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return decale.toISOString().slice(0, 16);
}

function depuisArticle(a: ArticleBlogComplet): Formulaire {
  return {
    slug: a.slug,
    statut: a.statut,
    parent_id: a.parent_id ?? "",
    ordre: String(a.ordre ?? 0),
    publie_le: versChampDate(a.publie_le),
    titre_fr: a.titre_fr,
    titre_en: a.titre_en,
    resume_fr: a.resume_fr,
    resume_en: a.resume_en,
    contenu_fr: a.contenu_fr,
    contenu_en: a.contenu_en,
    image_couverture_url: a.image_couverture_url ?? "",
    image_couverture_sombre_url: a.image_couverture_sombre_url ?? "",
    image_couverture_alt_fr: a.image_couverture_alt_fr ?? "",
    image_couverture_alt_en: a.image_couverture_alt_en ?? "",
  };
}

function versEnvoi(f: Formulaire, creation: boolean): ArticleBlogEnvoye {
  const envoi: ArticleBlogEnvoye = {
    statut: f.statut,
    parent_id: f.parent_id || null,
    ordre: Number.parseInt(f.ordre, 10) || 0,
    titre_fr: f.titre_fr,
    titre_en: f.titre_en,
    resume_fr: f.resume_fr,
    resume_en: f.resume_en,
    contenu_fr: f.contenu_fr,
    contenu_en: f.contenu_en,
    image_couverture_url: f.image_couverture_url || null,
    image_couverture_sombre_url: f.image_couverture_sombre_url || null,
    image_couverture_alt_fr: f.image_couverture_alt_fr || null,
    image_couverture_alt_en: f.image_couverture_alt_en || null,
  };
  if (creation) envoi.slug = f.slug.trim();
  // Une date vide n'est jamais envoyée : le backend pose la date du jour à la publication et garde une date déjà posée.
  if (f.publie_le) envoi.publie_le = new Date(f.publie_le).toISOString();
  return envoi;
}

function probleme(f: Formulaire, creation: boolean): string | null {
  if (creation && (!f.slug.trim() || f.slug.trim().length > SLUG_LONGUEUR_MAX || !MOTIF_SLUG.test(f.slug.trim()))) {
    return "L'adresse doit contenir des minuscules, des chiffres et des tirets.";
  }
  if (CHAMPS_TEXTE.some((champ) => !f[champ].trim())) {
    return "Remplis le titre, le résumé et le texte en français et en anglais.";
  }
  return null;
}

const CHAMP = "w-full rounded-lg border border-dj-bordure bg-dj-surface px-3 py-2 text-sm text-dj-texte outline-none transition-colors placeholder:text-dj-texte-muet focus:border-dj-bordure-forte disabled:opacity-60";

function Etiquette({ texte, aide, children }: { texte: string; aide?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-dj-texte">{texte}</span>
      {children}
      {aide ? <span className="text-xs text-dj-texte-muet">{aide}</span> : null}
    </label>
  );
}

export function EditeurArticleBlog({
  id,
  articles,
  onRetour,
}: {
  id: string | null;
  articles: ArticleBlogResume[];
  onRetour: () => void;
}) {
  const queryClient = useQueryClient();
  const [idCourant, setIdCourant] = useState<string | null>(id);
  const [form, setForm] = useState<Formulaire | null>(id ? null : VIDE);
  const [langue, setLangue] = useState<"fr" | "en">("fr");
  const [apercu, setApercu] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [modifie, setModifie] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const { data: article, error: erreurLecture } = useQuery({
    queryKey: clesRequetes.adminBlogArticle(id ?? "nouveau"),
    queryFn: () => lireArticleBlogAdmin(id as string),
    enabled: Boolean(id),
    staleTime: 0,
    retry: false,
  });

  useEffect(() => {
    if (article && form === null) setForm(depuisArticle(article));
  }, [article, form]);

  function changer<K extends keyof Formulaire>(cle: K, valeur: Formulaire[K]) {
    setForm((f) => (f ? { ...f, [cle]: valeur } : f));
    setModifie(true);
    setMessage(null);
  }

  async function enregistrer() {
    if (!form) return;
    const creation = idCourant === null;
    const refus = probleme(form, creation);
    if (refus) {
      setErreur(refus);
      return;
    }
    setEnregistrement(true);
    setErreur(null);
    setMessage(null);
    try {
      const sauve = creation
        ? await creerArticleBlogAdmin(versEnvoi(form, true))
        : await modifierArticleBlogAdmin(idCourant as string, versEnvoi(form, false));
      queryClient.setQueryData(clesRequetes.adminBlogArticle(sauve.id), sauve);
      queryClient.invalidateQueries({ queryKey: clesRequetes.adminBlog });
      setIdCourant(sauve.id);
      setForm(depuisArticle(sauve));
      setModifie(false);
      setMessage("Enregistré.");
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnregistrement(false);
    }
  }

  const dossiers = articles.filter((a) => !a.parent_id && a.id !== idCourant);
  const creation = idCourant === null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onRetour}
          className="flex items-center gap-1.5 text-sm text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          <ArrowLeft size={14} /> Retour à la liste
        </button>
        {form?.statut === "publie" && idCourant ? (
          <Link href={`/blog/${form.slug}`} target="_blank" className="text-sm text-dj-texte-muet underline underline-offset-2 transition-colors hover:text-dj-texte">
            Voir l&apos;article
          </Link>
        ) : null}
      </div>

      {erreurLecture ? <p className="text-sm text-[var(--dj-erreur)]">{messageErreur(erreurLecture)}</p> : null}

      {form === null && !erreurLecture ? (
        <div className="flex flex-col gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" style={{ animationDelay: `${i * 100}ms` }} />
          ))}
        </div>
      ) : null}

      {form ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Etiquette texte="Adresse de l'article" aide={creation ? "Choisie une fois : elle ne change plus après la création." : "Elle ne change plus."}>
              <input
                value={form.slug}
                disabled={!creation}
                onChange={(e) => changer("slug", e.target.value)}
                placeholder="mon-article"
                autoCapitalize="none"
                spellCheck={false}
                className={CHAMP}
              />
            </Etiquette>
            <Etiquette texte="Statut">
              <SelectPersonnalise
                valeur={form.statut}
                onChange={(valeur) => changer("statut", valeur as StatutArticleBlog)}
                options={[
                  { id: "brouillon", label: "Brouillon" },
                  { id: "publie", label: "Publié" },
                ]}
              />
            </Etiquette>
            <Etiquette texte="Dossier" aide="Un sous-article se range sous un article principal.">
              <SelectPersonnalise
                valeur={form.parent_id}
                onChange={(valeur) => changer("parent_id", valeur)}
                options={[{ id: "", label: "Aucun (article principal)" }, ...dossiers.map((d) => ({ id: d.id, label: d.titre_fr }))]}
              />
            </Etiquette>
            <Etiquette texte="Ordre dans le dossier">
              <input type="number" min={0} value={form.ordre} onChange={(e) => changer("ordre", e.target.value)} className={CHAMP} />
            </Etiquette>
            <Etiquette texte="Date de publication" aide="Laisse vide pour publier avec la date du jour.">
              <input type="datetime-local" value={form.publie_le} onChange={(e) => changer("publie_le", e.target.value)} className={CHAMP} />
            </Etiquette>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ChampCouverture
              libelle="Couverture claire"
              url={form.image_couverture_url}
              onChange={(url) => changer("image_couverture_url", url)}
              onErreur={setErreur}
            />
            <ChampCouverture
              libelle="Couverture sombre"
              url={form.image_couverture_sombre_url}
              onChange={(url) => changer("image_couverture_sombre_url", url)}
              onErreur={setErreur}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-dj-bordure pb-2">
            <div className="flex gap-1" role="tablist" aria-label="Langue du texte">
              {(["fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={langue === l}
                  onClick={() => setLangue(l)}
                  className={`rounded-cgpt-bouton px-3 py-1.5 text-xs transition-colors ${
                    langue === l ? "bg-dj-surface-haute font-medium text-dj-texte" : "text-dj-texte-muet hover:text-dj-texte"
                  }`}
                >
                  {l === "fr" ? "Français" : "English"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setApercu((v) => !v)}
              className="rounded-cgpt-bouton px-3 py-1.5 text-xs text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
            >
              {apercu ? "Écriture" : "Aperçu"}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <Etiquette texte="Titre">
              <input value={form[`titre_${langue}`]} onChange={(e) => changer(`titre_${langue}`, e.target.value)} className={CHAMP} />
            </Etiquette>
            <Etiquette texte="Résumé">
              <textarea value={form[`resume_${langue}`]} onChange={(e) => changer(`resume_${langue}`, e.target.value)} rows={3} className={`${CHAMP} resize-y`} />
            </Etiquette>
            <Etiquette texte="Description de l'image (texte alternatif)">
              <input value={form[`image_couverture_alt_${langue}`]} onChange={(e) => changer(`image_couverture_alt_${langue}`, e.target.value)} className={CHAMP} />
            </Etiquette>
            {apercu ? (
              <div className="rounded-xl border border-dj-bordure bg-dj-surface px-5 py-4">
                <MarkdownArticle markdownFr={form[`contenu_${langue}`]} markdownEn={form[`contenu_${langue}`]} />
              </div>
            ) : (
              <Etiquette texte="Texte en markdown">
                <textarea
                  value={form[`contenu_${langue}`]}
                  onChange={(e) => changer(`contenu_${langue}`, e.target.value)}
                  rows={18}
                  spellCheck={false}
                  className={`${CHAMP} resize-y font-mono text-xs leading-relaxed`}
                />
              </Etiquette>
            )}
          </div>

          {erreur ? <p className="text-sm text-[var(--dj-erreur)]">{erreur}</p> : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            {message ? <span className="text-sm text-dj-texte-muet">{message}</span> : null}
            {modifie && !message ? <span className="text-xs text-dj-texte-muet">Modifications non enregistrées</span> : null}
            <Bouton onClick={enregistrer} disabled={enregistrement} className="!px-5 !py-2.5">
              {enregistrement ? "Enregistrement..." : "Enregistrer"}
            </Bouton>
          </div>
        </>
      ) : null}
    </div>
  );
}

function ChampCouverture({
  libelle,
  url,
  onChange,
  onErreur,
}: {
  libelle: string;
  url: string;
  onChange: (url: string) => void;
  onErreur: (message: string | null) => void;
}) {
  const entree = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(fichier: File | undefined) {
    if (!fichier) return;
    setEnvoi(true);
    onErreur(null);
    try {
      const { url: adresse } = await envoyerCouvertureBlogAdmin(fichier);
      onChange(adresse);
    } catch (e) {
      onErreur(messageErreur(e));
    } finally {
      setEnvoi(false);
      if (entree.current) entree.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-dj-texte">{libelle}</span>
      <div className="flex aspect-[1200/630] w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-dj-bordure bg-dj-surface">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-dj-texte-muet">Aucune image</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={envoi}
          onClick={() => entree.current?.click()}
          className="flex items-center gap-1.5 rounded-cgpt-bouton border border-dj-bordure px-3 py-1.5 text-xs text-dj-texte transition-colors hover:bg-dj-surface-haute disabled:opacity-50"
        >
          <ImagePlus size={13} /> {envoi ? "Envoi en cours..." : url ? "Changer l'image" : "Ajouter une image"}
        </button>
        {url && !envoi ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="flex items-center gap-1.5 rounded-cgpt-bouton px-3 py-1.5 text-xs text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
          >
            <Trash2 size={13} /> Retirer
          </button>
        ) : null}
        <input ref={entree} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => envoyer(e.target.files?.[0])} />
      </div>
    </div>
  );
}
