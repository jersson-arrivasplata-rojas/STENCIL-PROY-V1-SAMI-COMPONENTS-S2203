# sami-locale-picker



<!-- Auto Generated Below -->


## Overview

Selector de país, idioma y moneda en un solo botón («🇵🇪 ES · PEN»), como en
la cabecera de los sitios de viajes. Abre un panel con las tres listas; cada
cambio se aplica al momento y emite `samiChange`.
Las secciones sin opciones no se muestran.

## Properties

| Property     | Attribute    | Description                                                                        | Type                       | Default |
| ------------ | ------------ | ---------------------------------------------------------------------------------- | -------------------------- | ------- |
| `align`      | `align`      | Alineación del panel.                                                              | `"end" \| "start"`         | `'end'` |
| `compact`    | `compact`    | Botón compacto (solo icono y códigos).                                             | `boolean`                  | `false` |
| `countries`  | `countries`  | Países (array o JSON).                                                             | `LocaleOption[] \| string` | `[]`    |
| `currencies` | `currencies` | Monedas (array o JSON).                                                            | `LocaleOption[] \| string` | `[]`    |
| `languages`  | `languages`  | Idiomas (array o JSON).                                                            | `LocaleOption[] \| string` | `[]`    |
| `open`       | `open`       | Abierto.                                                                           | `boolean`                  | `false` |
| `value`      | `value`      | Valor: `{ "country": "PE", "language": "es", "currency": "PEN" }` (objeto o JSON). | `LocaleValue \| string`    | `{}`    |


## Events

| Event        | Description                        | Type                       |
| ------------ | ---------------------------------- | -------------------------- |
| `samiChange` | Al cambiar cualquiera de los tres. | `CustomEvent<LocaleValue>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-locale-picker --> sami-icon
  style sami-locale-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
