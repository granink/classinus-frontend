"use client";

import { useEffect, useState } from "react";
import { ChampMotDePasse } from "./ChampMotDePasse";
import { Skeleton } from "./Skeleton";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { connecter } from "@/lib/authFallback";
import { messageErreurAuthentification } from "@/lib/erreurs";
import { LONGUEUR_MINI_MOT_DE_PASSE } from "@/lib/reinitialisationMotDePasse";
import { supabase } from "@/lib/supabase";

// 19/09/2026, demande Bourama : ancien écran "confidentialite" d'EspaceParametres.tsx.
//
// 20/12/2026, demande de Bourama : le changement de mot de passe demande maintenant le mot de passe actuel
// (vérifié par une connexion avec les identifiants du compte), applique la longueur minimale partagée avec la
// réinitialisation (lib/reinitialisationMotDePasse.ts) et n'affiche plus jamais le texte brut de Supabase.
// Un compte qui se connecte seulement avec Google n'a pas de mot de passe actuel : le champ n'est pas demandé.

type Identifiant = { email: string } | { phone: string };

function ParametresConfidentialiteContenu() {
  const [chargement, setChargement] = useState(true);
  const [identifiant, setIdentifiant] = useState<Identifiant | null>(null);
  const [aMotDePasse, setAMotDePasse] = useState(true);

  const [motDePasseActuel, setMotDePasseActuel] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
  const [enregistrementMotDePasse, setEnregistrementMotDePasse] = useState(false);
  const [messageMotDePasse, setMessageMotDePasse] = useState<string | null>(null);
  const [erreurMotDePasse, setErreurMotDePasse] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth
      .getUser()
      .then(({ data }) => {
        const utilisateur = data.user;
        if (!utilisateur) return;
        const meta = (utilisateur.app_metadata ?? {}) as { providers?: unknown; provider?: unknown };
        const fournisseurs: string[] = Array.isArray(meta.providers)
          ? meta.providers.filter((f): f is string => typeof f === "string")
          : typeof meta.provider === "string"
            ? [meta.provider]
            : [];
        // Liste vide : on ne sait pas, on demande le mot de passe actuel par prudence.
        setAMotDePasse(fournisseurs.length === 0 || fournisseurs.some((f) => f === "email" || f === "phone"));
        if (utilisateur.email) setIdentifiant({ email: utilisateur.email });
        else if (utilisateur.phone) setIdentifiant({ phone: utilisateur.phone });
      })
      .catch(() => {
        // Silencieux : sans l'identité du compte, le mot de passe actuel ne peut pas être vérifié ici.
      })
      .finally(() => setChargement(false));
  }, []);

  const verifierActuel = aMotDePasse && identifiant !== null;

  async function changerMotDePasse(e: React.FormEvent) {
    e.preventDefault();
    setErreurMotDePasse(null);
    setMessageMotDePasse(null);
    if (motDePasse.length < LONGUEUR_MINI_MOT_DE_PASSE) {
      setErreurMotDePasse(`Le mot de passe doit faire au moins ${LONGUEUR_MINI_MOT_DE_PASSE} caractères.`);
      return;
    }
    if (motDePasse !== confirmationMotDePasse) {
      setErreurMotDePasse("Les deux mots de passe ne correspondent pas.");
      return;
    }
    if (verifierActuel && motDePasse === motDePasseActuel) {
      setErreurMotDePasse("Le nouveau mot de passe doit être différent de l'actuel.");
      return;
    }
    setEnregistrementMotDePasse(true);
    try {
      if (verifierActuel && identifiant) {
        const verification = await connecter({ ...identifiant, password: motDePasseActuel });
        if (verification.error) {
          const identifiantsRefuses =
            verification.error.code === "invalid_credentials" || /invalid login credentials/i.test(verification.error.message);
          setErreurMotDePasse(
            identifiantsRefuses
              ? "Le mot de passe actuel est incorrect."
              : messageErreurAuthentification(verification.error, "changement")
          );
          return;
        }
      }
      const { error } = await supabase.auth.updateUser({ password: motDePasse });
      if (error) throw error;
      setMessageMotDePasse("Mot de passe mis à jour.");
      setMotDePasseActuel("");
      setMotDePasse("");
      setConfirmationMotDePasse("");
    } catch (e) {
      setErreurMotDePasse(messageErreurAuthentification(e, "changement"));
    } finally {
      setEnregistrementMotDePasse(false);
    }
  }

  if (chargement) {
    return (
      <div className="flex flex-col gap-3 rounded-cgpt-carte border border-dj-bordure bg-dj-surface p-4" aria-hidden>
        <Skeleton className="h-4 w-56 rounded" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-32 rounded" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
        <Skeleton className="h-9 w-48 rounded-cgpt-bouton" />
      </div>
    );
  }

  return (
    <form onSubmit={changerMotDePasse} className="flex flex-col gap-3 rounded-cgpt-carte border border-dj-bordure bg-dj-surface p-4">
      <p className="text-sm text-dj-texte-muet">Change le mot de passe de ton compte.</p>
      {verifierActuel ? (
        <ChampMotDePasse
          id="mdp-actuel"
          label="Mot de passe actuel"
          value={motDePasseActuel}
          onChange={setMotDePasseActuel}
          autoComplete="current-password"
        />
      ) : (
        !aMotDePasse && (
          <p className="text-xs text-dj-texte-muet">Ton compte se connecte avec Google : aucun mot de passe actuel n&apos;est demandé.</p>
        )
      )}
      <ChampMotDePasse
        id="nouveau-mdp"
        label="Nouveau mot de passe"
        value={motDePasse}
        onChange={setMotDePasse}
        autoComplete="new-password"
      />
      <ChampMotDePasse
        id="confirmation-mdp"
        label="Confirme le mot de passe"
        value={confirmationMotDePasse}
        onChange={setConfirmationMotDePasse}
        autoComplete="new-password"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={enregistrementMotDePasse || !motDePasse}
          className="self-start rounded-cgpt-bouton bg-dj-accent-1 px-5 py-2 text-sm font-bold text-[#1A0D02] transition-colors hover:bg-dj-accent-2 disabled:opacity-50"
        >
          {enregistrementMotDePasse ? "Mise à jour…" : "Mettre à jour le mot de passe"}
        </button>
        {messageMotDePasse && <span className="animate-dj-fade-in-rapide text-sm text-dj-texte-muet">{messageMotDePasse}</span>}
      </div>
      {erreurMotDePasse && (
        <p role="alert" className="animate-dj-fade-in-rapide text-sm text-[var(--dj-erreur)]">
          {erreurMotDePasse}
        </p>
      )}
    </form>
  );
}

export function ParametresConfidentialite() {
  return (
    <ReserveAuxComptes>
      <ParametresConfidentialiteContenu />
    </ReserveAuxComptes>
  );
}
