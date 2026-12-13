<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-drawer>` — Panel lateral (drawer)

**Drawer** · *Painel lateral (drawer)* · Categoría: Modales y capas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-drawer.html

Panel lateral modal (offcanvas) para detalles, filtros o formularios largos
sin salir de la página. Atrapa el foco, se cierra con Esc o con clic en el
fondo y devuelve el foco al elemento que lo abrió.
En móvil ocupa todo el ancho.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Texto bajo el título. |
| `heading` | `heading` | `string` | `''` | Título del panel. |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `persistent` | `persistent` | `boolean` | `false` | No se cierra con clic en el fondo (sí con Esc y con el botón cerrar). |
| `side` | `side` | `"bottom" \| "left" \| "right" \| "top"` | `'right'` | Lado desde el que entra. top/bottom: hoja horizontal (filtros rápidos, acciones en móvil). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Ancho. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiClose` | `void` | Se emite al cerrar. |
| `samiOpen` | `void` | Se emite al abrir. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-drawer')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el panel. |
| `show` | `show() => Promise<void>` | Abre el panel. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido del panel (con scroll propio). |
| `footer` | Acciones fijas al pie. |

## Usa por dentro

`sami-button`
