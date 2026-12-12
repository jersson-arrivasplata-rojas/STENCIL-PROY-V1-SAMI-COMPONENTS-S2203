# sami-data-table



<!-- Auto Generated Below -->


## Overview

Tabla de datos: búsqueda, orden por columna (aria-sort), paginación,
esqueleto de carga, estado vacío que enseña y filas clicables opcionales.
Cifras con tabular-nums y alineadas a la derecha.

## Properties

| Property            | Attribute            | Description                                                                          | Type                             | Default              |
| ------------------- | -------------------- | ------------------------------------------------------------------------------------ | -------------------------------- | -------------------- |
| `bordered`          | `bordered`           | Bordes entre todas las celdas.                                                       | `boolean`                        | `false`              |
| `caption`           | `caption`            | Título accesible (caption).                                                          | `string`                         | `undefined`          |
| `columns`           | `columns`            | Columnas (array o JSON).                                                             | `DataTableColumn[] \| string`    | `[]`                 |
| `currency`          | `currency`           | Moneda de las columnas currency.                                                     | `string`                         | `'USD'`              |
| `density`           | `density`            | Densidad.                                                                            | `"comfortable" \| "compact"`     | `'comfortable'`      |
| `emptyDescription`  | `empty-description`  | Descripción del estado vacío.                                                        | `string`                         | `undefined`          |
| `emptyHeading`      | `empty-heading`      | Titular del estado vacío sin búsqueda.                                               | `string`                         | `'Aún no hay datos'` |
| `loading`           | `loading`            | Estado de carga (esqueleto).                                                         | `boolean`                        | `false`              |
| `pageSize`          | `page-size`          | Filas por página (0 = sin paginar).                                                  | `number`                         | `8`                  |
| `rowClickable`      | `row-clickable`      | Filas clicables: emiten samiRowClick y son accesibles con teclado.                   | `boolean`                        | `false`              |
| `rowKey`            | `row-key`            | Clave única de fila.                                                                 | `string`                         | `'id'`               |
| `rows`              | `rows`               | Filas (array o JSON).                                                                | `DataTableRow[] \| string`       | `[]`                 |
| `searchPlaceholder` | `search-placeholder` | Placeholder del buscador.                                                            | `string`                         | `undefined`          |
| `searchable`        | `searchable`         | Muestra el buscador.                                                                 | `boolean`                        | `true`               |
| `selectable`        | `selectable`         | Casillas para seleccionar filas (acciones en lote). Usa `rowKey` como identificador. | `boolean`                        | `false`              |
| `selected`          | `selected`           | Claves de las filas seleccionadas: array o JSON.                                     | `(string \| number)[] \| string` | `[]`                 |
| `striped`           | `striped`            | Filas alternas sombreadas (tablas largas de muchas columnas).                        | `boolean`                        | `false`              |


## Events

| Event                 | Description                                                            | Type                                                        |
| --------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| `samiRowClick`        | Clic o Enter sobre una fila.                                           | `CustomEvent<{ [x: string]: any; }>`                        |
| `samiSelectionChange` | Cambio de selección (con `selectable`); detalle: claves seleccionadas. | `CustomEvent<(string \| number)[]>`                         |
| `samiSort`            | Cambio de orden.                                                       | `CustomEvent<{ key: string; direction: "desc" \| "asc"; }>` |


## Slots

| Slot        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
| `"toolbar"` | Controles extra a la derecha de la búsqueda (filtros, exportar). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-badge](../../atoms/badge)
- [sami-avatar](../../atoms/avatar)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-checkbox](../../atoms/fields/checkbox)
- [sami-skeleton](../../atoms/skeleton)
- [sami-empty-state](../../molecules/empty-state)
- [sami-button](../../atoms/button)
- [sami-pagination](../../molecules/pagination)

### Graph
```mermaid
graph TD;
  sami-data-table --> sami-icon
  sami-data-table --> sami-badge
  sami-data-table --> sami-avatar
  sami-data-table --> sami-text-field
  sami-data-table --> sami-checkbox
  sami-data-table --> sami-skeleton
  sami-data-table --> sami-empty-state
  sami-data-table --> sami-button
  sami-data-table --> sami-pagination
  sami-badge --> sami-icon
  sami-text-field --> sami-icon
  sami-checkbox --> sami-icon
  sami-empty-state --> sami-icon
  sami-button --> sami-icon
  sami-pagination --> sami-icon
  style sami-data-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
