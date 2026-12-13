# sami-comments



<!-- Auto Generated Below -->


## Overview

Hilo de comentarios: caja para escribir (Ctrl + Intro publica), orden por
relevancia o recientes, «Leer más» en textos largos, me gusta, responder
(un nivel), «Ver N respuestas», fijado, insignia de autor, editar y
eliminar los propios. Los cambios se ven al momento y se avisan con
eventos para guardarlos en el servidor.

## Properties

| Property      | Attribute      | Description                                                   | Type                      | Default     |
| ------------- | -------------- | ------------------------------------------------------------- | ------------------------- | ----------- |
| `comments`    | `comments`     | Comentarios (array o JSON).                                   | `CommentItem[] \| string` | `[]`        |
| `count`       | `count`        | Total a mostrar en el título (por defecto, los cargados).     | `number`                  | `undefined` |
| `currentUser` | `current-user` | Usuario actual (objeto o JSON). Sin él, no se puede comentar. | `CommentUser \| string`   | `undefined` |
| `heading`     | `heading`      | Título.                                                       | `string`                  | `undefined` |
| `maxLength`   | `max-length`   | Máximo de caracteres.                                         | `number`                  | `1000`      |
| `readonly`    | `readonly`     | Solo lectura.                                                 | `boolean`                 | `false`     |
| `sort`        | `sort`         | Orden.                                                        | `"new" \| "top"`          | `'top'`     |


## Events

| Event         | Description                            | Type                                                          |
| ------------- | -------------------------------------- | ------------------------------------------------------------- |
| `samiComment` | Al publicar un comentario o respuesta. | `CustomEvent<{ comment: CommentItem; parentId?: string; }>`   |
| `samiDelete`  | Al eliminar un comentario propio.      | `CustomEvent<{ id: string; }>`                                |
| `samiEdit`    | Al editar un comentario propio.        | `CustomEvent<{ id: string; text: string; }>`                  |
| `samiLike`    | Al marcar o quitar «me gusta».         | `CustomEvent<{ id: string; liked: boolean; likes: number; }>` |


## Methods

### `addComment(text: string, parentId?: string) => Promise<void>`

Publica un comentario (también lo hace el botón).

#### Parameters

| Name       | Type     | Description |
| ---------- | -------- | ----------- |
| `text`     | `string` |             |
| `parentId` | `string` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-button](../../atoms/button)
- [sami-icon](../../atoms/icon)
- [sami-segmented](../../molecules/segmented)
- [sami-modal](../../molecules/modal)

### Graph
```mermaid
graph TD;
  sami-comments --> sami-button
  sami-comments --> sami-icon
  sami-comments --> sami-segmented
  sami-comments --> sami-modal
  sami-button --> sami-icon
  sami-segmented --> sami-icon
  sami-modal --> sami-icon
  sami-modal --> sami-button
  style sami-comments fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
