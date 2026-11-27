# Formato de los escenarios Nego Manga (`nego-manga/1`)

Un escenario es **un archivo de texto markdown** que un docente puede leer. Parte de una situación del juego (valores iniciales, perfil oculto), escribe sus propias viñetas de apertura y, si quiere, sustituye las frases, las viñetas y las líneas del coach de algunas reacciones. Todo lo que no se escribe conserva el comportamiento por defecto del juego.

- Abrir un archivo: pantalla de elección → «Abrir un archivo .md», o arrastrar el archivo a la página.
- Enlace directo: `?scenario=<identificador>&lang=es` (biblioteca), `?md=<dirección del archivo>`, o `?z=…` (el texto comprimido viaja en el enlace: botón «Compartir»).
- Verificar: `node tools/check-scenario.js mi-escenario.md` (lectura, palabras clave, partidas jugadas con el motor real).
- Biblioteca: colocar el archivo en `scenarios/<idioma>/` y ejecutar `node tools/build-scenarios.js`. El mismo nombre de archivo une las versiones FR, EN y ES.

## Ejemplo completo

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
amplio oficina neutral bisel
narracion: "Lunes, 8:30. Sala Atlas."
```

```case
cerca velocidad enfado
grito: "¡¿Ha visto sus condiciones de pago?!"
```

## Reacciones

### escalate
- Una amenaza más y me voy.
- ¡No sabe con quién está hablando!

### callBoss
```case
objeto telefono estallido sfx:RIIING
```
```case
medio oficina preocupado
burbuja: "Tengo que llamar a la Sra. Leroy, nuestra directora de compras."
```

## Coach

- escalate: Ante un proveedor que ya llega con enfado, responder con enfado acerca la ruptura.

## Balance

Tres reflejos: **bajar la emoción**, **saber quién decide**, **intercambiar** en lugar de ceder.
````

## La cabecera (entre las dos líneas `---`)

| Clave | Valores | Función |
|---|---|---|
| `format` | `nego-manga/1` | versión del formato |
| `lang` | `fr`, `en`, `es` | idioma del texto |
| `title` | texto | título (si no, la línea `# Título`) |
| `situation` | `wait`, `angry`, `duo`, `crowd`, `rush` | situación inicial (valores y reglas de grupo) |
| `emotion` | 0 a 5 | emoción inicial de la otra parte |
| `patience` | número de turnos | paciencia inicial |
| `mine` / `theirs` | 0 a 10 | mi petición / su oferta iniciales |
| `group` | 1, 2, 3 | número de personas enfrente (2 o más: hace falta un portavoz) |
| `profile` | `random` o `stress=2 power=4 decision=1` | perfil oculto (1 a 5): resistencia al estrés, relación de fuerzas, poder de decisión |
| `concepts` | letras de la A a la I | conceptos objetivo, marcados en el balance si se pusieron en práctica |
| `who` | identificador de personaje | interlocutor sugerido (el alumnado puede cambiarlo) |

Conceptos: A preparación · B alineación interna · C encuadre (¿quién decide?) · D descubrir los intereses · E concesiones condicionadas · F gestión de tensiones · G cierre · H relación de fuerzas · I anclaje.

## Las secciones

- `# Título` y después `> descripción` (una o varias líneas): se muestran en la biblioteca.
- `## Apertura` (`Ouverture`, `Opening`): las viñetas antes de la primera jugada, en bloques ```` ```case ````. La viñeta «Le toca» se añade sola.
- `## Reacciones` (`Réactions`, `Reactions`): un `### <reacción>` por cada reacción que se quiera personalizar, con:
  - líneas `- …`: las frases (variantes elegidas al azar);
  - bloques ```` ```case ````: sustituyen las viñetas de esa reacción (1 a 4);
  - `coach: …`: la línea del coach para esa reacción.
- `## Coach`: `- <reacción>: texto`, otra forma de escribir las líneas del coach.
- `## Balance` (`Bilan`, `Debrief`): texto libre que se muestra al final (negrita `**…**`, cursiva `*…*`).

Reacciones posibles: `escalate tense absorb leaveReturn walkout relax relief fill uneasy stare offended laugh refuse concede counter irritated note explain callBoss nod align puzzled breathe reciprocate take trade idea suspicious pleased shrug worried hurry resent cave`, y los eventos `cacophony veto deal outburst timeout away back`. Que se activen depende de las reglas del juego (jugada × perfil oculto): el verificador señala una reacción imposible con un perfil fijado.

## Los bloques `case`

Una línea de **palabras clave en cualquier orden** y después, como mucho, **una frase** `tipo: "texto"`. Escrita **sin texto** (`grito:`), la viñeta lleva una de las réplicas `- …` de la reacción.

| Qué | Français | English | Español |
|---|---|---|---|
| plano | `large` `moyen` `gros` `yeux` `dos` `objet` `duo` `vide` | `wide` `medium` `close` `eyes` `back` `object` `duo` `empty` | `amplio` `medio` `cerca` `ojos` `espalda` `objeto` `duo` `vacio` |
| expresión | `neutre` `colère` `furieux` `content` `inquiet` `choqué` `narquois` `froid` `soulagé` `méfiant` `pensif` | `neutral` `angry` `furious` `happy` `worried` `shock` `smug` `cold` `relieved` `suspicious` `thinking` | `neutral` `enfado` `furia` `alegria` `preocupado` `sorpresa` `burlon` `frio` `alivio` `desconfianza` `pensativo` |
| fondo | `bureau` `trame` `vitesse` `éclairs` `fleurs` `couloir` `porte` `noir` `blanc` | `office` `tone` `speed` `lightning` `flowers` `corridor` `door` `black` `white` | `oficina` `trama` `velocidad` `rayos` `flores` `pasillo` `puerta` `negro` `blanco` |
| forma | `droite` `biseau` `biseau-haut` `penchée` `éclat` `bande` `pleine-page` | `straight` `bevel` `bevel-up` `tilted` `burst` `strip` `full-page` | `recta` `bisel` `bisel-arriba` `inclinada` `estallido` `banda` `pagina-completa` |
| objeto (tras `objeto`) | `téléphone` `porte` `tasse` `carnet` `montre` | `phone` `door` `cup` `notebook` `watch` | `telefono` `puerta` `taza` `cuaderno` `reloj` |
| frase | `bulle:` `hurlée:` `pensée:` `chuchote:` `récit:` | `bubble:` `shout:` `think:` `whisper:` `caption:` | `burbuja:` `grito:` `pensamiento:` `susurro:` `narracion:` |

Atributos: `sfx:¡BAM!` (onomatopeya, entre comillas si contiene un espacio), `expr2:desconfianza` (segunda cara de un dúo), `who2:grupo|jugador` (quién es el segundo: un miembro del grupo o el jugador visto de espaldas), `who:decisor` (silueta de quien decide), y las marcas `salida` (la silueta sale del cuadro), `larga` (burbuja ancha), `chispa` (chispa entre dos miradas). La `narracion:` puede acompañar a una frase en la misma viñeta.

## Reglas de escritura

- **Usted**, y **ninguna concordancia de género** que dependa del interlocutor: el alumnado elige quién juega enfrente (nada de «él/ella» ni de «contento/a»).
- Frases cortas: una burbuja cabe en 2 o 3 líneas (≈ 100 caracteres; 60 para un grito).
- El coach nombra lo que ha pasado y el concepto, sin sermonear.
- Un perfil fijado hace que el escenario sea reproducible; compruebe entonces que las reacciones que personaliza siguen siendo alcanzables.
