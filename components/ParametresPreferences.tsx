"use client";

import { useEffect, useContext, useState } from "react";
import { Monitor, Sun, Moon } from "lucide-react";
import { lireMonProfil, enregistrerMonProfil } from "@/lib/api";
import { messageErreur, ErreurApi } from "@/lib/erreurs";
import { useTheme, type ChoixTheme } from "@/lib/useTheme";
import { ParametresPreferencesSkeleton } from "./ParametresPreferencesSkeleton";
import { CTACompteRequis } from "./CTACompteRequis";
import { ContexteStatutUtilisateur } from "@/lib/contexteStatutUtilisateur";
import { LANGUES_TRADUCTION_ERREURS } from "@/lib/languesTraductionErreurs";
import { useLocale } from "@/lib/i18n/useLocale";
import type { Locale } from "@/lib/i18n/locale";
import { SelectPersonnalise } from "./SelectPersonnalise";
import { ecrireOuvertureAuto, useOuvertureAuto } from "@/lib/lecteurLateral";
import { useMasquage } from "@/lib/useMasquage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { Interrupteur } from "@/components/Interrupteur";
import { RetourEtat, useRetourEtat } from "@/components/RetourEtat";

// 19/09/2026, demande Bourama : ancien écran "preferences" d'EspaceParametres.tsx.
const ORDRE_THEME: ChoixTheme[] = ["systeme", "clair", "sombre"];
const ICONES_THEME = { systeme: Monitor, clair: Sun, sombre: Moon };
const LIBELLES_THEME = { systeme: "Système", clair: "Clair", sombre: "Sombre" };

function ParametresPreferencesContenu() {
  const { choix: choixTheme, changerTheme } = useTheme();
  // 26/09/2026, demande Bourama (2e retour) : ne plus rappeler l'API ici.
  // Le statut est lu une seule fois par session d'appli dans AppShell.tsx, partagé
  // via ce contexte (voir lib/contexteStatutUtilisateur.tsx). null =
  // jamais répondu, traité comme "prof" pour l'affichage du switch (même
  // valeur par défaut que côté Bureau).
  const {
    estProfesseur: estProfesseurContexte,
    definirEstProfesseur,
    langueCibleErreurs,
    traductionAutoErreurs,
    definirLangueCibleErreurs,
    definirTraductionAutoErreurs,
    definirLangueInterface,
    modePedagogiqueActif,
    definirModePedagogiqueActif,
  } = useContext(ContexteStatutUtilisateur);
  // 02/12/2026 : le réglage « Je suis prof » revient avec le Bureau, donc avec le Mode pédagogique.
  const masquage = useMasquage();
  const localeActive = useLocale();
  const estProfesseur = estProfesseurContexte ?? true;

  const [chargement, setChargement] = useState(true);
  const [sansCompte, setSansCompte] = useState(false);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [notifsActives, setNotifsActives] = useState(false);
  const retourNotifs = useRetourEtat();
  const [enregistrementNotifs, setEnregistrementNotifs] = useState(false);
  const retourProf = useRetourEtat();
  const [enregistrementProf, setEnregistrementProf] = useState(false);
  // 27/09/2026, chantier "traduction erreurs execution".
  const retourLangue = useRetourEtat();
  const [enregistrementLangue, setEnregistrementLangue] = useState(false);
  const retourLangueInterface = useRetourEtat();
  const retourAuto = useRetourEtat();
  const [enregistrementAuto, setEnregistrementAuto] = useState(false);
  const traductionAuto = traductionAutoErreurs ?? false;
  // 28/11/2026, demande Bourama : ouverture automatique du lecteur en fin de réponse.
  // Réglage de l'appareil (voir lib/lecteurLateral.ts), actif par défaut.
  const ouvertureAuto = useOuvertureAuto();
  const retourOuverture = useRetourEtat();
  // 02/12/2026, demande Bourama : Mode pédagogique, réglage personnel.
  const retourMode = useRetourEtat();
  const [enregistrementMode, setEnregistrementMode] = useState(false);

  useEffect(() => {
    lireMonProfil()
      .then((p: { notifications_proactives_actives: boolean }) => setNotifsActives(!!p.notifications_proactives_actives))
      .catch((e) => {
        if (e instanceof ErreurApi && e.statusCode === 401) {
          setSansCompte(true);
        } else {
          setErreurChargement(messageErreur(e));
        }
      })
      .finally(() => setChargement(false));
  }, []);

  async function basculerNotifs() {
    const nouvelleValeur = !notifsActives;
    setNotifsActives(nouvelleValeur);
    setEnregistrementNotifs(true);
    retourNotifs.effacer();
    try {
      await enregistrerMonProfil({ notifications_proactives_actives: nouvelleValeur });
      retourNotifs.afficher(nouvelleValeur ? "Relances activées." : "Relances désactivées.");
    } catch (e) {
      setNotifsActives(!nouvelleValeur);
      retourNotifs.afficherErreur(messageErreur(e));
    } finally {
      setEnregistrementNotifs(false);
    }
  }

  async function basculerProf() {
    const nouvelleValeur = !estProfesseur;
    setEnregistrementProf(true);
    retourProf.effacer();
    try {
      await definirEstProfesseur(nouvelleValeur);
      retourProf.afficher(nouvelleValeur ? "Sections prof affichées dans Bureau." : "Sections prof masquées dans Bureau.");
    } catch (e) {
      retourProf.afficherErreur(messageErreur(e));
    } finally {
      setEnregistrementProf(false);
    }
  }

  async function basculerModePedagogique() {
    const nouvelleValeur = !modePedagogiqueActif;
    setEnregistrementMode(true);
    retourMode.effacer();
    try {
      await definirModePedagogiqueActif(nouvelleValeur);
      retourMode.afficher(nouvelleValeur ? "Mode pédagogique activé." : "Mode pédagogique désactivé.");
    } catch (e) {
      retourMode.afficherErreur(messageErreur(e));
    } finally {
      setEnregistrementMode(false);
    }
  }

  function basculerOuvertureAuto() {
    const nouvelleValeur = !ouvertureAuto;
    ecrireOuvertureAuto(nouvelleValeur);
    retourOuverture.afficher(nouvelleValeur ? "Ouverture automatique activée." : "Ouverture automatique désactivée.");
  }

  async function choisirLangueCibleErreurs(langue: string) {
    setEnregistrementLangue(true);
    retourLangue.effacer();
    try {
      await definirLangueCibleErreurs(langue);
      retourLangue.afficher(`Erreurs traduites en ${langue.toLowerCase()}.`);
    } catch (e) {
      retourLangue.afficherErreur(messageErreur(e));
    } finally {
      setEnregistrementLangue(false);
    }
  }

  // 22/10/2026, demande Bourama : la langue de l'interface se règle ici (la
  // pastille FR/EN flottante est supprimée). Aligne aussi la langue des erreurs.
  async function choisirLangueInterface(id: string) {
    const locale: Locale = id === "en" ? "en" : "fr";
    retourLangueInterface.effacer();
    try {
      await definirLangueInterface(locale);
    } catch (e) {
      retourLangueInterface.afficherErreur(messageErreur(e));
    }
  }

  async function basculerTraductionAuto() {
    const nouvelleValeur = !traductionAuto;
    setEnregistrementAuto(true);
    retourAuto.effacer();
    try {
      await definirTraductionAutoErreurs(nouvelleValeur);
      retourAuto.afficher(nouvelleValeur ? "Traduction automatique activée." : "Traduction à la demande (bouton Traduire).");
    } catch (e) {
      retourAuto.afficherErreur(messageErreur(e));
    } finally {
      setEnregistrementAuto(false);
    }
  }

  if (sansCompte) {
    return <CTACompteRequis texte="Crée un compte pour gérer ton profil et tes préférences." />;
  }

  if (chargement) {
    return <ParametresPreferencesSkeleton avecProf={!masquage.bureau} />;
  }

  if (erreurChargement) {
    return <p className="text-sm text-[var(--dj-erreur)]">{erreurChargement}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-dj-texte">Thème</span>
        <div className="flex gap-2">
          {ORDRE_THEME.map((t) => {
            const Icone = ICONES_THEME[t];
            const actif = choixTheme === t;
            return (
              <button
                key={t}
                onClick={() => changerTheme(t)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  actif
                    ? "border-dj-bordure-forte bg-dj-surface-haute text-dj-texte"
                    : "border-dj-bordure text-dj-texte-muet hover:bg-dj-surface-haute"
                }`}
              >
                <Icone size={16} />
                {LIBELLES_THEME[t]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-dj-bordure pt-4">
        <span className="text-sm font-medium text-dj-texte">Langue de l'interface</span>
        <span className="text-xs text-dj-texte-muet">
          Langue des menus et des textes de Classinus. Tant que tu n'en as pas choisi une, c'est celle de ton navigateur ou de ton téléphone (anglais si c'est l'anglais, sinon français). Les erreurs de code sont traduites dans la même langue.
        </span>
        <div data-i18n-skip>
          <SelectPersonnalise
            options={[
              { id: "fr", label: "Français" },
              { id: "en", label: "English" },
            ]}
            valeur={localeActive}
            onChange={choisirLangueInterface}
          />
        </div>
        <RetourEtat retour={retourLangueInterface.retour} onFin={retourLangueInterface.effacer} />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-dj-bordure pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-dj-texte">Relances de Classinus</span>
          <span className="text-xs text-dj-texte-muet">
            Autorise Classinus à te relancer si tu es inactif, pour ne pas perdre le fil.
          </span>
        </div>
        <Interrupteur actif={notifsActives} onChange={basculerNotifs} titre="Relances de Classinus" enCours={enregistrementNotifs} />
      </div>
      <RetourEtat retour={retourNotifs.retour} onFin={retourNotifs.effacer} />

      <div className="flex items-center justify-between gap-4 border-t border-dj-bordure pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-dj-texte">Ouverture automatique du lecteur</span>
          <span className="text-xs text-dj-texte-muet">
            À la fin d'une réponse, ouvre à droite de Classinus le premier fichier qu'elle contient (document, code, note, image, audio ou vidéo). Ordinateur seulement, réglage propre à cet appareil.
          </span>
        </div>
        <Interrupteur actif={ouvertureAuto} onChange={basculerOuvertureAuto} titre="Ouverture automatique du lecteur" />
      </div>
      <RetourEtat retour={retourOuverture.retour} onFin={retourOuverture.effacer} />

      {/* Mode pédagogique (02/12/2026, demande Bourama) : réglage personnel qui réaffiche le Bureau, les codes
          et les modes du chat, masqués par défaut (lib/sectionsMasquees.ts). Visible par tout le monde. */}
      <div className="flex items-center justify-between gap-4 border-t border-dj-bordure pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-dj-texte">Mode pédagogique</span>
          <span className="text-xs text-dj-texte-muet">
            Réaffiche Bureau (audit, codes, programme, signalements), les codes et les modes pédagogiques du chat. Ce réglage ne concerne que ton compte.
          </span>
        </div>
        <Interrupteur actif={modePedagogiqueActif} onChange={basculerModePedagogique} titre="Mode pédagogique" enCours={enregistrementMode} />
      </div>
      <RetourEtat retour={retourMode.retour} onFin={retourMode.effacer} />

      {/* Ce réglage ne sert qu'aux sections de Bureau : masqué avec elles (lib/sectionsMasquees.ts). */}
      {!masquage.bureau && (
        <>
          <div className="flex items-center justify-between gap-4 border-t border-dj-bordure pt-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-dj-texte">Je suis prof</span>
              <span className="text-xs text-dj-texte-muet">
                Désactive pour retirer Audit hebdomadaire, Programme et Signalements de Bureau.
              </span>
            </div>
            <Interrupteur actif={estProfesseur} onChange={basculerProf} titre="Je suis prof" enCours={enregistrementProf} />
          </div>
          <RetourEtat retour={retourProf.retour} onFin={retourProf.effacer} />
        </>
      )}

      <div className="flex flex-col gap-2 border-t border-dj-bordure pt-4">
        <span className="text-sm font-medium text-dj-texte">Langue de traduction des erreurs</span>
        <span className="text-xs text-dj-texte-muet">
          Langue utilisée par le bouton "Traduire" sous une erreur d'exécution de code.
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {LANGUES_TRADUCTION_ERREURS.map((langue) => (
            <button
              key={langue}
              onClick={() => choisirLangueCibleErreurs(langue)}
              disabled={enregistrementLangue}
              className={`rounded-md border px-2 py-1 text-xs transition-colors disabled:opacity-50 ${
                langueCibleErreurs === langue
                  ? "border-dj-choisi-bordure bg-dj-choisi text-dj-texte"
                  : "border-dj-bordure text-dj-texte-muet hover:text-dj-texte"
              }`}
            >
              {langue}
            </button>
          ))}
        </div>
        <RetourEtat retour={retourLangue.retour} onFin={retourLangue.effacer} />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-dj-bordure pt-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-dj-texte">Traduction automatique des erreurs</span>
          <span className="text-xs text-dj-texte-muet">
            Traduit dès qu'une erreur apparaît, sans avoir à cliquer sur "Traduire".
          </span>
        </div>
        <Interrupteur
          actif={traductionAuto}
          onChange={basculerTraductionAuto}
          titre="Traduction automatique des erreurs"
          desactive={!langueCibleErreurs}
          enCours={enregistrementAuto}
        />
      </div>
      <RetourEtat retour={retourAuto.retour} onFin={retourAuto.effacer} />
    </div>
  );
}

// Réservé aux comptes : sans session, le contenu n'est pas monté, donc aucune requête refusée et
// aucun bouton d'action n'apparaît.
export function ParametresPreferences() {
  return (
    <ReserveAuxComptes>
      <ParametresPreferencesContenu />
    </ReserveAuxComptes>
  );
}
