<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-kanban>` — Tablero kanban

**Kanban board** · *Quadro kanban* · Categoría: Colaboración · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-kanban.html

Tablero kanban: columnas con recuento y total, tarjetas que se arrastran
entre columnas (ratón o táctil) y movimiento con teclado desde el asa de
cada tarjeta: Espacio levanta, ↑/↓ cambian el orden, ←/→ cambian de
columna, Espacio suelta y Esc cancela.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `addable` | `addable` | `boolean` | `false` | Muestra en cada columna el botón «Añadir tarjeta» (emite samiAddCard). |
| `cards` | `cards` | `KanbanCard[] \| string` | `[]` | Tarjetas: array o JSON `[{ "id": "1", "column": "nuevo", "title": "…" }]`. |
| `columns` | `columns` | `KanbanColumn[] \| string` | `[]` | Columnas: array o JSON `[{ "id": "nuevo", "title": "Nuevo" }]`. |
| `currency` | `currency` | `string` | `'USD'` | Moneda para valueFormat="currency". |
| `label` | `label` | `string` | — | Nombre accesible del tablero. |
| `press-delay` | `pressDelay` | `number` | `300` | En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500). |
| `value-format` | `valueFormat` | `"compact" \| "currency" \| "decimal" \| "duration" \| "number" \| "percent" \| "time"` | `'currency'` | Formato de `value` en tarjetas y totales. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiAddCard` | `string` | Clic en «Añadir tarjeta»; detalle: id de la columna. |
| `samiCardClick` | `KanbanCard` | Clic o Enter en una tarjeta; detalle: la tarjeta. |
| `samiCardMove` | `KanbanMove` | Se emite al mover una tarjeta. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `KanbanCard`

```ts
export interface KanbanCard {
  id: string;
  /** id de la columna. */
  column: string;
  title: string;
  description?: string;
  /** Etiquetas: strings o `{ label, tone }`. */
  tags?: Array<string | { label: string; tone?: string }>;
  /** Nombres de las personas asignadas. */
  assignees?: string[];
  /** Fecha límite ISO. */
  due?: string;
  /** Importe (se suma en la cabecera de la columna). */
  value?: number;
  priority?: 'low' | 'medium' | 'high';
  comments?: number;
}
```

### `KanbanColumn`

```ts
export interface KanbanColumn {
  id: string;
  title: string;
  /** Color del indicador de la columna. */
  /** Tono o estado de la columna (`pending`, `processing`, `completed`…). */
  tone?: string;
  /** Límite de trabajo en curso: el recuento se marca al superarlo. */
  limit?: number;
}
```

### `ValueFormat`

```ts
export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';
```

### `KanbanMove`

```ts
export interface KanbanMove {
  card: KanbanCard;
  from: string;
  to: string;
  /** Posición dentro de la columna de destino. */
  index: number;
  cards: KanbanCard[];
}
```

## Usa por dentro

`sami-badge`, `sami-icon`, `sami-avatar-group`
