# Try links

[Version française](LIENS_D_ESSAI.fr.md)

An address such as `https://classinus.com/?essai=excel` opens a new conversation and sends a prepared message by itself.

* The address only carries a key. The text, in French and English, comes from the `messages_liens` Supabase table (public read, no writes from the app).
* An unknown key sends nothing.
* The key is removed from the address right away: reloading the page does not send the message again.
* The message limit for visitors applies as for a typed message.
* Code: `lib/useMessageDeLien.ts`. Current keys: `word`, `excel`, `powerpoint`, `pdf`.
