# Les fiches de services

Quatre offres, trois formats chacune. Douze images, prêtes à poster.

| Fichier | Où |
|---|---|
| `*-story-1080x1920.png` | Stories Instagram et Facebook, Snapchat, statut WhatsApp, couverture de Reel |
| `*-portrait-1080x1350.png` | Fil Instagram (le format qui occupe le plus d'écran) |
| `*-carre-1080x1080.png` | Fil Facebook, LinkedIn, fil Instagram classique |

Les quatre offres, dans l'ordre où les publier :

1. **`diagnostic`** — la marche d'entrée. Petit prix, crédité sur un projet.
2. **`conformite`** — Loi 25 et français.
3. **`site`** — l'offre principale.
4. **`entretien`** — le revenu récurrent.

## Les prix ne sont pas inscrits, et c'est volontaire

Chaque fiche porte la promesse de marque — « Le prix et la date dès le
premier échange » — qui est vraie et affichable aujourd'hui. Aucun montant
n'a été inventé.

Le champ `prix` de chaque offre, dans `scripts/identite/offres.mjs`, est un
paramètre. Le jour où les montants sont arrêtés, on les écrit là et les douze
images se refont en une commande.

**Le diagnostic est celui qui gagnerait le plus à porter un chiffre** : c'est
une marche d'entrée, et son prix bas est l'argument. Les trois autres sont du
sur-mesure, où « annoncé au premier échange » est la bonne réponse.

## Refaire les images

```bash
node scripts/identite/offres.mjs           # les douze images
node scripts/identite/verifier-offres.mjs  # le contrôle de contraste
```

## Ce qui a été mesuré

Le contraste est relevé **dans le PNG rendu**, textes masqués, comme pour
toutes les autres pièces : le fond est un dégradé troublé par un grain et
traversé par un arc, donc la couleur derrière une ligne n'est écrite nulle
part.

Le contrôle applique la règle WCAG à deux seuils — 4,5:1 pour du texte
courant, 3:1 au-delà de 24 px.

Première mesure : **quatre étiquettes sous le seuil**, à 3,73:1 pour un seuil
de 4,5. Elles faisaient 20 à 23 px selon le format, donc du texte courant au
sens de la norme. Corrigé en les rendant lisibles plutôt qu'en les
éclaircissant seulement : corps porté de 0,6 à 0,75 em, ce qui les fait
passer au-dessus de 24 px, et opacité de 0,75 à 0,82. Le plus juste est
maintenant à **4,15:1 pour un seuil de 3**.

## Une erreur attrapée au passage

Le garde-fou de lancement direct d'`offres.mjs` comparait avec
`endsWith("offres.mjs")` — ce que **« verifier-offres.mjs » satisfait
aussi**. Le vérificateur relançait donc les douze rendus avant de mesurer.
Comparer les URL complètes est la seule façon exacte, et c'est ce que font
déjà les autres scripts du dossier.
