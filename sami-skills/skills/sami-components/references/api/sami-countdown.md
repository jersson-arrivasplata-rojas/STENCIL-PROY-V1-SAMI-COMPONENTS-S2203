<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-countdown>` — Cuenta atrás

**Countdown** · *Contagem regressiva* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-countdown.html

Cuenta atrás hasta una fecha: lanzamientos, ofertas, vuelta de un mantenimiento.
Se actualiza cada segundo y se detiene al llegar a cero (`samiEnd`). Los lectores
de pantalla leen el tiempo que falta al llegar al elemento, sin anuncios cada segundo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | `'Tiempo restante'` | Nombre accesible («Faltan para el lanzamiento»). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `target` | `target` | `number \| string` | — | **Obligatoria.** Fecha de destino: ISO («2026-12-24T00:00») o milisegundos. |
| `units` | `units` | `string` | `'days,hours,minutes,seconds'` | Unidades visibles, separadas por coma. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiEnd` | `void` | Al llegar a cero. |
