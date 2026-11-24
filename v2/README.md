# Nego Duel (v2, prototype)

Jeu de négociation inspiré du principe du Mastermind : l'autre partie a un **profil caché** (résistance au stress, rapport de force, pouvoir de décision, de 1 à 5). À chaque tour, on pioche un jeton dans un registre (Émotion, Pouvoir, Demande, Cadre, Offre) ; la réaction de l'autre dépend de son profil. On déduit le profil en plaçant ses hypothèses, révélées à la fin (● exact, ◐ à 1 près, ○ faux).

- Plateau : `index.html` (servi par un serveur web). Mode jour/nuit, icônes Lucide embarquées (`js/icons.js`, licence ISC).
- Règles : `data/game.fr.json`. Chaque coup a des effets fixes (`always`) et des règles (`rules`) testées dans l'ordre : la première dont la condition `if` correspond au profil ou à l'état s'applique.
  - Conditions : `stress`, `power`, `decision`, `emotion` (intervalle `[min, max]`), `group` (groupe pas encore cadré), `decider`.
  - Effets : `emotion`, `theirs` (leur offre monte), `mine` (ma demande), `power` (mon rapport de force), `patience`, `react`, `reveal`, `leave` (`return` / `forever`), `returnIn`, `framed`, `deciderJoins`, `deal`.
- Moteur : `js/duel-engine.js` (sans DOM, testable dans Node). Règles globales : émotion à 5 = explosion et départ ; patience à 0 = départ ; groupe non cadré = aucune concession ; rapport de force ≥ 7 = +1 sur leurs concessions ; accord avec quelqu'un qui ne décide pas = veto du décideur et l'écart se rouvre.
- Partie rejouable : `#/play/<situation>/<graine>`.
