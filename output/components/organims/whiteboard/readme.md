# sami-whiteboard



<!-- Auto Generated Below -->


## Overview

Pizarra para pensar y diagramar en equipo.

- Herramientas: seleccionar, mano, lápiz, resaltador, puntero láser, borrador,
  10 figuras (rectángulo, píldora, elipse, rombo, triángulo, hexágono,
  paralelogramo, cilindro, estrella y globo), flecha, línea, texto, notas
  adhesivas, marcos e imágenes (botón, pegar o soltar).
- Conectores enganchados a las figuras: siguen a la figura al moverla; recorrido
  recto, en ángulo o curvo; puntas en cada extremo; etiqueta con doble clic.
  Los «+» alrededor de una figura crean otra conectada con un clic.
- Estilo: 11 colores de trazo y de relleno (o uno propio), grosor, tipo de línea,
  opacidad, esquinas, fuente, tamaño y alineación del texto.
- Organizar: traer al frente o al fondo, alinear, repartir, agrupar y bloquear;
  guías inteligentes y ajuste a la cuadrícula al mover; menú contextual.
- Plantillas: diagrama de flujo, mapa mental, kanban, retrospectiva y FODA.
- Navegación: zoom, ajustar a la vista o a la selección, minimapa y pantalla completa.
- Deshacer y rehacer, copiar y pegar (también entre pizarras), guardado automático
  (`storage-key`) y exportación a PNG, SVG o JSON (o copiar como imagen).
- Teclado: la letra de cada herramienta; Intro inserta en el centro; Tab recorre
  los elementos; flechas mueven; «?» muestra todos los atajos.

## Properties

| Property     | Attribute     | Description                                    | Type                    | Default     |
| ------------ | ------------- | ---------------------------------------------- | ----------------------- | ----------- |
| `filename`   | `filename`    | Nombre del archivo al exportar.                | `string`                | `'pizarra'` |
| `grid`       | `grid`        | Muestra la cuadrícula de puntos.               | `boolean`               | `true`      |
| `height`     | `height`      | Alto del área de dibujo.                       | `string`                | `'560px'`   |
| `label`      | `label`       | Nombre accesible.                              | `string`                | `undefined` |
| `minimap`    | `minimap`     | Muestra el minimapa.                           | `boolean`               | `true`      |
| `readonly`   | `readonly`    | Solo ver (desplazar, acercar y puntero láser). | `boolean`               | `false`     |
| `snap`       | `snap`        | Ajusta a la cuadrícula y a las guías al mover. | `boolean`               | `true`      |
| `storageKey` | `storage-key` | Guarda y recupera el dibujo en `localStorage`. | `string`                | `undefined` |
| `value`      | `value`       | Elementos iniciales (array o JSON).            | `WbElement[] \| string` | `[]`        |


## Events

| Event        | Description           | Type                                      |
| ------------ | --------------------- | ----------------------------------------- |
| `samiChange` | Al cambiar el dibujo. | `CustomEvent<{ elements: WbElement[]; }>` |


## Methods

### `clear() => Promise<void>`

Borra todo (se puede deshacer).

#### Returns

Type: `Promise<void>`



### `exportDrawio(ids?: string[]) => Promise<string>`

Archivo de draw.io / diagrams.net (`.drawio`, XML sin comprimir) con la pizarra o
solo `ids`: figuras, textos, notas, marcos, imágenes, iconos y flechas enganchadas.

#### Parameters

| Name  | Type       | Description |
| ----- | ---------- | ----------- |
| `ids` | `string[]` |             |

#### Returns

Type: `Promise<string>`



### `exportHtml(ids?: string[]) => Promise<string>`

Página HTML autónoma con el dibujo (SVG en línea): se abre en cualquier navegador.

#### Parameters

| Name  | Type       | Description |
| ----- | ---------- | ----------- |
| `ids` | `string[]` |             |

#### Returns

Type: `Promise<string>`



### `exportMermaid(ids?: string[]) => Promise<string>`

Diagrama de flujo Mermaid con las figuras y las flechas que las unen.

#### Parameters

| Name  | Type       | Description |
| ----- | ---------- | ----------- |
| `ids` | `string[]` |             |

#### Returns

Type: `Promise<string>`



### `exportPdf(ids?: string[]) => Promise<Blob>`

Dibujo en PDF (A4, en vertical u horizontal según su forma), listo para imprimir.

#### Parameters

| Name  | Type       | Description |
| ----- | ---------- | ----------- |
| `ids` | `string[]` |             |

#### Returns

Type: `Promise<Blob>`



### `exportPng(scale?: number, ids?: string[], state?: boolean) => Promise<Blob>`

Dibujo en PNG (o solo `ids`, como en `exportSvg`). Con `state` (por defecto) lleva
la pizarra dentro del archivo: al abrirlo aquí se recupera tal cual.

#### Parameters

| Name    | Type       | Description |
| ------- | ---------- | ----------- |
| `scale` | `number`   |             |
| `ids`   | `string[]` |             |
| `state` | `boolean`  |             |

#### Returns

Type: `Promise<Blob>`



### `exportSvg(ids?: string[], state?: boolean) => Promise<string>`

Dibujo en SVG (con los colores del tema ya resueltos). Con `ids`, solo esos
elementos, lo que hay dentro de los marcos elegidos y los conectores entre ellos.
Con `state` (por defecto) lleva dentro la pizarra: al abrirlo aquí se sigue editando.

#### Parameters

| Name    | Type       | Description |
| ------- | ---------- | ----------- |
| `ids`   | `string[]` |             |
| `state` | `boolean`  |             |

#### Returns

Type: `Promise<string>`



### `getElements() => Promise<WbElement[]>`

Elementos actuales.

#### Returns

Type: `Promise<WbElement[]>`



### `importFile(file: File, at?: { x: number; y: number; }) => Promise<number>`

Abre o importa un archivo. Una pizarra de SAMI (JSON, o un PNG o SVG exportado
desde aquí) sustituye a la actual; draw.io, Excalidraw y Mermaid se añaden en el
centro de la vista; otras imágenes se insertan. Devuelve cuántos elementos entraron.

#### Parameters

| Name   | Type                        | Description |
| ------ | --------------------------- | ----------- |
| `file` | `File`                      |             |
| `at`   | `{ x: number; y: number; }` |             |

#### Returns

Type: `Promise<number>`



### `importText(text: string, rethrow?: boolean) => Promise<number>`

Importa texto: Mermaid (diagramas de flujo y de estados, también dentro de un
bloque \`\`\`mermaid), XML de draw.io, JSON de Excalidraw o una pizarra de SAMI.

#### Parameters

| Name      | Type      | Description |
| --------- | --------- | ----------- |
| `text`    | `string`  |             |
| `rethrow` | `boolean` |             |

#### Returns

Type: `Promise<number>`



### `insertTemplate(kind: WbTemplate) => Promise<void>`

Inserta una plantilla en el centro de la vista.

#### Parameters

| Name   | Type                                                   | Description |
| ------ | ------------------------------------------------------ | ----------- |
| `kind` | `"flow" \| "retro" \| "kanban" \| "swot" \| "mindmap"` |             |

#### Returns

Type: `Promise<void>`



### `setElements(elements: WbElement[]) => Promise<void>`

Sustituye el dibujo (se puede deshacer).

#### Parameters

| Name       | Type          | Description |
| ---------- | ------------- | ----------- |
| `elements` | `WbElement[]` |             |

#### Returns

Type: `Promise<void>`



### `zoomToFit(animate?: boolean, onlySelection?: boolean) => Promise<void>`

Encaja todo el dibujo (o la selección) en la vista.

#### Parameters

| Name            | Type      | Description |
| --------------- | --------- | ----------- |
| `animate`       | `boolean` |             |
| `onlySelection` | `boolean` |             |

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-modal](../../molecules/modal)
- [sami-textarea](../../atoms/fields/textarea)
- [sami-button](../../atoms/button)
- [sami-icon](../../atoms/icon)
- [sami-popover](../../molecules/popover)
- [sami-menu-item](../../molecules/menu-item)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-select](../../atoms/fields/select)

### Graph
```mermaid
graph TD;
  sami-whiteboard --> sami-modal
  sami-whiteboard --> sami-textarea
  sami-whiteboard --> sami-button
  sami-whiteboard --> sami-icon
  sami-whiteboard --> sami-popover
  sami-whiteboard --> sami-menu-item
  sami-whiteboard --> sami-text-field
  sami-whiteboard --> sami-select
  sami-modal --> sami-icon
  sami-modal --> sami-button
  sami-button --> sami-icon
  sami-textarea --> sami-icon
  sami-menu-item --> sami-icon
  sami-text-field --> sami-icon
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  style sami-whiteboard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
