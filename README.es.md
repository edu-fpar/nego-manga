# Nego Manga — entrenarse en negociación con un manga interactivo

[Français](README.md) · [English](README.en.md)

🎬 **[Nego Manga en 26 segundos](intro.html?lang=es)**: la intro animada (ES, FR, EN).

Un **manga vertical interactivo** para entrenarse en negociación. Al final de la historia, la otra parte espera. Usted **lanza una ficha** (Enfado, Silencio, Si… entonces, ¿Quién decide?…). Las **viñetas de reacción** se dibujan a medida que se desplaza, y los **indicadores** se mueven cuando lee la viñeta que muestra la consecuencia. El **perfil oculto** de la otra parte (resistencia al estrés, relación de fuerzas, poder de decisión) se adivina como en el Mastermind y se revela al final.

<p align="center">
  <img src="visuels/es/captures/telephone-reaction.png" alt="Una partida en el teléfono: la ficha Enfado y luego la reacción en viñetas (¡GRRR!, burbuja gritada)" width="300">
  <img src="visuels/es/captures/ordinateur-stream.png" alt="En el ordenador: aspecto «stream», con el coach en facecam, los indicadores y el chat" width="520">
</p>

El juego es **gratuito**, sin cuenta, sin instalación y sin envío de datos. No contiene ninguna imagen: todo se genera en SVG y CSS. Está disponible en **francés, inglés y español**.

## Qué hace Nego Manga

- **Jugar** en el teléfono (con el pulgar) o en el ordenador (aspecto «stream»: coach en facecam, chat de espectadores, alertas «Concepto desbloqueado»). Quien aprende elige **quién juega enfrente** entre 12 personajes variados, y las réplicas no llevan **ninguna marca de género**.
- **Aprender**: tras cada jugada, un coach nombra lo que acaba de ocurrir. Los consejos 💡 llegan **después de tres jugadas fallidas**. El balance recoge las jugadas realizadas, los conceptos aplicados (de la A a la I) y el perfil adivinado.
- **Escenarios en markdown**: una situación escrita (apertura, réplicas, coach, balance) en un archivo `.md` legible por un docente, para abrirlo o arrastrarlo al juego. → [formato](docs/format-scenario.es.md)
- **Enlaces y código QR** hacia un escenario, una partida concreta o el juego, en el idioma elegido.
- **Exportación SCORM** 1.2 o 2004 para Moodle u otra plataforma: se retoma la partida en curso, «completado» al final de la partida, nota sobre 100.
- **IA**: una consigna lista para copiar, una **skill** con verificador, `llms.txt`. Una IA puede convertir un caso o una situación al formato del juego. → [espacio docente](teacher.html)
- **Laboratorio**: cree recetas de viñetas, personajes, estilos y situaciones, con vista previa en directo. → [lab](lab.html)

Para iniciar el juego, abra `index.html` servido por un servidor web: UwAmp (`http://localhost/edu-fpar/nego-trainer/`) o `python -m http.server` en la raíz. En la primera visita, la intro animada se abre una vez; el botón «🎬 Ver la intro» la vuelve a reproducir (inicio y ⚙️). Nunca se abre con un enlace directo ni en un paquete SCORM; `?intro=0` la desactiva.

## Cómo jugar

1. **Jugar** → elija un **escenario** de la biblioteca (o una situación libre), **quién juega enfrente**, el coach y el estilo.
2. **Lance una ficha**. Puede deslizarla hacia arriba, sobre la viñeta de la otra parte. También puede tocarla y luego pulsar «Lanzar». Con el teclado, pulse Intro dos veces.
3. **Desplácese**: la reacción se dibuja viñeta a viñeta. **Subir rebobina**: las viñetas y los indicadores vuelven a ese momento.
4. 🕵️: anote sus hipótesis sobre el perfil oculto. ⚙️ Ajustes: el idioma, el estilo, los efectos (se respeta `prefers-reduced-motion`), el aspecto y el chat, compartir y la exportación SCORM.

## Escribir un escenario

````markdown
---
format: nego-manga/1
lang: es
title: Un proveedor de mal humor
situation: angry
profile: random
concepts: F, C, E
---

# Un proveedor de mal humor
> Entrega con retraso, precios al alza: su proveedor llega ya de mal humor.

## Apertura
```case
cerca velocidad enfado
grito: "¡¿Ha visto sus condiciones de pago?!"
```

## Reacciones
### escalate
- Una amenaza más y me voy.

## Coach
- escalate: Ante un proveedor que ya llega con enfado, responder con enfado acerca la ruptura.

## Balance
Baje la emoción, averigüe quién decide, intercambie en lugar de ceder.
````

- **Formato completo**: [français](docs/format-scenario.md) · [English](docs/format-scenario.en.md) · [español](docs/format-scenario.es.md). Las palabras clave de las viñetas existen en los tres idiomas.
- **Biblioteca**: `scenarios/<idioma>/*.md`. El mismo nombre de archivo enlaza los tres idiomas. Después de añadir uno, ejecute `node tools/build-scenarios.js`.
- **Verificar**: `node tools/check-scenario.js mi-escenario.md`, o pegue el texto en el [espacio docente](teacher.html). El verificador hace funcionar el motor real sobre cientos de partidas.
- **Con una IA**: el [espacio docente](teacher.html) prepara la consigna (público, caso, conceptos, idioma). Una IA que ejecuta código puede usar la [skill](skill/nego-manga-scenario/SKILL.md) (archivo `skill/nego-manga-scenario.skill`). Vea también las [instrucciones para una IA](docs/instructions-ia.es.md) y [llms.txt](llms.txt).

## Enlaces

| Enlace | Abre |
|---|---|
| `?lang=fr\|en\|es` | el idioma |
| `?scenario=angry-supplier` | un escenario de la biblioteca |
| `?md=<dirección de un .md>` | un archivo en línea |
| `?z=<texto comprimido>` | un archivo abierto o arrastrado: el texto viaja dentro del enlace (botón Compartir) |
| `#/play/<situación>/<semilla>/<personaje>` | **la misma partida**, idéntica |
| `?style=encre\|webtoon\|choc` | un estilo (Tinta y tramas, Webtoon, Impacto), sin guardarlo |

El botón **🔗 Compartir** ofrece estos enlaces en el idioma que elija, con un botón para copiar y un **código QR** que se descarga en SVG. El código QR lo genera `vendor/qrcode.js` (Kazuhiko Arase, licencia MIT).

## Exportación SCORM

En el juego: ⚙️ Ajustes → «Exportar en SCORM», o el botón 📦 de la pantalla de elección. En línea de comandos: `node tools/export-scorm.js --scenario scenarios/es/angry-supplier.md --version 1.2`.

El paquete contiene el juego completo, el escenario (o la situación) y el idioma. La partida en curso se guarda y se retoma. El estado pasa a «completado» al final de la partida. La nota sobre 100 se compone así: **40** por el acuerdo obtenido, **30** por el perfil adivinado (● = 1, ◐ = ½), **30** por los conceptos aplicados.

## Laboratorio de plantillas

[`lab.html`](lab.html) contiene cuatro editores con vista previa en directo, que usan el mismo código que el juego:

- **Recetas de viñetas**: la puesta en escena de una reacción (encuadre, expresión, fondo, forma, texto, onomatopeya).
- **Personajes**: peinado, colores, accesorios. Se ven las 11 expresiones y los 3 estilos.
- **Estilos**: todas las variables CSS de un pack. La plancha de ejemplo cambia de color en directo.
- **Situaciones**: valores iniciales y viñetas de apertura.

«Guardar» conserva la plantilla en el navegador, y el juego la usa de inmediato. «Exportar» produce JSON, CSS o un bloque de escenario para compartir.

<p align="center"><img src="visuels/es/captures/lab.png" alt="El laboratorio: formulario de una receta de viñetas y vista previa en directo" width="640"></p>

## Para desarrollar

```
index.html · intro.html · planche.html · teacher.html · lab.html
css/styles.css     packs de estilo (variables)        css/manga.css   muñeco, viñetas, burbujas, efectos
css/hud.css        pantallas, HUD, mano, compartir, stream
js/engine.js       motor (reglas, sin DOM)             js/director.js  evento → specs de viñetas (sin DOM)
js/puppet.js       muñeco SVG                          js/backgrounds.js fondos, objetos, formas
js/panels.js       spec → DOM                          js/scroll.js    el desplazamiento controla el tiempo
js/hud.js · js/stream.js · js/app.js                   js/i18n.js      idiomas
js/scenario.js     escenarios markdown                 js/checker.js   verificación (navegador y Node)
js/share.js        enlaces, QR                         js/scorm.js · js/scorm-runtime.js   SCORM
js/custom.js · js/lab.js   plantillas del laboratorio   js/intro-launcher.js  intro en la primera visita
intro/kit/anim.{css,js}    copia de anim-kit (motor de la intro)   intro/data.js  datos del juego para la intro
data/{game,manga}.{fr,en,es}.json   reglas y TODO el texto
scenarios/<idioma>/*.md · skill/ · docs/ · tools/ · visuels/ · vendor/ · fonts/ (Bangers, Comic Neue: OFL)
```

| Comando | Verifica o produce |
|---|---|
| `node tools/test-director.js` | 1000 partidas por idioma: cada reacción tiene su receta, repetición idéntica |
| `node tools/i18n-check.js` | mismas claves, reglas y variables en FR, EN y ES |
| `node tools/check-scenario.js f.md` | un escenario |
| `node tools/build-scenarios.js` | `scenarios/index.json` |
| `node tools/build-skill.js` | la skill y su archivo `.skill` |
| `node tools/export-scorm.js` | un paquete SCORM |
| `node tools/build-intro.js` | `intro/data.js`, tras modificar `data/` |
| `node tools/screenshots.js` | las capturas y visuales de `visuels/<idioma>/` ([catálogo](visuels/README.md)) |

Para **añadir una reacción, un personaje o un estilo** a mano: `data/manga.<idioma>.json` (`recipes`, `characters`, `styles`) y `css/styles.css`, en los tres idiomas. Después ejecute `node tools/i18n-check.js`. El laboratorio produce estos mismos bloques. El principio: *el director traduce, el dibujante dibuja, el desplazamiento controla el tiempo*. Los documentos de diseño están en [docs/conception/](docs/conception/).

## Archivos

Las versiones anteriores siguen siendo jugables, en [archive/](archive/README.md):

- [v1](archive/v1/README.md): regleta y diálogo tipo mensajería.
- [v2](archive/v2/README.md): «Nego Duel». Su motor es el de Nego Manga.

Autor: François Parlant.
