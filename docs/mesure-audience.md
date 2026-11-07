# La mesure d'audience

Google Analytics 4 et Microsoft Clarity, derrière un bandeau de consentement.
Rien n'est chargé tant que le visiteur n'a pas dit oui.

## Rien avant le oui

Les scripts ne sont pas chargés puis bridés — ils ne sont **pas chargés du
tout**. C'est plus strict que le mode consentement de Google, qui télécharge
la bibliothèque et lui demande de se retenir.

Ce choix n'est pas qu'une précaution juridique. La politique de
confidentialité du site invite le lecteur à vérifier lui-même dans l'onglet
Réseau de son navigateur. Pour que cette invitation tienne, il faut qu'il n'y
ait littéralement rien à voir avant le consentement.

## Les deux boutons ont le même poids

Pas de « Accepter » coloré à côté d'un « Gérer mes préférences » en gris
souris. Un consentement obtenu en rendant le refus pénible n'est pas un
consentement — et sur le site d'un studio qui vend la clarté, le bandeau est
lui-même une démonstration.

Le texte est écrit dans la voix du studio :

> Je mesure comment les gens utilisent ce site, pour l'améliorer. Rien n'est
> vendu, rien n'est partagé. Vous pouvez refuser — le site fonctionne pareil.

## Les deux variables à poser

Chez **Vercel → Settings → Environment Variables**, pour les trois
environnements. Type **Config** et non Secret : ces identifiants partent dans
le navigateur, les marquer publics est exact.

| Nom | Où le trouver |
|---|---|
| `NEXT_PUBLIC_GA4_ID` | `analytics.google.com` → Admin → Flux de données → web. Format `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_CLARITY_ID` | `clarity.microsoft.com` → nouveau projet → identifiant |

Les deux sont facultatives et indépendantes : poser l'une sans l'autre
n'active que celle-là.

Elles sont lues **à la construction**, donc un redéploiement est nécessaire
après les avoir posées.

## Ce que fait chaque état

| État | Bandeau | Scripts | Politique de confidentialité |
|---|---|---|---|
| Aucune variable | aucun | aucun | « ce site ne mesure rien » |
| Variables posées, pas de choix | affiché | aucun | version mesure |
| Refusé | aucun | aucun | version mesure, état « refusé » |
| Accepté | aucun | chargés | version mesure, état « accepté » |

La politique **suit l'état réel du site**, elle n'est pas un texte fixe. La
section « Ce que ce site ne fait pas » est remplacée par « Ce que je mesure »
dès qu'un identifiant existe, et la section du retrait s'ajoute. Le repérage
se fait par une clé et non par un index : une section insérée plus haut, un
jour, ne doit pas faire mentir la page.

## Le retrait

La page de confidentialité porte un bouton qui fonctionne dans les deux sens.
Il recharge la page, et ce n'est pas de la paresse : un script de mesure déjà
chargé ne se décharge pas. Repartir d'une page qui ne l'a jamais chargé est
la seule façon honnête d'arrêter dans l'instant.

Le choix est gardé dans le stockage local et **n'est jamais transmis** :
savoir qui a refusé serait déjà une mesure.

## Pourquoi `useSyncExternalStore`

Le choix vit dans le stockage local, que le serveur ne peut pas lire. Il faut
donc un état « inconnu » distinct de « pas encore choisi », sinon le bandeau
apparaîtrait dans le HTML servi puis disparaîtrait chez ceux qui ont déjà
répondu : un éclair à chaque page.

Un `useEffect` qui appelle `setState` ferait la même chose en moins sûr, et
le linter du projet le refuse (`react-hooks/set-state-in-effect`).
`useSyncExternalStore` est l'outil prévu pour une source extérieure à React
dont l'instantané serveur diffère de l'instantané client.

## Ce qui a été vérifié

Dans un vrai navigateur, les deux états construits séparément :

**Sans identifiants** — aucun bandeau, zéro requête tierce, politique en
version « ne mesure rien », pas de bouton de retrait.

**Avec identifiants** — bandeau affiché, deux boutons de même poids, **zéro
requête tierce avant le choix**. Après un refus : bandeau disparu, zéro
requête, et toujours zéro après rechargement. Après un accord :
`googletagmanager.com`, `clarity.ms` et un vrai envoi à
`google-analytics.com/g/collect`, `gtag` défini. Après un retrait : zéro
requête sur la nouvelle page et `gtag` indéfini.

L'unique requête observée juste après un clic sur « Retirer » était un envoi
de page parti **avant** le rechargement, quand le consentement valait encore.
C'est correct, et c'est précisément pourquoi le bouton recharge.

## Ce qui n'est pas fait

**Le suivi des conversions.** Le formulaire envoie maintenant pour de vrai,
donc l'envoi réussi est enfin mesurable — mais aucun événement n'est encore
posé dessus. C'est le prochain geste utile : un événement sur l'écran de
succès, et l'entonnoir devient lisible.
