<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-menu-item>` — Ítem de menú

**Menu item** · *Item de menu* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-menu-item.html

Ítem de menú dentro de <sami-popover>. Con `href` es un enlace; si no, un botón.
Variante rica (notificaciones, mensajes) con `description`, `meta`, `unread` y slot "start".
Con `type="checkbox"` o `type="radio"` es una opción marcable (menuitemcheckbox / menuitemradio):
las casillas no cierran el menú; las opciones radio se excluyen entre hermanas del mismo `group`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `checked` | `checked` | `boolean` | `false` | Estado de una opción checkbox/radio. |
| `current` | `current` | `boolean` | `false` | Marca el enlace de la página actual (aria-current="page"). |
| `description` | `description` | `string` | — | Segunda línea (notificaciones). |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado (sigue siendo legible y anunciado). |
| `group` | `group` | `string` | — | Nombre del grupo de opciones radio (por defecto, las hermanas radio del mismo contenedor). |
| `hint` | `hint` | `string` | — | Texto secundario a la derecha (atajo, contador). |
| `href` | `href` | `string` | — | Convierte el ítem en enlace. |
| `icon` | `icon` | `string` | — | Icono inicial. |
| `meta` | `meta` | `string` | — | Metadato bajo la descripción (p. ej. "hace 12 minutos"). |
| `target` | `target` | `string` | — | Destino del enlace. |
| `tone` | `tone` | `"danger" \| "default"` | `'default'` | danger para acciones destructivas. |
| `type` | `type` | `"checkbox" \| "item" \| "radio"` | `'item'` | item: acción normal. checkbox/radio: opción marcable con su estado anunciado. |
| `unread` | `unread` | `boolean` | `false` | Marca de no leído (punto + texto accesible). |
| `value` | `value` | `string` | — | Valor que viaja en samiSelect. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiSelect` | `{ value?: string; checked?: boolean; type?: "item" \| "checkbox" \| "radio"; }` | Se emite al activar el ítem. En opciones marcables incluye el nuevo `checked`. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Texto del ítem. |
| `start` | Contenido inicial (p. ej. un <sami-avatar>), en lugar del icono. |

## Usa por dentro

`sami-icon`
