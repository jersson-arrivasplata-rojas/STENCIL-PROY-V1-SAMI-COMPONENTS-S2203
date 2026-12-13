<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-ticket>` — Entrada

**Ticket** · *Ingresso* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-ticket.html

Entrada electrónica: evento, fecha y hora, lugar, zona, fila y asiento,
puerta, titular, código y QR en un talón con línea perforada. `status`
la marca usada o anulada. Se imprime en una página sin cortarse.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `code` | `code` | `string` | — | **Obligatoria.** Código de la entrada. |
| `date` | `date` | `string` | — | Fecha y hora (ISO). |
| `gate` | `gate` | `string` | — | Puerta o acceso. |
| `heading` | `heading` | `string` | — | **Obligatoria.** Evento. |
| `holder` | `holder` | `string` | — | Titular. |
| `image` | `image` | `string` | — | Foto o cartel. |
| `kind` | `kind` | `string` | — | Tipo de entrada («General», «VIP»). |
| `layout` | `layout` | `"horizontal" \| "vertical"` | `'horizontal'` | `horizontal` (talón a la derecha) o `vertical` (talón abajo, para móvil). |
| `qr-value` | `qrValue` | `string` | — | Contenido del QR (por defecto, el código). |
| `row` | `row` | `string` | — | Fila. |
| `seat` | `seat` | `string` | — | Asiento. |
| `status` | `status` | `"cancelled" \| "used" \| "valid"` | `'valid'` | Estado. |
| `venue` | `venue` | `string` | — | Lugar. |
| `zone` | `zone` | `string` | — | Zona. |

## Usa por dentro

`sami-icon`, `sami-qr-code`
