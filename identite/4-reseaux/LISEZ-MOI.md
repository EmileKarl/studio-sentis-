# Réseaux sociaux

| Fichier | Où le poster |
|---|---|
| `affiche-whatsapp-bleu.png` | **Statut WhatsApp** — 1080 × 1920. La version par défaut. |
| `affiche-whatsapp-papier.png` | Statut WhatsApp, version claire. |
| `affiche-whatsapp-encre.png` | Statut WhatsApp, version sombre. |
| `affiche-whatsapp-*-hd.png` | Les mêmes en **2160 × 3840**. Le maître : impression, autres plateformes, archives. |
| `facebook-compact-bleu.png` | **Couverture Facebook** — 1702 × 630, à téléverser tel quel. Cinq modèles : `compact`, `sobre`, `empile`, `promesse`, `signe`. Trois teintes chacun : `bleu`, `papier`, `encre` |
| `apercu-mobile-bleu.png` | Les cinq modèles **tels que le téléphone les montre**, recadrés et à l'échelle, le disque blanc marquant la photo de profil. À regarder avant de choisir. Ne pas publier |
| `facebook-couverture-1640x856.png` | *Ancienne* couverture. Son rapport est 1,92:1 alors que Facebook attend 2,70:1 : elle se faisait donc recadrer. Gardée le temps que `applications.py` soit revu |
| `linkedin-banniere-1584x396.png` | Bannière LinkedIn |
| `publication-carree-1080x1080.png` | Publication Facebook, Instagram, LinkedIn |
| `publication-portrait-1080x1350.png` | Publication Instagram |
| `story-1080x1920.png` | Story Instagram, Facebook, TikTok |

## La couverture Facebook, et ses deux recadrages

Facebook demande **851 × 315**. Le fichier est rendu au double, **1702 × 630**,
parce que la plateforme ré-échantillonne et qu'elle le fait mieux en partant
d'une image nette.

Deux recadrages mangent l'image, et pas le même morceau. La première version
de cette page donnait des chiffres pris en ligne — bande mobile à 75 %,
contenu dans les 62 % du haut. **Les deux étaient faux**, et c'est pour cela
que la bannière débordait sur le téléphone. Ils ont été remplacés par une
mesure prise sur l'aperçu réel du compte :

| | |
|---|---|
| couverture affichée sur le téléphone | 921 × 560, soit **1,64:1** |
| image fournie | 851 × 315, soit **2,70:1** |

Facebook garde toute la hauteur et rogne les côtés. La part de largeur qui
survit vaut donc le quotient des deux rapports — `0,370 / 0,608` — soit
**61 %**, c'est-à-dire **519 px sur 851** et non 640. Dans la même capture, la
photo de profil commence à **58 %** de la hauteur et occupe 39 % de la largeur
visible.

D'où la règle de cette mise en page : **tout le contenu dans les 519 px
centraux, au-dessus de 52 % de la hauteur.** Le bas ne porte que le fond et
l'arc. Le filigrane, lui, est posé exprès **hors** de la bande mobile : il
occupe la largeur que le téléphone ne verra jamais, et son absence sur
téléphone ne laisse aucun trou puisqu'il n'y était pas.

### Pourquoi réduire le texte ne suffisait pas

Rétrécir la bande **grossit** ce que le téléphone affiche à taille de
caractère égale, puisque la bande, quelle que soit sa largeur, est étirée sur
tout l'écran. Pour que le texte paraisse plus petit qu'avant, il fallait donc
le réduire *davantage* que le rapport `519/640`. C'est ce facteur qui fixe les
tailles du script, et non le coup d'oeil.

C'est aussi pourquoi le contrôle n'applique pas le seuil de 3:1 réservé au
gros texte : ce seuil suppose une taille à l'écran, et ici aucun caractère
n'est gros une fois le dessin étiré sur un téléphone. **4,5:1 partout**, donc,
ce qui est plus sévère que la lettre de la norme.

### Le signe est en plein, et c'est délibéré

Le symbole de la marque est un **tracé** : une plume de 2,2 sur une grille de
40. Réduit à la taille d'une bannière — une cinquantaine de pixels sur un
téléphone — ce trait tombe sous le pixel et le logo s'efface. C'est ce qui
s'est produit à la première livraison. Le grossir n'y change rien : il devient
grand et pâle.

Ce qu'il faut, c'est une **silhouette**. D'où `pastille()` dans le gabarit :
la même géométrie, le carré rempli au lieu d'être dessiné au trait. Les
nombres viennent du tracé d'origine et non de l'oeil — le carré y est posé à
`x = 2,1` sur 35,8 de côté avec une plume de 2,2, donc son bord *extérieur*
court de 1,0 à 38,0 et son rayon extérieur vaut `11,4 + 1,1`. Le sourire, lui,
est épaissi de 2,2 à 2,8 : dans une forme pleine, un trait de 2,2 se referme à
petite taille et le sourire devient une tache.

### Les cinq modèles

Largeur occupée dans la bande mobile, mesurée dans le rendu. Pour comparer :
la version précédente, celle qui était « trop grande », occupait **45,9 %**.

| Modèle | Ce qu'il porte | Largeur | Quand |
|---|---|---|---|
| `compact` | signe, nom, promesse, adresse | 34 % | Le plus complet. Si la page doit se vendre seule |
| `sobre` | le signe et le nom | 35 % | Rien à lire, rien à rater |
| `empile` | signe au-dessus du nom, adresse dessous | **22 %** | Le plus discret des modèles qui parlent encore |
| `promesse` | la phrase en vedette, le signe en surtitre | 41 % | Si c'est l'offre qui doit accrocher. Le plus large des cinq |
| `signe` | le signe seul | 11 % | Le profil affiche déjà « Karl Ngueyep · Création digitale » juste dessous : la couverture n'a pas à répéter le nom |

Contraste relevé dans l'image rendue, seuil unique de 4,5 : **5,26:1** au pire
(l'adresse de `compact`, en bleu), soit une marge de +0,76.

```bash
node scripts/identite/banniere-facebook.mjs   # les 15 bannières
node scripts/identite/verifier-banniere.mjs   # contraste + aperçus mobiles
```

## Les zones réservées

Les fichiers `-reperes` montrent en pointillé ce que la plateforme recouvre.
Ils servent à vérifier, **pas à publier**.

- **WhatsApp** : environ 240 px en haut (photo de profil, nom, heure) et
  260 px en bas (barre « Répondre »). Tout ce qui compte tient entre les deux.
- **Facebook** : le téléphone ne montre que le centre de la couverture.

## Quelle version téléverser

**La version 1080 × 1920**, pas la HD. WhatsApp recompresse ce qu'on lui
donne ; partir d'une image déjà à la bonne taille lui évite un
redimensionnement de plus. La HD sert à tout le reste : impression, autres
plateformes, et le jour où une plateforme demandera plus grand.

## Refaire les affiches

```bash
node scripts/identite/affiche-whatsapp.mjs     # les neuf fichiers
node scripts/identite/verifier-affiche.mjs     # le contrôle de contraste
```

Le logo vient des fichiers de `1-logo/` : si le logo change, les affiches
changent avec lui. L'arc est le sourire du logo agrandi — ses proportions sont
dérivées du tracé de `logotype.tsx`, pas redessinées à l'oeil, donc il suit lui
aussi. La réponse est le slogan du site.

## Ce que dit l'affiche, et dans quel ordre

L'affiche ne commence pas par la promesse. Elle commence par les deux seules
questions qu'un client se pose avant de confier un mandat — **Combien ?** et
**Quand ?** — et la promesse arrive dessous, plus petite, comme la réponse.

C'est le décalage qui retient le regard, pas la taille du corps : personne ne
s'arrête sur la réponse à une question qu'il ne s'est pas encore posée.

Trois interventions restent volontairement sous le seuil de l'attention :

- **l'arc**, le sourire du logo agrandi jusqu'à sortir du cadre, à 16 %. Il
  sépare le message de la signature comme une ligne d'horizon. Son creux est
  posé dans la bande vide entre la réponse et la signature ; plus haut, il
  passait derrière la réponse et la barrait ;
- **le fil vertical** de 58 px sous le symbole, fondu aux deux bouts. Il pose
  l'axe central et fait descendre le regard ;
- **les équerres** aux quatre angles, un peu plus franches que le filet qui
  les relie. C'est le repère d'imprimeur : ça dit « calé ».

Le point d'interrogation est tracé une graisse plus légère que le mot. Même
couleur, donc même contraste : c'est une respiration, pas un affaiblissement.
L'espace fine insécable qui le précède est la règle française ; elle a été
resserrée de 0,09 em, parce que la chasse d'Inter, juste dans un paragraphe,
est béante à 132 px.

## Ce qui a été mesuré

Le fond n'est pas un aplat : c'est un dégradé, troublé par un grain. La
couleur derrière une ligne de texte n'est donc écrite nulle part — elle se
**relève dans le PNG rendu**, pixel par pixel, à l'emplacement exact du texte.
C'est ce que fait `verifier-affiche.mjs`, et il échoue sous 4,5:1.

Pire couple des trois affiches : **5,98:1** (bleu · la question). L'arc passe
derrière elle et l'éclaircit très légèrement — c'est précisément ce que le
contrôle sert à voir, puisqu'il relève le fond arc compris.

Le dégradé descend du clair vers le sombre et jamais l'inverse : éclaircir le
haut du bleu faisait passer le blanc cassé de 4,93 à 3,81:1.
