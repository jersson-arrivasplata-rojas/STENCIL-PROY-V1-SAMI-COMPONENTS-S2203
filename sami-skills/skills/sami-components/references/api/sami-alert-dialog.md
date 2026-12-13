<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-alert-dialog>` — Diálogo de alerta

**Alert dialog** · *Diálogo de alerta* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-alert-dialog.html

Alerta modal centrada con icono grande: «Pago recibido», «¿Eliminar la
reserva?», «No se pudo conectar»… Para confirmar o avisar de algo que
merece interrumpir.

- `tone` decide color e icono (éxito, información, aviso, error, pregunta,
  crítico) y acepta cualquier estado de `utils/status` (`failed`,
  `forbidden`, `expired`, `confirmation`…).
- `cancel-label` añade el botón de cancelar (si no, es solo un aviso).
- `confirm-text` obliga a escribir una palabra antes de confirmar acciones
  irreversibles.
- `show()` devuelve una promesa: `true` si confirman, `false` si cancelan.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `auto-close` | `autoClose` | `number` | `0` | Se cierra solo tras estos milisegundos (avisos de éxito). 0 = no. |
| `cancel-label` | `cancelLabel` | `string` | — | Texto del botón de cancelar (sin él no se muestra). |
| `confirm-label` | `confirmLabel` | `string` | — | Texto del botón principal. |
| `confirm-text` | `confirmText` | `string` | — | Palabra que hay que escribir para habilitar el botón principal. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Título. |
| `icon` | `icon` | `string` | — | Icono propio en lugar del del tono. |
| `loading` | `loading` | `boolean` | `false` | Muestra el botón principal en estado de carga (p. ej. mientras se borra). |
| `message` | `message` | `string` | — | Mensaje bajo el título. |
| `open` | `open` | `boolean` | `false` | Abierto. |
| `persistent` | `persistent` | `boolean` | `false` | No se cierra al pulsar fuera. |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "question" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'info'` | Tono: color, icono y si se anuncia como alerta. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCancel` | `void` | Cancelaron (botón, Esc o fuera). |
| `samiClose` | `{ confirmed: boolean; }` | Se cerró, por la razón que sea. |
| `samiConfirm` | `void` | Pulsaron el botón principal. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-alert-dialog')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Cierra (cuenta como cancelar si no se confirmó). |
| `show` | `show() => Promise<boolean>` | Abre y espera la respuesta: `true` si confirman. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Contenido extra bajo el mensaje (resumen, lista de lo que se perderá…). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`, `sami-button`
