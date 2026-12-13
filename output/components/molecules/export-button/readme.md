# sami-export-button



<!-- Auto Generated Below -->


## Overview

Botón «Exportar» con menú de formatos: Excel (.xlsx), CSV, PDF, Word (.docx),
JSON, HTML y Markdown. Exporta una `sami-data-table` (`target`, con la búsqueda,
el orden y las columnas visibles) o los datos de `columns` y `rows`.

Para generar el archivo por tu cuenta, cancela `samiExport` (`preventDefault()`)
y usa `window.sami.exportDocument` o `window.sami.toXlsx`.

## Properties

| Property      | Attribute     | Description                                                                                                      | Type                                  | Default               |
| ------------- | ------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------- |
| `columns`     | `columns`     | Columnas, si no hay `target`: `[{ key, label, type }]` (`type`: text, number, integer, currency, percent, date). | `ExportColumn[] \| string`            | `[]`                  |
| `currency`    | `currency`    | Moneda de las columnas `currency`.                                                                               | `string`                              | `'USD'`               |
| `description` | `description` | Subtítulo del documento.                                                                                         | `string`                              | `undefined`           |
| `disabled`    | `disabled`    |                                                                                                                  | `boolean`                             | `false`               |
| `filename`    | `filename`    | Nombre del archivo, sin extensión. Por defecto, el título.                                                       | `string`                              | `undefined`           |
| `formats`     | `formats`     | Formatos del menú, en orden: `xlsx,csv,pdf,docx,json,html,md`.                                                   | `ExportFormat[] \| string`            | `'xlsx,csv,pdf,docx'` |
| `heading`     | `heading`     | Título del documento (PDF, Word, HTML y la primera fila de Excel).                                               | `string`                              | `undefined`           |
| `iconOnly`    | `icon-only`   | Solo el icono (el texto queda como nombre accesible).                                                            | `boolean`                             | `false`               |
| `label`       | `label`       | Texto del botón. Por defecto «Exportar».                                                                         | `string`                              | `undefined`           |
| `rows`        | `rows`        | Filas, si no hay `target`.                                                                                       | `Record<string, unknown>[] \| string` | `[]`                  |
| `separator`   | `separator`   | Separador del CSV («;» abre bien en Excel en español).                                                           | `string`                              | `','`                 |
| `size`        | `size`        |                                                                                                                  | `"md" \| "sm"`                        | `'md'`                |
| `target`      | `target`      | Selector CSS de la tabla que se exporta (`sami-data-table` o `<table>`).                                         | `string`                              | `undefined`           |
| `totals`      | `totals`      | Fila de totales en las columnas numéricas.                                                                       | `boolean`                             | `false`               |
| `variant`     | `variant`     |                                                                                                                  | `"ghost" \| "primary" \| "secondary"` | `'secondary'`         |


## Events

| Event          | Description                                                                          | Type                                                                                   |
| -------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `samiExport`   | Antes de generar el archivo. Cancelable: con `preventDefault()` no se descarga nada. | `CustomEvent<ExportRequest>`                                                           |
| `samiExported` | Archivo generado y descargado.                                                       | `CustomEvent<{ format: ExportFormat; filename: string; size: number; rows: number; }>` |


## Methods

### `exportAs(format: ExportFormat) => Promise<Blob | null>`

Genera y descarga el archivo en `format`. Devuelve el Blob (o null si se canceló).

#### Parameters

| Name     | Type                                                             | Description |
| -------- | ---------------------------------------------------------------- | ----------- |
| `format` | `"html" \| "md" \| "json" \| "xlsx" \| "csv" \| "pdf" \| "docx"` |             |

#### Returns

Type: `Promise<Blob>`




## Dependencies

### Depends on

- [sami-popover](../popover)
- [sami-button](../../atoms/button)
- [sami-menu-item](../menu-item)

### Graph
```mermaid
graph TD;
  sami-export-button --> sami-popover
  sami-export-button --> sami-button
  sami-export-button --> sami-menu-item
  sami-button --> sami-icon
  sami-menu-item --> sami-icon
  style sami-export-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
