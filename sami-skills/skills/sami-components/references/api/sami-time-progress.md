<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-time-progress>` — Progreso del tiempo

**Time progress** · *Progresso do tempo* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-time-progress.html

Cuánto ha pasado del día, la semana, el mes, el trimestre y el año, con lo que
queda: «Día 346 de 365 · semana 50». Se actualiza cada minuto.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `at` | `at` | `number \| string` | — | Fecha fija (ISO o milisegundos), para capturas y pruebas. |
| `decimals` | `decimals` | `number` | `1` | Decimales del porcentaje. |
| `label` | `label` | `string` | — | Título. |
| `periods` | `periods` | `string` | `'day,week,month,year'` | Periodos, separados por coma: `day`, `week`, `month`, `quarter`, `year`. |

## Usa por dentro

`sami-icon`, `sami-progress`
