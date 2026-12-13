<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-architecture>` — Diagrama de arquitectura

**Architecture diagram** · *Diagrama de arquitetura* · Categoría: Sitios de referencia · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-architecture.html

Diagrama de arquitectura por carriles: de izquierda a derecha, por dónde
entra una petición y qué la atiende (cliente → gateway → servicios). Cada
carril es una lista con nombre y cada pieza una caja con su tecnología;
una línea une cada carril con el siguiente. En pantallas estrechas los
carriles se apilan.

Para diagramas libres (flechas, cajas donde quieras) usa sami-whiteboard.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Nombre accesible del diagrama. |
| `lanes` | `lanes` | `ArchitectureLane[] \| string` | `[]` | Carriles: array o JSON `[{ "label": "cliente", "nodes": [{ "title": "Web", "meta": "Angular" }] }]`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ArchitectureLane`

```ts
export interface ArchitectureLane {
  /** Nombre del carril («cliente», «entrada», «servicios de dominio»). */
  label: string;
  /** Piezas del carril. */
  nodes: ArchitectureNode[];
  /** Columnas de piezas dentro del carril (1–4). */
  columns?: number;
}
```
