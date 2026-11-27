# Instructions pour une IA : écrire un scénario Nego Manga

Tu vas écrire un **scénario de négociation** pour Nego Manga, un manga vertical interactif : l'apprenant lance des jetons (Colère, Calme, Empathie, Silence, Humour, Alternative, Délai, Ultimatum, Demander, Viser haut, Question, Qui décide ?, Porte-parole, Ordre du jour, Pause, Baisser, Si… alors, Autre sujet, Cadeau) sur une personne au **profil caché** (résistance au stress, rapport de force, pouvoir de décision, de 1 à 5). Les règles du jeu décident de la réaction ; toi, tu écris la **mise en scène** et les **textes**.

Le format complet est dans [format-scenario.md](format-scenario.md) ; trois exemples valides sont dans [scenarios/fr/](../scenarios/fr/). Lis-les avant d'écrire.

## Démarche

1. **Cadrer** : public, situation, concepts visés (A préparation · B alignement interne · C cadrage, qui décide ? · D découverte des intérêts · E concessions conditionnelles · F gestion des tensions · G conclusion · H rapport de force · I ancrage), profil fixé (reproductible) ou aléatoire (rejouable). Si l'enseignant n'a pas précisé, choisis et dis-le en une phrase.
2. **Choisir la situation de base** : `angry` (déjà en colère), `wait` (attend une offre), `rush` (pressé), `duo` (deux personnes divisées), `crowd` (groupe). Ajuste `emotion`, `patience`, `mine`, `theirs`, `group` si besoin.
3. **Écrire** :
   - un en-tête `---` (format, lang, title, situation, profile, concepts) ;
   - `# Titre` et `> description` (2 lignes : décor et enjeu) ;
   - `## Ouverture` : deux blocs ```` ```case ```` (un plan large avec un `récit:` qui pose le lieu, puis la première réplique) ;
   - `## Réactions` : 3 à 6 `### <réaction>` cohérentes avec la situation, avec 1 à 3 répliques (`- …`) ; des blocs `case` seulement si la mise en scène change ;
   - `## Coach` : `- <réaction>: …` qui nomme ce qui s'est passé et le concept, sans faire la leçon ;
   - `## Bilan` : 2 à 4 phrases reliées aux concepts visés.
4. **Relire** chaque bloc `case` : seuls les mots-clés du tableau du format sont compris (cadrage, expression, fond, forme, objet, `bulle:` `hurlée:` `pensée:` `chuchote:` `récit:`, `sfx:`, `expr2:`, `who2:`).
5. **Livrer** le fichier `.md` complet dans **un seul bloc**, puis : « Ouvrez Nego Manga → écran de choix → « Ouvrir un fichier .md », ou collez-le dans l'espace enseignant (`teacher.html`) pour le vérifier. »

Si tu peux exécuter du code, utilise la skill (`skill/nego-manga-scenario`) : `node scripts/verifier.js scenario.md`, et corrige jusqu'au ✓.

## Règles d'écriture

- **Vouvoiement**. **Aucun accord de genre qui dépende de l'interlocuteur** : l'apprenant choisit qui joue en face. Pas de « il/elle », « content·e », « (e) ».
- Bulles **courtes** : ≈ 100 caractères (60 pour une bulle hurlée), une seule réplique par case.
- Les **identifiants de réaction** restent en anglais (`escalate`, `callBoss`, `trade`, `take`…).
- Avec un **profil fixé**, ne personnalise que des réactions possibles avec ce profil (ex. `hurry` demande un rapport de force faible, 1 ou 2).
