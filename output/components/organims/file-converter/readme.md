# sami-file-converter



<!-- Auto Generated Below -->


## Overview

Conversor de archivos en el navegador: PDF a imagen, imágenes a PDF (una o
todas en un solo PDF), Word a PDF/HTML/Markdown/TXT, Excel a CSV/JSON/PDF/Word,
CSV y JSON a Excel/PDF/Word, Markdown/HTML/TXT a PDF y Word.

Los archivos no salen del equipo. Pasar páginas de PDF a imagen necesita
pdf.js en la página (`window.pdfjsLib` o `registerPdfEngine`); sin él se
extraen las fotos incrustadas. Más conversiones con `registerConverter`.

## Properties

| Property      | Attribute      | Description                                                                   | Type                                                                                                  | Default                                                                                             |
| ------------- | -------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `accept`      | `accept`       | Tipos aceptados (atributo accept). Por defecto, todos los que sabe convertir. | `string`                                                                                              | `'.pdf,.docx,.xlsx,.csv,.tsv,.json,.txt,.md,.html,.htm,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif'` |
| `autoConvert` | `auto-convert` | Convierte en cuanto se añaden los archivos.                                   | `boolean`                                                                                             | `false`                                                                                             |
| `description` | `description`  | Descripción bajo el título.                                                   | `string`                                                                                              | `undefined`                                                                                         |
| `heading`     | `heading`      | Título.                                                                       | `string`                                                                                              | `undefined`                                                                                         |
| `maxFiles`    | `max-files`    | Número máximo de archivos.                                                    | `number`                                                                                              | `20`                                                                                                |
| `maxSizeMb`   | `max-size-mb`  | Tamaño máximo por archivo, en MB.                                             | `number`                                                                                              | `50`                                                                                                |
| `merge`       | `merge`        | Une las imágenes que van a PDF en un solo documento.                          | `boolean`                                                                                             | `false`                                                                                             |
| `pageSize`    | `page-size`    | Tamaño de página al pasar imágenes a PDF.                                     | `"a4" \| "fit" \| "letter"`                                                                           | `'a4'`                                                                                              |
| `quality`     | `quality`      | Calidad de JPG y WebP, de 0.1 a 1.                                            | `number`                                                                                              | `0.9`                                                                                               |
| `target`      | `target`       | Formato de destino preferido; se aplica a cada archivo que lo admita.         | `"csv" \| "docx" \| "html" \| "jpg" \| "json" \| "md" \| "pdf" \| "png" \| "txt" \| "webp" \| "xlsx"` | `undefined`                                                                                         |


## Events

| Event         | Description                                                            | Type                                                                                 |
| ------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `samiConvert` | Al terminar una tanda; el detalle tiene cada archivo y sus resultados. | `CustomEvent<{ items: { name: string; to: string; results: ConvertResult[]; }[]; }>` |
| `samiError`   | Cuando un archivo no se puede convertir.                               | `CustomEvent<{ name: string; code: string; message: string; }>`                      |


## Methods

### `addFiles(files: File[] | FileList) => Promise<void>`

Añade archivos como si se hubieran soltado en la zona.

#### Parameters

| Name    | Type                 | Description |
| ------- | -------------------- | ----------- |
| `files` | `FileList \| File[]` |             |

#### Returns

Type: `Promise<void>`



### `clear() => Promise<void>`

Vacía la lista.

#### Returns

Type: `Promise<void>`



### `convertAll() => Promise<void>`

Convierte los archivos pendientes.

#### Returns

Type: `Promise<void>`



### `getResults() => Promise<ConvertResult[]>`

Resultados de la última conversión.

#### Returns

Type: `Promise<ConvertResult[]>`




## Dependencies

### Depends on

- [sami-spinner](../../atoms/spinner)
- [sami-icon](../../atoms/icon)
- [sami-select](../../atoms/fields/select)
- [sami-switch](../../atoms/fields/switch)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-file-converter --> sami-spinner
  sami-file-converter --> sami-icon
  sami-file-converter --> sami-select
  sami-file-converter --> sami-switch
  sami-file-converter --> sami-button
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  sami-button --> sami-icon
  style sami-file-converter fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
