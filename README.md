# Nego Trainer — Nego Manga

Manga vertical interactif pour s'entraîner à la négociation : en bas de l'histoire, l'interlocuteur attend ; vous **lancez un jeton** (Colère, Silence, Si… alors, Qui décide ?…) ; les **cases de réaction** s'ajoutent en dessous et **s'animent au fil du défilement** ; les **compteurs** bougent quand la case qui montre la conséquence passe à l'écran. Jusqu'à l'accord, au départ de l'autre ou au veto du décideur. Le **profil caché** (résistance au stress, rapport de force, pouvoir de décision) se devine comme au Mastermind et se révèle à la fin.

Nouvelle mise en scène du moteur de la [v2 (Nego Duel)](archive/v2/README.md), dont les règles sont reprises **sans changement**.

- Jouer : `index.html`, servi par un serveur local (UwAmp : `http://localhost/edu-fpar/nego-trainer/`, ou `python -m http.server` à la racine du dépôt).
- Contrôle visuel : `planche.html` (personnages × expressions × styles, cadrages, fonds, objets, textes, **toutes les recettes** case par case).
- Test : `node tools/test-director.js` (1000 parties aléatoires : chaque réaction atteinte a sa recette, aucune exception, une même graine redonne les mêmes cases).

Aucune dépendance, aucune compilation, aucun CDN, aucune image : tout visuel est généré (SVG + CSS). Seules ressources binaires : deux polices libres (OFL) dans `fonts/`. Aucune donnée envoyée ; les réglages restent dans le navigateur (`localStorage`).

## Comment jouer

1. **Jouer** → choisissez la situation, **qui joue en face** (rien n'est attribué par défaut), le coach (facultatif) et le style.
2. **Lancez un jeton** : glissez-le vers le haut sur la case de l'interlocuteur (elle s'entoure d'un halo), ou touchez-le puis « Lancer » (au clavier : Tab jusqu'au jeton, Entrée deux fois). Appui long : ce que fait le jeton.
3. **Faites défiler** : la réaction se dessine case par case, les jauges bougent, le coach commente. La main se rouvre quand la nouvelle case « À vous » arrive au milieu de l'écran (bouton « ↓ Voir la suite » sinon).
4. Si l'autre est sorti : bouton **Attendre**.
5. 🕵️ : placez vos hypothèses sur le profil caché ; elles sont révélées à la fin (● exact, ◐ à 1 près, ○ faux).
6. **Remonter = rembobiner** : les cases et les jauges reviennent à ce moment-là.
7. Une partie se rejoue à l'identique par son lien : `#/play/<situation>/<graine>/<interlocuteur>` (ex. `#/play/angry/1234/fatou`).

**HUD** : émotion de l'autre (0–5), ⏳ patience, 💪 mon rapport de force, écart entre leur offre (○) et ma demande (●).
**Sur ordinateur** (≥ 1024 px) : habillage « stream » — bandeau LIVE, facecam du coach et jauges à gauche, chat de spectateurs à droite, alertes « Concept débloqué » / « Piège ». Les messages 💡 de `prof_nego` (indices) n'arrivent **qu'après trois coups ratés**.
**Réglages** ⚙️ : style, effets (animations, flashs), bascule en style Choc quand l'émotion monte, habillage stream, chat. Avec `prefers-reduced-motion` ou « effets : non », tout s'affiche directement à l'état final. Pas de son dans le prototype.

## Architecture

```
index.html            le jeu (accueil → choix → partie → fin)
planche.html          planche de contrôle
css/styles.css        packs de style ([data-style="encre|webtoon|choc"]) : variables uniquement
css/manga.css         grammaire : pantin, cases, formes, bulles, onomatopées, effets pilotés par --p
css/hud.css           écrans, HUD, main de jetons, fiches, habillage stream
js/engine.js          copie du moteur v2 (sans DOM)
js/puppet.js          pantin SVG : face(personnage, expression, options) → SVG
js/backgrounds.js     fonds, objets et formes générés (graine)
js/director.js        SANS DOM : entrée d'historique du moteur → liste de « specs » de cases
js/panels.js          spec → élément DOM ; setP(élément, p)
js/scroll.js          p de chaque case visible, synchro du HUD avec la lecture
js/hud.js             jauges, main de jetons, glisser-lancer
js/stream.js          coach, chat, alertes, indices
js/app.js             écrans, routage #, réglages
data/game.fr.json     règles (copie v2)
data/manga.fr.json    TOUT le texte : personnages, recettes, répliques, coach, chat, tuyaux, interface
tools/test-director.js
```

Le principe : **le réalisateur traduit, le dessinateur dessine, le défilement pilote le temps.**
`director.js` lit une recette et produit des specs `{ shape, height, bg, shot, who, expr, side, texts:[{type, text, at}], sfx, badge, fx, hud, … }` ; `panels.js` dessine une spec ; `scroll.js` calcule `p = clamp((hauteurÉcran − haut) / (hauteurCase + 0,35 × hauteurÉcran))` et chaque élément animé lit sa propre progression dans son créneau `data-at="début durée"` (classe `fx-zoom`, `fx-pop`, `fx-wipe`, `fx-slide`, `fx-exit`, `fx-shake`, `fx-flash`). Le HUD affiche l'instantané de la dernière case « conséquence » dont le milieu a passé le milieu de l'écran.

## Ajouter une réaction (recette)

Dans `data/manga.fr.json`, section `recipes`, une entrée par réaction du moteur (identifiants de `game.fr.json` → `reactions`, plus les événements `cacophony`, `veto`, `deal`, `outburst`, `timeout`, `away`, `back`) :

```json
"refuse": { "tone": "bad", "coach": "Demander sans rien donner : refus.",
  "lines": ["Non.", "Hors de question."],
  "panels": [ { "shot": "gros", "expr": "cold", "bg": "bureau", "shape": "droite", "say": "bubble" } ] }
```

- `tone` : `good` / `neutral` / `bad` (trois `bad` → un 💡) ; `concept` (A–I, voir `concepts`) : alerte « Concept débloqué » si le coup est réussi.
- `lines` : variantes de réplique (tirées avec la graine), au **vouvoiement**, **sans accord de genre**.
- `panels` (1 à 4) : `shot` = `large` `moyen` `gros` `yeux` `dos` `objet` `duo` `vide` ; `expr` = clé d'expression ou `{ "base": "angry", "mouth": "grit", "manpu": [] }` ; `bg` = `bureau` `trame` `vitesse` `eclairs` `fleurs` `couloir` `porte` `noir` `blanc` ; `shape` = `droite` `biseau-bas` `biseau-haut` `penchee` `eclat` `bande` `pleine-page` ; `say` = `bubble` `shout` `think` `whisper` (porte la réplique) ; `text` (texte propre à cette case) ; `sfx` (onomatopée) ; `caption` (récitatif) ; `prop` (`telephone` `porte` `tasse` `carnet` `montre`) ; `who` (`decider`), `who2` (`player` ou `group` pour un duo) ; `exit: true` (la silhouette sort).
- La case jauge, la case d'action et la case table s'ajoutent toutes seules.
- Vérifier : `node tools/test-director.js`, puis la section « Recettes » de `planche.html`.

Le chat (`stream.react`), les pièges (`stream.traps`) et les tuyaux (`stream.tips`, par réaction ratée ou par condition sur le profil, même syntaxe que les règles) se règlent au même endroit.

## Ajouter un personnage

Une ligne dans `data/manga.fr.json` → `characters` :

```json
{ "id": "lina", "name": "Lina Okafor", "desc": "33 ans, logisticienne", "hair": "curly",
  "skin": "#6b4423", "hairColor": "#1a1a1a", "shirt": "#2a9d8f", "glasses": "round" }
```

Coupes : `spiky` `short` `swept` `bob` `bun` `long` `hijab` `turban` `bald` `afro` `curly`. Options : `glasses` (`rect` `round` `tinted`), `beard` (`short` `full`), `freckles`, `hearingAid`, `earrings`, `wrinkles`, `chair` (fauteuil, plan large), `cane` (canne blanche, plan large). Les teintes du style « Encre » sont calculées depuis les couleurs (ou forcées par `skinBW` / `hairBW`). Contrôler sur `planche.html?who=lina`. Faire relire le répertoire par des personnes concernées avant diffusion.

## Ajouter un style

Dans `css/styles.css`, copier un bloc `[data-style="…"]`, changer les valeurs (papier, encre, épaisseur du trait, iris, accent, fonds, onomatopées, bulles, polices, interface) et la ligne `[data-style="…"] .chr` (couleurs du personnage ou teintes encre) ; puis ajouter `{ "id", "label", "desc" }` dans `styles` de `manga.fr.json`. Rien d'autre à toucher : le pantin, les cases, le HUD et l'habillage lisent ces variables. Contrôler sur `planche.html?style=…`.

## Documents de conception

Dans [docs/conception/](docs/conception/). Ils ont été écrits quand le jeu vivait dans `v3/` : leurs chemins (`v3/…`, `v2/…`, `SPECS.md`) renvoient à l’ancienne organisation, aujourd’hui `./`, `archive/v2/` et `archive/v1/SPECS.md`.

| Fichier | Contenu |
|---|---|
| [00-VISION.md](docs/conception/00-VISION.md) | concept, qualité visuelle atteignable, choix, risques |
| [01-PROMPT-PROTOTYPE.md](docs/conception/01-PROMPT-PROTOTYPE.md) | le prompt de construction (5 étapes avec validations) |
| [02-DIRECTION-ARTISTIQUE.md](docs/conception/02-DIRECTION-ARTISTIQUE.md) | bible visuelle |
| [03-INTERFACE-JEU.md](docs/conception/03-INTERFACE-JEU.md) | HUD mobile, main de jetons, habillage stream |
| [04-RECETTES-CASES.md](docs/conception/04-RECETTES-CASES.md) | réactions → cases (source de `recipes`) |
| [05-PERSONNAGES.md](docs/conception/05-PERSONNAGES.md) | répertoire et paramètres du pantin |
| [06-FORMAT-SCRIPT-PHASE2.md](docs/conception/06-FORMAT-SCRIPT-PHASE2.md) | plus tard : scénarios en markdown |
| [07-VALIDATIONS.md](docs/conception/07-VALIDATIONS.md) | grille de validation |
| [apercu-styles.html](docs/conception/apercu-styles.html) | planche de calibrage d'origine |

### Écarts assumés par rapport aux documents

- Lignes du coach et badges de réaction reformulés **sans accord de genre** (les badges v2 « Vexé », « Méfiant »… sont remplacés dans `manga.fr.json` → `badges`, le fichier de règles reste celui de la v2).
- Le coach parle quand la case conséquence est lue (pas au lancer), pour garder le suspense.
- Le lien de partie inclut l'interlocuteur.
- Les sourcils « colère » / « inquiet » de l'aperçu étaient inversés ; corrigé dans le pantin.

## Archives

Les versions précédentes restent jouables, dans [archive/](archive/README.md) :

- [v1](archive/v1/README.md) : réglette ancre / plancher et dialogue en messagerie, contenu JSON, page enseignant, cahier des charges ([SPECS.md](archive/v1/SPECS.md)).
- [v2](archive/v2/README.md) : « Nego Duel », plateau à profil caché façon Mastermind ; son moteur est celui du jeu actuel.

Auteur : François Parlant.
