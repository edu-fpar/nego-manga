# Format des scénarios Nego Manga (`nego-manga/1`)

Un scénario est **un fichier texte markdown** lisible par un enseignant. Il part d'une situation du jeu (valeurs de départ, profil caché), écrit ses propres cases d'ouverture et remplace, s'il le veut, les répliques, les cases et les lignes du coach de certaines réactions. Tout ce qui n'est pas écrit garde le comportement par défaut du jeu.

- Ouvrir un fichier : écran de choix → « Ouvrir un fichier .md », ou glisser le fichier sur la page.
- Lien direct : `?scenario=<identifiant>&lang=fr` (bibliothèque), `?md=<adresse du fichier>`, ou `?z=…` (le texte compressé voyage dans le lien : bouton « Partager »).
- Vérifier : `node tools/check-scenario.js mon-scenario.md` (lecture, mots-clés, parties jouées avec le vrai moteur).
- Bibliothèque : déposer le fichier dans `scenarios/<langue>/`, puis `node tools/build-scenarios.js`. Le même nom de fichier relie les versions FR, EN et ES.

## Exemple complet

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
large bureau neutre biseau-bas
récit: "Lundi, 8 h 30. Salle Atlas."
```

```case
gros vitesse colère
hurlée: "Vous avez vu vos conditions de paiement ?!"
```

## Réactions

### escalate
- Encore une menace et je m'en vais.
- Vous ne savez pas à qui vous parlez !

### callBoss
```case
objet téléphone éclat sfx:DRRING
```
```case
moyen bureau inquiet
bulle: "Je dois appeler Mme Leroy, notre directrice des achats."
```

## Coach

- escalate: Face à un fournisseur déjà en colère, répondre par la colère rapproche de la rupture.

## Bilan

Trois réflexes : **faire redescendre l'émotion**, **savoir qui décide**, **échanger** au lieu de céder.
````

## L'en-tête (entre les deux lignes `---`)

| Clé | Valeurs | Rôle |
|---|---|---|
| `format` | `nego-manga/1` | version du format |
| `lang` | `fr`, `en`, `es` | langue du texte |
| `title` | texte | titre (sinon la ligne `# Titre`) |
| `situation` | `wait`, `angry`, `duo`, `crowd`, `rush` | situation de départ (valeurs et règles de groupe) |
| `emotion` | 0 à 5 | émotion de départ de l'autre partie |
| `patience` | nombre de tours | patience de départ |
| `mine` / `theirs` | 0 à 10 | ma demande / leur offre de départ |
| `group` | 1, 2, 3 | nombre de personnes en face (2 ou plus : il faut un porte-parole) |
| `profile` | `random` ou `stress=2 power=4 decision=1` | profil caché (1 à 5) : résistance au stress, rapport de force, pouvoir de décision |
| `concepts` | lettres A à I | concepts visés, cochés dans le bilan s'ils ont été mis en œuvre |
| `who` | identifiant de personnage | interlocuteur suggéré (l'apprenant peut changer) |

Concepts : A préparation · B alignement interne · C cadrage (qui décide ?) · D découverte des intérêts · E concessions conditionnelles · F gestion des tensions · G conclusion · H rapport de force · I ancrage.

## Les sections

- `# Titre`, puis `> description` (une ou plusieurs lignes) : affichés dans la bibliothèque.
- `## Ouverture` (`Opening`, `Apertura`) : les cases avant le premier coup, en blocs ```` ```case ````. La case « À vous » s'ajoute toute seule.
- `## Réactions` (`Reactions`, `Reacciones`) : un `### <réaction>` par réaction à personnaliser, avec :
  - des lignes `- …` : les répliques (variantes tirées au hasard) ;
  - des blocs ```` ```case ```` : remplacent les cases de cette réaction (1 à 4) ;
  - `coach: …` : la ligne du coach pour cette réaction.
- `## Coach` : `- <réaction>: texte`, autre façon d'écrire les lignes du coach.
- `## Bilan` (`Debrief`, `Balance`) : texte libre affiché à la fin (gras `**…**`, italique `*…*`).

Réactions possibles : `escalate tense absorb leaveReturn walkout relax relief fill uneasy stare offended laugh refuse concede counter irritated note explain callBoss nod align puzzled breathe reciprocate take trade idea suspicious pleased shrug worried hurry resent cave`, et les événements `cacophony veto deal outburst timeout away back`. Leur déclenchement dépend des règles du jeu (coup joué × profil caché) : une réaction impossible avec un profil fixé est signalée par le vérificateur.

## Les blocs `case`

Une ligne de **mots-clés dans n'importe quel ordre**, puis au plus **une réplique** `type: "texte"`. Écrite **sans texte** (`hurlée:`), la case porte une des répliques de la liste `- …` de la réaction.

| Quoi | Français | English | Español |
|---|---|---|---|
| cadrage | `large` `moyen` `gros` `yeux` `dos` `objet` `duo` `vide` | `wide` `medium` `close` `eyes` `back` `object` `duo` `empty` | `amplio` `medio` `cerca` `ojos` `espalda` `objeto` `duo` `vacio` |
| expression | `neutre` `colère` `furieux` `content` `inquiet` `choqué` `narquois` `froid` `soulagé` `méfiant` `pensif` | `neutral` `angry` `furious` `happy` `worried` `shock` `smug` `cold` `relieved` `suspicious` `thinking` | `neutral` `enfado` `furia` `alegria` `preocupado` `sorpresa` `burlon` `frio` `alivio` `desconfianza` `pensativo` |
| fond | `bureau` `trame` `vitesse` `éclairs` `fleurs` `couloir` `porte` `noir` `blanc` | `office` `tone` `speed` `lightning` `flowers` `corridor` `door` `black` `white` | `oficina` `trama` `velocidad` `rayos` `flores` `pasillo` `puerta` `negro` `blanco` |
| forme | `droite` `biseau` `biseau-haut` `penchée` `éclat` `bande` `pleine-page` | `straight` `bevel` `bevel-up` `tilted` `burst` `strip` `full-page` | `recta` `bisel` `bisel-arriba` `inclinada` `estallido` `banda` `pagina-completa` |
| objet (après `objet`) | `téléphone` `porte` `tasse` `carnet` `montre` | `phone` `door` `cup` `notebook` `watch` | `telefono` `puerta` `taza` `cuaderno` `reloj` |
| réplique | `bulle:` `hurlée:` `pensée:` `chuchote:` `récit:` | `bubble:` `shout:` `think:` `whisper:` `caption:` | `burbuja:` `grito:` `pensamiento:` `susurro:` `narracion:` |

Attributs : `sfx:BAM!` (onomatopée, entre guillemets si elle contient un espace), `expr2:méfiant` (second visage d'un duo), `who2:groupe|joueur` (qui est le second : un membre du groupe ou le joueur vu de dos), `who:decideur` (silhouette du décideur), et les drapeaux `sortie` (la silhouette sort du cadre), `long` (bulle large), `etincelle` (éclair entre deux regards). Le `récit:` peut accompagner une réplique dans la même case.

## Règles d'écriture

- **Vouvoiement**, et **aucun accord de genre** qui dépende de l'interlocuteur : l'apprenant choisit qui joue en face (pas de « il/elle », de « content·e »).
- Répliques courtes : une bulle tient en 2 ou 3 lignes (≈ 100 caractères ; 60 pour une bulle hurlée).
- Le coach nomme ce qui s'est passé et le concept, sans faire la leçon.
- Un profil fixé rend le scénario reproductible ; vérifiez alors que les réactions que vous personnalisez restent atteignables.
