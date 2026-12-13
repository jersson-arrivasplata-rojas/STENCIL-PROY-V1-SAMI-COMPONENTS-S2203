<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-accordion-item>` — Sección de acordeón

**Accordion item** · *Item de acordeão* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-accordion-item.html

Sección plegable. Úsala sola o dentro de <sami-accordion> (que puede
limitar a una sección abierta a la vez).
El título es un botón con aria-expanded dentro de un encabezado (h2–h6),
así se puede navegar por encabezados con un lector de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Texto secundario bajo el título. |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitada. |
| `heading` | `heading` | `string` | `''` | Título de la sección. |
| `icon` | `icon` | `string` | — | Icono a la izquierda del título. |
| `level` | `level` | `number` | `3` | Nivel del encabezado que envuelve al botón (2–6). |
| `open` | `open` | `boolean` | `false` | Abierta. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiToggle` | `boolean` | Se emite al abrir o cerrar; el detalle es el nuevo estado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-accordion-item')`.

| Método | Firma | Descripción |
|---|---|---|
| `toggle` | `toggle(force?: boolean) => Promise<void>` | Alterna la sección (o la fija si se pasa `force`). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido de la sección. |
| `meta` | Texto o badge a la derecha del título. |

## Usa por dentro

`sami-icon`
