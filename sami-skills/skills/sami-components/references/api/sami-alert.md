<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-alert>` — Alerta

**Alert** · *Alerta* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-alert.html

Aviso en línea sobre el estado de la página o de una sección.
El color nunca va solo: lleva icono y, para lectores de pantalla, el nombre del tono.
`tone` acepta los tonos base y cualquier estado de `utils/status` (`failed`,
`maintenance`, `forbidden`, `experimental`…), con su icono y su nombre.
`danger`, `critical`, `failed` y `forbidden` se anuncian de inmediato
(role="alert"); el resto, de forma educada (role="status").
Para confirmaciones pasajeras de una acción, usa toast().

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `dismissible` | `dismissible` | `boolean` | `false` | Muestra un botón para descartar el aviso. |
| `heading` | `heading` | `string` | — | Título en negrita. |
| `icon` | `icon` | `string` | — | Icono propio (por defecto, el del tono). `none` lo oculta. |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'info'` | Tono semántico o estado (`critical`, `processing`, `offline`, `deprecated`, `expired`…). |
| `variant` | `variant` | `"outline" \| "soft" \| "solid"` | `'soft'` | Estilo: fondo suave (por defecto), solo borde, o relleno sólido para avisos críticos de página. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiDismiss` | `void` | Se emite al descartar el aviso. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Texto del aviso. |
| `actions` | Botones de acción (p. ej. "Reintentar"). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`, `sami-button`
