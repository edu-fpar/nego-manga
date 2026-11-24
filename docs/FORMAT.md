# Format des fichiers de contenu Nego Trainer (`nego-trainer/1`)

Tout le contenu pédagogique est dans un fichier JSON. Le moteur (`js/engine.js`) ne contient aucun texte de cours. Exemples complets : `content/fr.json` et `content/en.json`.

Vérifier un fichier : `node tools/check-content.js mon-fichier.json`, ou la page `teacher.html` (partie 2).

## Structure générale

```json
{
  "format": "nego-trainer/1",
  "lang": "fr",
  "title": "Titre du fichier",
  "author": "Votre nom",
  "gauges": [ … ],
  "categories": [ … ],
  "sequence": [ … ],
  "errors": { … },
  "celebrations": [ … ],
  "characters": [ … ],
  "scenarios": [ … ]
}
```

| Champ | Rôle |
|---|---|
| `gauges` | Jauges affichées : `{ "id", "label", "start" }` (0 à 100). Les `effects` des scénarios les modifient. |
| `categories` | Catégories de la négociation : `{ "id": "A", "label", "rule" }`. `rule` est le rappel ouvert à la demande. |
| `sequence` | Séquence experte, dans l'ordre : `{ "stage": 1, "label", "categories": ["B"], "prep": "mandate" }`. `prep` (`mandate`, `batna` ou `objectives`) relie un stage à la préparation. La relecture pas à pas suit cet ordre. |
| `errors` | Catalogue des pièges : `"id": { "title", "message", "tryNext", "reply" }`. `message` = ce qui ne va pas, `tryNext` = quoi essayer, `reply` (facultatif) = réaction montrée pour les pièges détectés automatiquement. Quatre identifiants sont obligatoires car le moteur les détecte seul : `free-concession`, `anchor-too-close`, `beyond-mandate`, `positions`. |
| `celebrations` | Phrases de fin variées ; `{{concepts}}` est remplacé par les concepts mis en œuvre. |
| `characters` | Au moins 4 personnages `{ "id", "name", "avatar", "desc" }`. L'apprenant choisit un personnage par rôle ; aucun n'est attribué par défaut. Variez genre, âge, origine, handicap. |

## Un scénario

| Champ | Rôle |
|---|---|
| `id`, `title`, `summary`, `difficulty` (1 à 3) | Identification et carte d'accueil. |
| `prep` | Réglages de la préparation : `["anchor", "walkaway"]` (tutoriel) ou `["anchor", "target", "walkaway"]` (par défaut). |
| `prepHint`, `prepFeedback` | Indice (après 3 échecs) et retour de la préparation. |
| `roles` | `{ "me": { "label" }, "them": [ { "key": "them", "label", "temperament" }, … ] }`. Les clés de `them` servent dans `who` et dans les textes (`{{them}}`, `{{them2}}`). |
| `themes` | Univers au choix de l'apprenant : `{ "id", "label", "vars": { "item": "…" } }`. Chaque `{{item}}` des textes est remplacé. |
| `issue` | La réglette : `{ "label", "unit", "min", "max", "step", "side" }`. `side` = `"buy"` (l'apprenant achète : plus bas = mieux) ou `"sell"`. |
| `mandate` | `{ "limit", "from", "stakeholders": [ { "who", "need" } ] }` : limite fixée en interne (zone interdite au-delà) et attentes des services. |
| `batna` | `{ "me": { "label", "value" }, "them": { "label", "value" } }` : les alternatives des deux côtés. |
| `counterpart` | Comportement de l'autre partie : `opening` (position de départ), `reservation` (limite réelle, cachée jusqu'au bilan), `concessionRate` (0–1 : part du chemin parcourue vers l'offre de l'apprenant à chaque contre-offre), `reciprocity` (multiplicateur quand l'apprenant demande une contrepartie, 1,5 par défaut), `speaker` (clé du rôle qui répond aux offres), `counterText`, `firmText`, `acceptText`, `refuseText` (`{{value}}`, `{{deal}}`, `{{unit}}`). |
| `trades` | Ce que l'apprenant peut demander en échange : `{ "id", "label", "effects" }`. Le libellé suit « si vous m'accordez… ». |
| `anchorMinGap` | Écart minimal ancre–plancher, en part de la réglette (0,1 par défaut). |
| `onAgreement` | Étape où aller si l'autre accepte avant l'offre finale. |
| `intro` | Premières lignes de messagerie : `{ "who", "text" }`. `who` = `me`, `narrator` ou une clé de `roles.them`. |
| `steps` | Les étapes (ci-dessous). `start` (facultatif) = id de la première ; sinon la première de la liste. |
| `solution` | La solution de l'expert : `anchor`, `target`, `walkaway`, `offers` (`{ "idEtape": { "value", "trade" } }`) et `notes` (`{ "numéro de stage": "texte" }`). La relecture pas à pas en est générée automatiquement. |

### Étapes

Champs communs : `id`, `stage` (numéro de la séquence experte), `category`, `say` (lignes affichées une à une), `prompt` (consigne), `hint` (indice, proposé après trois échecs), `allowed` / `forbidden` (encadré « possible / interdit »).

**`"type": "choice"`** (par défaut) : `options` = `{ "text", "quality", … }`.
- `quality: "best"` ou `"ok"` : avance vers `next`. Champs : `concept` (nommé après le choix), `feedback`, `reply`, `replyWho`, `effects`.
- `quality: "trap"` : l'apprenant voit la réaction probable (`reply`, obligatoire) et le message du piège `error`, puis rejoue le moment.

**`"type": "offer"`** : l'apprenant fait une offre chiffrée sur la réglette.
- `anchor: true` : contrôle de l'ouverture (piège `anchor-too-close`).
- `concession: true` : l'apprenant doit bouger ET demander une contrepartie (`free-concession`, `positions`).
- `final: true` : l'autre accepte si l'offre respecte sa limite, sinon refuse ; l'apprenant peut aussi partir vers son alternative.
- Toute offre au-delà du plancher ou du mandat déclenche `beyond-mandate`.
- Champs : `concept`, `feedback`, `effects`, `speaker`, `counterText`, `firmText`, `next`.

**`"type": "end"`** : fin du scénario, puis bilan.

### Variables utilisables dans les textes

`{{me}}`, `{{them}}`, `{{them2}}` (noms choisis par l'apprenant), les `vars` du thème, `{{unit}}`, `{{value}}` (position actuelle de l'autre partie), `{{deal}}` (accord conclu).

## Exemple complet

Le tutoriel de `content/fr.json` :

```json
{
  "id": "occasion",
  "title": "Premier pas : un achat d'occasion",
  "summary": "Une minute pour découvrir l'ancre, le plancher et la concession conditionnelle.",
  "difficulty": 1,
  "prep": ["anchor", "walkaway"],
  "prepHint": "Votre plancher ne peut pas dépasser 520 € ; placez votre ancre au moins 60 € plus bas.",
  "roles": {
    "me": { "label": "Vous, qui achetez" },
    "them": [ { "key": "them", "label": "La personne qui vend", "temperament": "Cordial" } ]
  },
  "themes": [
    { "id": "velo", "label": "Un vélo", "vars": { "item": "le vélo de route", "extra": "la sacoche et l'antivol" } }
  ],
  "issue": { "label": "Prix", "unit": "€", "min": 200, "max": 800, "step": 10, "side": "buy" },
  "mandate": { "limit": 520, "from": "votre budget d'épargne", "stakeholders": [] },
  "batna": {
    "me": { "label": "le même modèle neuf, en promotion", "value": 560 },
    "them": { "label": "une autre personne intéressée, sans certitude", "value": 400 }
  },
  "counterpart": {
    "speaker": "them", "opening": 650, "reservation": 420, "concessionRate": 0.4,
    "counterText": "Hmm… je peux descendre à {{value}} {{unit}}.",
    "firmText": "{{value}} {{unit}}, c'est vraiment mon dernier prix.",
    "acceptText": "D'accord, marché conclu à {{deal}} {{unit}} !",
    "refuseText": "Ah non, à ce prix-là je préfère attendre l'autre acheteur."
  },
  "trades": [ { "id": "extra", "label": "{{extra}} en plus", "effects": { "relation": 5 } } ],
  "intro": [
    { "who": "narrator", "text": "Vous avez repéré {{item}} sur un site d'annonces, à 650 €. Votre budget : 520 € au maximum." }
  ],
  "steps": [
    { "id": "t1", "type": "offer", "stage": 6, "category": "I", "anchor": true,
      "say": [ { "who": "them", "text": "Je le laisse à {{value}} {{unit}}." } ],
      "prompt": "Faites votre première offre.", "concept": "Ancrage",
      "feedback": "Une première offre ambitieuse mais crédible tire la discussion de votre côté.",
      "hint": "Ouvrez nettement sous votre plancher.", "next": "t2" },
    { "id": "t2", "type": "offer", "stage": 7, "category": "E", "concession": true, "final": true,
      "prompt": "Nouvelle proposition, contre une contrepartie.", "concept": "Concession conditionnelle",
      "next": "t3" },
    { "id": "t3", "stage": 9, "category": "G",
      "prompt": "Comment terminez-vous ?",
      "options": [
        { "text": "Je récapitule par écrit : {{item}} à {{deal}} €, avec ce que nous avons convenu.", "quality": "best",
          "concept": "Résumer et formaliser l'accord", "next": "end" },
        { "text": "Super, à ce soir !", "quality": "trap", "error": "no-summary",
          "reply": "(Le soir même) Ah, la sacoche ? Je n'avais pas compris ça…" }
      ] },
    { "id": "end", "type": "end", "say": [ { "who": "them", "text": "À ce soir !" } ] }
  ],
  "solution": {
    "anchor": 320, "walkaway": 520,
    "offers": { "t1": { "value": 320 }, "t2": { "value": 430, "trade": "extra" } }
  }
}
```
