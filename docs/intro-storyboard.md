# Intro animée de Nego Manga — proposition à valider (anim-kit, étapes 2 et 3)

> La skill anim-kit impose deux validations avant d'écrire la moindre scène : le **cadre** (langues, formats, durée, voix), puis le **storyboard**. Rien n'est codé tant que ces deux points ne sont pas validés.

## Étape 2 ⛔ — le cadre

| Point | Proposition | D'où ça vient |
|---|---|---|
| Langues | **français, anglais, espagnol** | `data/manga.{fr,en,es}.json`, sélecteur de langue du jeu, `?lang=` |
| Formats | **16:9** (README, site, YouTube), **9:16** (stories, Reels : le jeu est vertical, c'est le format naturel), **1:1** (LinkedIn) | usages annoncés : articles, README, réseaux |
| Durée | **≈ 25 s** | une intro, pas une visite guidée |
| Voix | **sous-titres seuls** (pas de voix) | le jeu n'a pas de son ; à changer si tu veux une voix (il faudra alors l'étape 3 bis de chronométrage) |
| Charte | polices **Bangers** et **Comic Neue**, packs de style du jeu (encre, webtoon, choc), pantin et cases générés par le code du jeu (pas de capture) | `css/styles.css`, `css/manga.css`, `js/puppet.js` |
| Emplacement | `intro.html` à la racine, kit copié dans `intro/kit/` (`controle.html` et `planche.html` exclus du git) | règle anim-kit |
| Lancement | ouverte une fois à la première visite (comme contract-lab), jamais sur un lien direct ni dans un paquet SCORM | `js/intro-launcher.js` de contract-lab |

## Étape 3 ⛔ — le storyboard (texte en français ; traductions après validation)

| # | Durée | Gabarit | Ce qu'on voit (éléments réels du jeu) | Ce qui s'anime | Sous-titre |
|---|---|---|---|---|---|
| 1 | 3 s | `g-center` | « NEGO MANGA » en Bangers sur lignes de vitesse ; sous-titre en récitatif | titre qui frappe (pop), lignes qui se dessinent | Négocier, c'est lire l'autre. |
| 2 | 5 s | `g-demo` | à gauche, une case du jeu : Fatou, en colère, bulle hurlée « Vous avez vu vos conditions ?! » ; à droite, la main de jetons | le jeton **Colère** se soulève, vole vers la case : **BAM!** | Lancez un jeton… |
| 3 | 5 s | `g-demo` | trois cases de réaction qui défilent : gros plan furieux + GRRR!, yeux, puis la case jauge (émotion 3 → 5) | les cases arrivent au défilement, la jauge monte, le style bascule en « Choc » | …et voyez la réaction. |
| 4 | 5 s | `g-demo` | la fiche « profil caché » (stress, rapport de force, décision) et le bilan ● ◐ ○ | les pastilles se remplissent, révélation façon Mastermind | Devinez son profil caché. |
| 5 | 4 s | `g-stats` | 12 personnages · 41 réactions · 3 langues | compteurs qui défilent ; une rangée de visages du répertoire | Un jeu, mille parties. |
| 6 | 3 s | `g-center` | bouton « Jouer », mentions : gratuit, sans compte, SCORM, scénarios en markdown | bouton qui pulse, adresse | Jouez maintenant. |

Questions :

1. Les langues, formats, durée et le choix « sous-titres seuls » te conviennent-ils ?
2. Ce scénario te convient-il, ou que faut-il changer ?
