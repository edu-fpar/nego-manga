# Nego Manga (v3) — la réflexion de départ

> Document de cadrage. À relire avant de modifier le prompt (`01-PROMPT-PROTOTYPE.md`).
> Il répond aux quatre questions posées au départ et fixe les choix qui rendent le projet faisable sans « grande création ».

## Le concept en une phrase

Un **manga vertical interactif** (format webtoon) : en bas de l'histoire, on **lance un jeton** de négociation (Colère, Silence, Si… alors, Qui décide ?…) sur l'interlocuteur ; les **cases suivantes se dessinent sous nos yeux** au fil du défilement et montrent sa réaction (il s'emporte, il sort, il appelle son patron, il cède…), pendant que les **compteurs** (émotion, patience, écart des offres) montent ou descendent.

On réutilise la mécanique déjà écrite et testée de la **v2 (Nego Duel)** : profil caché à deviner, jetons par registres, règles dans un JSON, moteur sans DOM. La v3 est une **nouvelle mise en scène** de ce moteur, pas un nouveau jeu.

## Pourquoi ce format colle à la négociation

- La négociation, c'est **action → réaction de l'autre**. La case suivante est exactement ce moment-là : on lance, on fait défiler, on découvre.
- Le défilement donne le **rythme du suspense** : la réaction n'est pas affichée d'un bloc, elle arrive case par case (le visage se ferme, l'onomatopée tombe, la jauge grimpe).
- Le manga a un **vocabulaire visuel des émotions** très codifié (veine de colère, goutte de sueur, lignes de déprime, éclairs dans le fond). C'est précisément ce qu'on doit faire lire à l'étudiant : le **tempérament** de l'autre et l'effet de son coup.
- Un webtoon se relit en remontant : la **relecture** (debriefing) est gratuite, l'histoire de la partie reste affichée.

## Question 1 — Quelle qualité visuelle sans grande création ?

Voir `apercu-styles.html` (ouvrir dans le navigateur) : même scène, même personnage, **trois styles**, zéro image.

**Ce qui se génère très bien (et fait 80 % de « l'effet manga »)**

| Élément | Technique | Coût |
|---|---|---|
| Cases biseautées, gouttières noires, débordements | `clip-path` | quasi nul |
| Trames (screentones) | `<pattern>` SVG de points | quasi nul |
| Lignes de vitesse / de concentration | SVG généré avec une graine aléatoire | une fonction |
| Onomatopées (BAM, GRRR, TOC…) | texte HTML, police d'affiche, contour, rotation | une classe CSS |
| Bulles : normale, hurlée (dentelée), pensée, chuchotée | HTML + `clip-path` généré | une fonction |
| Symboles d'émotion (*manpu*) : veine, sueur, rougeur, déprime, étincelle | 5 petits tracés SVG | une fois pour toutes |
| Visages expressifs | **un seul pantin SVG paramétré** (sourcils, yeux, bouche, symboles) | une fois pour toutes |
| Changement de style | ~15 variables CSS par « pack » | un bloc CSS par style |

**Ce qui coûte cher et qu'on évite** : corps entiers en mouvement, mains, perspective de décors détaillés, dessin « à la main ». Le manga lui-même cadre énormément en **buste et gros plan** : on en fait une règle (voir `02-DIRECTION-ARTISTIQUE.md`).

**Niveau réaliste visé** : graphisme net et typé, entre un webtoon « flat » et une interface de jeu stylée (pensez *Reigns*, *Florence*, les menus de *Persona*). Pas un mangaka. L'impression de qualité viendra de la **mise en page, du rythme et de la typographie**, pas du trait.

**Styles qui changent sans tout refaire** : un pack de style = des variables CSS (couleurs, épaisseur de trait, trames, polices) + éventuellement un filtre. Le pantin, les cases et les recettes ne changent pas. On peut même **changer de style en cours de partie** (ex. bascule en style « Choc » quand l'émotion atteint 4 : la tension se voit).

**Plus tard, si on veut monter en gamme** : le pantin a des « calques » (cheveux, visage, vêtement). On pourra remplacer un calque par un dessin fait main ou par une image (PNG/SVG d'un illustrateur, ou générée une fois par une IA d'image) sans toucher au moteur. Le procédural est le plancher, pas le plafond.

## Question 2 — Le mini prototype

Une **situation** (« En colère » ou « Attend » de la v2), un **interlocuteur** choisi parmi 5, **un style** (+ sélecteur des deux autres), la **main de jetons** de la v2, et la boucle : lancer → cases → compteurs → … → fin (accord, départ, veto du décideur). Mobile d'abord. Détail et étapes dans `01-PROMPT-PROTOTYPE.md`.

## Question 3 — Une interface de jeu vidéo mobile, et le cadre « stream »

- **Mobile (portrait)** : barre de statut en haut (jauges, tour, profil caché à deviner), le manga au centre, **la main de jetons** en bas comme dans un jeu de cartes mobile. Le pouce lance, le pouce fait défiler.
- **Ordinateur (paysage)** : le manga reste une **colonne 9:16** au centre, entourée d'un **habillage façon stream** (Twitch) : à gauche la « facecam » du **coach** (un personnage qui réagit et commente : c'est le retour pédagogique), à droite un **chat** de spectateurs fictifs (réactions, et de temps en temps un message « tuyau » = l'indice), en bas un **bandeau d'alertes** (« Concept débloqué : concession conditionnelle »).
- L'habillage est **un thème** qui suit le pack de style, et peut se couper (« mode sobre » pour la classe).

Détail dans `03-INTERFACE-JEU.md`.

## Question 4 — Les scénarios en markdown (phase 2)

Même principe que contract-lab et micro-learning-app : un fichier `.md` lisible par un enseignant, produit par une IA grâce à une skill, vérifié par un script qui fait tourner le moteur. **On n'écrit pas ce format maintenant**, mais le prototype doit déjà **séparer le contenu (JSON) du moteur et de la mise en scène**, pour que le passage au markdown ne soit qu'un convertisseur. Ébauche dans `06-FORMAT-SCRIPT-PHASE2.md`.

## Les astuces pour dépenser peu (de tokens et de temps)

1. **Tout en données, rien dessiné à la main** : un pantin paramétré + des « recettes de cases ». Une nouvelle réaction = une ligne de tableau, pas du code.
2. **Une planche de contrôle avant le jeu** (comme `kit/planche.html` d'anim-kit) : tous les personnages × expressions × styles, toutes les recettes de cases, sur une page. **Une capture d'écran valide tout d'un coup**, au lieu de dix allers-retours.
3. **Graine aléatoire partout** : décors et parties reproductibles (`#/play/angry/1234`), donc captures comparables et bugs rejouables.
4. **Le défilement pilote le temps** (principe anim-kit : l'image ne dépend que de `t`) : pas de chronologie à gérer, on remonte = on rembobine.
5. **Texte en HTML, jamais dans le SVG** : retour à la ligne automatique, traduction, accessibilité, lecture à voix haute.
6. **On réutilise le moteur v2 tel quel**. La v3 ajoute une couche « réalisateur » qui traduit les événements du moteur en suite de cases.
7. **Étapes courtes avec validation** (⛔) : Claude Code s'arrête et montre une capture avant de passer à la suite.
8. **Pas de bibliothèque, pas de génération d'images par IA, polices libres embarquées.**

## Risques et garde-fous

- **Le jeu doit rester un exercice** : chaque réaction nomme ce qui s'est passé (badge « S'emporte », « Concession sans contrepartie »), le coach explique, le bilan relie aux concepts.
- **Représentations** : répertoire de personnages varié, choisi par l'apprenant (comme v1/v2) ; répliques sans accord de genre dépendant du personnage ; faire relire par des personnes concernées.
- **Effets** : respect de `prefers-reduced-motion`, interrupteur « effets », pas plus de 3 flashs par seconde (photosensibilité).
- **Performance mobile** : animer seulement les cases visibles, peu de filtres SVG, pas de `feTurbulence` animé.
