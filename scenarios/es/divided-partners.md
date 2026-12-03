---
format: nego-manga/1
lang: es
title: Dos socios en desacuerdo
situation: duo
profile: random
concepts: C, D, E
---

# Dos socios en desacuerdo

> Usted compra una pequeña agencia. Enfrente, dos socios que no se ponen de acuerdo: mientras nadie hable por el grupo, nada avanza.

## Apertura

```case
objeto cuaderno banda
narracion: "Usted quiere comprar la agencia Horizonte."
```

```case
duo oficina neutral expr2:desconfianza who2:grupo
narracion: "Enfrente: los dos socios. Hacen falta las dos firmas."
```

```case
duo trama neutral expr2:desconfianza who2:grupo
narracion: "Su objetivo: un precio, y una sola voz enfrente."
burbuja: "Nosotros… todavía no tenemos del todo la misma postura."
```

## Reacciones

### cacophony
```case
duo rayos enfado expr2:enfado who2:grupo inclinada sfx:"BLA BLA"
narracion: "«¡Es demasiado bajo!» — «¡No, es correcto!»"
```

### align
- De acuerdo. Hablo yo en nombre de la agencia.

### explain
- Lo que nos importa es que el equipo se quede.

## Coach

- cacophony: Mientras el grupo no tenga portavoz, ninguna concesión es posible. Pregunte quién habla.
- align: Ya hay portavoz: el grupo por fin puede moverse.

## Balance

En una negociación **con varias personas**, empiece por el **encuadre**: quién habla, quién decide. Solo después busque los **intereses** (aquí, conservar el equipo) e intercambie.
