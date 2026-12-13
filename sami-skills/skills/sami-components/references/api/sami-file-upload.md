<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-file-upload>` — Subida de archivos

**File upload** · *Envio de arquivos* · Categoría: Formularios y campos · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-file-upload.html

Subida de archivos con zona para arrastrar y soltar y un botón para elegir
desde el equipo (la vía principal en táctil y con teclado).
Valida tipo, tamaño y número de archivos con mensajes que dicen qué falló.

Los archivos se leen con getFiles() o con el evento samiChange; el componente
no los envía a ningún servidor.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `accept` | `accept` | `string` | — | Tipos aceptados, como el atributo accept: ".pdf,.csv,image/*". |
| `disabled` | `disabled` | `boolean` | `false` | Deshabilitado. |
| `error` | `error` | `string` | — | Error externo (p. ej. del servidor). |
| `hint` | `hint` | `string` | — | Texto de ayuda (p. ej. "PDF o CSV, hasta 10 MB"). |
| `label` | `label` | `string` | — | Etiqueta visible. |
| `max-files` | `maxFiles` | `number` | — | Número máximo de archivos (con `multiple`). |
| `max-size-mb` | `maxSizeMb` | `number` | — | Tamaño máximo por archivo, en MB. |
| `multiple` | `multiple` | `boolean` | `false` | Permite varios archivos. |
| `name` | `name` | `string` | — | name del input (formularios). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `File[]` | Se emite al cambiar la lista; el detalle son los archivos aceptados. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-file-upload')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Vacía la lista. |
| `getFiles` | `getFiles() => Promise<File[]>` | Archivos aceptados actualmente. |

## Usa por dentro

`sami-icon`, `sami-button`
