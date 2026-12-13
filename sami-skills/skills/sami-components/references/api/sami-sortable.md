<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-sortable>` — Lista ordenable

**Sortable list** · *Lista ordenável* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-sortable.html

Lista reordenable con arrastre (ratón, táctil) y con teclado: en el asa,
Espacio levanta, ↑/↓ mueven, Espacio suelta y Esc cancela.
Listas con el mismo `group` intercambian elementos; con teclado,
←/→ pasan el elemento levantado a la lista anterior o siguiente del grupo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `empty-text` | `emptyText` | `string` | — | Texto cuando la lista está vacía. |
| `group` | `group` | `string` | — | Listas con el mismo group comparten elementos. |
| `handle` | `handle` | `boolean` | `true` | Solo se arrastra desde el asa (deja el resto del elemento para clics y selección de texto). |
| `items` | `items` | `SortableItem[] \| string` | `[]` | Elementos: array o JSON `[{ "id": "1", "label": "…", "description": "…" }]`. |
| `label` | `label` | `string` | — | Nombre accesible de la lista. |
| `press-delay` | `pressDelay` | `number` | `300` | En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `SortableChange` | Se emite tras reordenar o recibir un elemento; detalle con la lista nueva. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-sortable')`.

| Método | Firma | Descripción |
|---|---|---|
| `receive` | `receive(item: SortableItem, index: number, fromList?: string, focus?: boolean) => Promise<void>` | Inserta un elemento llegado desde otra lista del grupo (uso interno). |
| `release` | `release(id: string) => Promise<void>` | Quita un elemento sin emitir (uso interno al moverlo a otra lista). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SortableItem`

```ts
export interface SortableItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  /** Texto corto a la derecha (fecha, importe…). */
  meta?: string;
}
```

### `SortableChange`

```ts
export interface SortableChange {
  items: SortableItem[];
  item: SortableItem;
  from: number;
  to: number;
  /** id del sami-sortable de origen cuando el elemento llega desde otra lista. */
  fromList?: string;
}
```

## Usa por dentro

`sami-icon`
