<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-timeline>` — Línea de tiempo

**Timeline** · *Linha do tempo* · Categoría: Listas y árboles · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-timeline.html

Línea de tiempo de actividad (historial de un pedido, auditoría, feed del equipo).
Las fechas recientes se muestran en relativo ("hace 3 horas") y, pasada una
semana, en absoluto; la fecha exacta queda en un <time datetime>.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `compact` | `compact` | `boolean` | `false` | Variante compacta (menos espacio vertical). |
| `empty-text` | `emptyText` | `string` | — | Texto cuando no hay eventos. |
| `items` | `items` | `TimelineItem[] \| string` | `[]` | Eventos: array o JSON, del más reciente al más antiguo. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `TimelineItem`

```ts
export interface TimelineItem {
  title: string;
  description?: string;
  /** Fecha ISO, timestamp o texto ya formateado. */
  time?: string | number;
  icon?: string;
  /** Tono o estado (`completed`, `failed`, `processing`, `cancelled`, `expired`…). Un estado pone su icono si no das uno. */
  tone?: ToneOrStatus;
  /** Persona que hizo la acción: muestra su avatar en lugar del icono. */
  user?: string;
}
```

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-avatar`, `sami-icon`
