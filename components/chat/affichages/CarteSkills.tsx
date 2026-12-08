"use client";

import { useState } from "react";
import { Check, ChevronRight, Puzzle, Star } from "lucide-react";
import { analyserSkills, cleSkill, TEXTES_SKILLS, type SkillAffiche, type SkillsDonnees } from "@/lib/affichageSkills";
import { useLocale } from "@/lib/i18n/useLocale";
import { AffichageRiche, creerMemoireAffichage, nomFichierImage } from "./AffichageRiche";
import { ApercuSkillModal, skillEstAjoute } from "./ApercuSkillModal";

// Bloc ```skills : des skills trouvés par Classinus (catalogue public de Classinus ou GitHub). Un clic
// sur une ligne ouvre l'aperçu ; seul le bouton Ajouter de cet aperçu ajoute le skill. La ligne ne
// contient donc aucun bouton d'ajout. Format dans lib/affichageSkills.ts.

const memoire = creerMemoireAffichage<SkillsDonnees>();

function ContenuSkills({ donnees }: { donnees: SkillsDonnees }) {
  const t = TEXTES_SKILLS[useLocale()];
  const [ouvert, setOuvert] = useState<SkillAffiche | null>(null);
  // Sert seulement à redessiner la ligne quand un skill vient d'être ajouté : la vérité est dans skillEstAjoute.
  const [, redessiner] = useState(0);

  return (
    <div className="p-3 sm:p-4">
      <p className="mb-2 flex items-center gap-2 text-base font-semibold">
        <Puzzle size={16} className="flex-shrink-0" aria-hidden />
        <span className="min-w-0 break-words">{donnees.titre || t.liste}</span>
      </p>
      <ul className="divide-y divide-dj-bordure">
        {donnees.skills.map((s) => {
          const ajoute = skillEstAjoute(s);
          return (
            <li key={cleSkill(s)}>
              <button
                onClick={() => setOuvert(s)}
                aria-label={`${t.voirApercu} : ${s.nom}`}
                className="group flex w-full items-start gap-3 rounded-lg px-1 py-2.5 text-left transition-colors duration-150 hover:bg-dj-surface-haute"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span data-no-translate className="break-words text-sm font-semibold">{s.nom}</span>
                    <span className="rounded-full border border-dj-bordure px-1.5 py-px text-[11px] text-dj-texte-muet">
                      {s.source === "github" ? t.sourceGithub : t.sourceClassinus}
                    </span>
                    {ajoute && (
                      <span className="inline-flex animate-dj-fade-in items-center gap-1 text-[11px] text-dj-texte-muet">
                        <Check size={12} aria-hidden />
                        {t.ajoute}
                      </span>
                    )}
                  </div>
                  {s.description && (
                    <p data-no-translate className="mt-0.5 line-clamp-2 break-words text-xs text-dj-texte-muet">{s.description}</p>
                  )}
                  {(s.auteur || s.etoiles !== undefined) && (
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-[11px] text-dj-texte-muet">
                      {s.auteur && <span className="break-all">{t.par(s.auteur)}</span>}
                      {s.etoiles !== undefined && (
                        <span className="inline-flex items-center gap-1">
                          <Star size={11} aria-hidden />
                          {t.etoiles(s.etoiles)}
                        </span>
                      )}
                    </p>
                  )}
                </div>
                <ChevronRight size={16} className="mt-1 flex-shrink-0 text-dj-texte-muet transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      {ouvert && <ApercuSkillModal skill={ouvert} onFermer={() => setOuvert(null)} onAjoute={() => redessiner((n) => n + 1)} />}
    </div>
  );
}

export function CarteSkills({ code }: { code: string }) {
  return (
    <AffichageRiche
      code={code}
      analyser={analyserSkills}
      memoire={memoire}
      codeErreur="AFFICHAGE_SKILLS_INVALIDE"
      nomFichier={(d) => nomFichierImage(d.titre, "skills")}
      rendre={(d) => <ContenuSkills donnees={d} />}
    />
  );
}
