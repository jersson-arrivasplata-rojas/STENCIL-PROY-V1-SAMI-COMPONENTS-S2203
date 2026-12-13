# sami-number-field



<!-- Auto Generated Below -->


## Overview

Campo numérico con botones − / + (cantidad, plazas, minutos, importes).
- Es un `role="spinbutton"`: flechas ±paso, RePág/AvPág ±10 pasos, Inicio/Fin
  van al mínimo y al máximo. Los botones no reciben foco (el teclado ya lo cubre).
- Acepta la coma decimal del idioma («2,5») y redondea al paso al salir.
- Mantener pulsado − o + repite el cambio.
- `value-format` da formato al texto que leen los lectores de pantalla
  (`currency`, `percent`, `duration`…), sin cambiar lo que se escribe.

## Properties

| Property             | Attribute          | Description                                                                                                                                                                                                                                                                                                                 | Type                                                                                    | Default     |
| -------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------- |
| `currency`           | `currency`         | Moneda para `value-format="currency"`.                                                                                                                                                                                                                                                                                      | `string`                                                                                | `undefined` |
| `disabled`           | `disabled`         | Deshabilitado.                                                                                                                                                                                                                                                                                                              | `boolean`                                                                               | `false`     |
| `error`              | `error`            | Mensaje de error.                                                                                                                                                                                                                                                                                                           | `string`                                                                                | `undefined` |
| `hideLabel`          | `hide-label`       | Oculta la etiqueta (sigue siendo el nombre accesible).                                                                                                                                                                                                                                                                      | `boolean`                                                                               | `false`     |
| `hint`               | `hint`             | Ayuda bajo el campo.                                                                                                                                                                                                                                                                                                        | `string`                                                                                | `undefined` |
| `label` _(required)_ | `label`            | Etiqueta visible (y nombre accesible).                                                                                                                                                                                                                                                                                      | `string`                                                                                | `undefined` |
| `max`                | `max`              | Máximo.                                                                                                                                                                                                                                                                                                                     | `number`                                                                                | `undefined` |
| `min`                | `min`              | Mínimo.                                                                                                                                                                                                                                                                                                                     | `number`                                                                                | `undefined` |
| `name`               | `name`             | Nombre para formularios.                                                                                                                                                                                                                                                                                                    | `string`                                                                                | `undefined` |
| `prefixText`         | `prefix-text`      | Texto antes del número (p. ej. «US$»).                                                                                                                                                                                                                                                                                      | `string`                                                                                | `undefined` |
| `readonly`           | `readonly`         | Solo lectura.                                                                                                                                                                                                                                                                                                               | `boolean`                                                                               | `false`     |
| `required`           | `required`         | Obligatorio.                                                                                                                                                                                                                                                                                                                | `boolean`                                                                               | `false`     |
| `requiredMessage`    | `required-message` | Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo».                                                                                                                                                                                                                                        | `string`                                                                                | `undefined` |
| `size`               | `size`             | Tamaño.                                                                                                                                                                                                                                                                                                                     | `"lg" \| "md" \| "sm"`                                                                  | `'md'`      |
| `step`               | `step`             | Paso de los botones y las flechas. Define también los decimales.                                                                                                                                                                                                                                                            | `number`                                                                                | `1`         |
| `suffixText`         | `suffix-text`      | Texto tras el número (p. ej. «min», «personas»).                                                                                                                                                                                                                                                                            | `string`                                                                                | `undefined` |
| `validation`         | `validation`       | Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano. | `"proactive" \| "reactive"`                                                             | `undefined` |
| `value`              | `value`            | Valor. Vacío = sin valor.                                                                                                                                                                                                                                                                                                   | `number`                                                                                | `undefined` |
| `valueFormat`        | `value-format`     | Formato del texto que se anuncia (aria-valuetext).                                                                                                                                                                                                                                                                          | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'number'`  |


## Events

| Event        | Description                                                                     | Type                  |
| ------------ | ------------------------------------------------------------------------------- | --------------------- |
| `samiChange` | Al confirmar un valor (botones, flechas o al salir); detalle: el número o null. | `CustomEvent<number>` |
| `samiInput`  | Al escribir; detalle: el número (o null si no es válido aún).                   | `CustomEvent<number>` |


## Methods

### `checkValidity() => Promise<boolean>`

Valida ahora y muestra el error si lo hay. Devuelve si es válido.

#### Returns

Type: `Promise<boolean>`



### `resetValidation() => Promise<void>`

Quita el error calculado y vuelve al estado inicial.

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Da el foco al campo.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-loan-calculator](../../../organims/loan-calculator)

### Depends on

- [sami-icon](../../icon)

### Graph
```mermaid
graph TD;
  sami-number-field --> sami-icon
  sami-loan-calculator --> sami-number-field
  style sami-number-field fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
