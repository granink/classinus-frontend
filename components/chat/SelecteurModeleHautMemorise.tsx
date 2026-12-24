"use client";

import { memo } from "react";
import { SelecteurModeleHaut } from "./SelecteurModeleHaut";

// Le sélecteur de modèle ne se recalcule que si ses propriétés changent, pas à chaque mot reçu.
export const SelecteurModeleHautMemorise = memo(SelecteurModeleHaut);
