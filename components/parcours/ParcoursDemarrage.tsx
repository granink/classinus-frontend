"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ContexteStatutUtilisateur } from "@/lib/contexteStatutUtilisateur";
import { useNouvelleConversationPleinEcran } from "@/lib/contexteChat";
import { lireMonProfil } from "@/lib/api";
import { messageErreur } from "@/lib/erreurs";
import { choisirModeReponse } from "@/lib/modeReponse";
import { useLocale } from "@/lib/i18n/useLocale";
import { obtenirLocale } from "@/lib/i18n/locale";
import { texteParcours, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import {
  CLE_INVITATION_MASQUEE,
  ETAPES_PARCOURS,
  enregistrerProfilDemarrage,
  enregistrerReglesDemarrage,
  enregistrerStyleDemarrage,
  etapeDeDepart,
  type EtapeParcours,
  type RegleSuggeree,
  type Usage,
} from "@/lib/parcoursDemarrage";
import { BarreProgression, PiedEtape } from "./ElementsParcours";
import { EcranFin } from "./EcranFin";
import { EtapeImport, EtapePrenom, EtapeUsages } from "./EtapesSimples";
import { EtapeRegles } from "./EtapeRegles";
import { EtapeStyle, type ChoixStyle } from "./EtapeStyle";
import { SqueletteParcours } from "./SqueletteParcours";

const ETAPE_FIN = ETAPES_PARCOURS.length;

// Parcours de démarrage (17/12/2026, demande Bourama). Une question par écran, Passer partout, Retour
// et Plus tard. Chaque étape est enregistrée dès Continuer, et l'état (étape, étapes passées) est gardé
// sur le compte : quitter au milieu ne perd rien, et la reprise se fait sur n'importe quel appareil.
export function ParcoursDemarrage() {
  const locale = useLocale();
  const router = useRouter();
  const nouvelleConversation = useNouvelleConversationPleinEcran();
  const { chargement, parcoursDemarrage, definirParcoursDemarrage } = useContext(ContexteStatutUtilisateur);

  const [pret, setPret] = useState(false);
  const [etape, setEtape] = useState(0);
  const [passees, setPassees] = useState<EtapeParcours[]>([]);
  const [prenom, setPrenom] = useState("");
  const [usages, setUsages] = useState<Usage[]>([]);
  const [precision, setPrecision] = useState("");
  const [style, setStyle] = useState<ChoixStyle>({ adresse: null, ton: null, longueur: null });
  const [reglesChoisies, setReglesChoisies] = useState<RegleSuggeree[]>([]);
  const [regleLibre, setRegleLibre] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const initialise = useRef(false);

  // Départ : le statut du compte dit où reprendre, le prénom est proposé d'après le nom du compte.
  useEffect(() => {
    if (chargement || initialise.current) return;
    initialise.current = true;
    setEtape(etapeDeDepart(parcoursDemarrage));
    setPassees(parcoursDemarrage?.passees ?? []);
    let annule = false;
    lireMonProfil()
      .then((profil: { nom_affiche?: string | null }) => {
        if (annule) return;
        const premierMot = (profil?.nom_affiche ?? "").trim().split(/\s+/)[0] ?? "";
        setPrenom((actuel) => actuel || premierMot);
      })
      .catch(() => {})
      .finally(() => {
        if (!annule) setPret(true);
      });
    return () => {
      annule = true;
    };
  }, [chargement, parcoursDemarrage]);

  // L'état est un confort : si son enregistrement échoue, la personne continue quand même.
  const garderEtat = useCallback(
    (etat: "en_cours" | "termine" | "reporte", numero: number, liste: EtapeParcours[]) => {
      definirParcoursDemarrage({ etat, etape: numero, passees: liste }).catch(() => {});
    },
    [definirParcoursDemarrage],
  );

  const allerA = useCallback(
    (numero: number, liste: EtapeParcours[]) => {
      setErreur("");
      setEtape(numero);
      setPassees(liste);
      garderEtat(numero >= ETAPE_FIN ? "termine" : "en_cours", numero, liste);
    },
    [garderEtat],
  );

  const etapeCourante = ETAPES_PARCOURS[etape] as EtapeParcours | undefined;

  const peutContinuer = (() => {
    switch (etapeCourante) {
      case "prenom":
        return prenom.trim().length > 0;
      case "usages":
        return usages.length > 0 || precision.trim().length > 0;
      case "style":
        return Boolean(style.adresse || style.ton || style.longueur);
      case "regles":
        return reglesChoisies.length > 0 || regleLibre.trim().length > 0;
      default:
        return true;
    }
  })();

  async function enregistrerEtape(id: EtapeParcours) {
    const langue = obtenirLocale();
    switch (id) {
      case "prenom":
        await enregistrerProfilDemarrage({ prenom: prenom.trim(), langue });
        break;
      case "usages":
        await enregistrerProfilDemarrage({
          usages: usages.map((u) => texteParcours(`memoire.${u}` as IdTexteParcours)),
          precision: precision.trim(),
          langue,
        });
        break;
      case "style":
        if (style.adresse) await enregistrerStyleDemarrage("style.nom.adresse", style.adresse === "tu" ? "style.texte.tu" : "style.texte.vous", langue);
        if (style.ton) await enregistrerStyleDemarrage("style.nom.ton", `style.texte.${style.ton}` as IdTexteParcours, langue);
        if (style.longueur) await choisirModeReponse(style.longueur);
        break;
      case "regles":
        await enregistrerReglesDemarrage([
          ...reglesChoisies.map((r) => texteParcours(`regles.${r}` as IdTexteParcours)),
          regleLibre,
        ]);
        break;
      case "import":
        break;
    }
  }

  async function continuer() {
    if (!etapeCourante || enCours) return;
    setEnCours(true);
    setErreur("");
    try {
      await enregistrerEtape(etapeCourante);
      allerA(etape + 1, passees.filter((p) => p !== etapeCourante));
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setEnCours(false);
    }
  }

  function passer() {
    if (!etapeCourante) return;
    allerA(etape + 1, passees.includes(etapeCourante) ? passees : [...passees, etapeCourante]);
  }

  function plusTard() {
    garderEtat("reporte", etape, passees);
    try {
      sessionStorage.setItem(CLE_INVITATION_MASQUEE, "1");
    } catch {
      // stockage indisponible : l'invitation pourra se réafficher, sans conséquence
    }
    router.push("/");
  }

  function commencer() {
    const premier = usages[0];
    nouvelleConversation(premier ? texteParcours(`amorce.${premier}` as IdTexteParcours) : undefined);
  }

  const basculer = <T,>(liste: T[], valeur: T) => (liste.includes(valeur) ? liste.filter((x) => x !== valeur) : [...liste, valeur]);

  if (chargement || !pret) return <SqueletteParcours />;

  if (etape >= ETAPE_FIN) {
    return (
      <div key="fin" className="animate-dj-fade-up">
        <EcranFin prenom={prenom} passees={passees} onCommencer={commencer} />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-langue={locale}>
      <BarreProgression etape={etape} />
      <div key={etape} className="animate-dj-fade-up space-y-6">
        {etapeCourante === "prenom" && <EtapePrenom valeur={prenom} onChange={setPrenom} onValider={() => peutContinuer && continuer()} />}
        {etapeCourante === "usages" && (
          <EtapeUsages usages={usages} precision={precision} onBasculer={(u) => setUsages((l) => basculer(l, u))} onPrecision={setPrecision} />
        )}
        {etapeCourante === "style" && <EtapeStyle valeurs={style} onChange={setStyle} />}
        {etapeCourante === "regles" && (
          <EtapeRegles choisies={reglesChoisies} libre={regleLibre} onBasculer={(r) => setReglesChoisies((l) => basculer(l, r))} onLibre={setRegleLibre} />
        )}
        {etapeCourante === "import" && <EtapeImport />}
        {erreur && (
          <p role="alert" className="animate-dj-fade-in-rapide rounded-lg border border-red-500/40 p-3 text-sm text-red-600">
            {erreur}
          </p>
        )}
        <PiedEtape
          onContinuer={continuer}
          onPasser={passer}
          onRetour={etape > 0 ? () => allerA(etape - 1, passees) : undefined}
          onPlusTard={plusTard}
          peutContinuer={peutContinuer}
          enCours={enCours}
          libelleContinuer={etape === ETAPE_FIN - 1 ? texteParcours("bouton.terminer") : undefined}
        />
      </div>
    </div>
  );
}

