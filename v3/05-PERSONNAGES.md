# Personnages — répertoire et paramètres du pantin

> Liste **éditable**. Une ligne = un personnage. Le générateur (`js/puppet.js`) lit ces données ; aucun dessin à la main.
> Principe repris de micro-learning-app (`tools/generate-avatars.js`) et des personnages de la v2 : variété de genre, d'âge, d'origine et de handicap, **choisi par l'apprenant**, jamais attribué par défaut.

## Répertoire (reprend les noms de la v2)

| id | Nom | Description (affichée au choix) | coupe | peau | cheveux | vêtement | accessoires |
|---|---|---|---|---|---|---|---|
| amina | Amina Diallo | 34 ans, acheteuse dans l'industrie | hijab | `#8d5524` | `#2a9d8f` (voile) | `#264653` | — |
| lucas | Lucas Martin | 26 ans, jeune diplômé | spiky | `#f6d3bd` | `#6b4226` | `#3a86ff` | lunettes |
| mei | Mei Chen | 45 ans, directrice commerciale | bob | `#edc39a` | `#1b1b1b` | `#ff6b6b` | — |
| karim | Karim Benali | 52 ans, malentendant, lit sur les lèvres | short | `#bc7a45` | `#2b1b12` | `#8d6e63` | barbe, appareil auditif |
| jeanne | Jeanne Morel | 61 ans, se déplace en fauteuil roulant | bun | `#f6d3bd` | `#d9d9d9` | `#6d597a` | fauteuil (visible en plan large) |
| sacha | Sacha Petit | 23 ans, en alternance | short (mèche) | `#f1c9a5` | `#c1440e` | `#06d6a0` | taches de rousseur |
| rahul | Rahul Sharma | 38 ans, ingénieur | short | `#a86b3c` | `#1a1a1a` | `#1d3557` | barbe courte |
| ines | Inès Rodrigues | 29 ans, malvoyante, canne blanche | long | `#d9a066` | `#3b2314` | `#9b5de5` | lunettes teintées, canne (plan large) |
| paul | Paul Nguyen | 67 ans, consultant à la retraite | bald (couronne) | `#f1d2b6` | `#e6e6e6` | `#495057` | lunettes rondes, rides |
| fatou | Fatou Ndiaye | 41 ans, cheffe d'entreprise | afro | `#5a3720` | `#2b1b12` | `#ffb703` | boucles d'oreilles |
| tomas | Tomás Silva | 31 ans, travailleur indépendant | curly | `#c68a5a` | `#2b1b12` | `#e76f51` | — |
| noor | Noor Haddad | 36 ans, juriste | hijab | `#c68a5a` | `#6d597a` (voile) | `#1d3557` | — |

> Coupes à ajouter au générateur par rapport à l'aperçu : `long`, `afro`, `curly`, `bald`, `turban`.

**Le coach** (facecam) : un personnage distinct, choisi lui aussi par l'apprenant parmi le répertoire, avec un casque-micro (accessoire `headset`) pour l'effet streamer.

**Le décideur** (événements `callBoss`, `veto`) : toujours en **silhouette** (contre-jour), donc pas de choix à faire.

## Peau en noir et blanc (style « Encre & trames »)

| Teinte (couleur) | Rendu encre |
|---|---|
| très claire, claire | blanc |
| médiane | trame claire |
| foncée, très foncée | trame moyenne |

## Paramètres du générateur

```text
identité   : hair, skin, skinBW, hairColor, shirtColor, glasses (none|rect|round|tinted),
             beard (none|short|full), freckles, hearingAid, headset, earrings
proportions: headScale (1 par défaut ; 1.3 = chibi), eyeScale (1 ; 1.25 = shōjo)
expression : brow [intérieur, extérieur], eye, mouth, manpu[]
cadrage    : shot (large|moyen|gros|yeux|dos), x, y, scale, flip (regarde à gauche / à droite)
```

## Règles de représentation

- Tous les personnages ont les **mêmes expressions** (personne n'est « le méchant » par défaut) ; c'est la situation tirée qui fixe le tempérament, pas l'apparence.
- Un handicap se voit seulement quand le cadrage le montre (plan large), comme un détail du personnage, jamais comme un ressort de l'histoire.
- Faire relire le répertoire par des personnes concernées avant diffusion.
