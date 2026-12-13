<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-seat-map>` — Mapa de asientos

**Seat map** · *Mapa de assentos* · Categoría: Mapas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-seat-map.html

Mapa de asientos para teatros, cines, conciertos y transporte: escenario,
filas con pasillos, zonas con precio y color, asientos ocupados y
accesibles, máximo por compra, resumen con total y quitar. Se maneja con
ratón, táctil y teclado (flechas entre asientos, Intro o Espacio para
elegir) y cada asiento se anuncia con fila, número, zona y precio.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `accessible` | `accessible` | `string \| string[]` | `[]` | Asientos accesibles (silla de ruedas). |
| `currency` | `currency` | `string` | `'PEN'` | Moneda ISO 4217. |
| `hide-summary` | `hideSummary` | `boolean` | `false` | Oculta el resumen de la selección. |
| `label` | `label` | `string` | — | Nombre accesible. |
| `max` | `max` | `number` | `8` | Máximo por compra. |
| `rows` | `rows` | `SeatRow[] \| string` | `[]` | Filas, de la más cercana al escenario a la más lejana (array o JSON). |
| `stage` | `stage` | `string` | — | Texto del escenario (vacío: sin escenario). |
| `taken` | `taken` | `string \| string[]` | `[]` | Asientos ocupados (ids «A5», array o lista separada por comas). |
| `value` | `value` | `string \| string[]` | `[]` | Asientos elegidos. |
| `zones` | `zones` | `SeatZone[] \| string` | `[]` | Zonas (array o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ value: string[]; seats: SeatInfo[]; total: number; }` | Al cambiar la selección. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-seat-map')`.

| Método | Firma | Descripción |
|---|---|---|
| `getSelection` | `getSelection() => Promise<{ value: string[]; seats: SeatInfo[]; total: number; }>` | Asientos elegidos con su información. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SeatRow`

```ts
export interface SeatRow {
  /** Nombre de la fila («A», «B»…). */
  label: string;
  /** Zona de la fila. */
  zone: string;
  /** Número de asientos, o patrón: `o` asiento, `_` pasillo («oooo__oooo»). */
  seats: number | string;
}
```

### `SeatZone`

```ts
export interface SeatZone {
  id: string;
  label: string;
  price: number;
  /** Color CSS (por defecto, la serie categórica de SAMI en orden). */
  color?: string;
}
```

### `SeatInfo`

```ts
export interface SeatInfo {
  id: string;
  row: string;
  number: number;
  zone: string;
  zoneLabel: string;
  price: number;
}
```

## Usa por dentro

`sami-icon`
