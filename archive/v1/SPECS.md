# Nego Trainer — cahier des charges

Spécifications établies avec la skill *teaching-artefact-specs* (PARLANT F., 2026, *New Skills for Old Calls*), **niveau 3 : partagé avec d'autres enseignants** (niveaux 1, 2 et 3 cumulés).

## Réponses de l'enseignant

| Question | Réponse |
|---|---|
| Apprenants | Master / école (bac+4/5), notions de Harvard et de BATNA déjà vues |
| Ce que l'apprenant manipule | Une **préparation** (ancre, objectif, plancher sur une réglette où la ZOPA devient visible) puis un **dialogue** face à un interlocuteur au tempérament donné, où il choisit ses répliques et formule des offres chiffrées ; des jauges (relation, cadre, rapport de force, alignement interne) évoluent |
| Ce qu'il doit comprendre | Les catégories de la négociation (A à I) : préparation, alignement interne, cadrage, découverte d'autrui, conduite, tensions, rapport de force, prise d'avantage initiale, conclusion |
| Usage | Partagé avec des collègues (niveau 3) |

### Séquence experte (ordre de la relecture pas à pas)

1. Alignement interne et mandat (B)
2. Rapport de force : BATNA des deux côtés (H)
3. Objectifs et plancher (A)
4. Cadrage : qui décide ? (C)
5. Découverte du tempérament et des intérêts (D)
6. Ancrage (I)
7. Concessions conditionnelles (E)
8. Gestion des tensions (F)
9. Résumé et formalisation (G)

### Pièges fréquents détectés

| Identifiant | Piège | Détection |
|---|---|---|
| `free-concession` | Concéder sans contrepartie | automatique (offre qui se rapproche de l'autre sans « en échange de ») + répliques |
| `reveal-walkaway` | Révéler son plancher | répliques |
| `anchor-too-close` | Ouvrir trop près de son plancher | automatique (préparation et première offre) |
| `no-decider` | Négocier avec quelqu'un qui ne décide pas | répliques |
| `emotional` | Répondre sous l'émotion | répliques |
| `positions` | Camper sur les positions sans chercher les intérêts | automatique (offre inchangée sans rien demander) + répliques |
| `beyond-mandate` | S'engager au-delà du mandat interne | automatique (plancher ou offre au-delà du mandat) + répliques |
| `crush` | Écraser l'autre sans porte de sortie | répliques |
| `no-summary` | Conclure sans résumer par écrit | répliques |

## Spécifications appliquées

### Niveau 1 — l'apprenant agit et voit

- **5.1 Agir sur les éléments.** Réglette de négociation manipulable (poignées glissables à la souris, au doigt ou au clavier) ; chaque offre est un repère sur la réglette relié à son message dans la conversation (survol de l'un = surbrillance de l'autre) ; carte des catégories A–I reliée aux répliques. Premier défi (tutoriel) faisable en moins d'une minute avec deux réglages (ancre, plancher). Le nom du concept n'apparaît qu'après le choix. Mode expert pour masquer guides et explications.
- **5.2 Voir le difficile, l'interdit, le possible.** Les 9 pièges ci-dessus déclenchent un message « ce qui ne va pas / essayez plutôt ». Zones interdites (au-delà du mandat) et hors plancher visibles sur la réglette ; encadré « possible / interdit » à chaque étape. Rappel de la règle de chaque catégorie sur demande. Indice proposé seulement après trois échecs sur une étape.
- **5.3 Relecture pas à pas.** Générée automatiquement à partir de la solution de chaque scénario (`solution` dans le fichier de contenu), réordonnée selon la séquence experte, montrée dans la réglette, les jauges et la carte des catégories, avec frise et rythme choisi.
- **5.4 Entendre et aller à une étape.** Animations pilotables (lecture, pause, retour, tout afficher). Lecture à voix haute désactivée par défaut, choix de la voix. Ancre d'URL pour chaque étape et chaque scénario.

### Niveau 2 — l'apprenant est interpellé et soutenu

- **5.5** Format messagerie, lignes qui apparaissent une à une. Choix obligatoire d'un personnage pour chaque rôle parmi un ensemble varié (genre, âge, origine, handicap) ; aucune identité attribuée par défaut. Thèmes d'exemple au choix (le même scénario se régénère dans un autre secteur). Interface FR/EN.
- **5.6** Célébration brève et variée en fin de scénario seulement, qui nomme les concepts mis en œuvre, puis défi suivant immédiatement proposé. Respect de `prefers-reduced-motion` et interrupteur « effets ».

### Niveau 3 — l'enseignant auteur

- **6.1** Moteur séparé du contenu : tout le contenu est dans `content/fr.json` et `content/en.json`, format documenté dans `docs/FORMAT.md`. Chargement d'un fichier personnel, partage par fichier ou par lien (contenu compressé dans l'URL, sans serveur).
- **6.2** `llms.txt`, `skill/nego-trainer-content/SKILL.md`, script `tools/check-content.js` qui fait tourner le moteur sur un fichier, page enseignant `teacher.html` (prompt prêt à coller + vérification du contenu renvoyé par l'IA), guide d'une page `GUIDE-ENSEIGNANT.md`.

## Par défaut

Une page web autonome, sans installation ni compte, sans bibliothèque externe, sans envoi de données à un tiers.
