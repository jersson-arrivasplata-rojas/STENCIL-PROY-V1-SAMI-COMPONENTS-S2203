<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-guest-picker>` — Selector de viajeros

**Guest picker** · *Seletor de viajantes* · Categoría: Carrito, precios y pagos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-guest-picker.html

Selector de viajeros, huéspedes o pasajeros: una fila por tipo (adultos,
niños, bebés, mascotas, habitaciones…) con botones − y +. Pensado para ir
dentro de un buscador (`sami-search-bar`) o de un panel, pero funciona solo.
`getSummary()` devuelve el texto corto: «2 adultos · 1 niño».

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `exclude-from-total` | `excludeFromTotal` | `string` | `'infants,pets,rooms'` | Claves que no cuentan para `max-total` (p. ej. `infants,pets,rooms`). |
| `label` | `label` | `string` | — | Nombre accesible del grupo. |
| `max-total` | `maxTotal` | `number` | `0` | Máximo de personas sumando todas las filas que cuentan (0 = sin límite). |
| `note` | `note` | `string` | — | Nota bajo las filas (p. ej. política de mascotas). |
| `rows` | `rows` | `GuestRow[] \| string` | `[]` | Filas (array o JSON). Por defecto: adultos, niños y bebés. |
| `value` | `value` | `string \| { [x: string]: number; }` | `{}` | Valor: `{ "adults": 2, "children": 1 }` (objeto o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ value: GuestValue; summary: string; }` | Al cambiar; detalle: valor y resumen. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-guest-picker')`.

| Método | Firma | Descripción |
|---|---|---|
| `getSummary` | `getSummary() => Promise<string>` | Resumen corto: «2 adultos · 1 niño». |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `GuestRow`

```ts
export interface GuestRow {
  /** Clave en el valor (adults, children, infants, pets, rooms…). */
  key: string;
  label: string;
  /** Segunda línea («13 años o más»). */
  description?: string;
  min?: number;
  max?: number;
  /** Nombre en singular y plural para el resumen («adulto» / «adultos»). */
  one?: string;
  other?: string;
}
```

### `GuestValue`

```ts
export type GuestValue = Record<string, number>;
```

## Usa por dentro

`sami-icon`
