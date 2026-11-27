# Nego Manga scenario format (`nego-manga/1`)

A scenario is **a markdown text file** that a teacher can read. It starts from a game situation (starting values, hidden profile), writes its own opening panels and, if it wants, replaces the lines, the panels and the coach lines of some reactions. Anything not written keeps the game's default behaviour.

- Open a file: choice screen → "Open a .md file", or drag the file onto the page.
- Direct link: `?scenario=<identifier>&lang=en` (library), `?md=<file address>`, or `?z=…` (the compressed text travels in the link: "Share" button).
- Check: `node tools/check-scenario.js my-scenario.md` (parsing, keywords, games played with the real engine).
- Library: put the file in `scenarios/<language>/`, then run `node tools/build-scenarios.js`. The same file name links the FR, EN and ES versions.

## Full example

````markdown
---
format: nego-manga/1
lang: en
title: The Angry Supplier
situation: angry
profile: random
concepts: F, C, E
---

# The Angry Supplier

> Late delivery, rising prices: your supplier arrives already angry.

## Opening

```case
wide office neutral bevel
caption: "Monday, 8:30 a.m. Atlas Room."
```

```case
close speed angry
shout: "Have you seen your payment terms?!"
```

## Reactions

### escalate
- One more threat and I'm leaving.
- You don't know who you're talking to!

### callBoss
```case
object phone burst sfx:RIIING
```
```case
medium office worried
bubble: "I need to call Ms Leroy, our purchasing director."
```

## Coach

- escalate: With a supplier who's already angry, answering anger with anger brings you closer to a breakdown.

## Debrief

Three reflexes: **bring the emotion down**, **know who decides**, **trade** instead of giving in.
````

## The header (between the two `---` lines)

| Key | Values | Role |
|---|---|---|
| `format` | `nego-manga/1` | format version |
| `lang` | `fr`, `en`, `es` | language of the text |
| `title` | text | title (otherwise the `# Title` line) |
| `situation` | `wait`, `angry`, `duo`, `crowd`, `rush` | starting situation (values and group rules) |
| `emotion` | 0 to 5 | starting emotion of the other side |
| `patience` | number of turns | starting patience |
| `mine` / `theirs` | 0 to 10 | my starting demand / their starting offer |
| `group` | 1, 2, 3 | number of people across the table (2 or more: a spokesperson is needed) |
| `profile` | `random` or `stress=2 power=4 decision=1` | hidden profile (1 to 5): stress resistance, leverage, decision power |
| `concepts` | letters A to I | target concepts, ticked in the debrief if they were put into practice |
| `who` | character identifier | suggested counterpart (the learner can change it) |

Concepts: A preparation · B internal alignment · C framing (who decides?) · D discovering interests · E conditional concessions · F managing tension · G closing · H leverage · I anchoring.

## The sections

- `# Title`, then `> description` (one or more lines): shown in the library.
- `## Opening` (`Ouverture`, `Apertura`): the panels before the first move, in ```` ```case ```` blocks. The "Your turn" panel is added automatically.
- `## Reactions` (`Réactions`, `Reacciones`): one `### <reaction>` per reaction to customise, with:
  - `- …` lines: the lines spoken (variants picked at random);
  - ```` ```case ```` blocks: replace the panels of this reaction (1 to 4);
  - `coach: …`: the coach line for this reaction.
- `## Coach`: `- <reaction>: text`, another way to write the coach lines.
- `## Debrief` (`Bilan`, `Balance`): free text shown at the end (bold `**…**`, italics `*…*`).

Possible reactions: `escalate tense absorb leaveReturn walkout relax relief fill uneasy stare offended laugh refuse concede counter irritated note explain callBoss nod align puzzled breathe reciprocate take trade idea suspicious pleased shrug worried hurry resent cave`, and the events `cacophony veto deal outburst timeout away back`. Whether they trigger depends on the game rules (move played × hidden profile): a reaction that is impossible with a fixed profile is reported by the checker.

## `case` blocks

One line of **keywords in any order**, then at most **one line of text** `type: "text"`. Written **without text** (`shout:`), the panel carries one of the reaction's `- …` lines.

| What | Français | English | Español |
|---|---|---|---|
| shot | `large` `moyen` `gros` `yeux` `dos` `objet` `duo` `vide` | `wide` `medium` `close` `eyes` `back` `object` `duo` `empty` | `amplio` `medio` `cerca` `ojos` `espalda` `objeto` `duo` `vacio` |
| expression | `neutre` `colère` `furieux` `content` `inquiet` `choqué` `narquois` `froid` `soulagé` `méfiant` `pensif` | `neutral` `angry` `furious` `happy` `worried` `shock` `smug` `cold` `relieved` `suspicious` `thinking` | `neutral` `enfado` `furia` `alegria` `preocupado` `sorpresa` `burlon` `frio` `alivio` `desconfianza` `pensativo` |
| background | `bureau` `trame` `vitesse` `éclairs` `fleurs` `couloir` `porte` `noir` `blanc` | `office` `tone` `speed` `lightning` `flowers` `corridor` `door` `black` `white` | `oficina` `trama` `velocidad` `rayos` `flores` `pasillo` `puerta` `negro` `blanco` |
| shape | `droite` `biseau` `biseau-haut` `penchée` `éclat` `bande` `pleine-page` | `straight` `bevel` `bevel-up` `tilted` `burst` `strip` `full-page` | `recta` `bisel` `bisel-arriba` `inclinada` `estallido` `banda` `pagina-completa` |
| prop (after `object`) | `téléphone` `porte` `tasse` `carnet` `montre` | `phone` `door` `cup` `notebook` `watch` | `telefono` `puerta` `taza` `cuaderno` `reloj` |
| text | `bulle:` `hurlée:` `pensée:` `chuchote:` `récit:` | `bubble:` `shout:` `think:` `whisper:` `caption:` | `burbuja:` `grito:` `pensamiento:` `susurro:` `narracion:` |

Attributes: `sfx:BAM!` (sound effect, in quotes if it contains a space), `expr2:suspicious` (second face in a duo), `who2:group|player` (who the second one is: a group member or the player seen from behind), `who:decider` (silhouette of the decision-maker), and the flags `exit` (the silhouette leaves the frame), `long` (wide bubble), `spark` (spark between two glances). A `caption:` can go with a line of text in the same panel.

## Writing rules

- **Polite register**, and **no gender agreement** that depends on the counterpart: the learner chooses who plays across the table (no "he/she"; in French, no « il/elle » or « content·e »).
- Short lines: a bubble fits in 2 or 3 lines (≈ 100 characters; 60 for a shout).
- The coach names what happened and the concept, without lecturing.
- A fixed profile makes the scenario reproducible; then check that the reactions you customise can still be reached.
