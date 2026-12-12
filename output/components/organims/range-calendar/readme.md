# sami-range-calendar



<!-- Auto Generated Below -->


## Overview

Calendario de rango en línea (uno o dos meses): ida y vuelta, entrada y
salida. Para buscadores de viajes, reservas y alquileres.

- `prices` muestra un importe bajo cada día (calendario de tarifas) y marca el más barato.
- `flexible-options` añade los chips «Fechas exactas», «± 1 día»…
- `mode="single"` elige una sola fecha (solo ida).
- `min-nights` / `max-nights` limitan la estancia.

Teclado: flechas por días, Re Pág / Av Pág por meses, Inicio / Fin de semana,
Intro o Espacio para elegir.

## Properties

| Property          | Attribute           | Description                                                                    | Type                                 | Default     |
| ----------------- | ------------------- | ------------------------------------------------------------------------------ | ------------------------------------ | ----------- |
| `currency`        | `currency`          | Moneda de `prices`.                                                            | `string`                             | `'PEN'`     |
| `disabledDates`   | `disabled-dates`    | Fechas no disponibles (array o JSON de AAAA-MM-DD).                            | `string \| string[]`                 | `[]`        |
| `firstDayOfWeek`  | `first-day-of-week` | Primer día de la semana (0 domingo, 1 lunes).                                  | `number`                             | `1`         |
| `flexible`        | `flexible`          | Flexibilidad elegida (días).                                                   | `number`                             | `0`         |
| `flexibleOptions` | `flexible-options`  | Opciones de flexibilidad en días: `"0,1,2,3,7"`. Vacío: sin chips.             | `string`                             | `''`        |
| `label`           | `label`             | Nombre accesible.                                                              | `string`                             | `undefined` |
| `max`             | `max`               | Fecha máxima.                                                                  | `string`                             | `undefined` |
| `maxNights`       | `max-nights`        | Noches máximas (0 = sin límite).                                               | `number`                             | `0`         |
| `min`             | `min`               | Fecha mínima (por defecto, hoy). `none` permite fechas pasadas.                | `string`                             | `undefined` |
| `minNights`       | `min-nights`        | Noches mínimas.                                                                | `number`                             | `1`         |
| `mode`            | `mode`              | `range` (dos fechas) o `single` (una).                                         | `"range" \| "single"`                | `'range'`   |
| `month`           | `month`             | Primer mes visible (AAAA-MM). Por defecto, el de la fecha elegida o el actual. | `string`                             | `undefined` |
| `months`          | `months`            | Meses visibles a la vez (1 o 2). En pantallas estrechas se apilan.             | `number`                             | `2`         |
| `prices`          | `prices`            | Precio por día: `{ "2026-05-12": 420 }` (objeto o JSON).                       | `string \| { [x: string]: number; }` | `{}`        |
| `value`           | `value`             | Rango: `"2026-05-12/2026-05-15"` (o solo la fecha en `single`).                | `string`                             | `''`        |


## Events

| Event          | Description                                                                                | Type                      |
| -------------- | ------------------------------------------------------------------------------------------ | ------------------------- |
| `samiChange`   | Al elegir (cada clic); detalle: inicio, fin (vacío hasta elegirlo), noches y flexibilidad. | `CustomEvent<RangeValue>` |
| `samiComplete` | Rango completo elegido (las dos fechas).                                                   | `CustomEvent<RangeValue>` |


## Methods

### `clear() => Promise<void>`

Borra la selección.

#### Returns

Type: `Promise<void>`



### `getValue() => Promise<RangeValue>`

Valor actual.

#### Returns

Type: `Promise<RangeValue>`




## Dependencies

### Depends on

- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-range-calendar --> sami-button
  sami-button --> sami-icon
  style sami-range-calendar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
