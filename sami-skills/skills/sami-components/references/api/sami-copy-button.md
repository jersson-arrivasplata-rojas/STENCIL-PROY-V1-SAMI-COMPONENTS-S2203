<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-copy-button>` — Botón de copiar

**Copy button** · *Botão de copiar* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-copy-button.html

Copia texto al portapapeles y lo confirma (icono ✓ y aviso para lectores
de pantalla). El texto sale de `text` o de otro elemento con `target`
(su value si es un campo; si no, su texto visible).

Funciona sin la Clipboard API (http, navegadores antiguos): usa copyText() de utils/clipboard.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `copied-label` | `copiedLabel` | `string` | — | Texto tras copiar. |
| `feedback-duration` | `feedbackDuration` | `number` | `2000` | Milisegundos que dura la confirmación. |
| `icon-only` | `iconOnly` | `boolean` | `false` | Solo icono. |
| `label` | `label` | `string` | — | Texto del botón (y nombre accesible con `iconOnly`). |
| `size` | `size` | `"lg" \| "md" \| "sm"` | `'md'` | Tamaño. |
| `target` | `target` | `string` | — | Selector CSS (p. ej. `#api-key`) del elemento cuyo contenido se copia. |
| `text` | `text` | `string` | — | Texto a copiar. |
| `variant` | `variant` | `"danger" \| "danger-ghost" \| "ghost" \| "primary" \| "secondary"` | `'secondary'` | Variante del botón. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCopy` | `string` | Se emite tras copiar; detalle: el texto copiado. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ButtonSize`

```ts
export type ButtonSize = 'sm' | 'md' | 'lg';
```

### `ButtonVariant`

```ts
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost';
```

## Usa por dentro

`sami-button`
