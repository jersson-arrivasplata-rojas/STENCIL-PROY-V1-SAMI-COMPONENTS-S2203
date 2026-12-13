<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-comments>` — Comentarios

**Comments** · *Comentários* · Categoría: Colaboración · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-comments.html

Hilo de comentarios: caja para escribir (Ctrl + Intro publica), orden por
relevancia o recientes, «Leer más» en textos largos, me gusta, responder
(un nivel), «Ver N respuestas», fijado, insignia de autor, editar y
eliminar los propios. Los cambios se ven al momento y se avisan con
eventos para guardarlos en el servidor.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `comments` | `comments` | `CommentItem[] \| string` | `[]` | Comentarios (array o JSON). |
| `count` | `count` | `number` | — | Total a mostrar en el título (por defecto, los cargados). |
| `current-user` | `currentUser` | `CommentUser \| string` | — | Usuario actual (objeto o JSON). Sin él, no se puede comentar. |
| `heading` | `heading` | `string` | — | Título. |
| `max-length` | `maxLength` | `number` | `1000` | Máximo de caracteres. |
| `readonly` | `readonly` | `boolean` | `false` | Solo lectura. |
| `sort` | `sort` | `"new" \| "top"` | `'top'` | Orden. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiComment` | `{ comment: CommentItem; parentId?: string; }` | Al publicar un comentario o respuesta. |
| `samiDelete` | `{ id: string; }` | Al eliminar un comentario propio. |
| `samiEdit` | `{ id: string; text: string; }` | Al editar un comentario propio. |
| `samiLike` | `{ id: string; liked: boolean; likes: number; }` | Al marcar o quitar «me gusta». |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-comments')`.

| Método | Firma | Descripción |
|---|---|---|
| `addComment` | `addComment(text: string, parentId?: string) => Promise<void>` | Publica un comentario (también lo hace el botón). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `CommentItem`

```ts
export interface CommentItem {
  id: string;
  author: string;
  avatar?: string;
  /** Fecha (ISO). */
  date: string;
  text: string;
  likes?: number;
  liked?: boolean;
  /** Fijado arriba. */
  pinned?: boolean;
  /** Es el autor del contenido (insignia «Autor»). */
  isAuthor?: boolean;
  /** Es del usuario actual (puede editar y eliminar). */
  mine?: boolean;
  edited?: boolean;
  replies?: CommentItem[];
}
```

### `CommentUser`

```ts
export interface CommentUser {
  name: string;
  avatar?: string;
}
```

## Usa por dentro

`sami-button`, `sami-icon`, `sami-segmented`, `sami-modal`
