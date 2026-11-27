# Nego Manga — s'entraîner à la négociation en manga interactif

[English](README.en.md) · [Español](README.es.md)

🎬 **[Nego Manga en 26 secondes](intro.html)** : l'intro animée (FR, EN, ES).

Un **manga vertical interactif** pour s'entraîner à la négociation. En bas de l'histoire, l'autre partie attend. Vous **lancez un jeton** (Colère, Silence, Si… alors, Qui décide ?…). Les **cases de réaction** se dessinent au fil du défilement, et les **jauges** bougent quand vous lisez la case qui montre la conséquence. Le **profil caché** de l'autre partie (résistance au stress, rapport de force, pouvoir de décision) se devine comme au Mastermind et se révèle à la fin.

<p align="center">
  <img src="visuels/fr/captures/telephone-reaction.png" alt="Une partie sur téléphone : le jeton Colère, puis la réaction en cases (GRRR!, bulle hurlée)" width="300">
  <img src="visuels/fr/captures/ordinateur-stream.png" alt="Sur ordinateur : habillage façon stream, avec le coach en facecam, les jauges et le chat" width="520">
</p>

Le jeu est **gratuit**, sans compte, sans installation et sans envoi de données. Il ne contient aucune image : tout est généré en SVG et CSS. Il est disponible en **français, anglais et espagnol**.

## Ce que fait Nego Manga

- **Jouer** sur téléphone (au pouce) ou sur ordinateur (habillage « stream » : coach en facecam, chat de spectateurs, alertes « Concept débloqué »). L'apprenant choisit **qui joue en face** parmi 12 personnages variés, et les répliques ne portent **aucun accord de genre**.
- **Apprendre** : un coach nomme ce qui s'est passé après chaque coup. Des tuyaux 💡 arrivent **après trois coups ratés**. Le bilan reprend les coups joués, les concepts mis en œuvre (A à I) et le profil deviné.
- **Scénarios en markdown** : une situation écrite (ouverture, répliques, coach, bilan) dans un fichier `.md` lisible par un enseignant, à ouvrir ou à glisser dans le jeu. → [format](docs/format-scenario.md)
- **Liens et QR code** vers un scénario, une partie précise ou le jeu, dans la langue choisie.
- **Export SCORM** 1.2 ou 2004 pour Moodle ou une autre plateforme : reprise de la partie en cours, « terminé » en fin de partie, note sur 100.
- **IA** : une consigne prête à copier, une **skill** avec vérificateur, `llms.txt`. Une IA peut convertir un cas ou une situation au format du jeu. → [espace enseignant](teacher.html)
- **Lab** : créer des recettes de cases, des personnages, des styles et des situations, avec un aperçu en direct. → [lab](lab.html)

Pour lancer le jeu, ouvrez `index.html` servi par un serveur web : UwAmp (`http://localhost/edu-fpar/nego-trainer/`) ou `python -m http.server` à la racine. À la première visite, l'intro animée s'ouvre une fois ; le bouton « 🎬 Revoir l'intro » la relance (accueil et ⚙️). Elle ne s'ouvre ni sur un lien direct ni dans un paquet SCORM ; `?intro=0` la désactive.

## Comment jouer

1. **Jouer** → choisissez un **scénario** de la bibliothèque (ou une situation libre), **qui joue en face**, le coach et le style.
2. **Lancez un jeton**. Vous pouvez le glisser vers le haut sur la case de l'interlocuteur. Vous pouvez aussi le toucher puis appuyer sur « Lancer ». Au clavier, Entrée deux fois.
3. **Faites défiler** : la réaction se dessine case par case. **Remonter rembobine** : les cases et les jauges reviennent à ce moment-là.
4. 🕵️ : placez vos hypothèses sur le profil caché. ⚙️ : la langue, le style, les effets (`prefers-reduced-motion` est respecté), l'habillage et le chat, le partage et l'export SCORM.

## Écrire un scénario

````markdown
---
format: nego-manga/1
lang: fr
title: Le fournisseur en colère
situation: angry
profile: random
concepts: F, C, E
---

# Le fournisseur en colère
> Livraison en retard, prix en hausse : votre fournisseur arrive déjà énervé.

## Ouverture
```case
gros vitesse colère
hurlée: "Vous avez vu vos conditions de paiement ?!"
```

## Réactions
### escalate
- Encore une menace et je m'en vais.

## Coach
- escalate: Face à un fournisseur déjà en colère, répondre par la colère rapproche de la rupture.

## Bilan
Faites redescendre l'émotion, sachez qui décide, échangez au lieu de céder.
````

- **Format complet** : [français](docs/format-scenario.md) · [English](docs/format-scenario.en.md) · [español](docs/format-scenario.es.md). Les mots-clés des cases existent dans les trois langues.
- **Bibliothèque** : `scenarios/<langue>/*.md`. Le même nom de fichier relie les trois langues. Après un ajout, lancez `node tools/build-scenarios.js`.
- **Vérifier** : `node tools/check-scenario.js mon-scenario.md`, ou collez le texte dans l'[espace enseignant](teacher.html). Le vérificateur fait tourner le vrai moteur sur des centaines de parties.
- **Avec une IA** : l'[espace enseignant](teacher.html) prépare la consigne (public, cas, concepts, langue). Une IA qui exécute du code peut utiliser la [skill](skill/nego-manga-scenario/SKILL.md) (archive `skill/nego-manga-scenario.skill`). Voir aussi [instructions pour une IA](docs/instructions-ia.md) et [llms.txt](llms.txt).

## Liens

| Lien | Ouvre |
|---|---|
| `?lang=fr\|en\|es` | la langue |
| `?scenario=angry-supplier` | un scénario de la bibliothèque |
| `?md=<adresse d'un .md>` | un fichier en ligne |
| `?z=<texte compressé>` | un fichier ouvert ou déposé : le texte voyage dans le lien (bouton Partager) |
| `#/play/<situation>/<graine>/<personnage>` | **la même partie**, à l'identique |
| `?style=encre\|webtoon\|choc` | un style, sans l'enregistrer |

Le bouton **🔗 Partager** propose ces liens dans la langue de votre choix, avec un bouton pour copier et un **QR code** à télécharger en SVG. Le QR code est fait par `vendor/qrcode.js` (Kazuhiko Arase, licence MIT).

## Export SCORM

Dans le jeu : ⚙️ → « Exporter en SCORM », ou le bouton 📦 de l'écran de choix. En ligne de commande : `node tools/export-scorm.js --scenario scenarios/fr/angry-supplier.md --version 1.2`.

Le paquet contient le jeu complet, le scénario (ou la situation) et la langue. La partie en cours est mémorisée et reprise. Le statut passe à « terminé » en fin de partie. La note sur 100 se compose ainsi : **40** pour l'accord obtenu, **30** pour le profil deviné (● = 1, ◐ = ½), **30** pour les concepts mis en œuvre.

## Lab des gabarits

[`lab.html`](lab.html) contient quatre éditeurs avec aperçu en direct, qui utilisent le même code que le jeu :

- **Recettes de cases** : la mise en scène d'une réaction (cadrage, expression, fond, forme, texte, onomatopée).
- **Personnages** : coupe, couleurs, accessoires. On voit les 11 expressions et les 3 styles.
- **Styles** : toutes les variables CSS d'un pack. La planche d'exemple se recolore en direct.
- **Situations** : valeurs de départ et cases d'ouverture.

« Enregistrer » garde le gabarit dans le navigateur, et le jeu s'en sert aussitôt. « Exporter » produit du JSON, du CSS ou un bloc de scénario à partager.

<p align="center"><img src="visuels/fr/captures/lab.png" alt="Le lab : formulaire d'une recette de cases et aperçu en direct" width="640"></p>

## Pour développer

```
index.html · intro.html · planche.html · teacher.html · lab.html
css/styles.css     packs de style (variables)        css/manga.css   pantin, cases, bulles, effets
css/hud.css        écrans, HUD, main, partage, stream
js/engine.js       moteur (règles, sans DOM)          js/director.js  événement → specs de cases (sans DOM)
js/puppet.js       pantin SVG                          js/backgrounds.js fonds, objets, formes
js/panels.js       spec → DOM                          js/scroll.js    le défilement pilote le temps
js/hud.js · js/stream.js · js/app.js                   js/i18n.js      langues
js/scenario.js     scénarios markdown                  js/checker.js   vérification (navigateur et Node)
js/share.js        liens, QR                           js/scorm.js · js/scorm-runtime.js   SCORM
js/custom.js · js/lab.js   gabarits du lab            js/intro-launcher.js  intro à la première visite
intro/kit/anim.{css,js}    copie d'anim-kit (moteur de l'intro)   intro/data.js  données du jeu pour l'intro
data/{game,manga}.{fr,en,es}.json   règles et TOUT le texte
scenarios/<langue>/*.md · skill/ · docs/ · tools/ · visuels/ · vendor/ · fonts/ (Bangers, Comic Neue : OFL)
```

| Commande | Vérifie ou produit |
|---|---|
| `node tools/test-director.js` | 1000 parties par langue : chaque réaction a sa recette, relecture identique |
| `node tools/i18n-check.js` | mêmes clés, règles et variables en FR, EN et ES |
| `node tools/check-scenario.js f.md` | un scénario |
| `node tools/build-scenarios.js` | `scenarios/index.json` |
| `node tools/build-skill.js` | la skill et son archive `.skill` |
| `node tools/export-scorm.js` | un paquet SCORM |
| `node tools/build-intro.js` | `intro/data.js`, après une modification de `data/` |
| `node tools/screenshots.js` | les captures et visuels de `visuels/<langue>/` ([catalogue](visuels/README.md)) |

Pour **ajouter une réaction, un personnage ou un style** à la main : `data/manga.<langue>.json` (`recipes`, `characters`, `styles`) et `css/styles.css`, dans les trois langues. Lancez ensuite `node tools/i18n-check.js`. Le lab produit ces mêmes blocs. Le principe : *le réalisateur traduit, le dessinateur dessine, le défilement pilote le temps*. Les documents de conception sont dans [docs/conception/](docs/conception/).

## Archives

Les versions précédentes restent jouables, dans [archive/](archive/README.md) :

- [v1](archive/v1/README.md) : réglette et dialogue en messagerie.
- [v2](archive/v2/README.md) : « Nego Duel ». Son moteur est celui de Nego Manga.

Auteur : François Parlant.
