# sami-clock



<!-- Auto Generated Below -->


## Overview

Reloj con la hora del sistema, la fecha actual o las dos: digital, analógico o en
hoja de calendario (`tile`, para la fecha). Sigue el idioma de la página (formato
de 12 o 24 horas incluido) y, con `timezone`, la hora de otra ciudad.

Un solo temporizador para todos los relojes de la página, alineado al segundo y en
pausa con la pestaña oculta. Los lectores de pantalla leen la hora al llegar al
reloj, sin anuncios cada segundo.

## Properties

| Property    | Attribute    | Description                                                                        | Type                                      | Default     |
| ----------- | ------------ | ---------------------------------------------------------------------------------- | ----------------------------------------- | ----------- |
| `at`        | `at`         | Hora fija (ISO o milisegundos), para capturas y pruebas. Sin ella, la hora actual. | `number \| string`                        | `undefined` |
| `dateStyle` | `date-style` | Formato de la fecha.                                                               | `"full" \| "long" \| "medium" \| "short"` | `'full'`    |
| `hour12`    | `hour12`     | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma.            | `boolean`                                 | `undefined` |
| `label`     | `label`      | Título («Hora del sistema»). Con `timezone` y sin título, el nombre de la ciudad.  | `string`                                  | `undefined` |
| `plain`     | `plain`      | Sin la tarjeta: solo el reloj, para ponerlo dentro de otra cosa.                   | `boolean`                                 | `false`     |
| `seconds`   | `seconds`    | Muestra los segundos.                                                              | `boolean`                                 | `true`      |
| `show`      | `show`       | Qué enseña: la hora, la fecha o las dos.                                           | `"date" \| "datetime" \| "time"`          | `'time'`    |
| `showZone`  | `show-zone`  | Muestra la zona horaria («GMT−5»).                                                 | `boolean`                                 | `false`     |
| `size`      | `size`       | Tamaño.                                                                            | `"lg" \| "md" \| "sm"`                    | `'md'`      |
| `timezone`  | `timezone`   | Zona horaria IANA («Europe/Madrid»). Sin ella, la del sistema.                     | `string`                                  | `undefined` |
| `variant`   | `variant`    | Aspecto: números, esfera con agujas o hoja de calendario (para la fecha).          | `"analog" \| "digital" \| "tile"`         | `'digital'` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-clock --> sami-icon
  style sami-clock fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
