# Interface de jeu — mobile d'abord, habillage « stream » sur grand écran

## 1. Mobile (portrait, 360–430 px de large) : l'écran de référence

```
┌──────────────────────────────┐
│ HUD  😠 Émotion ▮▮▮▯▯  ⏳ 6   │  ← barre fixe, 56 px, translucide
│      Écart 2 ──────●── 9     │     (offre de l'autre → ma demande)
├──────────────────────────────┤
│                              │
│      [ cases du manga ]      │  ← défilement vertical libre
│                              │
│   ▼ case « table » (cible)   │  ← dernière case : l'interlocuteur
│                              │     attend votre coup
├──────────────────────────────┤
│ 🎴 🎴 🎴 🎴 🎴  ◀ registres ▶ │  ← main de jetons, fixe, 110 px
└──────────────────────────────┘
```

**HUD (en haut)**
- Émotion de l'autre (0–5, pastilles), Patience (compte à rebours), Rapport de force (0–10), **Écart** entre leur offre et ma demande (réglette 0–10 avec deux curseurs qui se rapprochent).
- Bouton profil 🕵️ : ouvre la fiche « profil caché » de la v2 (stress, pouvoir, décision, 1 à 5) où l'on place ses hypothèses.
- Les valeurs **ne changent pas au moment du lancer** mais quand la case qui montre la conséquence passe le milieu de l'écran : chiffre qui défile, petite étiquette `+2` qui monte et s'efface, jauge qui « clignote » une fois.

**Main de jetons (en bas)**
- Jetons = cartes verticales (64 × 84 px) avec emoji, nom, couleur du registre (couleurs v2 : Émotion orange, Pouvoir violet, Demande bleu, Cadre vert, Offre rose).
- Onglets ou balayage horizontal par registre. Jeton déjà joué : grisé (règle `once` de la v2).
- **Lancer** : glisser le jeton vers le haut et le lâcher sur la case cible (l'interlocuteur s'entoure d'un halo quand on passe dessus). Alternative accessible : toucher un jeton → il se soulève → bouton « Lancer » (ou Entrée au clavier). Appui long = fiche du jeton (ce qu'il fait, sans révéler les règles).
- Pendant que les cases de réaction se déroulent, la main est **verrouillée** (et légèrement descendue) jusqu'à ce que la nouvelle case cible apparaisse.

**Après un lancer**
1. Le jeton vole en arc vers la case cible, `BAM!` + flash court.
2. Le réalisateur ajoute 2 à 4 cases sous la case cible.
3. La page **défile doucement d'une case** pour inviter à continuer, puis rend la main au pouce.
4. Une nouvelle case « table » apparaît à la fin : l'interlocuteur dans son nouvel état. La main se déverrouille.

## 2. Ordinateur (≥ 1024 px) : l'habillage « stream »

```
┌───────────────────────────────────────────────────────────────────┐
│ ● LIVE  NEGO MANGA — « Le fournisseur en colère »   Tour 4  ⏳ 6  │  ← bandeau haut
├──────────────┬─────────────────────────────┬──────────────────────┤
│ ┌──────────┐ │                             │ CHAT                 │
│ │ COACH    │ │                             │ mika_92: il a pas    │
│ │ facecam  │ │      colonne manga 9:16     │   aimé ça 😬         │
│ │ (pantin) │ │      (même que mobile)      │ prof_nego 💡: il ne  │
│ └──────────┘ │                             │   décide peut-être   │
│ « Bien vu :  │                             │   pas seul…          │
│ tu as posé   │                             │ lea.b: GG            │
│ le cadre. »  │                             │                      │
│              │                             │                      │
│ JAUGES       │                             │                      │
│ (HUD agrandi)│                             │                      │
├──────────────┴─────────────────────────────┴──────────────────────┤
│ 🔔 Concept débloqué : Concession conditionnelle   ▸ main de jetons │  ← bandeau bas
└───────────────────────────────────────────────────────────────────┘
```

- **Facecam du coach** (à gauche) : le pantin en buste dans un cadre arrondi façon webcam, avec bordure lumineuse et pseudo « coach ». Il **réagit** (expression) et dit une phrase courte après chaque coup : c'est le **retour pédagogique** (ce qui s'est passé, le concept). Sur mobile, il apparaît en petite bulle ronde en haut à gauche, quelques secondes.
- **Chat** (à droite) : messages de spectateurs fictifs générés à partir de modèles (réactions à l'événement : « GG », « aïe », « il va craquer »). Les **messages « tuyau »** (couleur différente, icône 💡, pseudo « prof_nego ») portent les **indices**, seulement après trois coups ratés (règle de SPECS.md). Sur mobile : quelques messages en surimpression éphémère, ou un tiroir.
- **Alertes** (bas ou centre, façon « nouveau follower ») : concept mis en œuvre, piège détecté, record, profil deviné.
- **Bandeau haut** : titre de la situation, tour, badge LIVE rouge qui pulse doucement.
- L'habillage **suit le pack de style** (couleurs, polices) et se **coupe** : Réglages → « Habillage stream : oui / non », « Chat : oui / non » (mode sobre pour la classe).

## 3. Écrans hors partie

- **Accueil** : couverture de manga (titre en Bangers, personnage en gros plan, trame), bouton « Jouer ».
- **Choix** : situation (5 cartes v2), interlocuteur (répertoire varié, choisi par l'apprenant, rien par défaut), style (3 vignettes de la même case).
- **Fin** : case pleine page (accord : poignée de main symbolisée par `TCHAC!` et deux bustes face à face ; départ : silhouette dans la porte `CLAC!`), puis **récapitulatif** façon « fin de chapitre » : coups joués, concepts mis en œuvre, révélation du profil (● ○ ◐ de la v2), « Rejouer la même partie » / « Nouvelle partie ».
- **Réglages** : style, effets, habillage stream, chat, voix (désactivée par défaut), langue (FR seulement dans le prototype).

## 4. Règles d'ergonomie

- Zones tactiles ≥ 44 px ; rien d'important à moins de 16 px des bords (encoches).
- Le défilement n'est **jamais bloqué** (pas de scroll-jacking) : on observe la position, on ne la force pas, sauf le petit défilement d'invitation après un lancer (annulable si l'utilisateur touche l'écran).
- Tout ce qui est dit dans une bulle est aussi annoncé dans une zone `aria-live` (résumé : « Il s'emporte. Émotion 4 sur 5. »).
- Lien de partie : `#/play/<situation>/<graine>` (comme la v2).
