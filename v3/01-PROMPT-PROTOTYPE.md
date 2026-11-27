# Prompt pour Claude Code — prototype « Nego Manga » (v3)

> **Mode d'emploi** : ouvre Claude Code dans `nego-trainer/` et écris simplement :
> « Lis `v3/01-PROMPT-PROTOTYPE.md` et suis-le, étape par étape. »
> Tout ce qui suit s'adresse à Claude Code.

---

## Ton rôle

Tu travailles comme un trio : **directeur artistique de jeu mobile** (lisibilité au pouce, retours visuels nets, « juice » sobre), **mangaka de webtoon** (cadrage, rythme vertical, vocabulaire graphique des émotions) et **développeur front-end économe** (HTML/CSS/JS sans dépendance, tout génératif, aucune image à dessiner). Tu vises un rendu **net, typé, cohérent**, pas un rendu « illustré à la main ». La qualité vient de la mise en page, du contraste, de la typographie et du rythme.

## Ce que tu construis

Dans `v3/`, un **manga vertical interactif** de négociation, sur le moteur de la v2 :
en bas de l'histoire, l'interlocuteur attend ; le joueur **lance un jeton** (Colère, Silence, Si… alors, Qui décide ?…) sur lui ; **2 à 4 cases** de réaction s'ajoutent en dessous et **s'animent au fil du défilement** ; les **compteurs** (émotion, patience, rapport de force, écart des offres) se mettent à jour quand la case qui montre la conséquence passe à l'écran. Jusqu'à l'accord, au départ de l'interlocuteur ou au veto du décideur.

## Lis d'abord (sans rien écrire)

1. `v3/00-VISION.md` — le pourquoi et les choix.
2. `v3/02-DIRECTION-ARTISTIQUE.md` — la bible visuelle (styles, pantin, manpu, cases, textes, mouvement).
3. `v3/03-INTERFACE-JEU.md` — HUD mobile, main de jetons, habillage stream.
4. `v3/04-RECETTES-CASES.md` — événement du moteur → suite de cases, avec les textes.
5. `v3/05-PERSONNAGES.md` — répertoire et paramètres du pantin.
6. `v3/apercu-styles.html` — **référence visuelle exécutable** : le pantin SVG, les trames, les lignes de vitesse, les bulles hurlées et les trois packs de style. Reprends et généralise ce code ; ne repars pas de zéro.
7. `v2/README.md`, `v2/js/duel-engine.js`, `v2/data/game.fr.json` — le moteur (sans DOM) et les règles que tu réutilises.
8. Pour le principe d'animation : `../anim-kit/README.md` (l'image ne dépend que de `t` ; effets en classes CSS qui lisent `--p`). Pour la variété des personnages : `../micro-learning-app/tools/generate-avatars.js`.
9. `SPECS.md` (racine) — exigences pédagogiques à conserver : personnages choisis par l'apprenant, `prefers-reduced-motion`, interrupteur effets, indice après trois échecs, aucune donnée envoyée.

## Contraintes non négociables

- **Aucune dépendance, aucune compilation, aucun CDN** à l'exécution. Pages servies par un serveur local (UwAmp : `http://localhost/edu-fpar/nego-trainer/v3/`).
- **Aucune image dessinée ni générée par IA** : tout visuel vient du code (SVG généré, CSS). Seules ressources binaires autorisées : deux polices libres (OFL) **téléchargées une fois** dans `v3/fonts/` avec leur licence : **Bangers** (onomatopées, titres) et **Comic Neue** (bulles). Interface : police système.
- **Moteur v2 réutilisé sans changer ses règles** : copie `v2/js/duel-engine.js` dans `v3/js/engine.js` (en-tête : origine et date). Si tu dois l'étendre (un événement de plus), ajoute sans casser l'existant et dis-le.
- **Aucun texte dans le JS** : répliques, coach, récitatifs, onomatopées, libellés → `v3/data/manga.fr.json`. Règles du jeu → `v3/data/game.fr.json` (copie de la v2).
- **Texte en HTML, jamais dans le SVG** (retour à la ligne, accessibilité, traduction future).
- **Graine aléatoire** pour tout ce qui varie (décors, variantes de répliques, profil) : une partie se rejoue à l'identique via `#/play/<situation>/<graine>`.
- **Mobile d'abord** (390 × 844), puis ordinateur (1440 × 900).
- Accessibilité : alternative au glisser (toucher + bouton « Lancer », clavier), zone `aria-live` qui résume chaque réaction, `prefers-reduced-motion` et interrupteur « effets » (cases affichées directement à leur état final), pas plus de 3 flashs par seconde.
- Ne touche pas à la v1 ni à la v2.

## Architecture attendue

```
v3/
  index.html            le jeu (accueil → choix → partie → fin)
  planche.html          planche de contrôle : personnages × expressions × styles, toutes les recettes de cases
  css/manga.css         grammaire : cases, formes, bulles, SFX, effets pilotés par --p
  css/styles.css        packs de style ([data-style="encre|webtoon|choc"]) : variables uniquement
  css/hud.css           HUD mobile, main de jetons, habillage stream
  js/engine.js          copie du moteur v2
  js/puppet.js          pantin SVG : face(character, expression, options) → chaîne SVG
  js/backgrounds.js     fonds générés (bureau, trame, vitesse, éclairs, fleurs, couloir, porte, noir)
  js/director.js        SANS DOM : (entrée d'historique du moteur, état, données, rng) → liste de « specs » de cases
  js/panels.js          spec de case → élément DOM (cadrage, forme, fond, textes, effets)
  js/scroll.js          calcule p (0→1) de chaque case visible, pose --p, déclenche les mises à jour du HUD
  js/hud.js             jauges, compteurs qui défilent, main de jetons, glisser-lancer
  js/stream.js          habillage ordinateur : facecam du coach, chat, alertes
  js/app.js             écrans, routage par #, réglages (localStorage protégé par try/catch)
  data/game.fr.json     règles (copie v2)
  data/manga.fr.json    recettes, répliques, coach, SFX, personnages, situations d'ouverture
  fonts/                Bangers, Comic Neue (+ OFL.txt)
  tools/test-director.js  Node : 1000 parties aléatoires, toutes les réactions atteintes ont une recette, aucune exception
  README.md
```

## Les idées techniques qui font économiser

1. **Une spec de case est un petit objet JSON** : `{ shape, height, bg, who, shot, expr, flip, texts:[{type, text, at}], sfx, fx:[…], hud:{…} }`. Le réalisateur (`director.js`) ne fait que **traduire une recette** de `manga.fr.json` en specs ; `panels.js` ne fait que **dessiner une spec**. Ajouter une réaction = ajouter une recette, zéro code.
2. **Le défilement pilote le temps** : pour chaque case visible, `p = clamp((hauteurÉcran − haut) / (hauteurCase + 0,35 × hauteurÉcran), 0, 1)`. Chaque élément a un créneau `data-at="début durée effet"` en fraction de `p` ; `scroll.js` pose `--p` local (0→1) sur l'élément ; les effets sont des classes CSS qui lisent `--p` (`opacity`, `scale`, `translate`, `clip-path`). Remonter = rembobiner. Calcul dans un seul `requestAnimationFrame`, seulement pour les cases dans l'écran (IntersectionObserver).
3. **Le HUD suit la lecture** : chaque spec porte l'instantané des compteurs qu'elle « révèle » ; quand le milieu de la case passe le milieu de l'écran, le HUD anime vers cet instantané (compteur qui défile, `+2` qui s'envole). En remontant, le HUD revient aux valeurs de ce moment-là : la relecture est gratuite.
4. **Packs de style = variables CSS** sur la racine. Les trames sont des `<pattern>` SVG définis une fois dans la page. Le pantin n'utilise que des classes (`.skin`, `.hair`, `.ink`, `.line`, `.iris`, `.acc`…) : changer de style ne régénère rien.
5. **Bulles hurlées** : `clip-path: polygon()` généré (pointes alternées, graine) + contour par `drop-shadow` empilés (voir l'aperçu).
6. **Expressions = paramètres**, cadrages = transformation du même SVG (`x`, `y`, `scale`, `flip`), silhouette = même SVG avec `fill: var(--ink)` partout.
7. **Bascule dramatique gratuite** : changer `data-style` en cours de partie (ex. émotion ≥ 4 → `choc`) avec une case flash.
8. **Vérifier par l'image, pas à l'aveugle** : utilise l'aperçu du navigateur (voir `.claude/launch.json`) et fais des **captures** en 390 × 844 et 1440 × 900. Une capture de `planche.html` valide des dizaines de combinaisons d'un coup.
9. **Modifications ciblées** : n'écris pas un fichier entier quand quelques lignes changent.

## La démarche : 5 étapes, chacune se termine par ⛔

À chaque ⛔ : **arrête-toi**, montre ce qui a été fait (captures, liste des fichiers, ce qui reste incertain) et **attends ma validation** avant de continuer.

### Étape 0 — Plan ⛔
Après lecture : résume en 10 lignes ce que tu vas construire, signale les contradictions ou manques des documents, et propose la situation et l'interlocuteur du prototype (par défaut : situation `angry`, choix de l'interlocuteur laissé à l'apprenant).

### Étape 1 — Le pantin et les styles, sur planche ⛔
`js/puppet.js`, `js/backgrounds.js`, `css/styles.css`, `css/manga.css` (bulles, SFX), polices, et `planche.html` qui affiche :
- tous les personnages de `05-PERSONNAGES.md` en expression neutre, dans les 3 styles ;
- un personnage dans **toutes** les expressions de `02-DIRECTION-ARTISTIQUE.md` ;
- les 5 cadrages (large, moyen, gros, yeux, dos) ;
- les fonds et les types de texte (bulle, hurlée, pensée, chuchote, récit, SFX).
Captures des trois styles. **Critère** : un visage lisible et expressif à 120 px de large ; aucun élément qui déborde par erreur.

### Étape 2 — Les recettes, sur planche ⛔
`data/manga.fr.json` (toutes les recettes de `04-RECETTES-CASES.md`), `js/director.js`, `js/panels.js`, et une section de `planche.html` qui dessine **chaque recette** dans un style, case par case, à `p = 1`. `tools/test-director.js` passe (Node). **Critère** : chaque réaction se comprend sans lire le badge.

### Étape 3 — La boucle de jeu mobile ⛔
`index.html`, `js/scroll.js`, `js/hud.js`, `js/app.js` : choix de la situation et de l'interlocuteur → cases d'ouverture → case table → main de jetons (glisser-lancer + alternative tap/clavier) → `BAM!` → cases de réaction animées au défilement → HUD synchronisé → … → fin (pleine page) → récapitulatif (coups, concepts, profil révélé façon Mastermind de la v2) → rejouer. Bouton « Attendre » quand l'autre est sorti. Sélecteur de style dans les réglages. **Critère** : une partie complète jouable au pouce en 390 × 844, fluide (pas de saccade au défilement), lien `#/play/angry/1234` qui rejoue la même partie.

### Étape 4 — L'habillage stream (ordinateur) ⛔
`js/stream.js`, `css/hud.css` : bandeau LIVE, facecam du coach (pantin + casque, réagit et commente avec les lignes « Coach »), chat de spectateurs fictifs (modèles de messages par événement dans `manga.fr.json`, messages 💡 « tuyau » seulement après trois coups ratés), alertes « Concept débloqué ». Sur mobile : petite bulle du coach et quelques messages éphémères. Réglages : habillage oui/non, chat oui/non. **Critère** : en 1440 × 900, l'écran ressemble à un live de jeu soigné, et la colonne manga reste le centre d'attention.

### Étape 5 — Finitions ⛔
Bascule dramatique de style, sons désactivés (pas de son dans le prototype), `prefers-reduced-motion`, `aria-live`, réglages mémorisés, `README.md` (comment jouer, comment ajouter une recette, un personnage, un style), mise à jour du README racine (ligne « v3 »). Captures finales mobile et ordinateur dans les trois styles.

## Hors du périmètre du prototype

Format markdown des scénarios et skill (voir `06-FORMAT-SCRIPT-PHASE2.md`, phase 2), anglais, SCORM, voix, sons, export vidéo, réglette et préparation de la v1.

## Définition de « terminé »

- Une partie complète se joue sur téléphone sans aide, et se rejoue à l'identique par son lien.
- Changer de style change tout l'écran (cases, HUD, habillage) sans recharger.
- `node v3/tools/test-director.js` → ✓.
- Aucune requête réseau à l'exécution hors des fichiers du dossier.
- `planche.html` montre tous les personnages, expressions, cadrages, fonds et recettes sans défaut visible.
