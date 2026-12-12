# Le concours — sept énigmes, un site vitrine

Format **1080 × 1920**, pour Snapchat d'abord, mais les mêmes fichiers passent
en story Instagram, en statut WhatsApp et en story Facebook.

## Ce qu'il y a dans le dossier

| Fichier | Quand le publier |
|---|---|
| `annonce-*.png` | **La veille.** Annonce les sept jours et le lot |
| `regles-*.png` | Juste après l'annonce, et à réutiliser à mi-parcours |
| `enigme-1-*.png` … `enigme-7-*.png` | Une par jour, dans l'ordre |
| `derniere-chance-*.png` | Le septième jour, en fin de journée |
| `gagnant-*.png` | Après le tirage |
| `REPONSES.md` | **Pour toi seul.** À ne pas publier avant la fin |
| `enigme-1-bleu-reperes.png` | Montre les zones que Snapchat recouvre. À vérifier, pas à publier |

Trois teintes partout : `bleu`, `papier`, `encre`. Garde la même sur les sept
jours — c'est la répétition qui fait reconnaître la série dans un fil.

## Les marges

Snapchat pose sa barre de réponse plus bas et plus haute que WhatsApp, donc
les marges du `gabarit` (240 / 260) ne conviennent pas. Ici : **210 en haut,
340 en bas, 60 sur les côtés**. Ces nombres sont choisis larges et vérifiés
sur le rendu `-reperes` — ils ne sont pas repris d'une fiche technique
officielle, que je n'ai pas lue. Si un élément se fait manger, c'est ce
fichier-là qu'il faut regarder en premier.

## Pourquoi sept, et pourquoi croissantes

Une seule énigme donne un gagnant en dix minutes et la page retombe. Sept, une
par jour, donnent sept occasions de revenir et une raison de s'abonner. C'est
la série qui travaille, pas l'énigme.

La difficulté monte pour une raison précise :

- **la première doit être gagnable par tout le monde**, sinon personne
  n'essaie la deuxième ;
- **la septième doit résister**, sinon il y a trente gagnants et plus de
  concours.

| # | Énigme | Difficulté |
|---|---|---|
| 1 | L'esquisse — le piège arithmétique | Tout le monde essaie |
| 2 | La grille — compter ce qu'on ne voit pas | Un peu de travail |
| 3 | Les couleurs — du métier | Connu, ou recalculable |
| 4 | La salle — le paradoxe des anniversaires | Contre-intuitif |
| 5 | La suite — « regarde et dis » | Il faut l'éclair |
| 6 | La Lune — la croissance qui double | Il faut un logarithme |
| 7 | Le mot de passe — 26⁸ | Il faut vraiment calculer |

## Pourquoi toutes les réponses sont des nombres

Parce que c'est **toi** qui arbitres, seul, en public. Une réponse rédigée se
discute — « j'avais presque bon », « ça voulait dire la même chose ». Un
nombre, non.

Et parce qu'un visiteur qui a la bonne réponse et qu'on écarte à cause d'un
chiffre pris de mémoire a raison contre toi, publiquement. Donc aucune réponse
n'est écrite à la main : `scripts/identite/concours-calculs.mjs` les calcule
toutes au chargement et **refuse de se charger** si l'une d'elles ne tombe pas
juste. Les énoncés tirent leur nombre du même module, pour qu'une question et
sa réponse ne puissent pas diverger.

Les trois explications du corrigé ont été recalculées elles aussi : 253 paires
dans un groupe de 23, 204 carrés dans une grille de 8, et 439 805 km au
quarante-deuxième pli contre 384 400 km jusqu'à la Lune.

## Comment arbitrer

1. Les réponses arrivent **en privé**, jamais en commentaire — sinon la
   première réponse publique termine le concours.
2. Une mauvaise réponse n'élimine pas : le rattrapage garde les gens jusqu'au
   bout, et c'est tout l'intérêt d'une série.
3. Note chaque bonne réponse dans un tableur au fur et à mesure. Sept jours,
   c'est long, et la mémoire ne suffira pas.
4. Le tirage se fait **parmi ceux qui ont les sept**, pas sur la rapidité :
   la vitesse récompense celui qui était en ligne, pas celui qui a cherché.

## Refaire les planches

```bash
node scripts/identite/concours.mjs            # les 11 planches x 3 teintes, et REPONSES.md
node scripts/identite/verifier-concours.mjs   # contraste relevé dans le rendu
```

Contraste au pire : **3,77:1** pour un seuil de 3 (le titre de l'énigme 7, en
bleu). Un premier jet tombait à 3,01 — techniquement conforme, mais une marge
de un centième n'est pas une marge, c'est un arrondi. L'opacité du titre est
passée de 62 à 76 %.
