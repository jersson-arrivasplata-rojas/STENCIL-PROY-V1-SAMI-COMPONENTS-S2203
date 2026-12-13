<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-topbar>` — Barra superior

**Top bar** · *Barra superior* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-topbar.html

Barra superior del dashboard: botón de navegación (móvil), buscador que abre
la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha.
- `menu-label` muestra el texto junto al icono del botón («Menú»);
  `menu-placement="end"` lo lleva a la derecha.
- `mobile-only` la oculta en escritorio (sitios con barra lateral fija): dentro de
  `sami-app-shell` sigue su `breakpoint`; sola, se oculta desde 1024 px.
- Dentro de `sami-app-shell` el botón lleva `aria-expanded` y `aria-controls`.
- El buscador es un `sami-search-button`; `search-placement="end"` lo lleva a la
  derecha, junto a las acciones.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `menu-label` | `menuLabel` | `string` | — | Texto visible del botón de navegación («Menú»). Sin él, solo el icono. |
| `menu-placement` | `menuPlacement` | `"end" \| "start"` | `'start'` | Lado del botón de navegación. |
| `mobile-only` | `mobileOnly` | `boolean` | `false` | Solo en móvil: se oculta cuando la barra lateral está fija. |
| `search-label` | `searchLabel` | `string` | — | Texto del disparador de búsqueda. Si se omite, no se muestra el buscador. |
| `search-placement` | `searchPlacement` | `"end" \| "start"` | `'start'` | Dónde va el buscador: tras el contenido (start) o a la derecha, junto a las acciones (end). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiOpenCommand` | `void` | Pide abrir la paleta de comandos (lo escucha sami-command-palette). |
| `samiToggleSidebar` | `void` | Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido a la izquierda (migas, título contextual). |
| `actions` | Acciones a la derecha (mensajes, notificaciones, tema, usuario). |

## Usa por dentro

`sami-button`, `sami-search-button`
