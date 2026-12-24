# Liens d'essai

[English version](LIENS_D_ESSAI.md)

Une adresse comme `https://classinus.com/?essai=excel` ouvre une nouvelle conversation et envoie tout seul un message préparé.

* L'adresse ne contient qu'une clé. Le texte, en français et en anglais, vient de la table `messages_liens` de Supabase (lecture publique, aucune écriture depuis l'appli).
* Une clé inconnue n'envoie rien.
* La clé est retirée de l'adresse aussitôt : recharger la page ne renvoie pas le message.
* La limite de messages sans compte s'applique comme pour un message tapé.
* Code : `lib/useMessageDeLien.ts`. Clés actuelles : `word`, `excel`, `powerpoint`, `pdf`.
