# Estados y severidad

SAMI comunica estados con **ocho tonos base**. Cada estado semántico (`pending`, `forbidden`, `degraded`…) usa uno de esos tonos y trae su icono y su nombre en español, inglés y portugués. El color nunca va solo.

## Tonos base

| Tono | Tokens | Para qué |
|---|---|---|
| `success` | `--sami-success`, `-soft`, `-solid` | Todo salió bien. |
| `warning` | `--sami-warning`, `-soft`, `-solid` | Requiere atención; no bloquea. |
| `danger` | `--sami-danger`, `-soft`, `-solid` | Error que impide continuar. |
| `info` | `--sami-info`, `-soft`, `-solid` | Dato útil, sin juicio. |
| `critical` | `--sami-critical`, `-soft`, `-solid` | Más grave que un error: caída total, pérdida de datos. |
| `neutral` | `--sami-neutral`, `-soft`, `-solid` | Sin juicio: cancelado, sin conexión, caducado. Sigue a los grises del tema. |
| `accent` | `--sami-accent`, `--sami-accent-soft`, `--sami-accent-text` | Novedades y acciones de la marca. |
| `discovery` | `--sami-discovery`, `-soft`, `-solid` | Experimental o beta (violeta de la serie 7). |

Cada tono tiene tres pasos:

- el texto, con contraste de 4,5:1 o más sobre la superficie y sobre su fondo suave;
- el fondo suave;
- el sólido, que lleva texto blanco (oscuro sobre el ámbar).

Todos tienen pasos propios para el tema oscuro, y `critical` y `discovery` también se pueden cambiar en el [editor de tema](branding.md#tema-completo-de-la-interfaz).

## Estados por categoría

| Categoría | Estado | Tono | Icono |
|---|---|---|---|
| Severidad | `success` · `warning` · `danger` (o `error`) · `info` · `critical` · `neutral` | el mismo | check-circle · alert-triangle · x-circle · info · octagon-alert · circle-minus |
| Estado de operación | `pending` | warning | clock |
| | `processing` | info (en curso) | refresh, girando |
| | `completed` | success | check-circle |
| | `failed` | danger (urgente) | x-circle |
| | `cancelled` | neutral (atenuado) | ban |
| Interacción | `confirmation` | accent | help-circle |
| | `loading` | accent (en curso) | refresh, girando |
| | `disabled` | neutral (atenuado) | circle-slash |
| Disponibilidad | `online` | success | wifi |
| | `offline` | neutral | wifi-off |
| | `maintenance` | info | wrench |
| | `degraded` | warning | trending-down |
| Novedades | `new` | accent | sparkles |
| | `updated` | info | refresh |
| | `deprecated` | warning | archive |
| | `experimental` | discovery | flask |
| Seguridad | `secure` | success | shield-check |
| | `unauthorized` | warning | lock |
| | `forbidden` | danger (urgente) | shield-x |
| | `expired` | neutral | timer-off |

- **Urgente:** `danger`, `critical`, `failed` y `forbidden` se anuncian con `role="alert"`, y en un aviso emergente se quedan 6 s.
- **En curso:** `processing` y `loading` muestran el icono girando (quieto con `prefers-reduced-motion`) y llevan `aria-busy`. Un aviso emergente en curso no se cierra solo.

## En los componentes

Las props `tone` aceptan un tono base o un estado:

| Componente | Qué hace con un estado |
|---|---|
| `sami-badge` | Pone su icono (salvo en los de severidad; `icon="auto"` lo fuerza, `icon="none"` lo quita). Si la etiqueta está vacía, muestra el nombre del estado. |
| `sami-alert`, `sami-banner` | Ponen su icono y, para lectores de pantalla, su nombre. Los urgentes usan `role="alert"`. |
| `toast` | `toast.status(tone, título)`, `toast.critical()`, `toast.loading()` y `toast.update(id, …)`. |
| `sami-timeline` | `items[].tone` pone el icono del estado si no das uno. |
| `sami-progress`, `sami-usage-card` | Usan el color del estado (`processing`, `failed`, `degraded`…). |
| `sami-modal`, `sami-alert-dialog`, `confirmDialog` | `critical` se trata como destructivo: `role="alertdialog"` y el foco va a «Cancelar». `confirmation` es una pregunta. |
| `sami-auth-layout` | Con `expired`, `unauthorized`, `forbidden` o `maintenance` pone su icono: pantallas de sesión caducada o acceso denegado. |
| `sami-calendar`, `sami-kanban` | `tone` de eventos y columnas. |
| `sami-data-table` | Columnas `badge`: `tones` acepta estados y, sin mapa, un valor que ya es un estado (`pending`) se muestra traducido. |

```html
<sami-badge tone="processing"></sami-badge>
<sami-badge tone="completed">Factura F-0193 emitida</sami-badge>
<sami-alert tone="forbidden">No tienes permiso para ver este reporte.</sami-alert>
<sami-banner tone="maintenance" message="Mantenimiento el domingo de 02:00 a 04:00."></sami-banner>
<sami-auth-layout tone="expired" heading="Tu sesión caducó"></sami-auth-layout>
```

```js
import { toast } from '@jersson-arrivasplata-rojas/sami';

const id = await toast.loading('Importando 42 facturas…');
toast.update(id, { title: '42 facturas importadas', tone: 'completed' });
toast.status('degraded', 'Pagos más lentos de lo normal');
```

## Con tu propio HTML

`sami.css` incluye clases para usar los tonos fuera de los componentes:

```html
<span class="sami-status sami-tone--critical"><span class="sami-status__dot"></span> Caída total</span>
<span class="sami-status sami-status--pulse sami-tone--success"><span class="sami-status__dot"></span> En línea</span>
<div class="sami-tone--discovery sami-tone-bg">Función en prueba</div>
```

- `sami-tone--<tono>` define `--tone-text`, `--tone-soft`, `--tone-solid` y `--tone-ink`, y pone el texto en el color del tono.
- `sami-tone-bg` usa el fondo suave del tono.
- `sami-tone-solid` usa el relleno sólido del tono.
- `sami-spin` hace girar un icono.

En los estilos de tus componentes, el mixin `sami-tone-vars('.mi-bloque')` crea `.mi-bloque--<tono>` con esas variables. `sami-each-tone` recorre los tonos.

## Funciones

```js
import { resolveTone, statusDef, statusLabel, statusIcon, statusList, isStatus, registerStatus, STATUS_CATEGORIES } from '@jersson-arrivasplata-rojas/sami';

resolveTone('forbidden');                       // 'danger'
resolveTone('critical', 'accent', ['accent', 'success', 'warning', 'danger']); // 'danger' (el más cercano que tenga el componente)
statusLabel('maintenance');                     // 'En mantenimiento' / 'Under maintenance' / 'Em manutenção'
statusIcon('offline');                          // 'wifi-off'
statusList('security');                         // ['secure', 'unauthorized', 'forbidden', 'expired']

// Un estado propio: desde ahora lo aceptan todas las props tone
registerStatus('draft', { tone: 'neutral', icon: 'pencil', label: 'Borrador', category: 'operation' });
```

`window.sami` expone `resolveTone`, `statusDef`, `statusLabel`, `statusList` y `registerStatus` para HTML sin empaquetador.
