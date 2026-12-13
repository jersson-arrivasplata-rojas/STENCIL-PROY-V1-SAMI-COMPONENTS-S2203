# sami-wizard



<!-- Auto Generated Below -->


## Overview

Formulario por pasos (cotizaciones, reservas, altas). Cada hijo con
`data-step="Título"` es un paso; se muestra uno a la vez con su progreso
arriba (sami-stepper). «Siguiente» valida el paso actual: llama a
`checkValidity()` de los campos de SAMI y a la validación nativa
(required, pattern, min, type…) de los demás; el primer campo inválido
recibe el foco. «Enviar» emite `samiSubmit` con los datos de todos los pasos.

## Usage

### Html

```html
<sami-wizard id="cotizar" submit-label="Solicitar cotización">
  <div data-step="Servicio" data-description="Qué necesitas">
    <sami-radio-group name="servicio" label="Servicio" variant="cards" required options='[
      {"value":"estructuras","label":"Estructuras","description":"Naves, mezzanines","icon":"layers"},
      {"value":"mantenimiento","label":"Mantenimiento","description":"Preventivo y correctivo","icon":"settings"}
    ]'></sami-radio-group>
  </div>
  <div data-step="Detalles">
    <sami-quantity-stepper name="cantidad" label="Unidades" value="1"></sami-quantity-stepper>
    <sami-radio-group name="moneda" label="Moneda" orientation="horizontal" value="PEN" options='[{"value":"PEN","label":"Soles (PEN)"},{"value":"USD","label":"Dólares (USD)"}]'></sami-radio-group>
  </div>
  <div data-step="Contacto">
    <sami-text-field name="ruc" label="RUC" required pattern="(10|20)[0-9]{9}" pattern-message="11 dígitos, empieza por 10 o 20"></sami-text-field>
    <sami-text-field name="correo" label="Correo" type="email" required></sami-text-field>
    <sami-checkbox name="acepto" required>Acepto la política de privacidad</sami-checkbox>
  </div>
</sami-wizard>

<script>
  document.getElementById('cotizar').addEventListener('samiSubmit', e => {
    console.log(e.detail.data); // { servicio, cantidad, moneda, ruc, correo, acepto }
  });
</script>
```

- «Siguiente» valida el paso: `checkValidity()` de los campos SAMI (con `pattern`) y la validación nativa del resto.
- Métodos: `next()`, `back()`, `goTo(i)`, `validateStep(i?)`, `getData()`, `submit()`.
- `linear="false"` permite saltar pasos sin validar.



## Properties

| Property      | Attribute      | Description                                                                   | Type      | Default     |
| ------------- | -------------- | ----------------------------------------------------------------------------- | --------- | ----------- |
| `backLabel`   | `back-label`   | Texto de «Atrás».                                                             | `string`  | `undefined` |
| `current`     | `current`      | Paso visible (desde 0).                                                       | `number`  | `0`         |
| `label`       | `label`        | Nombre accesible del asistente.                                               | `string`  | `undefined` |
| `linear`      | `linear`       | Valida cada paso antes de avanzar. Sin validación se puede saltar libremente. | `boolean` | `true`      |
| `nextLabel`   | `next-label`   | Texto de «Siguiente».                                                         | `string`  | `undefined` |
| `submitLabel` | `submit-label` | Texto de «Enviar».                                                            | `string`  | `undefined` |


## Events

| Event            | Description                                   | Type                            |
| ---------------- | --------------------------------------------- | ------------------------------- |
| `samiStepChange` | Al cambiar de paso.                           | `CustomEvent<WizardStepChange>` |
| `samiSubmit`     | Al pulsar «Enviar» con el último paso válido. | `CustomEvent<WizardSubmit>`     |


## Methods

### `back() => Promise<boolean>`

Paso anterior.

#### Returns

Type: `Promise<boolean>`



### `getData() => Promise<Record<string, string | string[]>>`

Datos de todos los campos con `name` (los repetidos o casillas, como array), nativos o de SAMI.

#### Returns

Type: `Promise<Record<string, string | string[]>>`



### `goTo(index: number) => Promise<boolean>`

Va al paso `index`. Hacia adelante, con `linear`, valida los pasos intermedios.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<boolean>`



### `next() => Promise<boolean>`

Siguiente paso (valida el actual).

#### Returns

Type: `Promise<boolean>`



### `submit() => Promise<boolean>`

Valida el último paso y emite `samiSubmit`.

#### Returns

Type: `Promise<boolean>`



### `validateStep(index?: number) => Promise<boolean>`

Valida el paso indicado (por defecto el actual). Enfoca el primer campo inválido.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `index` | `number` |             |

#### Returns

Type: `Promise<boolean>`




## Slots

| Slot | Description                                                                |
| ---- | -------------------------------------------------------------------------- |
|      | Los pasos: elementos con `data-step` (y opcionalmente `data-description`). |


## Dependencies

### Depends on

- [sami-stepper](../../molecules/stepper)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-wizard --> sami-stepper
  sami-wizard --> sami-button
  sami-stepper --> sami-icon
  sami-button --> sami-icon
  style sami-wizard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
