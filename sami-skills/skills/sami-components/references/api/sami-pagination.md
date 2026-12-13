<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-pagination>` — Paginación

**Pagination** · *Paginação* · Categoría: Tablas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-pagination.html

Paginación con rango legible ("Mostrando 1–8 de 42"), anterior/siguiente
y páginas con elipsis. aria-current marca la página actual.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `page` | `page` | `number` | `1` | Página actual (1-based). |
| `page-size` | `pageSize` | `number` | `10` | Elementos por página. |
| `show-range` | `showRange` | `boolean` | `true` | Muestra el texto del rango. |
| `total` | `total` | `number` | `0` | Total de elementos. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiPageChange` | `number` | Se emite con la nueva página. |

## Usa por dentro

`sami-icon`
