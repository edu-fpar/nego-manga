# Direction artistique — la « bible » visuelle de Nego Manga

> Référence visuelle exécutable : `apercu-styles.html` (le code du pantin, des trames, des lignes de vitesse et des bulles peut en être repris).
> Ce document est la règle du jeu pour Claude Code **et** pour toi : modifie les tableaux, pas le code.

## 1. Les principes (dans l'ordre de priorité)

1. **Lisible en une seconde sur téléphone.** Une case = une information : un visage, une réaction, un chiffre. Si on hésite, on coupe en deux cases.
2. **Le contraste fait le style.** Aplats francs, noir profond, une seule couleur d'accent par style. Pas de dégradés « web 2.0 », pas d'ombres portées douces.
3. **Le cadrage raconte.** Plan large = situation calme ; gros plan = émotion ; très gros plan sur les yeux = moment décisif ; case penchée = déséquilibre.
4. **On ne dessine que des bustes.** Pas de mains, pas de jambes. Les gestes passent par des **symboles** (manpu), des **objets** (téléphone, porte, tasse) et des **silhouettes** (personnage qui part = silhouette noire dans une porte).
5. **Le texte est un élément graphique.** Onomatopées énormes, bulles hurlées dentelées, chiffres des jauges en police d'affiche.
6. **Le mouvement est bref et sec.** Entrées en 150–350 ms, rebond léger (`back`), tremblement court. Jamais de mouvement continu en boucle dans une case.

## 2. Les packs de style

Un pack = un bloc de variables CSS sur la racine (`data-style="encre"`). Rien d'autre ne change.

| Variable | Encre & trames | Webtoon | Choc | Rôle |
|---|---|---|---|---|
| `--paper` | `#fbfaf7` | `#fff7ef` | `#0b0b0b` | fond des cases de texte |
| `--ink` | `#111` | `#3a2626` | `#000` | trait |
| `--lw` | 2.6 | 2 | 3.2 | épaisseur du trait |
| `--skin` | blanc / trame selon le personnage | couleur du personnage | couleur du personnage | peau |
| `--hair` | trame sombre | couleur du personnage | couleur du personnage | cheveux |
| `--shirt` | trame moyenne | couleur du personnage | noir | vêtement |
| `--iris` | `#1a1a1a` | `#6a4cff` | `#e10600` | yeux |
| `--accent` | `#d0021b` | `#ff4d6d` | `#ffd400` | veine de colère, jauges, alertes |
| `--bg-a` / `--bg-b` | blanc / trame en dégradé | rose / lavande pâles | rouge / trame rouge | fonds de cases |
| `--sfx-fill` / `--sfx-stroke` | noir / blanc | rose / blanc | jaune / noir | onomatopées |
| polices | SFX : Bangers · bulles : Comic Neue | SFX : Bangers · bulles : Comic Neue (gras) | tout en Bangers | |

**Styles à ajouter plus tard** (idées, même mécanique) : *Shōjo* (pastels, fleurs et étincelles en fond, trait fin), *Seinen noir* (gros aplats noirs, peu de texte, gris), *Chibi* (même pantin avec tête 1,3× plus grosse et yeux agrandis : un paramètre de proportion), *Rétro 90* (trame jaunie, contour décalé).

**Bascule dramatique** : le style peut changer en cours de partie (ex. émotion ≥ 4 → `choc` ; accord → retour au style de départ). Transition : un flash blanc d'une case.

## 3. Le pantin (personnage)

Un seul générateur SVG (`viewBox 0 0 200 222`), en calques, de l'arrière vers l'avant :

`cheveux arrière → vêtement → cou → oreilles → visage → barbe → nez → yeux + sourcils → bouche → cheveux avant → lunettes → symboles (manpu)`

- **Proportions** : visage en ovale à menton pointu ; yeux grands (≈ 1/4 de la largeur du visage), placés à mi-hauteur ; nez = un trait ; bouche petite au repos, très grande quand on crie.
- **Paramètres d'identité** (une ligne par personnage, voir `05-PERSONNAGES.md`) : coupe (`spiky`, `short`, `bob`, `bun`, `long`, `hijab`, `turban`, `bald`), couleurs (peau, cheveux, vêtement), lunettes, barbe, accessoires (appareil auditif, canne blanche dans la case large, fauteuil = cadrage plus bas montrant le dossier).
- **Paramètres d'expression** : `brow` (décalage intérieur / extérieur), `eye` (`open`, `narrow`, `arc`, `tiny`, `half`, `closed`, `teary`), `mouth` (`line`, `shout`, `smile`, `wobble`, `o`, `smirk`, `grit`, `frown`), `manpu` (liste).
- **Cadrages** : la même figure, posée dans la case avec `x`, `y`, `scale` : `large` (buste entier, petit), `moyen`, `gros` (visage), `yeux` (bande horizontale sur les yeux), `dos` (silhouette noire unie, sans visage).

### Expressions de base

| Clé | Sourcils | Yeux | Bouche | Symboles |
|---|---|---|---|---|
| neutral | 0 / 0 | open | line | — |
| angry | ↓ intérieur | narrow | shout | vein |
| furious | ↓↓ intérieur | narrow (iris rouge) | grit | vein ×2, fond éclairs |
| happy | ↑ | arc | smile | blush |
| worried | ↑ intérieur | open | wobble | sweat |
| shock | ↑↑ | tiny | o | gloom |
| smug | ↓ léger | half | smirk | sparkle |
| cold | 0 | half | line | — (fond gris, trame) |
| relieved | ↑ | closed | smile | souffle (petit nuage) |
| suspicious | un ↓ un ↑ | half | frown | « ? » |
| thinking | ↑ un côté | open, regard en haut | line de côté | « … » |

### Les symboles (manpu) — le cœur du vocabulaire

| Symbole | Sens | Où |
|---|---|---|
| veine (croix courbe) | colère | front, côté |
| goutte de sueur | gêne, pression | tempe |
| rougeur (hachures) | plaisir, embarras | joues |
| lignes verticales | déprime, choc | front, sous la frange |
| étincelle | assurance, satisfaction | près de la tête |
| petit nuage | soupir, soulagement | bouche |
| « ? » / « ! » / « … » | perplexité / surprise / silence | au-dessus |
| éclair entre deux regards | affrontement | entre deux têtes (case duo) |
| fumée sur la tête | exaspération | sommet du crâne |

## 4. Les cases

- **Largeur** : la colonne fait 100 % de l'écran sur mobile, 420–480 px au centre sur ordinateur. Les cases s'empilent verticalement avec une gouttière de 8 px (couleur `--panel-gap`).
- **Formes** (via `clip-path`) : `droite`, `biseau-bas`, `biseau-haut`, `penchée` (les deux), `éclat` (polygone dentelé, pour l'impact), `bande` (très basse, pour un texte ou une jauge), `pleine-page` (splash de fin).
- **Hauteurs types** : bande 90 px · normale 220–260 px · grande 320–380 px · pleine page 100 vh.
- **Fonds** générés : `bureau` (fenêtre + horizon, lignes), `trame` (dégradé de points), `vitesse` (lignes de concentration vers le visage), `éclairs`, `fleurs` (shōjo), `noir`, `blanc`, `couloir` (perspective : 6 lignes), `porte` (rectangle + silhouette).
- **Débordement** : une bulle ou une onomatopée peut **sortir de la case** (au-dessus de la gouttière) : c'est très manga et ça ne coûte rien (`overflow: visible` sur un calque de texte séparé).

## 5. Textes

| Type | Forme | Police | Usage |
|---|---|---|---|
| bulle | ovale + pointe | Comic Neue 700 | réplique normale |
| bulle hurlée | dentelée (polygone généré) | Comic Neue 900 MAJUSCULES | colère, ultimatum |
| bulle pensée | nuage (cercles) + petites bulles | Comic Neue italique | ce que l'autre pense (révélé par une question) |
| chuchotement | contour pointillé | Comic Neue 400 | aparté, porte-parole |
| récitatif | rectangle, coin de case | UI, petites capitales | narration : « Deux minutes plus tard… » |
| onomatopée | sans bulle, rotation −15° à +10°, contour épais | Bangers | BAM, CLAC, TOC, GRRR, … |
| badge de réaction | pastille | UI gras | nom de la réaction (« S'emporte 🤬 ») |

**Onomatopées (lexique éditable)** : `BAM!` (impact du jeton) · `GRRR!` (colère) · `CLAC!` (porte) · `TOC TOC` (retour) · `DRRING` (téléphone, appel au décideur) · `…` (silence) · `HA HA!` (rire) · `GLOUPS` (gêne) · `TCHAC` (accord, poignée de main) · `BOUM` (explosion) · `TIC TAC` (délai) · `PFFF` (soupir) · `SCRIBB` (prend des notes) · `SLURP` (café, pause).

## 6. Mouvement (piloté par le défilement)

Chaque case a une progression `p` de 0 à 1 selon sa position dans l'écran (0 quand son haut entre par le bas, 1 quand elle atteint le tiers supérieur). Les éléments d'une case ont chacun un créneau dans `p` (même syntaxe que `data-in` d'anim-kit : `effet début durée`, mais exprimé en fraction de `p`).

| Effet | Usage |
|---|---|
| `zoom` | gros plan qui « arrive » |
| `pop` (rebond) | onomatopée, bulle hurlée |
| `wipe` | case qui se dévoile en balayage |
| `shake` | impact (seulement si effets activés) |
| `count` | chiffre qui défile (jauges) |
| `draw` | tracé SVG (lignes de vitesse qui se dessinent) |
| `slide` | silhouette qui sort du cadre |

Si l'utilisateur remonte, `p` diminue : l'animation se rembobine. Avec `prefers-reduced-motion` ou effets coupés : chaque case s'affiche directement à `p = 1`.
