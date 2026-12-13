<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-blueprint>` — Plano a escala

**Scale blueprint** · *Planta em escala* · Categoría: Sitios de referencia · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-blueprint.html

Plano de medidas a escala común: dibuja cada equipo, pieza o espacio con
sus cotas, todos a la misma escala, para comparar de un vistazo (mesa de
corte, torno y fresa; tamaños de un local; envases de un producto).
Con una barra de escala opcional («1.000 mm · escala común»).

Usa los colores del tema: dentro de `data-theme="dark"` queda como un plano
sobre fondo oscuro. Cada dibujo lleva su texto alternativo con las medidas.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `items` | `items` | `BlueprintItem[] \| string` | `[]` | Piezas: array o JSON `[{ "label": "Mesa CNC", "width": 3500, "height": 1800 }]`. |
| `label` | `label` | `string` | — | Nombre accesible del plano. |
| `scale-bar` | `scaleBar` | `number` | `0` | Largo de la barra de escala en la unidad del plano (0 = sin barra). |
| `size` | `size` | `number` | `320` | Píxeles que ocupa la medida más grande (fija la escala de todas). |
| `unit` | `unit` | `string` | `'mm'` | Unidad de las medidas. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `BlueprintItem`

```ts
export interface BlueprintItem {
  /** Nombre del equipo o pieza («Mesa CNC · planta»). */
  label: string;
  /** Largo (eje horizontal), en la unidad del plano. */
  width: number;
  /** Alto o ancho (eje vertical). */
  height: number;
  /** `rect` (rectángulo) o `round` (círculo o elipse: diámetros). */
  shape?: 'rect' | 'round';
  /** Texto de la cota horizontal en lugar del número («Ø 1.000»). */
  widthLabel?: string;
  /** Texto de la cota vertical en lugar del número. */
  heightLabel?: string;
}
```
