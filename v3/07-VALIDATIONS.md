# Grille de validation — ce que tu regardes à chaque ⛔

> Pour toi, quand Claude Code s'arrête. Coche, et renvoie-lui seulement ce qui ne va pas, en citant la ligne.

## Étape 1 — Pantin et styles (`planche.html`)

- [ ] À 120 px de large, je reconnais l'expression **sans légende** (colère, inquiétude, choc, narquois…).
- [ ] Les personnages se distinguent au premier coup d'œil (coupe, peau, vêtement, accessoires).
- [ ] Aucun personnage n'a l'air plus « méchant » qu'un autre en expression neutre.
- [ ] Les trois styles sont vraiment différents (pas trois variantes de couleur du même).
- [ ] Les bulles hurlées et les onomatopées ont du punch ; le texte reste lisible.
- [ ] Rien ne déborde par erreur (cheveux coupés, bulle hors case non voulue).

## Étape 2 — Recettes

- [ ] Chaque réaction se comprend sans lire le badge.
- [ ] Les répliques sonnent juste (vouvoiement, pas d'accord de genre qui dépend du personnage).
- [ ] Les lignes du coach nomment le concept sans faire la leçon.
- [ ] `test-director.js` passe.

## Étape 3 — Boucle mobile (390 × 844)

- [ ] Je lance un jeton au pouce du premier coup ; l'alternative tap + « Lancer » marche.
- [ ] Le suspense fonctionne : je **veux** faire défiler pour voir la réaction.
- [ ] Les compteurs bougent au moment où je vois la case concernée (pas avant).
- [ ] En remontant, les animations se rembobinent et le HUD revient en arrière.
- [ ] Pas de saccade ; pas de défilement imposé (sauf le petit défilement d'invitation).
- [ ] Le lien `#/play/…/graine` rejoue exactement la même partie.
- [ ] Une partie dure 3 à 6 minutes.

## Étape 4 — Habillage stream (1440 × 900)

- [ ] Ça ressemble à un live de jeu, mais le manga reste le centre.
- [ ] Le coach apporte quelque chose (concept, conséquence), il ne fait pas que décorer.
- [ ] Les indices 💡 n'arrivent qu'après trois coups ratés.
- [ ] On peut tout couper (habillage, chat) pour la classe.

## Étape 5 — Finitions

- [ ] Effets coupés / `prefers-reduced-motion` : tout reste lisible, rien ne bouge.
- [ ] Changer de style en pleine partie change tout l'écran.
- [ ] Le README explique comment ajouter une recette, un personnage, un style.

## Retours types à copier

- « Étape 1 : l'expression *worried* ressemble à *neutral* à petite taille : grossis la goutte et baisse davantage les sourcils côté extérieur. »
- « Étape 3 : les cases de réaction arrivent trop vite, étale les créneaux `data-at` sur toute la hauteur de la case. »
- « Style Choc : trop de rouge, garde le rouge pour les fonds d'impact et passe les fonds calmes en noir tramé. »
