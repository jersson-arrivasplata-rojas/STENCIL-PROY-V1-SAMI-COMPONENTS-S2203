
<!-- Auto Generated Below -->


## Overview

Formulario para pedir mejoras, componentes nuevos o informar de errores.
Valida al enviar (título y descripción obligatorios), arma la solicitud en Markdown y emite
`samiSubmit` (cancelable). Con `issue-url` (p. ej. `https://github.com/tu-org/tu-repo/issues/new`)
abre además la incidencia ya rellenada en una pestaña nueva: el sitio no envía nada por su cuenta.

## Properties

| Property      | Attribute      | Description                                                                                               | Type                                     | Default     |
| ------------- | -------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `issueUrl`    | `issue-url`    | Dirección de «nueva incidencia» (GitHub, GitLab…). Si existe, al enviar se abre con el título y el texto. | `string`                                 | `undefined` |
| `kind`        | `kind`         | Tipo elegido al empezar.                                                                                  | `string`                                 | `undefined` |
| `kinds`       | `kinds`        | Tipos de solicitud. Por defecto: componente nuevo, mejora, error y documentación.                         | `FeedbackKind[] \| string`               | `[]`        |
| `submitLabel` | `submit-label` | Texto del botón de enviar. Por defecto «Enviar solicitud».                                                | `string`                                 | `undefined` |
| `topics`      | `topics`       | Componentes o páginas para «¿Sobre qué?» (con buscador). Sin lista, es un campo de texto.                 | `(string \| ComboboxOption)[] \| string` | `[]`        |


## Events

| Event        | Description                                                                                    | Type                           |
| ------------ | ---------------------------------------------------------------------------------------------- | ------------------------------ |
| `samiSubmit` | Al enviar sin errores. Cancelable: `preventDefault()` para no abrir `issue-url` y enviarla tú. | `CustomEvent<FeedbackRequest>` |


## Methods

### `getValue() => Promise<FeedbackRequest>`

La solicitud con los valores actuales (sin validar).

#### Returns

Type: `Promise<FeedbackRequest>`



### `reset() => Promise<void>`

Vacía el formulario.

#### Returns

Type: `Promise<void>`



### `submit() => Promise<FeedbackRequest | null>`

Valida y envía. Devuelve la solicitud o `null` si hay errores.

#### Returns

Type: `Promise<FeedbackRequest>`



### `validate() => Promise<boolean>`

Comprueba los campos, muestra los errores y enfoca el primero.

#### Returns

Type: `Promise<boolean>`




## Dependencies

### Depends on

- [sami-alert](../../molecules/alert)
- [sami-button](../../atoms/button)
- [sami-copy-button](../../atoms/copy-button)
- [sami-radio-group](../../atoms/fields/radio-group)
- [sami-combobox](../../atoms/fields/combobox)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-select](../../atoms/fields/select)
- [sami-textarea](../../atoms/fields/textarea)

### Graph
```mermaid
graph TD;
  sami-feedback-form --> sami-alert
  sami-feedback-form --> sami-button
  sami-feedback-form --> sami-copy-button
  sami-feedback-form --> sami-radio-group
  sami-feedback-form --> sami-combobox
  sami-feedback-form --> sami-text-field
  sami-feedback-form --> sami-select
  sami-feedback-form --> sami-textarea
  sami-alert --> sami-icon
  sami-alert --> sami-button
  sami-button --> sami-icon
  sami-copy-button --> sami-button
  sami-radio-group --> sami-icon
  sami-combobox --> sami-icon
  sami-text-field --> sami-icon
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  sami-textarea --> sami-icon
  style sami-feedback-form fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
