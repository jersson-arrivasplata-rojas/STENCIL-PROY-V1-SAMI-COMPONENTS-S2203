# Estados y severidad

SAMI comunica estados con **ocho tonos base**. Cada estado semántico (`pending`, `forbidden`, `degraded`…) usa uno de ellos y trae su icono y su nombre traducido (es / en / pt). **El color nunca va solo**: siempre con icono y texto.

## Tonos base

| Tono | Tokens | Para qué |
|---|---|---|
| `success` | `--sami-success`, `-soft`, `-solid` | Todo salió bien. |
| `warning` | `--sami-warning`, `-soft`, `-solid` | Requiere atención; no bloquea. |
| `danger` | `--sami-danger`, `-soft`, `-solid` | Error que impide continuar. |
| `info` | `--sami-info`, `-soft`, `-solid` | Dato útil, sin juicio. |
| `critical` | `--sami-critical`, `-soft`, `-solid` | Más grave que error: caída total, pérdida de datos. |
| `neutral` | `--sami-neutral`, `-soft`, `-solid` | Sin juicio: cancelado, sin conexión, caducado. |
| `accent` | `--sami-accent`, `-soft`, `-text` | Novedades y acciones de la marca. |
| `discovery` | `--sami-discovery`, `-soft`, `-solid` | Experimental o beta. |

Pasos: **texto** (≥ 4.5:1 sobre superficie y sobre su suave), **suave** (fondo), **sólido** (lleva texto blanco; oscuro sobre ámbar → `--sami-on-warning`).

## Estados por categoría (valores válidos de las props `tone`)

| Categoría | Estado → tono |
|---|---|
| Severidad | `success` · `warning` · `danger` (`error`) · `info` · `critical` · `neutral` |
| Operación | `pending` → warning · `processing` → info (gira) · `completed` → success · `failed` → danger · `cancelled` → neutral |
| Interacción | `confirmation` → accent · `loading` → accent (gira) · `disabled` → neutral |
| Disponibilidad | `online` → success · `offline` → neutral · `maintenance` → info · `degraded` → warning |
| Novedades | `new` → accent · `updated` → info · `deprecated` → warning · `experimental` → discovery |
| Seguridad | `secure` → success · `unauthorized` → warning · `forbidden` → danger · `expired` → neutral |

- **Urgentes** (`danger`, `critical`, `failed`, `forbidden`): `role="alert"`; en un aviso emergente duran 6 s.
- **En curso** (`processing`, `loading`): icono girando (quieto con movimiento reducido) y `aria-busy`; el aviso no se cierra solo.

## Cuál usar

- Resultado de una acción → aviso emergente (`toast.success()`), breve.
- Error de un campo → junto al campo (prop `error`), nunca en un toast.
- Situación de la página o del sistema → `sami-alert` (en el contenido) o `sami-banner` (franja superior).
- Estado de una fila o de un objeto → `sami-badge tone="…"` (en tablas: columna `type: 'badge'` con `tones`).
- Acción destructiva → `confirmDialog({ tone: 'danger' })`; `critical` pone el foco en «Cancelar».
- Premium, plan, categoría → **no** es un estado: `sami-badge tone="accent"` o `variant="outline"`, nunca rojo ni verde.

## En HTML propio (sin componentes)

```html
<span class="sami-status sami-tone--critical"><span class="sami-status__dot"></span> Caída total</span>
<span class="sami-status sami-status--pulse sami-tone--success"><span class="sami-status__dot"></span> En línea</span>
<div class="sami-tone--discovery sami-tone-bg">Función en prueba</div>
```

- `sami-tone--<tono>` define `--tone-text`, `--tone-soft`, `--tone-solid` y `--tone-ink`.
- `sami-tone-bg` (fondo suave), `sami-tone-solid` (relleno sólido), `sami-spin` (icono girando).
- En SCSS propio: el mixin `sami-tone-vars('.mi-bloque')` crea `.mi-bloque--<tono>`; `sami-each-tone` recorre los tonos.

## Funciones

```js
import { resolveTone, statusLabel, statusIcon, statusList, registerStatus } from '@jersson-arrivasplata-rojas/sami';

resolveTone('forbidden');          // 'danger'
statusLabel('maintenance');        // 'En mantenimiento' / 'Under maintenance' / 'Em manutenção'
statusIcon('offline');             // 'wifi-off'
statusList('security');            // ['secure', 'unauthorized', 'forbidden', 'expired']
registerStatus('draft', { tone: 'neutral', icon: 'pencil', label: 'Borrador', category: 'operation' });
```

Un estado propio se registra una vez y desde ese momento lo aceptan todas las props `tone`.

## Gráficos

Las series usan `--sami-series-1` … `--sami-series-8` **en ese orden fijo** (validado para daltonismo; no cicles ni reordenes). Los colores de estado no son series. Para lectura en blanco y negro: `<sami-chart texture>`. Datos estimados: `sami-texture-hatch`.
