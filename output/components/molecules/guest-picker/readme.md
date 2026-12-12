# sami-guest-picker



<!-- Auto Generated Below -->


## Overview

Selector de viajeros, huéspedes o pasajeros: una fila por tipo (adultos,
niños, bebés, mascotas, habitaciones…) con botones − y +. Pensado para ir
dentro de un buscador (`sami-search-bar`) o de un panel, pero funciona solo.
`getSummary()` devuelve el texto corto: «2 adultos · 1 niño».

## Properties

| Property           | Attribute            | Description                                                              | Type                                 | Default                |
| ------------------ | -------------------- | ------------------------------------------------------------------------ | ------------------------------------ | ---------------------- |
| `excludeFromTotal` | `exclude-from-total` | Claves que no cuentan para `max-total` (p. ej. `infants,pets,rooms`).    | `string`                             | `'infants,pets,rooms'` |
| `label`            | `label`              | Nombre accesible del grupo.                                              | `string`                             | `undefined`            |
| `maxTotal`         | `max-total`          | Máximo de personas sumando todas las filas que cuentan (0 = sin límite). | `number`                             | `0`                    |
| `note`             | `note`               | Nota bajo las filas (p. ej. política de mascotas).                       | `string`                             | `undefined`            |
| `rows`             | `rows`               | Filas (array o JSON). Por defecto: adultos, niños y bebés.               | `GuestRow[] \| string`               | `[]`                   |
| `value`            | `value`              | Valor: `{ "adults": 2, "children": 1 }` (objeto o JSON).                 | `string \| { [x: string]: number; }` | `{}`                   |


## Events

| Event        | Description                           | Type                                                   |
| ------------ | ------------------------------------- | ------------------------------------------------------ |
| `samiChange` | Al cambiar; detalle: valor y resumen. | `CustomEvent<{ value: GuestValue; summary: string; }>` |


## Methods

### `getSummary() => Promise<string>`

Resumen corto: «2 adultos · 1 niño».

#### Returns

Type: `Promise<string>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-guest-picker --> sami-icon
  style sami-guest-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
