# Visuels de Nego Manga

Images pour les articles, les README, les aperçus de lien et les réseaux sociaux, dans les trois langues. Elles sont toutes **régénérées** à partir du jeu : `node tools/screenshots.js` fait tout, `node tools/screenshots.js captures` ne refait que les captures, `node tools/screenshots.js compo` que les mises en scène, et `ONLY=visuels/en node tools/screenshots.js` se limite à une langue.

- Les textes des mises en scène se modifient dans [`tools/visuels.html`](../tools/visuels.html) (objet `T`).
- Ce que montre chaque capture (scénario, coups joués, style) se règle dans [`tools/screenshots.js`](../tools/screenshots.js).

## Mises en scène (`visuels/<langue>/`)

| Fichier | Taille | Usage |
|---|---|---|
| `og.png` | 1200 × 630 | aperçu de lien (LinkedIn, Facebook, X, Mastodon, WhatsApp), image d'en-tête d'article |
| `carre.png` | 1080 × 1080 | post LinkedIn, Instagram |
| `portrait.png` | 1080 × 1350 | post Instagram / LinkedIn en portrait (téléphone + ordinateur) |
| `story.png` | 1080 × 1920 | story, Reel, Short (couverture) |

## Captures (`visuels/<langue>/captures/`)

| Fichier | Ce qu'on voit | Pour illustrer |
|---|---|---|
| `telephone-reaction.png` | jeton Colère, puis la réaction en cases (GRRR!, bulle hurlée), coach et alerte « Concept débloqué » | le principe du jeu |
| `telephone-choc.png` | une colère qui fait basculer l'écran en style Choc | la bascule dramatique, les styles |
| `telephone-choix.png` | l'écran de choix : bibliothèque de scénarios, ouvrir un `.md`, partager, SCORM | les scénarios, l'enseignant |
| `ordinateur-stream.png` | l'habillage « stream » : facecam du coach, jauges, chat, alerte | l'usage en classe, la projection |
| `fin-bilan.png` | le bilan de fin : coups, concepts visés et atteints, profil caché révélé (● ◐ ○), bilan du scénario | l'évaluation, le débriefing |
| `planche.png` | la planche de contrôle : toutes les recettes case par case | la fabrication, la qualité |
| `lab.png` | le lab : éditeur de recette et aperçu en direct | la personnalisation |
| `enseignant.png` | l'espace enseignant : vérification d'un scénario avec le vrai moteur | l'écriture avec une IA |

## Textes de post proposés

**Français.** Négocier, c'est lire l'autre. Nego Manga est un manga interactif pour s'y entraîner : lancez un jeton (colère, silence, « si… alors », « qui décide ? »), faites défiler et voyez la réaction se dessiner, puis devinez le profil caché de votre interlocuteur. Gratuit, sans compte, en français, anglais et espagnol. Les enseignants écrivent leurs scénarios en markdown, avec l'aide d'une IA, et les exportent en SCORM.

**English.** Negotiating means reading the other side. Nego Manga is an interactive manga to practise it: throw a token (anger, silence, "if… then", "who decides?"), scroll and watch the reaction unfold, then guess your counterpart's hidden profile. Free, no account, in English, French and Spanish. Teachers write their own scenarios in markdown, with help from an AI, and export them as SCORM.

**Español.** Negociar es leer a la otra parte. Nego Manga es un manga interactivo para entrenarlo: lance una ficha (enfado, silencio, «si… entonces», «¿quién decide?»), desplácese y vea dibujarse la reacción, y adivine el perfil oculto de su interlocutor. Gratis, sin cuenta, en español, francés e inglés. El profesorado escribe sus escenarios en markdown, con ayuda de una IA, y los exporta en SCORM.
