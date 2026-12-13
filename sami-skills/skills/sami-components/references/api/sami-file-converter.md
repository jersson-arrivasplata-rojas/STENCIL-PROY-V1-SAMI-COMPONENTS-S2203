<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-file-converter>` — Conversor de archivos

**File converter** · *Conversor de arquivos* · Categoría: Documentos y exportación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-file-converter.html

Conversor de archivos en el navegador: PDF a imagen, imágenes a PDF (una o
todas en un solo PDF), Word a PDF/HTML/Markdown/TXT, Excel a CSV/JSON/PDF/Word,
CSV y JSON a Excel/PDF/Word, Markdown/HTML/TXT a PDF y Word.

Los archivos no salen del equipo. Pasar páginas de PDF a imagen necesita
pdf.js en la página (`window.pdfjsLib` o `registerPdfEngine`); sin él se
extraen las fotos incrustadas. Más conversiones con `registerConverter`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `accept` | `accept` | `string` | `'.pdf,.docx,.xlsx,.csv,.tsv,.json,.txt,.md,.html,.htm,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif'` | Tipos aceptados (atributo accept). Por defecto, todos los que sabe convertir. |
| `auto-convert` | `autoConvert` | `boolean` | `false` | Convierte en cuanto se añaden los archivos. |
| `description` | `description` | `string` | — | Descripción bajo el título. |
| `heading` | `heading` | `string` | — | Título. |
| `max-files` | `maxFiles` | `number` | `20` | Número máximo de archivos. |
| `max-size-mb` | `maxSizeMb` | `number` | `50` | Tamaño máximo por archivo, en MB. |
| `merge` | `merge` | `boolean` | `false` | Une las imágenes que van a PDF en un solo documento. |
| `page-size` | `pageSize` | `"a4" \| "fit" \| "letter"` | `'a4'` | Tamaño de página al pasar imágenes a PDF. |
| `quality` | `quality` | `number` | `0.9` | Calidad de JPG y WebP, de 0.1 a 1. |
| `target` | `target` | `"csv" \| "docx" \| "html" \| "jpg" \| "json" \| "md" \| "pdf" \| "png" \| "txt" \| "webp" \| "xlsx"` | — | Formato de destino preferido; se aplica a cada archivo que lo admita. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiConvert` | `{ items: { name: string; to: string; results: ConvertResult[]; }[]; }` | Al terminar una tanda; el detalle tiene cada archivo y sus resultados. |
| `samiError` | `{ name: string; code: string; message: string; }` | Cuando un archivo no se puede convertir. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-file-converter')`.

| Método | Firma | Descripción |
|---|---|---|
| `addFiles` | `addFiles(files: File[] \| FileList) => Promise<void>` | Añade archivos como si se hubieran soltado en la zona. |
| `clear` | `clear() => Promise<void>` | Vacía la lista. |
| `convertAll` | `convertAll() => Promise<void>` | Convierte los archivos pendientes. |
| `getResults` | `getResults() => Promise<ConvertResult[]>` | Resultados de la última conversión. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TargetFormat`

```ts
export type TargetFormat = 'png' | 'jpg' | 'webp' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'json' | 'html' | 'md' | 'txt';
```

### `ConvertResult`

```ts
export interface ConvertResult {
  name: string;
  blob: Blob;
  /** Nota para el usuario (p. ej. «Se extrajeron 3 fotos: falta pdf.js para las páginas»). */
  note?: string;
}
```

## Usa por dentro

`sami-spinner`, `sami-icon`, `sami-select`, `sami-switch`, `sami-button`
