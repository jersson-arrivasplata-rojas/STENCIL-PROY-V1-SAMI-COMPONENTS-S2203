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



### `exportHtml(ids?: string[]) => Promise<string>`

Página HTML autónoma con el dibujo (SVG en línea): se abre en cualquier navegador.

#### Returns

Type: `Promise<string>`



### `exportPdf(ids?: string[]) => Promise<Blob>`

Dibujo en PDF (A4, en vertical u horizontal según su forma), listo para imprimir.

#### Returns

Type: `Promise<Blob>`



### `exportPng(scale?: number, ids?: string[]) => Promise<Blob>`

Dibujo en PNG (o solo `ids`, como en `exportSvg`).

#### Returns

Type: `Promise<Blob>`



### `exportSvg(ids?: string[]) => Promise<string>`

Dibujo en SVG (con los colores del tema ya resueltos). Con `ids`, solo esos
elementos, lo que hay dentro de los marcos elegidos y los conectores entre ellos.

#### Returns

Type: `Promise<string>`



### `getElements() => Promise<WbElement[]>`

Elementos actuales.

#### Returns

Type: `Promise<WbElement[]>`



### `insertTemplate(kind: WbTemplate) => Promise<void>`

Inserta una plantilla en el centro de la vista.

#### Returns

Type: `Promise<void>`



### `setElements(elements: WbElement[]) => Promise<void>`

Sustituye el dibujo (se puede deshacer).

#### Returns

Type: `Promise<void>`



### `zoomToFit(animate?: boolean, onlySelection?: boolean) => Promise<void>`

Encaja todo el dibujo (o la selección) en la vista.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-modal](../../molecules/modal)
- [sami-popover](../../molecules/popover)
- [sami-menu-item](../../molecules/menu-item)
- [sami-text-field](../../atoms/fields/text-field)
- [sami-button](../../atoms/button)
- [sami-select](../../atoms/fields/select)

### Graph
```mermaid
graph TD;
  sami-whiteboard --> sami-icon
  sami-whiteboard --> sami-modal
  sami-whiteboard --> sami-popover
  sami-whiteboard --> sami-menu-item
  sami-whiteboard --> sami-text-field
  sami-whiteboard --> sami-button
  sami-whiteboard --> sami-select
  sami-modal --> sami-icon
  sami-modal --> sami-button
  sami-button --> sami-icon
  sami-menu-item --> sami-icon
  sami-text-field --> sami-icon
  sami-select --> sami-icon
  style sami-whiteboard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
