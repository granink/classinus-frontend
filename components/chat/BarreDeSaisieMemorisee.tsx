"use client";

import { memo } from "react";
import { BarreDeSaisie } from "./BarreDeSaisie";

// La barre de saisie est lourde : elle ne se recalcule que si ses propriétés changent, pas à chaque
// mot de la réponse qui arrive.
export const BarreDeSaisieMemorisee = memo(BarreDeSaisie);
