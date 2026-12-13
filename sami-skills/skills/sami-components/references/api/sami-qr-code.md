<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-qr-code>` — Código QR

**QR code** · *Código QR* · Categoría: Documentos y exportación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-qr-code.html

Código QR real (se puede escanear), dibujado en SVG sin librerías externas:
enlaces, pagos, comprobantes electrónicos, segundo factor, Wi-Fi…
Texto UTF-8, corrección de errores L/M/Q/H y zona de silencio configurable.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `background` | `background` | `string` | `'#ffffff'` | Color de fondo (en tema oscuro conviene mantenerlo claro para que se pueda leer). |
| `color` | `color` | `string` | `'#111111'` | Color de los módulos. |
| `label` | `label` | `string` | — | Nombre accesible. Por defecto «Código QR». |
| `level` | `level` | `"H" \| "L" \| "M" \| "Q"` | `'M'` | Nivel de corrección: L (7 %), M (15 %), Q (25 %) o H (30 %). |
| `margin` | `margin` | `number` | `4` | Zona de silencio en módulos (la norma pide 4). |
| `show-value` | `showValue` | `boolean` | `false` | Muestra el texto codificado debajo (útil para enlaces y claves). |
| `size` | `size` | `number` | `160` | Lado en píxeles. |
| `value` | `value` | `string` | `''` | Texto o enlace que se codifica. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `QrLevel`

```ts
export type QrLevel = 'L' | 'M' | 'Q' | 'H';
```
