# sami-page-header



<!-- Auto Generated Below -->


## Overview

Encabezado de página: migas, antetítulo, título (h1), descripción y acciones a la derecha.
Úsalo una vez por página, al principio del contenido.

## Properties

| Property      | Attribute      | Description                                                                                  | Type           | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------- | -------------- | ----------- |
| `description` | `description`  | Descripción (máx. ~65 caracteres por línea). Si lleva enlaces o código, ponla en el slot.    | `string`       | `undefined` |
| `eyebrow`     | `eyebrow`      | Antetítulo sobre el título: sección, categoría o versión («Componentes · Formularios»).      | `string`       | `undefined` |
| `eyebrowIcon` | `eyebrow-icon` | Icono del antetítulo (nombre de sami-icon).                                                  | `string`       | `undefined` |
| `heading`     | `heading`      | Título de la página.                                                                         | `string`       | `''`        |
| `headingId`   | `heading-id`   | id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. | `string`       | `undefined` |
| `size`        | `size`         | Tamaño del título: `lg` (por defecto) o `md`, más contenido, para páginas de una guía.       | `"lg" \| "md"` | `'lg'`      |


## Slots

| Slot            | Description                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------- |
|                 | Contenido bajo la descripción: una descripción con enlaces o código, metadatos, contadores, botones. |
| `"actions"`     | Botones de la página (la acción principal al final).                                                 |
| `"breadcrumbs"` | Migas de pan sobre el título (`sami-breadcrumbs`).                                                   |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-page-header --> sami-icon
  style sami-page-header fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
