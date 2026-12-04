# feature/vision-ecran-android

Dernier commit : cb2a87516686c04c15090bb92772a8b2fe7487b3
Date : 2026-10-19
Point de départ dans main : 6aa097a6e0cbaef5ab594fa09e008fccd6ae24ef

## Changements

1. Vision ecran Android, lot 1 : capture d'ecran MediaProjection (plugin VisionEcran, service au premier plan, notification avec bouton Arreter, wrapper TypeScript) (2026-10-07)
1. Vision ecran Android, lot 2 : superposition intouchable pour pointer, surligner et souligner (plugin Superposition, vue de dessin animee, permission d'affichage par-dessus, wrapper TypeScript) (2026-10-07)
1. Vision ecran Android, lecture du texte sur le telephone : methode lireTexte (OCR ML Kit groupe, lignes avec position, sans envoi d'image), copie de l'image pour l'OCR dans le service, wrapper TypeScript lireTexteEcran (2026-10-11)
1. Vision ecran Android, lot 3 : reception sur le canal en direct de la lecture du texte et des marques (2026-10-11)
1. Vision ecran Android, lot 4 : l'activation du canal en direct demarre la vision de l'ecran (2026-10-11)
1. Vision ecran Android : le canal en direct reste ouvert en arriere-plan tant que la vision est active (2026-10-11)
1. Bouton flottant natif Android : le bouton du canal en direct reste par-dessus les autres applis (2026-10-14)
1. Bouton flottant Android : groupe natif, lot 1 (bouton rond + chevron) (2026-10-17)
1. Bouton flottant Android : lot 2, bouton Ecrire et champ de saisie au premier plan (2026-10-17)
1. Merge main dans feature/vision-ecran-android (2026-10-17)
1. Bouton flottant Android : lot 3, bulle de reponse et fleche de Classinus (2026-10-17)
1. Bouton flottant Android : lot 4 natif, micro, mode vocal, bulle de voix, images et cartes (2026-10-18)
1. OTA : interrupteur de construction NEXT_PUBLIC_OTA_ACTIF pour les APK de test (2026-10-19)
