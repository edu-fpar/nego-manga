# Nego Manga — practice negotiation in an interactive manga

[Français](README.md) · [Español](README.es.md)

🎬 **[Nego Manga in 26 seconds](intro.html?lang=en)**: the animated intro (EN, FR, ES).

An **interactive vertical manga** for practicing negotiation. At the bottom of the story, the other side is waiting. You **throw a token** (Anger, Silence, If… then, Who decides?…). The **reaction panels** draw themselves as you scroll, and the **gauges** move when you read the panel that shows the consequence. The other side's **hidden profile** (stress resistance, leverage, decision power) is worked out as in Mastermind and revealed at the end.

<p align="center">
  <img src="visuels/en/captures/telephone-reaction.png" alt="A game on a phone: the Anger token, then the reaction in panels (GRRR!, shouted bubble)" width="300">
  <img src="visuels/en/captures/ordinateur-stream.png" alt="On a computer: stream-style layout, with the coach on facecam, the gauges and the chat" width="520">
</p>

The game is **free**, with no account, no installation and no data sent anywhere. It contains no images: everything is generated in SVG and CSS. It is available in **French, English and Spanish**.

## What Nego Manga does

- **Play** on a phone (with your thumb) or on a computer ("stream" layout: coach on facecam, viewer chat, "Concept unlocked" alerts). The learner chooses **who sits across the table** from 12 varied characters, and the lines carry **no gendered wording**.
- **Learn**: after each move, a coach names what just happened. 💡 Tips appear **after three missed moves**. The debrief lists the moves played, the concepts applied (A to I) and the guessed profile.
- **Markdown scenarios**: a written situation (opening, lines, coach, debrief) in a `.md` file a teacher can read, to open or drop into the game. → [format](docs/format-scenario.en.md)
- **Links and QR code** to a scenario, a specific game or the game itself, in the language of your choice.
- **SCORM export** 1.2 or 2004 for Moodle or another platform: the current game is resumed, "completed" at the end of the game, score out of 100.
- **AI**: a ready-to-copy prompt, a **skill** with a checker, `llms.txt`. An AI can convert a case or a situation into the game's format. → [teacher space](teacher.html)
- **Lab**: create panel recipes, characters, styles and situations, with a live preview. → [lab](lab.html)

To run the game, open `index.html` served by a web server: UwAmp (`http://localhost/edu-fpar/nego-trainer/`) or `python -m http.server` at the root. On the first visit, the animated intro opens once; the “🎬 Watch the intro” button plays it again (home screen and ⚙️). It never opens on a direct link or in a SCORM package; `?intro=0` turns it off.

## How to play

1. **Play** → pick a **scenario** from the library (or a free situation), **who sits across the table**, the coach and the style.
2. **Throw a token**. You can swipe it up onto the other side's panel. You can also tap it, then press "Throw". With the keyboard, press Enter twice.
3. **Scroll**: the reaction draws itself panel by panel. **Scrolling back up rewinds**: the panels and gauges return to that moment.
4. 🕵️: place your guesses about the hidden profile. ⚙️ Settings: language, style, effects (`prefers-reduced-motion` is respected), layout and chat, sharing and SCORM export.

## Writing a scenario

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
close speed angry
shout: "Have you seen your payment terms?!"
```

## Reactions
### escalate
- One more threat and I'm leaving.

## Coach
- escalate: With a supplier who's already angry, answering anger with anger brings you closer to a breakdown.

## Debrief
Bring the emotion down, know who decides, trade instead of giving in.
````

- **Full format**: [français](docs/format-scenario.md) · [English](docs/format-scenario.en.md) · [español](docs/format-scenario.es.md). Panel keywords exist in all three languages.
- **Library**: `scenarios/<language>/*.md`. The same file name links the three languages. After adding one, run `node tools/build-scenarios.js`.
- **Check**: `node tools/check-scenario.js my-scenario.md`, or paste the text into the [teacher space](teacher.html). The checker runs the real engine over hundreds of games.
- **With an AI**: the [teacher space](teacher.html) prepares the prompt (audience, case, concepts, language). An AI that runs code can use the [skill](skill/nego-manga-scenario/SKILL.md) (archive `skill/nego-manga-scenario.skill`). See also [instructions for an AI](docs/instructions-ia.en.md) and [llms.txt](llms.txt).

## Links

| Link | Opens |
|---|---|
| `?lang=fr\|en\|es` | the language |
| `?scenario=angry-supplier` | a scenario from the library |
| `?md=<address of a .md>` | an online file |
| `?z=<compressed text>` | an opened or dropped file: the text travels inside the link (Share button) |
| `#/play/<situation>/<seed>/<character>` | **the same game**, exactly |
| `?style=encre\|webtoon\|choc` | a style (Ink & screentone, Webtoon, Impact), without saving it |

The **🔗 Share** button offers these links in the language of your choice, with a copy button and a **QR code** to download as SVG. The QR code is made by `vendor/qrcode.js` (Kazuhiko Arase, MIT license).

## SCORM export

In the game: ⚙️ Settings → "Export as SCORM", or the 📦 button on the selection screen. From the command line: `node tools/export-scorm.js --scenario scenarios/en/angry-supplier.md --version 1.2`.

The package contains the full game, the scenario (or situation) and the language. The current game is saved and resumed. The status switches to "completed" at the end of the game. The score out of 100 is made up as follows: **40** for reaching an agreement, **30** for the guessed profile (● = 1, ◐ = ½), **30** for the concepts applied.

## Template lab

[`lab.html`](lab.html) contains four editors with live preview, using the same code as the game:

- **Panel recipes**: how a reaction is staged (framing, expression, background, shape, text, sound effect).
- **Characters**: haircut, colors, accessories. You see the 11 expressions and the 3 styles.
- **Styles**: all the CSS variables of a pack. The sample page recolors live.
- **Situations**: starting values and opening panels.

"Save" keeps the template in the browser, and the game uses it right away. "Export" produces JSON, CSS or a scenario block to share.

<p align="center"><img src="visuels/en/captures/lab.png" alt="The lab: a panel recipe form and its live preview" width="640"></p>

## For developers

```
index.html · intro.html · planche.html · teacher.html · lab.html
css/styles.css     style packs (variables)            css/manga.css   puppet, panels, bubbles, effects
css/hud.css        screens, HUD, hand, sharing, stream
js/engine.js       engine (rules, no DOM)             js/director.js  event → panel specs (no DOM)
js/puppet.js       SVG puppet                          js/backgrounds.js backgrounds, objects, shapes
js/panels.js       spec → DOM                          js/scroll.js    scrolling drives time
js/hud.js · js/stream.js · js/app.js                   js/i18n.js      languages
js/scenario.js     markdown scenarios                  js/checker.js   checking (browser and Node)
js/share.js        links, QR                           js/scorm.js · js/scorm-runtime.js   SCORM
js/custom.js · js/lab.js   lab templates           js/intro-launcher.js  intro on first visit
intro/kit/anim.{css,js}    copy of anim-kit (intro engine)        intro/data.js  game data for the intro
data/{game,manga}.{fr,en,es}.json   rules and ALL the text
scenarios/<language>/*.md · skill/ · docs/ · tools/ · visuels/ · vendor/ · fonts/ (Bangers, Comic Neue: OFL)
```

| Command | Checks or produces |
|---|---|
| `node tools/test-director.js` | 1000 games per language: every reaction has its recipe, identical replay |
| `node tools/i18n-check.js` | same keys, rules and variables in FR, EN and ES |
| `node tools/check-scenario.js f.md` | a scenario |
| `node tools/build-scenarios.js` | `scenarios/index.json` |
| `node tools/build-skill.js` | the skill and its `.skill` archive |
| `node tools/export-scorm.js` | a SCORM package |
| `node tools/build-intro.js` | `intro/data.js`, after changing `data/` |
| `node tools/screenshots.js` | the screenshots and visuals in `visuels/<language>/` ([catalog](visuels/README.md)) |

To **add a reaction, a character or a style** by hand: `data/manga.<language>.json` (`recipes`, `characters`, `styles`) and `css/styles.css`, in all three languages. Then run `node tools/i18n-check.js`. The lab produces these same blocks. The principle: *the director translates, the artist draws, scrolling drives time*. The design documents are in [docs/conception/](docs/conception/).

## Archives

Earlier versions are still playable, in [archive/](archive/README.md):

- [v1](archive/v1/README.md): slider and chat-style dialogue.
- [v2](archive/v2/README.md): "Nego Duel". Its engine is the one Nego Manga uses.

Author: François Parlant.
