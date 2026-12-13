<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-banner>` — Banner

**Banner** · *Banner* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-banner.html

Barra de aviso a lo ancho de la página o de una sección: mantenimiento
programado, plan a punto de vencer, novedades, problemas de conexión…
A diferencia de `sami-alert` (aviso dentro del contenido), ocupa todo el ancho,
puede quedarse fija arriba (`sticky`) y recordar que se cerró (`storage-key`).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `action-href` | `actionHref` | `string` | — | Enlace de la acción (sin él, es un botón que emite `samiAction`). |
| `action-label` | `actionLabel` | `string` | — | Texto del enlace o botón de acción. |
| `centered` | `centered` | `boolean` | `false` | Centra el contenido (útil a lo ancho de toda la página). |
| `dismissible` | `dismissible` | `boolean` | `false` | Muestra la X para cerrarlo. |
| `heading` | `heading` | `string` | — | Título en negrita antes del texto. |
| `icon` | `icon` | `string` | — | Icono (nombre de sami-icon); `none` lo oculta. |
| `message` | `message` | `string` | — | Texto del aviso. |
| `sticky` | `sticky` | `boolean` | `false` | Queda fijo arriba al hacer scroll. |
| `storage-key` | `storageKey` | `string` | — | Recuerda en el navegador que se cerró (y ya no vuelve a salir). |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'info'` | Tono semántico o estado de `utils/status` (`maintenance`, `degraded`, `offline`, `new`, `deprecated`, `expired`…), con su icono y su nombre. |
| `variant` | `variant` | `"soft" \| "solid"` | `'soft'` | `soft` (fondo suave) o `solid` (fondo intenso). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAction` | `void` | Pulsaron la acción (cuando no hay `action-href`). |
| `samiDismiss` | `void` | Se cerró con la X. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-banner')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss() => Promise<void>` | Lo cierra como si pulsaran la X. |
| `show` | `show() => Promise<void>` | Vuelve a mostrarlo (y olvida que se cerró). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Texto del aviso (si no se usa `message`). |
| `actions` | Acciones propias en lugar de `action-label`. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`, `sami-close-button`
