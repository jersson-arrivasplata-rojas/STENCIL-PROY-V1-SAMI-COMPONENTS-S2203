<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-data-table>` — Tabla de datos

**Data table** · *Tabela de dados* · Categoría: Tablas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-data-table.html

Tabla de datos: búsqueda, orden por columna (aria-sort), paginación,
esqueleto de carga, estado vacío que enseña y filas clicables opcionales.
Cifras con tabular-nums y alineadas a la derecha.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `bordered` | `bordered` | `boolean` | `false` | Bordes entre todas las celdas. |
| `caption` | `caption` | `string` | — | Título accesible (caption). |
| `column-toggle` | `columnToggle` | `boolean` | `false` | Muestra el botón «Columnas» para ocultar o mostrar columnas. |
| `columns` | `columns` | `DataTableColumn[] \| string` | `[]` | Columnas (array o JSON). |
| `currency` | `currency` | `string` | `'USD'` | Moneda de las columnas currency. |
| `density` | `density` | `"comfortable" \| "compact"` | `'comfortable'` | Densidad. |
| `empty-description` | `emptyDescription` | `string` | — | Descripción del estado vacío. |
| `empty-heading` | `emptyHeading` | `string` | — | Titular del estado vacío sin búsqueda (por defecto, «Aún no hay datos» en el idioma de la página). |
| `has-more` | `hasMore` | `boolean` | `false` | Con `infinite`: hay más filas en el servidor. Al agotarse las cargadas se emite `samiLoadMore`. |
| `infinite` | `infinite` | `boolean` | `false` | Carga continua en lugar de páginas: muestra `page-size` filas y añade más al llegar al final (o con «Cargar más»). |
| `loading` | `loading` | `boolean` | `false` | Estado de carga (esqueleto). |
| `page-size` | `pageSize` | `number` | `8` | Filas por página (0 = sin paginar). |
| `persist-key` | `persistKey` | `string` | — | Guarda anchos y columnas ocultas en localStorage con esta clave (se recuperan al volver). |
| `resizable` | `resizable` | `boolean` | `false` | Permite cambiar el ancho de las columnas arrastrando el borde de la cabecera (o con ← → desde su asa). Doble clic o Enter ajustan al contenido; Inicio o Esc restablecen. |
| `row-clickable` | `rowClickable` | `boolean` | `false` | Filas clicables: emiten samiRowClick y son accesibles con teclado. |
| `row-key` | `rowKey` | `string` | `'id'` | Clave única de fila. |
| `rows` | `rows` | `DataTableRow[] \| string` | `[]` | Filas (array o JSON). |
| `search-placeholder` | `searchPlaceholder` | `string` | — | Placeholder del buscador. |
| `searchable` | `searchable` | `boolean` | `true` | Muestra el buscador. |
| `selectable` | `selectable` | `boolean` | `false` | Casillas para seleccionar filas (acciones en lote). Usa `rowKey` como identificador. |
| `selected` | `selected` | `(string \| number)[] \| string` | `[]` | Claves de las filas seleccionadas: array o JSON. |
| `striped` | `striped` | `boolean` | `false` | Filas alternas sombreadas (tablas largas de muchas columnas). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCellEdit` | `DataTableCellEdit` | Se guardó una celda editable; detalle: fila, columna, valor nuevo y anterior. |
| `samiColumnResize` | `{ key: string; width: number; }` | Se cambió el ancho de una columna. |
| `samiColumnsChange` | `string[]` | Cambió el conjunto de columnas ocultas (con `column-toggle`); detalle: claves ocultas. |
| `samiLoadMore` | `{ loaded: number; }` | Con `infinite` y `has-more`: se mostraron todas las filas cargadas; añade más a `rows`. |
| `samiRowClick` | `{ [x: string]: any; }` | Clic o Enter sobre una fila. |
| `samiSelectionChange` | `(string \| number)[]` | Cambio de selección (con `selectable`); detalle: claves seleccionadas. |
| `samiSort` | `{ key: string; direction: "desc" \| "asc"; }` | Cambio de orden. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-data-table')`.

| Método | Firma | Descripción |
|---|---|---|
| `getExportData` | `getExportData() => Promise<{ columns: DataTableColumn[]; rows: DataTableRow[]; }>` | Columnas visibles y filas tal como se ven (con la búsqueda y el orden aplicados), para exportarlas o imprimirlas. Lo usa `sami-export-button`. |

## Slots

| Slot | Contenido |
|---|---|
| `toolbar` | Controles extra a la derecha de la búsqueda (filtros, exportar). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `DataTableColumn`

```ts
export interface DataTableColumn {
  key: string;
  label: string;
  type?: ColumnType;
  sortable?: boolean;
  /** Alineación; por defecto los números van a la derecha. */
  align?: 'start' | 'end' | 'center';
  /**
   * badge: valor → tono o estado (`{ "Pagada": "completed", "Vencida": "failed" }`).
   * Sin mapa, si el valor ya es un estado (`pending`, `online`…) se usa tal cual
   * y se muestra su nombre traducido.
   */
  tones?: Record<string, ToneOrStatus>;
  /** delta: true si bajar es bueno. */
  invert?: boolean;
  /** Ancho CSS opcional. */
  width?: string;
  /** Oculta la columna bajo este ancho de viewport (px). */
  hideBelow?: number;
  /**
   * Edición en la celda: `text`, `number` o `select` (con `options`).
   * Enter, F2 o clic abren el editor; Enter o salir guardan; Esc cancela.
   */
  editable?: 'text' | 'number' | 'select' | boolean;
  /** Opciones del editor `select`. */
  options?: string[];
}
```

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

### `DataTableRow`

```ts
export type DataTableRow = Record<string, any>;
```

### `DataTableCellEdit`

```ts
export interface DataTableCellEdit {
  row: DataTableRow;
  key: string;
  value: any;
  previous: any;
}
```

## Usa por dentro

`sami-icon`, `sami-badge`, `sami-avatar`, `sami-popover`, `sami-button`, `sami-checkbox`, `sami-text-field`, `sami-skeleton`, `sami-empty-state`, `sami-spinner`, `sami-pagination`
