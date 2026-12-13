<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-whiteboard>` — Pizarra

**Whiteboard** · *Quadro branco* · Categoría: Colaboración · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-whiteboard.html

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

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `filename` | `filename` | `string` | `'pizarra'` | Nombre del archivo al exportar. |
| `grid` | `grid` | `boolean` | `true` | Muestra la cuadrícula de puntos. |
| `height` | `height` | `string` | `'560px'` | Alto del área de dibujo. |
| `label` | `label` | `string` | — | Nombre accesible. |
| `minimap` | `minimap` | `boolean` | `true` | Muestra el minimapa. |
| `readonly` | `readonly` | `boolean` | `false` | Solo ver (desplazar, acercar y puntero láser). |
| `snap` | `snap` | `boolean` | `true` | Ajusta a la cuadrícula y a las guías al mover. |
| `storage-key` | `storageKey` | `string` | — | Guarda y recupera el dibujo en `localStorage`. |
| `value` | `value` | `WbElement[] \| string` | `[]` | Elementos iniciales (array o JSON). |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ elements: WbElement[]; }` | Al cambiar el dibujo. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-whiteboard')`.

| Método | Firma | Descripción |
|---|---|---|
| `clear` | `clear() => Promise<void>` | Borra todo (se puede deshacer). |
| `exportDrawio` | `exportDrawio(ids?: string[]) => Promise<string>` | Archivo de draw.io / diagrams.net (`.drawio`, XML sin comprimir) con la pizarra o solo `ids`: figuras, textos, notas, marcos, imágenes, iconos y flechas enganchadas. |
| `exportHtml` | `exportHtml(ids?: string[]) => Promise<string>` | Página HTML autónoma con el dibujo (SVG en línea): se abre en cualquier navegador. |
| `exportMermaid` | `exportMermaid(ids?: string[]) => Promise<string>` | Diagrama de flujo Mermaid con las figuras y las flechas que las unen. |
| `exportPdf` | `exportPdf(ids?: string[]) => Promise<Blob>` | Dibujo en PDF (A4, en vertical u horizontal según su forma), listo para imprimir. |
| `exportPng` | `exportPng(scale?: number, ids?: string[], state?: boolean) => Promise<Blob>` | Dibujo en PNG (o solo `ids`, como en `exportSvg`). Con `state` (por defecto) lleva la pizarra dentro del archivo: al abrirlo aquí se recupera tal cual. |
| `exportSvg` | `exportSvg(ids?: string[], state?: boolean) => Promise<string>` | Dibujo en SVG (con los colores del tema ya resueltos). Con `ids`, solo esos elementos, lo que hay dentro de los marcos elegidos y los conectores entre ellos. Con `state` (por defecto) lleva dentro la pizarra: al abrirlo aquí se sigue editando. |
| `getElements` | `getElements() => Promise<WbElement[]>` | Elementos actuales. |
| `importFile` | `importFile(file: File, at?: { x: number; y: number; }) => Promise<number>` | Abre o importa un archivo. Una pizarra de SAMI (JSON, o un PNG o SVG exportado desde aquí) sustituye a la actual; draw.io, Excalidraw y Mermaid se añaden en el centro de la vista; otras imágenes se insertan. Devuelve cuántos elementos entraron. |
| `importText` | `importText(text: string, rethrow?: boolean) => Promise<number>` | Importa texto: Mermaid (diagramas de flujo y de estados, también dentro de un bloque \`\`\`mermaid), XML de draw.io, JSON de Excalidraw o una pizarra de SAMI. |
| `insertTemplate` | `insertTemplate(kind: WbTemplate) => Promise<void>` | Inserta una plantilla en el centro de la vista. |
| `setElements` | `setElements(elements: WbElement[]) => Promise<void>` | Sustituye el dibujo (se puede deshacer). |
| `zoomToFit` | `zoomToFit(animate?: boolean, onlySelection?: boolean) => Promise<void>` | Encaja todo el dibujo (o la selección) en la vista. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `WbElement`

```ts
export interface WbElement {
  id: string;
  type: WbType;
  /** Posición (en líneas y flechas, el punto inicial). */
  x: number;
  y: number;
  /** Tamaño (en líneas y flechas, el desplazamiento hasta el punto final; puede ser negativo). */
  w: number;
  h: number;
  /** Trazo a mano: puntos absolutos [x0, y0, x1, y1…]. */
  points?: number[];
  /** Color del trazo (clave de la paleta o color CSS). */
  stroke: string;
  /** Relleno (clave de la paleta, color CSS o `none`). */
  fill: string;
  /** Grosor del trazo. */
  width: number;
  /** Texto (en marcos, el título; en conectores, la etiqueta). */
  text?: string;
  fontSize?: number;
  font?: WbFont;
  align?: WbTextAlign;
  /** Tipo de línea. */
  dash?: WbDash;
  /** 0 a 1. */
  opacity?: number;
  /** Rectángulos: esquinas rectas o redondeadas (por defecto). */
  corners?: 'round' | 'sharp';
  /** Conectores: id del elemento enganchado en cada extremo. */
  start?: string;
  end?: string;
  /**
   * Conectores: punto fijo donde se engancha cada extremo (posición relativa 0–1 en
   * la caja de la figura). Sin él, el extremo es «flotante» y busca el lado más cercano.
   */
  startAt?: [number, number];
  endAt?: [number, number];
  /**
   * Conectores: lado de la figura por el que sale y por el que entra cada extremo
   * enganchado (se calcula solo). En ángulo, la línea sale y entra en perpendicular a él.
   */
  startSide?: WbSide;
  endSide?: WbSide;
  /** Conectores: curvatura (desplazamiento del centro en px; se arrastra desde el centro). En ángulo, desplaza el tramo central. */
  bend?: number;
  route?: WbRoute;
  headStart?: WbHead;
  headEnd?: WbHead;
  /** Elementos con el mismo grupo se eligen y mueven juntos. */
  groupId?: string;
  /** No se mueve, no cambia de tamaño y no se borra. */
  locked?: boolean;
  /** Imágenes: dirección (data URL o URL). */
  src?: string;
  /** Iconos: nombre de un icono de SAMI (relleno = fondo del icono, trazo = color del dibujo). */
  icon?: string;
}
```

### `WbTemplate`

```ts
export type WbTemplate = 'flow' | 'retro' | 'kanban' | 'swot' | 'mindmap';
```

## Usa por dentro

`sami-modal`, `sami-textarea`, `sami-button`, `sami-icon`, `sami-popover`, `sami-menu-item`, `sami-text-field`, `sami-select`
