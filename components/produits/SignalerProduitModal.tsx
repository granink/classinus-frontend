"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";
import { creerSignalement } from "@/lib/api";
import { messageErreur } from "@/lib/erreurs";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";
import { CaseACocher } from "@/components/CaseACocher";
import { CLASSE_BOUTON_PRIMAIRE } from "@/components/produits/champsProduit";

// Signalement d'un produit public (28/11/2026). Un produit est publié tout de suite, sans validation : ce
// formulaire est le moyen de faire retirer un contenu trompeur, dangereux ou qui n'a pas sa place ici.
// Accessible sans compte (comme SignalerContenuModal) ; un administrateur traite ensuite le signalement.
// 29/11/2026 : la même fenêtre sert à signaler un commentaire du produit (prop `commentaire`) : le signalement part
// alors avec le type "commentaire_produit" et l'identifiant du commentaire, et la fenêtre en cite un extrait.
// 30/11/2026 : elle sert aussi à signaler un article (prop `article`) : le signalement part avec le type "article_public"
// et l'identifiant de l'article, `nomProduit` porte alors le titre de l'article.
export function SignalerProduitModal({ produitId, nomProduit, adressePage, commentaire, article, onFermer }: {
  produitId: string;
  nomProduit: string;
  adressePage: string;
  commentaire?: { id: string; extrait: string };
  article?: { id: string };
  onFermer: () => void;
}) {
  const [motif, setMotif] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [declaration, setDeclaration] = useState(false);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const { enSortie, demarrerFermeture } = useFermetureAnimee();
  const fermer = () => demarrerFermeture(onFermer);
  const pret = motif.trim() && nom.trim() && email.trim() && declaration;

  async function envoyer() {
    if (!pret) return;
    setEnvoiEnCours(true);
    setErreur(null);
    try {
      await creerSignalement({
        type_signalement: article ? "article_public" : commentaire ? "commentaire_produit" : "produit_public",
        ...(article ? { article_public_id: article.id } : { produit_public_id: produitId }),
        ...(commentaire ? { commentaire_id: commentaire.id } : {}),
        lien_document: commentaire ? `${adressePage}#commentaire-${commentaire.id}` : adressePage,
        motif: motif.trim(),
        plaignant_nom: nom.trim(),
        plaignant_email: email.trim(),
        declaration_honneur: declaration,
      });
      setEnvoye(true);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnvoiEnCours(false);
    }
  }

  const classeChamp = "rounded-cgpt-bouton border border-dj-bordure bg-dj-surface-haute px-3 py-2 text-sm text-dj-texte outline-none focus:border-dj-bordure-forte";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 pb-[var(--dj-barre-onglets-web,0px)] backdrop-blur-sm sm:items-center sm:p-6 sm:pb-6 ${
        enSortie ? "opacity-0 transition-opacity duration-150 ease-in" : "animate-dj-fade-in-rapide"
      }`}
      onClick={fermer}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`flex max-h-[85vh] w-full flex-col gap-3 overflow-y-auto rounded-t-2xl border border-dj-bordure bg-dj-surface p-5 shadow-[0_8px_40px_rgba(0,0,0,0.45)] sm:max-w-md sm:rounded-cgpt-carte ${
          enSortie ? "animate-cgpt-sortie-modal" : "animate-cgpt-entree-modal"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-dj-texte">
            <Flag size={15} aria-hidden /> {commentaire ? "Signaler ce commentaire" : article ? "Signaler cet article" : "Signaler ce produit"}
          </h4>
          <button type="button" onClick={fermer} aria-label="Fermer" className="text-dj-texte-muet hover:text-dj-texte">
            <X size={16} aria-hidden />
          </button>
        </div>

        {envoye ? (
          <p className="text-sm text-dj-texte">Signalement envoyé. Un administrateur va l&apos;examiner.</p>
        ) : (
          <>
            <p className="text-xs text-dj-texte-muet">
              Concerne : <span className="text-dj-texte">{commentaire ? commentaire.extrait : nomProduit}</span>
            </p>
            <label className="flex flex-col gap-1 text-xs text-dj-texte-muet">
              Motif du signalement
              <textarea
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                rows={3}
                placeholder={commentaire ? "Explique ce qui pose problème (insulte, spam, propos trompeurs...)" : article ? "Explique ce qui pose problème (trompeur, dangereux, copie d'un autre texte...)" : "Explique ce qui pose problème (trompeur, dangereux, copie d'un autre produit...)"}
                className={classeChamp}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-dj-texte-muet">
              Ton nom
              <input value={nom} onChange={(e) => setNom(e.target.value)} className={classeChamp} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-dj-texte-muet">
              Ton email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={classeChamp} />
            </label>
            <label className="flex items-start gap-2 text-xs text-dj-texte-muet">
              <CaseACocher checked={declaration} onChange={setDeclaration} className="mt-0.5" />
              Je déclare que les informations fournies sont exactes.
            </label>
            {erreur ? <p className="text-sm text-[var(--dj-erreur)]">{erreur}</p> : null}
            <button
              type="button"
              disabled={envoiEnCours || !pret}
              onClick={envoyer}
              className={CLASSE_BOUTON_PRIMAIRE}
            >
              {envoiEnCours ? "Envoi..." : "Envoyer le signalement"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
