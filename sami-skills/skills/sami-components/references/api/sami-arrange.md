<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-arrange>` — Área ordenable

**Arrangeable area** · *Área reorganizável* · Categoría: Diseño y rejilla · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-arrange.html

Área ordenable: cualquier componente o bloque que pongas dentro (tarjetas,
paneles, gráficos, menús, secciones) se puede mover arrastrándolo cuando el
área está en modo edición. Fuera de ese modo el diseño queda fijo.

- Cada hijo directo es un elemento. Su id sale de `data-arrange-id` (o `id`).
- `data-arrange-label` le da un nombre para el lector de pantalla.
- `data-arrange-lock` lo deja fijo aunque el área esté en edición.
- `data-arrange-span="2"`, `"3"` o `"full"` ocupa varias columnas en `layout="grid"`
  (2 desde 560 px de ancho del área y 3 desde 840 px; en pantallas estrechas, una).
- Con `storage-key` el orden se guarda en el navegador y se restaura al volver.
- Con `group` se puede pasar elementos entre áreas del mismo grupo (p. ej.
  «arriba», «cuerpo» y «abajo»).

Teclado (en edición): Tab hasta el elemento, Espacio para levantarlo,
flechas para moverlo, Espacio para soltarlo y Esc para cancelar.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `editing` | `editing` | `boolean` | `false` | Modo edición: los elementos se pueden arrastrar. Sin él, el diseño queda fijo. |
| `gap` | `gap` | `string` | `'var(--sami-space-4)'` | Separación entre elementos. |
| `group` | `group` | `string` | — | Áreas con el mismo grupo intercambian elementos. |
| `label` | `label` | `string` | — | Nombre accesible del área. |
| `layout` | `layout` | `"grid" \| "none" \| "row" \| "stack"` | `'stack'` | Disposición: `stack` (columna), `row` (fila que se parte), `grid` (rejilla) o `none` (solo ordena). |
| `min-column` | `minColumn` | `string` | `'280px'` | Ancho mínimo de columna en `grid`. |
| `storage-key` | `storageKey` | `string` | — | Guarda el orden en el navegador con esta clave (vacío: no se guarda). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `ArrangeChange` | Al soltar un elemento en otra posición. |
| `samiEditChange` | `boolean` | Al entrar o salir del modo edición; detalle: `editing`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-arrange')`.

| Método | Firma | Descripción |
|---|---|---|
| `getOrder` | `getOrder() => Promise<string[]>` | Orden actual (ids). |
| `move` | `move(id: string, to: number) => Promise<void>` | Mueve el elemento `id` a la posición `to`. |
| `reset` | `reset() => Promise<void>` | Vuelve al orden original del HTML y borra el guardado. |
| `setOrder` | `setOrder(ids: string[]) => Promise<void>` | Aplica un orden (ids desconocidos se ignoran; los que falten quedan al final). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ArrangeChange`

```ts
export interface ArrangeChange {
  /** Orden nuevo de este contenedor (ids). */
  order: string[];
  /** Id del elemento movido. */
  id: string;
  from: number;
  to: number;
  /** Contenedor de origen si llegó desde otro `sami-arrange` del mismo grupo. */
  source?: HTMLElement;
}
```
