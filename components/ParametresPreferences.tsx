"use client";

import { useEffect, useContext, useState } from "react";
import { Monitor, Sun, Moon } from "lucide-react";
import { lireMonProfil, enregistrerMonProfil } from "@/lib/api";
import { messageErreur, ErreurApi } from "@/lib/erreurs";
import { useTheme, type ChoixTheme } from "@/lib/useTheme";
import { ParametresPreferencesSkeleton } from "./ParametresPreferencesSkeleton";
import { CTACompteRequis } from "./CTACompteRequis";
import { ContexteStatutUtilisateur } from "@/lib/contexteStatutUtilisateur";
import { LANGUES_TRADUCTION_ERREURS, libelleLangueErreurs } from "@/lib/languesTraductionErreurs";
import { useLocale } from "@/lib/i18n/useLocale";
import type { Locale } from "@/lib/i18n/locale";
import { SelectPersonnalise } from "./SelectPersonnalise";
import { ecrireOuvertureAuto, useOuvertureAuto } from "@/lib/lecteurLateral";
import { useMasquage } from "@/lib/useMasquage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { RetourEtat, useRetourEtat } from "@/components/RetourEtat";
import { GroupeParametres } from "@/components/GroupeParametres";
import { ReglageInterrupteur } from "@/components/ReglageInterrupteur";
import { ChoixThemeApercu } from "@/components/ChoixThemeApercu";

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
    // Le sélecteur n'a pas d'état bloqué : on ignore un second choix tant que le premier s'enregistre.
    if (enregistrementLangue) return;
    setEnregistrementLangue(true);
    retourLangue.effacer();
    try {
      await definirLangueCibleErreurs(langue);
      retourLangue.afficher(
        localeActive === "en"
          ? `Errors translated into ${libelleLangueErreurs(langue, "en")}.`
          : `Erreurs traduites en ${langue.toLowerCase()}.`
      );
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
    <div className="flex flex-col gap-8">
      {/* Regroupement du 21/12/2026 (audit Paramètres, lot B) : trois groupes avec un titre, au lieu d'une
          longue colonne de huit réglages. Le groupe « Cet ordinateur » est ajouté par la page, dessous. */}
      <GroupeParametres titre="Apparence">
        <div className="flex flex-col gap-2 py-4 first:pt-0">
          <span className="text-sm font-medium text-dj-texte">Thème</span>
          <ChoixThemeApercu
            titre="Thème"
            choix={choixTheme}
            onChoisir={changerTheme}
            ordre={ORDRE_THEME}
            libelles={LIBELLES_THEME}
            icones={ICONES_THEME}
          />
        </div>

        <div className="flex flex-col gap-2 py-4 last:pb-0">
          <span className="text-sm font-medium text-dj-texte">Langue de l'interface</span>
          <span className="text-xs text-dj-texte-muet">
            Langue des menus et des textes de Classinus. Par défaut, celle de ton appareil.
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
      </GroupeParametres>

      <GroupeParametres titre="Classinus">
        <ReglageInterrupteur
          titre="Relances de Classinus"
          description="Classinus peut te relancer si tu es inactif, pour ne pas perdre le fil."
          actif={notifsActives}
          onChange={basculerNotifs}
          enCours={enregistrementNotifs}
          retour={retourNotifs.retour}
          onFinRetour={retourNotifs.effacer}
        />
        <ReglageInterrupteur
          titre="Ouverture automatique du lecteur"
          description="À la fin d'une réponse, ouvre à droite le premier fichier qu'elle contient. Ordinateur seulement, réglage propre à cet appareil."
          actif={ouvertureAuto}
          onChange={basculerOuvertureAuto}
          retour={retourOuverture.retour}
          onFinRetour={retourOuverture.effacer}
        />
        {/* Mode pédagogique (02/12/2026, demande Bourama) : réglage personnel qui réaffiche le Bureau, les codes
            et les modes du chat, masqués par défaut (lib/sectionsMasquees.ts). Visible par tout le monde. */}
        <ReglageInterrupteur
          titre="Mode pédagogique"
          description="Réaffiche le Bureau, les codes et les modes pédagogiques du chat. Ne concerne que ton compte."
          actif={modePedagogiqueActif}
          onChange={basculerModePedagogique}
          enCours={enregistrementMode}
          retour={retourMode.retour}
          onFinRetour={retourMode.effacer}
        />
        {/* Ce réglage ne sert qu'aux sections de Bureau : masqué avec elles (lib/sectionsMasquees.ts). */}
        {!masquage.bureau && (
          <ReglageInterrupteur
            titre="Je suis prof"
            description="Désactive pour retirer Audit hebdomadaire, Programme et Signalements de Bureau."
            actif={estProfesseur}
            onChange={basculerProf}
            enCours={enregistrementProf}
            retour={retourProf.retour}
            onFinRetour={retourProf.effacer}
          />
        )}
      </GroupeParametres>

      <GroupeParametres titre="Code">
        <div className="flex flex-col gap-2 py-4 first:pt-0">
          <span className="text-sm font-medium text-dj-texte">Langue de traduction des erreurs</span>
          <span className="text-xs text-dj-texte-muet">
            Langue du bouton « Traduire » sous une erreur d'exécution de code. Elle suit la langue de l'interface quand tu la changes.
          </span>
          {/* Même sélecteur que la langue de l'interface (les deux réglages de langue avaient deux styles). */}
          <div data-i18n-skip>
            <SelectPersonnalise
              options={LANGUES_TRADUCTION_ERREURS.map((langue) => ({
                id: langue,
                label: libelleLangueErreurs(langue, localeActive),
              }))}
              valeur={langueCibleErreurs ?? ""}
              onChange={choisirLangueCibleErreurs}
            />
          </div>
          <RetourEtat retour={retourLangue.retour} onFin={retourLangue.effacer} />
        </div>
        <ReglageInterrupteur
          titre="Traduction automatique des erreurs"
          description="Traduit dès qu'une erreur apparaît, sans cliquer sur « Traduire »."
          actif={traductionAuto}
          onChange={basculerTraductionAuto}
          desactive={!langueCibleErreurs}
          enCours={enregistrementAuto}
          retour={retourAuto.retour}
          onFinRetour={retourAuto.effacer}
        />
      </GroupeParametres>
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
