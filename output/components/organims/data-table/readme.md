# sami-data-table



<!-- Auto Generated Below -->


## Overview

Tabla de datos: búsqueda, orden por columna (aria-sort), paginación,
esqueleto de carga, estado vacío que enseña y filas clicables opcionales.
Cifras con tabular-nums y alineadas a la derecha.

## Properties

| Property            | Attribute            | Description                                                                                                                                                               | Type                             | Default              |
| ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------- |
| `bordered`          | `bordered`           | Bordes entre todas las celdas.                                                                                                                                            | `boolean`                        | `false`              |
| `caption`           | `caption`            | Título accesible (caption).                                                                                                                                               | `string`                         | `undefined`          |
| `columnToggle`      | `column-toggle`      | Muestra el botón «Columnas» para ocultar o mostrar columnas.                                                                                                              | `boolean`                        | `false`              |
| `columns`           | `columns`            | Columnas (array o JSON).                                                                                                                                                  | `DataTableColumn[] \| string`    | `[]`                 |
| `currency`          | `currency`           | Moneda de las columnas currency.                                                                                                                                          | `string`                         | `'USD'`              |
| `density`           | `density`            | Densidad.                                                                                                                                                                 | `"comfortable" \| "compact"`     | `'comfortable'`      |
| `emptyDescription`  | `empty-description`  | Descripción del estado vacío.                                                                                                                                             | `string`                         | `undefined`          |
| `emptyHeading`      | `empty-heading`      | Titular del estado vacío sin búsqueda.                                                                                                                                    | `string`                         | `'Aún no hay datos'` |
| `hasMore`           | `has-more`           | Con `infinite`: hay más filas en el servidor. Al agotarse las cargadas se emite `samiLoadMore`.                                                                           | `boolean`                        | `false`              |
| `infinite`          | `infinite`           | Carga continua en lugar de páginas: muestra `page-size` filas y añade más al llegar al final (o con «Cargar más»).                                                        | `boolean`                        | `false`              |
| `loading`           | `loading`            | Estado de carga (esqueleto).                                                                                                                                              | `boolean`                        | `false`              |
| `pageSize`          | `page-size`          | Filas por página (0 = sin paginar).                                                                                                                                       | `number`                         | `8`                  |
| `persistKey`        | `persist-key`        | Guarda anchos y columnas ocultas en localStorage con esta clave (se recuperan al volver).                                                                                 | `string`                         | `undefined`          |
| `resizable`         | `resizable`          | Permite cambiar el ancho de las columnas arrastrando el borde de la cabecera (o con ← → desde su asa). Doble clic o Enter ajustan al contenido; Inicio o Esc restablecen. | `boolean`                        | `false`              |
| `rowClickable`      | `row-clickable`      | Filas clicables: emiten samiRowClick y son accesibles con teclado.                                                                                                        | `boolean`                        | `false`              |
| `rowKey`            | `row-key`            | Clave única de fila.                                                                                                                                                      | `string`                         | `'id'`               |
| `rows`              | `rows`               | Filas (array o JSON).                                                                                                                                                     | `DataTableRow[] \| string`       | `[]`                 |
| `searchPlaceholder` | `search-placeholder` | Placeholder del buscador.                                                                                                                                                 | `string`                         | `undefined`          |
| `searchable`        | `searchable`         | Muestra el buscador.                                                                                                                                                      | `boolean`                        | `true`               |
| `selectable`        | `selectable`         | Casillas para seleccionar filas (acciones en lote). Usa `rowKey` como identificador.                                                                                      | `boolean`                        | `false`              |
| `selected`          | `selected`           | Claves de las filas seleccionadas: array o JSON.                                                                                                                          | `(string \| number)[] \| string` | `[]`                 |
| `striped`           | `striped`            | Filas alternas sombreadas (tablas largas de muchas columnas).                                                                                                             | `boolean`                        | `false`              |


## Events

| Event                 | Description                                                                             | Type                                                        |
| --------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `samiCellEdit`        | Se guardó una celda editable; detalle: fila, columna, valor nuevo y anterior.           | `CustomEvent<DataTableCellEdit>`                            |
| `samiColumnResize`    | Se cambió el ancho de una columna.                                                      | `CustomEvent<{ key: string; width: number; }>`              |
| `samiColumnsChange`   | Cambió el conjunto de columnas ocultas (con `column-toggle`); detalle: claves ocultas.  | `CustomEvent<string[]>`                                     |
| `samiLoadMore`        | Con `infinite` y `has-more`: se mostraron todas las filas cargadas; añade más a `rows`. | `CustomEvent<{ loaded: number; }>`                          |
| `samiRowClick`        | Clic o Enter sobre una fila.                                                            | `CustomEvent<{ [x: string]: any; }>`                        |
| `samiSelectionChange` | Cambio de selección (con `selectable`); detalle: claves seleccionadas.                  | `CustomEvent<(string \| number)[]>`                         |
| `samiSort`            | Cambio de orden.                                                                        | `CustomEvent<{ key: string; direction: "desc" \| "asc"; }>` |


## Methods

### `getExportData() => Promise<{ columns: DataTableColumn[]; rows: DataTableRow[]; }>`

Columnas visibles y filas tal como se ven (con la búsqueda y el orden aplicados),
para exportarlas o imprimirlas. Lo usa `sami-export-button`.

#### Returns

Type: `Promise<{ columns: DataTableColumn[]; rows: DataTableRow[]; }>`




## Slots

| Slot        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
| `"toolbar"` | Controles extra a la derecha de la búsqueda (filtros, exportar). |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-badge](../../atoms/badge)
- [sami-avatar](../../atoms/avatar)
- [sami-popover](../../molecules/popover)
- [sami-button](../../atoms/button)
- [sami-checkbox](../../atoms/fields/checkbox)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-skeleton](../../atoms/skeleton)
- [sami-empty-state](../../molecules/empty-state)
- [sami-spinner](../../atoms/spinner)
- [sami-pagination](../../molecules/pagination)

### Graph
```mermaid
graph TD;
  sami-data-table --> sami-icon
  sami-data-table --> sami-badge
  sami-data-table --> sami-avatar
  sami-data-table --> sami-popover
  sami-data-table --> sami-button
  sami-data-table --> sami-checkbox
  sami-data-table --> sami-text-field
  sami-data-table --> sami-skeleton
  sami-data-table --> sami-empty-state
  sami-data-table --> sami-spinner
  sami-data-table --> sami-pagination
  sami-badge --> sami-icon
  sami-button --> sami-icon
  sami-checkbox --> sami-icon
  sami-text-field --> sami-icon
  sami-empty-state --> sami-icon
  sami-pagination --> sami-icon
  style sami-data-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
