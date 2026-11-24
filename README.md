# Nego Trainer

Outil web pour **s'entraîner à la négociation** (étudiants de Master / école) : préparer son ancre et son plancher sur une réglette, négocier en messagerie face à un interlocuteur au tempérament marqué, puis revoir la solution experte pas à pas. Sans installation, sans compte, sans envoi de données.

- Ouvrir : `index.html` servi par un serveur web local ou distant (les fichiers JSON sont chargés par `fetch`).
- Enseignants : [GUIDE-ENSEIGNANT.md](GUIDE-ENSEIGNANT.md), page `teacher.html`, format dans [docs/FORMAT.md](docs/FORMAT.md).
- Vérifier un contenu : `node tools/check-content.js content/fr.json content/en.json`.
- Cahier des charges : [SPECS.md](SPECS.md) (skill *teaching-artefact-specs*, niveau 3).
- **v2 (prototype)** : [v2/](v2/README.md), jeu « Nego Duel » à profil caché, façon Mastermind.

Auteur : François Parlant.
