<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-search-button>` — Botón de búsqueda

**Search button** · *Botão de busca* · Categoría: Búsqueda y filtros · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-search-button.html

Botón que abre una búsqueda (paleta de comandos, buscador del sitio): lupa, texto y atajo.
Parece un campo, pero es un botón: no se escribe en él, abre la búsqueda.
- `shortcut` muestra el atajo con `sami-kbd` y lo anuncia con `aria-keyshortcuts`
  (el atajo en sí lo escucha quien abre la búsqueda, p. ej. `sami-command-palette`).
- `compact` deja solo la lupa (el texto queda como nombre accesible).
- Ancho con `--sami-search-button-width` (por defecto hasta 380 px).
Lo usa `sami-topbar` con `search-label`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `compact` | `compact` | `boolean` | `false` | Solo la lupa, sin texto ni atajo. |
| `label` | `label` | `string` | — | Texto visible y nombre accesible. Por defecto, «Buscar». |
| `shortcut` | `shortcut` | `string` | `'mod+k'` | Atajo de teclado que se muestra ("mod+k"). Vacío para no mostrarlo. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSearchOpen` | `void` | Al pulsarlo: pide abrir la búsqueda. |

## Usa por dentro

`sami-icon`, `sami-kbd`
