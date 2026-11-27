# Recettes de cases — de l'événement du moteur à la page de manga

> Liste **éditable**. Claude Code la transforme en données (`data/manga.fr.json`, section `recipes`) ; le code ne contient aucun texte.
> Les identifiants (`escalate`, `walkout`…) sont ceux de la v2 (`v2/data/game.fr.json`, `reactions`) et des événements du moteur (`v2/js/duel-engine.js`).

## Comment lire une recette

Une recette = **2 à 4 cases**. Chaque case : `cadrage · expression · fond · forme` + texte.

- **Cadrages** : `large`, `moyen`, `gros`, `yeux`, `dos` (silhouette), `objet` (téléphone, porte, tasse, carnet, montre), `duo` (deux têtes face à face), `jauge` (case bande avec le compteur qui change).
- **Formes** : `droite`, `biseau`, `penchée`, `éclat`, `bande`, `pleine-page`.
- **Textes** : `bulle`, `hurlée`, `pensée`, `chuchote`, `récit` (récitatif), `sfx` (onomatopée).
- Les répliques sont au **vouvoiement** et **sans accord de genre** dépendant du personnage (l'apprenant choisit qui joue). 2 ou 3 variantes par réaction, tirées avec la graine de la partie.
- La **case jauge** est ajoutée automatiquement à la fin de chaque recette quand le moteur renvoie un `delta` (émotion, offre, patience, rapport de force).
- La ligne **Coach** est dite par la facecam (ou la petite bulle sur mobile).

## A. Ce que dit le joueur (case d'action, avant la réaction)

La case d'action montre **le jeton qui frappe** (`BAM!`) et la réplique du joueur dans une bulle qui vient du bord de la case (le joueur n'est pas dessiné : on est « dans ses yeux »).

| Jeton (v2) | Réplique du joueur (variantes séparées par ·) |
|---|---|
| anger 😠 | « Ça suffit ! » · « Vous vous moquez de moi ? » |
| calm 😌 | « Reprenons calmement. » · « Prenons une seconde. » |
| empathy 🫶 | « Je comprends que ce soit difficile pour vous. » · « Qu'est-ce qui vous inquiète, au fond ? » |
| silence 🤐 | « … » (bulle vide, `sfx` : …) |
| humour 😄 | « À ce prix-là, je vous laisse aussi ma voiture ? » |
| batna 📞 | « J'ai une autre offre sur la table. » · « Votre concurrent m'a rappelé ce matin. » |
| deadline ⏰ | « Je dois conclure avant ce soir. » |
| ultimatum 💣 | « C'est ma dernière offre. À prendre ou à laisser. » (bulle hurlée) |
| ask 🗣️ | « Pouvez-vous faire mieux ? » |
| anchor 📈 | « Je vise nettement plus haut. » |
| question ❓ | « Qu'est-ce qui compte le plus pour vous dans cet accord ? » |
| who 👑 | « Qui, chez vous, valide la décision finale ? » |
| spokes ☝️ | « Qui parle au nom de votre équipe ? » |
| agenda 📋 | « Proposons-nous un ordre du jour ? » |
| pause ☕ | « Faisons une pause café. » |
| lower 📉 | « Je peux faire un geste. » |
| ifthen 🔀 | « Si vous faites ceci, alors je peux faire cela. » |
| topic 🔄 | « Parlons d'autre chose que du prix : les délais ? » |
| gift 🎁 | « Je vous offre ceci, sans condition. » |

## B. Réactions de l'interlocuteur

| Réaction | Cases | SFX | Répliques de l'autre | Coach |
|---|---|---|---|---|
| **escalate** 🤬 | gros · angry · vitesse · éclat → yeux · furious · éclairs · penchée | GRRR! | « Vous me menacez ?! » · « Vous croyez m'impressionner ? » | « La colère face à quelqu'un de puissant et résistant : il monte d'un cran. » |
| **tense** 😤 | moyen · angry (sans cri, bouche grit) · trame · droite | … | « Hm. » · « Je vois. » | « Il se crispe : la tension monte, sans rupture. » |
| **absorb** 😐 | moyen · cold · trame · droite | — | « Vous avez fini ? » | « Il encaisse sans broncher… et cède un peu. » |
| **leaveReturn** 🚶 | dos · silhouette · couloir · penchée → objet porte · bande | CLAC! | « J'ai besoin d'air. » | « Peu résistant au stress : il sort, mais il reviendra. » |
| **walkout** 🚪 | dos · silhouette · porte · pleine largeur → objet porte qui claque · éclat | CLAC!! | « Nous n'avons plus rien à nous dire. » | « Fin de partie. Face à un profil fragile et puissant, la menace ferme la porte. » |
| **relax** 😌 | moyen · relieved · bureau · droite | PFFF | « Bon. Reprenons. » | « L'émotion redescend. » |
| **relief** 😮‍💨 | gros · relieved · fleurs/trame claire · biseau | PFFF | « Merci de le reconnaître. » | « L'empathie a apaisé un profil sensible au stress : il fait un geste. » |
| **fill** 😅 | gros · worried · trame · droite → moyen · worried · bulle longue | GLOUPS | « Euh… bon… on pourrait peut-être… faire un effort ? » | « Le silence met mal à l'aise : il comble… en concédant. » |
| **uneasy** 😬 | yeux · worried · trame | … | « … » (bulle pensée : *Pourquoi ne dit-on rien ?*) | « Le silence le met mal à l'aise. » |
| **stare** 😶 | yeux · cold · noir · bande | … | (aucune bulle) | « Imperturbable : le silence ne marche pas avec ce profil. » |
| **offended** 😒 | moyen · suspicious · trame · penchée | — | « Je ne trouve pas ça drôle. » | « L'humour tombe à plat : il se vexe. » |
| **laugh** 😄 | moyen · happy · fleurs · droite | HA HA! | « Ha ! Bien trouvé. » | « Le rire détend la relation. » |
| **refuse** ✋ | gros · cold · bureau · droite | — | « Non. » · « Hors de question. » | « Demander sans rien donner : refus. » |
| **concede** 👍 | moyen · neutral · bureau → jauge | — | « Bon… je peux faire un petit effort. » | « Il cède un peu. » |
| **counter** 🙅 | gros · smug · trame · biseau | — | « Et vous, que faites-vous de votre côté ? » | « Il renvoie la balle : il attend une contrepartie. » |
| **irritated** 😠 | gros · angry (sans veine double) · trame · droite | TSS | « Vous plaisantez ? » | « Viser haut l'agace. Utile pour ancrer, coûteux pour la relation. » |
| **note** 📝 | objet carnet · bande → moyen · thinking | SCRIBB | « C'est noté. » | « Il prend note : le cadre se pose. » |
| **explain** 💬 | moyen · thinking · bureau → pensée (révèle un intérêt) | — | « Ce qui compte pour nous, c'est surtout… » | « Une question ouverte fait parler : vous découvrez ses intérêts. » |
| **callBoss** 📲 | objet téléphone · éclat → moyen · worried + silhouette du décideur en récitatif | DRRING | « Je dois en parler à ma direction. » | « Il ne décide pas seul : le décideur entre dans la négociation. » |
| **nod** 👌 | moyen · smug · bureau | — | « C'est moi qui décide. » | « Vous savez maintenant à qui vous parlez. » |
| **align** 🫡 | duo (le groupe) · neutral · bureau | — | « Je parle au nom de tous. » | « Le groupe a un porte-parole : il peut enfin concéder. » |
| **puzzled** 🤨 | gros · suspicious · trame | ? | « Pourquoi me demandez-vous ça ? » | « Il est seul : la question tombe à côté. » |
| **breathe** ☕ | objet tasse · bande → moyen · relieved | SLURP | « Bonne idée. » | « La pause fait redescendre la pression. » |
| **reciprocate** 🤝 | duo · neutral/happy · bureau → jauge | — | « Alors je fais un pas aussi. » | « Concession payée de retour : la réciprocité joue. » |
| **take** 😏 | gros · smug · trame · biseau | — | « Merci. Et ensuite ? » | « Concession sans contrepartie : il empoche. » |
| **trade** 🔀 | duo · neutral · éclair entre regards → jauge | — | « Marché conclu sur ce point. » | « Si… alors : l'échange conditionnel fait bouger les deux camps. » |
| **idea** 💡 | gros · thinking → happy · fleurs | ! | « Tiens, les délais… on pourrait en parler. » | « Changer de sujet ouvre une nouvelle piste de valeur. » |
| **suspicious** 🧐 | gros · suspicious · trame | ? | « Pourquoi tant de générosité ? » | « Un cadeau sans raison éveille la méfiance. » |
| **pleased** 😊 | moyen · happy · fleurs | — | « C'est apprécié. » | « Le geste touche : la relation s'améliore. » |
| **shrug** 🤷 | moyen · cold · bureau | — | « Allez-y, alors. » | « Votre alternative ne l'impressionne pas : il a un rapport de force solide. » |
| **worried** 😟 | gros · worried · trame | GLOUPS | « Attendez, ne partons pas si vite… » | « Votre alternative le fragilise. » |
| **hurry** 😰 | objet montre · bande → gros · worried | TIC TAC | « D'accord, d'accord, avançons. » | « Le délai le presse. » |
| **resent** 😠 | gros · angry · trame sombre · penchée | — | « Vous me le paierez. » | « Il cède sous la contrainte… et s'en souviendra. » |
| **cave** 🏳️ | moyen · shock · gloom · noir | … | « Bon… très bien. Comme vous voudrez. » | « Il cède tout. Victoire coûteuse pour la relation. » |

## C. Événements du moteur (ajoutés après la réaction)

| Événement | Cases | SFX | Texte | Coach |
|---|---|---|---|---|
| **cacophony** 🗯️ | duo (deux têtes qui se crient dessus) · angry/angry · éclairs | BLA BLA | récit : « Dans leur camp, personne n'est d'accord. » | « Groupe non cadré : aucune concession possible. Demandez qui parle. » |
| **veto** 👑 | silhouette du décideur en contre-jour · noir · pleine largeur | — | décideur : « Je n'ai jamais validé ça. » | « Accord avec quelqu'un qui ne décide pas : veto, l'écart se rouvre. » |
| **deal** 🤝 | duo · happy/happy · fleurs → **pleine page** | TCHAC! | « Marché conclu. » | (bilan : concepts mis en œuvre) |
| **outburst** 💥 | yeux · furious · éclairs · éclat → gros · furious | BOUM! | hurlée : « ASSEZ ! » | « Émotion à 5 : explosion. » |
| **timeout** ⌛ | objet montre · noir → dos · silhouette qui part | TIC… TAC | « Je n'ai plus de temps à vous consacrer. » | « Patience épuisée : il s'en va. » |
| **away** 🚪 | bande · récit | — | récit : « Le siège en face est vide… » | « Attendez son retour (bouton Attendre). » |
| **back** 🔙 | objet porte · bande → moyen · cold | TOC TOC | « Bon. Où en étions-nous ? » | « Il revient, un peu calmé. » |

## D. Cases fixes

| Moment | Cases |
|---|---|
| **Ouverture** (avant le premier coup) | récit « Salle de réunion, 9 h. » · large · bureau → moyen · expression selon la situation (`angry` pour « En colère », `smug` pour « Attend », `cold` pour « Pressé »…) + réplique d'accroche → **case table** |
| **Case table** (cible) | moyen · expression actuelle (selon émotion : 0–1 neutral, 2 cold, 3 angry, 4–5 furious) · fond selon le style · halo quand un jeton la survole · récit « À vous. » |
| **Fin perdue** | pleine page · porte fermée, chaise vide · récit « Fin. » |
| **Fin gagnée** | pleine page · duo · TCHAC! · confettis de trame |
