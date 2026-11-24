# Nego Trainer — guide enseignant (une page)

**Pour qui ?** Étudiants de Master / école. **Quoi ?** Une préparation chiffrée (ancre, objectif, plancher), puis une négociation en messagerie face à un interlocuteur au tempérament marqué, un bilan, et la solution experte rejouée pas à pas.

## En cours

1. Ouvrez `index.html` depuis un serveur web (avec UwAmp : `http://localhost/edu-fpar/nego-trainer/`).
2. Faites faire le **tutoriel** (une minute) à toute la classe : ancre, plancher, concession conditionnelle.
3. Puis « Le fournisseur pressé » et « Votre tarif de consultant·e ».
4. En débriefing, projetez **Voir la solution experte** : elle suit l'ordre de raisonnement de l'expert (mandat → alternatives → objectifs → cadrage → tempérament → ancrage → concessions → tensions → résumé), et non l'ordre de la conversation.
5. Chaque étape a son lien (`#/play/fournisseur/f4`, `#/replay/fournisseur/3`) : copiez-le pour ouvrir directement un moment précis.

## Ce que voit l'étudiant

- Une **réglette** : zone interdite (au-delà du mandat), zone hors plancher, offres de chacun, zone d'accord révélée au bilan. Survoler une offre éclaire le message correspondant, et inversement.
- Des **jauges** (relation, cadre, rapport de force, alignement interne) et la **carte des catégories A–I** ; un clic sur une catégorie ouvre sa règle.
- Neuf **pièges** détectés, chacun avec « ce qui ne va pas » et « essayez plutôt » ; l'indice n'apparaît qu'après trois essais.
- Réglages : lecture à voix haute (désactivée par défaut, choix de la voix), effets visuels, mode expert, langue FR/EN.

## Créer vos scénarios

- **Avec une IA** : `teacher.html` → remplissez le formulaire, copiez le prompt dans l'IA de votre choix, collez la réponse dans « Vérifier ». Les erreurs sont expliquées en clair ; renvoyez-les à l'IA si besoin.
- **À la main** : copiez `content/fr.json`, modifiez textes et nombres, vérifiez avec `teacher.html` ou `node tools/check-content.js`.
- **Partager** : « Télécharger le fichier » (vos collègues le chargent via Réglages → Charger un fichier) ou « Copier le lien de partage » (tout le contenu est dans le lien, sans serveur).

Format détaillé : `docs/FORMAT.md`.

## À garder en tête

Faites relire les personnages et les situations par des personnes concernées. L'effet de l'outil sur l'apprentissage reste à observer en classe.
