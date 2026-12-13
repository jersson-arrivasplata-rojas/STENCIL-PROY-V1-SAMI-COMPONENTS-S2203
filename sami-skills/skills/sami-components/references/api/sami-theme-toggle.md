<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-theme-toggle>` — Cambio de tema

**Theme toggle** · *Alternar tema* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-theme-toggle.html

Alterna entre tema claro y oscuro escribiendo <html data-theme>.
La elección se guarda en localStorage; sin elección se sigue al sistema.
Si otra parte cambia `data-theme` (syncDocument, otra microapp), el botón lo sigue.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `size` | `size` | `"md" \| "sm"` | `'md'` | Tamaño del botón. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiThemeChange` | `"dark" \| "light"` | Se emite al cambiar el tema. |

## Usa por dentro

`sami-button`
