<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-export-button>` — Botón de exportar

**Export button** · *Botão de exportar* · Categoría: Documentos y exportación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-export-button.html

Botón «Exportar» con menú de formatos: Excel (.xlsx), CSV, PDF, Word (.docx),
JSON, HTML y Markdown. Exporta una `sami-data-table` (`target`, con la búsqueda,
el orden y las columnas visibles) o los datos de `columns` y `rows`.

Para generar el archivo por tu cuenta, cancela `samiExport` (`preventDefault()`)
y usa `window.sami.exportDocument` o `window.sami.toXlsx`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `columns` | `columns` | `ExportColumn[] \| string` | `[]` | Columnas, si no hay `target`: `[{ key, label, type }]` (`type`: text, number, integer, currency, percent, date). |
| `currency` | `currency` | `string` | `'USD'` | Moneda de las columnas `currency`. |
| `description` | `description` | `string` | — | Subtítulo del documento. |
| `disabled` | `disabled` | `boolean` | `false` | — |
| `filename` | `filename` | `string` | — | Nombre del archivo, sin extensión. Por defecto, el título. |
| `formats` | `formats` | `ExportFormat[] \| string` | `'xlsx,csv,pdf,docx'` | Formatos del menú, en orden: `xlsx,csv,pdf,docx,json,html,md`. |
| `heading` | `heading` | `string` | — | Título del documento (PDF, Word, HTML y la primera fila de Excel). |
| `icon-only` | `iconOnly` | `boolean` | `false` | Solo el icono (el texto queda como nombre accesible). |
| `label` | `label` | `string` | — | Texto del botón. Por defecto «Exportar». |
| `rows` | `rows` | `Record<string, unknown>[] \| string` | `[]` | Filas, si no hay `target`. |
| `separator` | `separator` | `string` | `','` | Separador del CSV («;» abre bien en Excel en español). |
| `size` | `size` | `"md" \| "sm"` | `'md'` | — |
| `target` | `target` | `string` | — | Selector CSS de la tabla que se exporta (`sami-data-table` o `<table>`). |
| `totals` | `totals` | `boolean` | `false` | Fila de totales en las columnas numéricas. |
| `variant` | `variant` | `"ghost" \| "primary" \| "secondary"` | `'secondary'` | — |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiExport` | `ExportRequest` | Antes de generar el archivo. Cancelable: con `preventDefault()` no se descarga nada. |
| `samiExported` | `{ format: ExportFormat; filename: string; size: number; rows: number; }` | Archivo generado y descargado. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-export-button')`.

| Método | Firma | Descripción |
|---|---|---|
| `exportAs` | `exportAs(format: ExportFormat) => Promise<Blob \| null>` | Genera y descarga el archivo en `format`. Devuelve el Blob (o null si se canceló). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ExportColumn`

```ts
export interface ExportColumn {
  key: string;
  label: string;
  type?: ExportColumnType;
  /** Total de la columna en la fila final (xlsx con fórmula; el resto, calculado). */
  total?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}
```

### `ExportFormat`

```ts
export type ExportFormat = 'xlsx' | 'csv' | 'json' | 'pdf' | 'docx' | 'html' | 'md';
```

### `ExportRequest`

```ts
export interface ExportRequest {
  format: ExportFormat;
}
```

## Usa por dentro

`sami-popover`, `sami-button`, `sami-menu-item`
