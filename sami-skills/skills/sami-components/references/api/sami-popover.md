<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-popover>` — Popover

**Popover** · *Popover* · Categoría: Modales y capas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-popover.html

Menú desplegable o panel flotante anclado a un disparador.
- Escapa de contenedores con overflow (position: fixed, se recoloca al hacer scroll).
- Se abre hacia arriba si no cabe abajo; transform-origin en el disparador.
- Teclado: Enter/Espacio/↓ abre, ↑↓ Home End recorren, Esc cierra y devuelve el foco, Tab cierra.
- Clic fuera cierra. Seleccionar un <sami-menu-item> cierra (close-on-select).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `anchor` | `anchor` | `string` | — | Selector de un ancestro al que alinear el panel en vez del disparador (p. ej. `sami-button-group` en un botón dividido). El panel mide al menos lo que él. |
| `close-on-select` | `closeOnSelect` | `boolean` | `true` | Cierra al elegir un ítem. |
| `kind` | `kind` | `"dialog" \| "menu"` | `'menu'` | menu: lista de acciones (role=menu). dialog: panel con contenido libre (notificaciones). |
| `label` | `label` | `string` | — | Nombre accesible del panel. |
| `open` | `open` | `boolean` | `false` | Abierto/cerrado. |
| `placement` | `placement` | `"bottom-end" \| "bottom-start" \| "right-start" \| "top-end" \| "top-start"` | `'bottom-end'` | Alineación respecto al disparador. `top-*` abre hacia arriba (menú de usuario al pie de una barra lateral); `right-start` abre al lado (barra lateral contraída). Si no cabe en el lado pedido, se coloca en el opuesto. |
| `width` | `width` | `string` | `'220px'` | Ancho del panel (CSS). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiClose` | `void` | Se cerró el panel. |
| `samiOpen` | `void` | Se abrió el panel. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-popover')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide(returnFocus?: boolean) => Promise<void>` | Cierra el panel. |
| `show` | `show(focusFirst?: boolean) => Promise<void>` | Abre el panel. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido del panel (<sami-menu-item>, .sami-menu-separator, .sami-menu-label…). |
| `trigger` | El disparador (normalmente un <sami-button>). |
