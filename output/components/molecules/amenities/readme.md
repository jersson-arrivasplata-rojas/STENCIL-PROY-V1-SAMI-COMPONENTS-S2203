# sami-amenities



<!-- Auto Generated Below -->


## Overview

Lista de servicios o comodidades con icono: «Wifi», «Cocina», «Estacionamiento
gratuito»… Muestra unos pocos y «Mostrar los 24 servicios» abre la lista
completa por grupos en un diálogo. Los no disponibles salen tachados y al final.

## Properties

| Property  | Attribute | Description                                          | Type                  | Default     |
| --------- | --------- | ---------------------------------------------------- | --------------------- | ----------- |
| `columns` | `columns` | Columnas en la vista resumida.                       | `number`              | `2`         |
| `heading` | `heading` | Título (también del diálogo).                        | `string`              | `undefined` |
| `items`   | `items`   | Servicios (array o JSON).                            | `Amenity[] \| string` | `[]`        |
| `limit`   | `limit`   | Cuántos se ven antes de «Mostrar todos» (0 = todos). | `number`              | `8`         |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)
- [sami-modal](../modal)

### Graph
```mermaid
graph TD;
  sami-amenities --> sami-icon
  sami-amenities --> sami-button
  sami-amenities --> sami-modal
  sami-button --> sami-icon
  sami-modal --> sami-icon
  sami-modal --> sami-button
  style sami-amenities fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
