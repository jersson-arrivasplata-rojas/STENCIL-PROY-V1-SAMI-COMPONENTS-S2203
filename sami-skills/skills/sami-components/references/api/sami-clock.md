<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-clock>` — Reloj

**Clock** · *Relógio* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-clock.html

Reloj con la hora del sistema, la fecha actual o las dos: digital, analógico o en
hoja de calendario (`tile`, para la fecha). Sigue el idioma de la página (formato
de 12 o 24 horas incluido) y, con `timezone`, la hora de otra ciudad.

Un solo temporizador para todos los relojes de la página, alineado al segundo y en
pausa con la pestaña oculta. Los lectores de pantalla leen la hora al llegar al
reloj, sin anuncios cada segundo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `at` | `at` | `number \| string` | — | Hora fija (ISO o milisegundos), para capturas y pruebas. Sin ella, la hora actual. |
| `date-style` | `dateStyle` | `"full" \| "long" \| "medium" \| "short"` | `'full'` | Formato de la fecha. |
| `hour12` | `hour12` | `boolean` | — | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. |
| `label` | `label` | `string` | — | Título («Hora del sistema»). Con `timezone` y sin título, el nombre de la ciudad. |
| `plain` | `plain` | `boolean` | `false` | Sin la tarjeta: solo el reloj, para ponerlo dentro de otra cosa. |
| `seconds` | `seconds` | `boolean` | `true` | Muestra los segundos. |
| `show` | `show` | `"date" \| "datetime" \| "time"` | `'time'` | Qué enseña: la hora, la fecha o las dos. |
| `show-zone` | `showZone` | `boolean` | `false` | Muestra la zona horaria («GMT−5»). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `timezone` | `timezone` | `string` | — | Zona horaria IANA («Europe/Madrid»). Sin ella, la del sistema. |
| `variant` | `variant` | `"analog" \| "digital" \| "tile"` | `'digital'` | Aspecto: números, esfera con agujas o hoja de calendario (para la fecha). |

## Usa por dentro

`sami-icon`
