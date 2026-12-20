"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, Lock, HelpCircle, Info, Trash2, Download, Smartphone, Accessibility, LogOut, Eraser, type LucideIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { lireMonProfil, supprimerMonCompte, exporterMesDonnees, appelerApi } from "@/lib/api";
import { clesRequetes } from "@/lib/clesRequetes";
import { MOT_CONFIRMATION_OUBLI } from "@/lib/confirmationOubliMemoire";
import { messageErreur, ErreurApi } from "@/lib/erreurs";
import { Skeleton } from "./Skeleton";
import { CTACompteRequis } from "./CTACompteRequis";
import { ROUTES_PARAMETRES } from "@/lib/routesParametres";
import { LIGNE_TRAIT_ICONE_18, TRAIT_ICONE_SECTION } from "@/lib/styleLignes";
import { useSurAppliPc } from "@/lib/useSurAppliPc";
import { MASQUAGE } from "@/lib/sectionsMasquees";
import { MiseAJourCarte } from "@/components/MiseAJourCarte";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { ConfirmationModale } from "@/components/ConfirmationModale";

// 19/09/2026, demande Bourama : Paramètres fonctionne maintenant comme
// Personnaliser Classinus/Bibliothèque/Bureau/Concentration -- cette page
// d'accueil ne garde que ce qui n'est PAS une vraie page fille : la carte
// de profil (résumé, l'écran complet est /parametres/profil) et les 3
// actions (Exporter mes données, Se déconnecter, Supprimer mon compte),
// qui exécutent quelque chose plutôt que d'afficher un contenu. Les 7
// autres lignes viennent de lib/sectionsParametres.tsx et sont de vraies
// adresses (Link), plus des boutons qui changeaient juste `vue` en
// interne (ancien composant EspaceParametres.tsx, supprimé).
//
// Pas de ListeSections.tsx générique ici : cette page mélange des lignes
// de navigation avec une ligne de profil différente et des lignes
// d'action. LigneLien/LigneAction ci-dessous ont le même visuel que
// ListeSections.tsx : lignes à nu, sans carte ni flèche, séparées par un
// trait qui commence après l'icône (voir lib/styleLignes.ts).
//
// La page ne passe plus par un écran de chargement : toutes ses lignes sont
// fixes et s'affichent tout de suite, seule la ligne de profil attend sa
// donnée et montre son propre squelette.

type ProfilMoi = {
  user_id: string;
  nom_affiche: string;
  bio: string;
  avatar_url: string | null;
};

// `enferme` : un groupe de plusieurs lignes est enfermé dans un cadre arrondi,
// ses lignes gardent leur trait de séparation. Une ligne seule reste à nu.
function Liste({ children, enferme = false }: { children: React.ReactNode; enferme?: boolean }) {
  return (
    <div className={enferme ? "flex flex-col overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface" : "flex flex-col"}>
      {children}
    </div>
  );
}

function LigneLien({ icone: Icone, titre, sousTitre, href }: { icone: LucideIcon; titre: string; sousTitre?: string; href: string }) {
  return (
    <Link
      href={href}
      className={`flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-dj-surface-haute ${LIGNE_TRAIT_ICONE_18}`}
    >
      <Icone size={18} strokeWidth={TRAIT_ICONE_SECTION} className="flex-shrink-0 text-dj-texte-muet" />
      <div className="flex-1 overflow-hidden">
        <div className="truncate text-sm font-semibold text-dj-texte">{titre}</div>
        {sousTitre && <div className="truncate text-xs text-dj-texte-muet">{sousTitre}</div>}
      </div>
    </Link>
  );
}

function LigneAction({
  icone: Icone,
  titre,
  sousTitre,
  onClick,
  danger = false,
}: {
  icone: LucideIcon;
  titre: string;
  sousTitre?: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-dj-surface-haute ${LIGNE_TRAIT_ICONE_18}`}
    >
      <Icone
        size={18}
        strokeWidth={TRAIT_ICONE_SECTION}
        className={danger ? "flex-shrink-0 text-[var(--dj-erreur)]" : "flex-shrink-0 text-dj-texte-muet"}
      />
      <div className="flex-1 overflow-hidden">
        <div className={`truncate text-sm font-semibold ${danger ? "text-[var(--dj-erreur)]" : "text-dj-texte"}`}>{titre}</div>
        {sousTitre && <div className="truncate text-xs text-dj-texte-muet">{sousTitre}</div>}
      </div>
    </button>
  );
}

// 20/12/2026, demande de Bourama : les quatre actions sensibles passent par ConfirmationModale
// (plus de fenêtres du navigateur). L'export et la déconnexion demandent une confirmation ; l'effacement
// de la mémoire et la suppression du compte en demandent deux (la question, puis la saisie d'un mot).
type Confirmation = "export" | "deconnexion" | "memoire" | "compte";

const MOT_CONFIRMATION_SUPPRESSION = "SUPPRIMER";

function ParametresAccueilContenu() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const surAppliPc = useSurAppliPc();
  const [chargement, setChargement] = useState(true);
  const [sansCompte, setSansCompte] = useState(false);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [profil, setProfil] = useState<ProfilMoi | null>(null);

  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [messageMemoire, setMessageMemoire] = useState<string | null>(null);

  useEffect(() => {
    lireMonProfil()
      .then((p: ProfilMoi) => setProfil(p))
      .catch((e) => {
        if (e instanceof ErreurApi && e.statusCode === 401) {
          setSansCompte(true);
        } else {
          setErreurChargement(messageErreur(e));
        }
      })
      .finally(() => setChargement(false));
  }, []);

  // Les actions lèvent l'erreur : ConfirmationModale l'affiche dans la fenêtre, qui reste ouverte.
  async function lancerExport() {
    await exporterMesDonnees();
  }

  async function seDeconnecter() {
    await supabase.auth.signOut();
    // 14/10/2026 : navigation interne au lieu d'un rechargement complet,
    // qui affichait le chat sous l'adresse /connexion dans l'appli PC
    // (voir seDeconnecter dans AppSidebar.tsx). Cache vidé comme là bas.
    queryClient.clear();
    router.push("/connexion");
  }

  async function effacerMemoire() {
    setMessageMemoire(null);
    await appelerApi("/api/memoire-eleve", { method: "DELETE" });
    queryClient.invalidateQueries({ queryKey: clesRequetes.memoire });
    setMessageMemoire("Mémoire effacée.");
  }

  async function supprimerCompte() {
    await supprimerMonCompte();
    await supabase.auth.signOut();
    router.push("/");
  }

  function fenetreConfirmation() {
    const fermer = () => setConfirmation(null);
    switch (confirmation) {
      case "export":
        return (
          <ConfirmationModale
            etapes={[
              {
                titre: "Exporter mes données",
                texte: "Télécharger une copie de toutes tes données Classinus ?",
                libelleConfirmer: "Télécharger",
              },
            ]}
            libelleEnCours="Export en cours…"
            onConfirmer={lancerExport}
            onFerme={fermer}
          />
        );
      case "deconnexion":
        return (
          <ConfirmationModale
            etapes={[
              { titre: "Se déconnecter", texte: "Se déconnecter de Classinus ?", libelleConfirmer: "Se déconnecter" },
            ]}
            libelleEnCours="Déconnexion…"
            onConfirmer={seDeconnecter}
            onFerme={fermer}
          />
        );
      case "memoire":
        return (
          <ConfirmationModale
            danger
            etapes={[
              {
                titre: "Effacer toute ma mémoire",
                texte: "Effacer toute ta mémoire ? Classinus oubliera tout ce qu'il a retenu de toi.",
                libelleConfirmer: "Continuer",
              },
              {
                titre: "Dernière confirmation",
                texte: "Tous les fichiers de ta mémoire seront effacés. Cette action est définitive.",
                invite: `Tape ${MOT_CONFIRMATION_OUBLI} pour confirmer.`,
                motAConfirmer: MOT_CONFIRMATION_OUBLI,
                libelleConfirmer: "Effacer ma mémoire",
              },
            ]}
            libelleEnCours="Effacement…"
            onConfirmer={effacerMemoire}
            onFerme={fermer}
          />
        );
      case "compte":
        return (
          <ConfirmationModale
            danger
            etapes={[
              {
                titre: "Supprimer mon compte",
                texte: "Supprimer définitivement ton compte Classinus ?",
                libelleConfirmer: "Continuer",
              },
              {
                titre: "Dernière confirmation",
                texte:
                  "Cette action est définitive : ton profil, tes IA, tes commentaires et tout ce qui t'appartient sur Classinus seront supprimés.",
                invite: `Tape ${MOT_CONFIRMATION_SUPPRESSION} pour confirmer.`,
                motAConfirmer: MOT_CONFIRMATION_SUPPRESSION,
                libelleConfirmer: "Supprimer mon compte",
              },
            ]}
            libelleEnCours="Suppression…"
            onConfirmer={supprimerCompte}
            onFerme={fermer}
          />
        );
      default:
        return null;
    }
  }

  if (sansCompte) {
    return <CTACompteRequis texte="Crée un compte pour gérer ton profil et tes préférences." />;
  }

  const libelleProfil = profil?.nom_affiche || "Mon compte";

  return (
    <div className="flex flex-col gap-4">
      {erreurChargement && <p className="px-4 text-sm text-[var(--dj-erreur)]">{erreurChargement}</p>}
      <Link
        href={ROUTES_PARAMETRES.profil}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-dj-surface-haute"
      >
        <span className="h-11 w-11 flex-shrink-0 overflow-hidden rounded-full border border-dj-bordure bg-dj-surface-haute">
          {chargement ? (
            <Skeleton className="h-full w-full rounded-full" />
          ) : profil?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- avatar_url vient de Supabase Storage
            <img src={profil.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-base font-bold text-dj-texte-muet">
              {libelleProfil.trim().charAt(0).toUpperCase()}
            </span>
          )}
        </span>
        <div className="flex-1 overflow-hidden">
          {chargement ? (
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-28 rounded" />
              <Skeleton className="h-2.5 w-20 rounded" />
            </div>
          ) : (
            <>
              <div className="truncate text-sm font-semibold text-dj-texte">{libelleProfil}</div>
              <div className="truncate text-xs text-dj-texte-muet">Photo, nom, bio</div>
            </>
          )}
        </div>
      </Link>

      <Liste enferme>
        <LigneLien icone={SlidersHorizontal} titre="Préférences" href={ROUTES_PARAMETRES.preferences} />
        <LigneLien icone={Lock} titre="Confidentialité et sécurité" href={ROUTES_PARAMETRES.confidentialite} />
        <LigneLien icone={HelpCircle} titre="Aide et support" href={ROUTES_PARAMETRES.aide} />
        <LigneLien icone={Info} titre="À propos" href={ROUTES_PARAMETRES.aPropos} />
      </Liste>

      {/* Groupe "Capacités du téléphone" + Accessibilité (26/08/2026,
          décision Bourama, voir /areas/clovis.md) -- plugins natifs
          Capacitor sans écran jusqu'ici. Chaque carte/écran gère déjà son
          propre état "disponible seulement sur mobile" (usePluginNatif),
          donc rien à faire ici pour le web. Ces deux lignes sont retirées dans l'appli PC
          installée (20/10/2026, demande de Bourama), où ces plugins n'existent pas. */}
      {!surAppliPc && !(MASQUAGE.telephone && MASQUAGE.accessibilite) && (
        <Liste enferme>
          {!MASQUAGE.telephone && (
            <LigneLien icone={Smartphone} titre="Capacités du téléphone" sousTitre="Connecteurs, mise à jour, nom de l'appareil" href={ROUTES_PARAMETRES.capacitesTelephone} />
          )}
          {!MASQUAGE.accessibilite && <LigneLien icone={Accessibility} titre="Accessibilité" href={ROUTES_PARAMETRES.accessibilite} />}
        </Liste>
      )}

      {/* 28/11/2026, demande de Bourama : « Capacités du téléphone » est masquée, sa carte de
          mise à jour est posée directement ici, dans l'application du téléphone. */}
      {MASQUAGE.telephone && !surAppliPc && <MiseAJourCarte seulementDansLAppli />}

      <Liste enferme>
        <LigneAction
          icone={Download}
          titre="Exporter mes données"
          sousTitre="Télécharger une copie de tout ce que Classinus sait sur toi"
          onClick={() => setConfirmation("export")}
        />
        <LigneAction icone={LogOut} titre="Se déconnecter" onClick={() => setConfirmation("deconnexion")} />
      </Liste>

      {/* Zone sensible (20/12/2026) : les deux actions définitives sont à part, en bas, sous leur propre titre,
          loin des lignes du quotidien. La déconnexion n'en fait pas partie : elle ne détruit rien. */}
      <div className="mt-4 flex flex-col gap-2">
        <div className="px-1">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--dj-erreur)]">Zone sensible</h3>
          <p className="mt-0.5 text-xs text-dj-texte-muet">Ces actions sont définitives.</p>
        </div>
        <Liste enferme>
          <LigneAction
            icone={Eraser}
            titre="Effacer toute ma mémoire"
            sousTitre="Classinus oublie tout ce qu'il a retenu de toi"
            onClick={() => setConfirmation("memoire")}
            danger
          />
          <LigneAction
            icone={Trash2}
            titre="Supprimer mon compte"
            sousTitre="Supprime ton profil, tes IA et tout ce qui t'appartient sur Classinus"
            onClick={() => setConfirmation("compte")}
            danger
          />
        </Liste>
        {messageMemoire && <p className="animate-dj-fade-in-rapide px-1 text-sm text-dj-texte-muet">{messageMemoire}</p>}
      </div>

      {fenetreConfirmation()}
    </div>
  );
}

// Réservé aux comptes (15/12/2026, demande de Bourama : toute la page masquée pour un visiteur) : sans
// session, le contenu n'est pas monté, donc aucune requête refusée et aucune action (export, effacement
// de la mémoire, déconnexion, suppression de compte) n'apparaît.
export function ParametresAccueil() {
  return (
    <ReserveAuxComptes>
      <ParametresAccueilContenu />
    </ReserveAuxComptes>
  );
}
