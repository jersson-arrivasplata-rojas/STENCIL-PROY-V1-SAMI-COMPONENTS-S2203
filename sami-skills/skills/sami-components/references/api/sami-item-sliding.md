<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-item-sliding>` — Elemento deslizable

**Sliding item** · *Item deslizante* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-item-sliding.html

Elemento de lista con acciones al deslizar (swipe), como en el correo del móvil:
hacia la izquierda muestra `end-actions` (archivar, eliminar) y hacia la derecha
`start-actions` (marcar, fijar). Deslizar del todo ejecuta la acción `expandable`.

Con teclado: Tab llega a las acciones y el elemento se abre solo; Esc lo cierra.
Funciona con el dedo y con el ratón. Al abrir uno, se cierran los demás.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Desactiva el gesto. |
| `end-actions` | `endActions` | `SlidingAction[] \| string` | `[]` | Acciones a la derecha (se ven al deslizar hacia la izquierda). JSON o array. |
| `start-actions` | `startActions` | `SlidingAction[] \| string` | `[]` | Acciones a la izquierda (se ven al deslizar hacia la derecha). JSON o array. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAction` | `{ value: string; side: SlidingSide; }` | Se emite al usar una acción: `{ value, side }`. El elemento se cierra solo. |
| `samiOpenChange` | `{ side: SlidingSide; }` | Se emite al abrir (`side`) o cerrar (`side: null`). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-item-sliding')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el elemento. |
| `open` | `open(side?: SlidingSide) => Promise<void>` | Abre un lado. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | El contenido del elemento (texto, avatar, `sami-list-item`…). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SlidingAction`

```ts
export interface SlidingAction {
  /** Texto (visible bajo el icono y para lectores de pantalla). */
  label: string;
  /** Valor que llega en `samiAction` (por defecto, el texto). */
  value?: string;
  icon?: string;
  /** Color de fondo. */
  tone?: 'accent' | 'danger' | 'success' | 'warning' | 'neutral';
  /** Deslizar del todo la ejecuta sin tocarla (la primera acción del lado). */
  expandable?: boolean;
}
```

### `SlidingSide`

```ts
export type SlidingSide = 'start' | 'end';
```

## Usa por dentro

`sami-icon`
