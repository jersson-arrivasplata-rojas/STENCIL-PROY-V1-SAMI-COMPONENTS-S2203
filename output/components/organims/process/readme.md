# sami-process



<!-- Auto Generated Below -->


## Overview

Proceso de trabajo o trayectoria. `steps`: pasos numerados en rejilla
(«1. Diagnóstico · 2. Propuesta · 3. Ejecución»). `timeline`: línea vertical
con fechas (experiencia profesional, historia de la empresa, hitos).
`milestones`: línea horizontal con un punto por hito (trayectoria por años,
etapas de un trámite); en un espacio estrecho pasa a vertical.
`flow`: nodos en fila unidos por flechas (flujo de un pago, de una reserva,
de un proceso de negocio), con icono o ilustración, número opcional
(`numbered`), insignia y nodo destacado; en un espacio estrecho se apilan.
Es una lista ordenada: los lectores de pantalla anuncian «paso n de N».
Para el progreso de un formulario usa sami-stepper; para actividad
con fechas relativas, sami-timeline.

## Usage

### Html

```html
<!-- Pasos numerados -->
<sami-process items='[
  {"title":"Diagnóstico","description":"Revisamos tu caso y objetivos.","meta":"Semana 1"},
  {"title":"Propuesta","description":"Alcance, plazos y costo cerrado."},
  {"title":"Ejecución","description":"Entregas cada dos semanas."}
]'></sami-process>

<!-- Trayectoria / experiencia -->
<sami-process variant="timeline" label="Experiencia" items='[
  {"meta":"2022 – hoy","title":"Líder técnico","subtitle":"Norte Labs S.A.C.","tags":["Stencil","Angular"]},
  {"meta":"2018 – 2022","title":"Desarrollador frontend","subtitle":"Norte Retail","items":["Sistema de diseño","Accesibilidad AA"]}
]'></sami-process>
```

- Tokens: `--sami-process-marker` (tamaño del número), `--sami-process-min` (ancho mínimo de cada paso).



## Properties

| Property    | Attribute   | Description                                                                                 | Type                                              | Default     |
| ----------- | ----------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `connector` | `connector` | En `flow`, unión entre nodos: flecha o chevrón.                                             | `"arrow" \| "chevron"`                            | `'arrow'`   |
| `items`     | `items`     | Pasos: array o JSON `[{ "title": "Diagnóstico", "description": "…", "meta": "Semana 1" }]`. | `ProcessStep[] \| string`                         | `[]`        |
| `label`     | `label`     | Nombre accesible de la lista.                                                               | `string`                                          | `undefined` |
| `level`     | `level`     | Nivel de los títulos de cada paso.                                                          | `3 \| 4`                                          | `3`         |
| `numbered`  | `numbered`  | En `flow`, numera los nodos.                                                                | `boolean`                                         | `false`     |
| `variant`   | `variant`   | Disposición.                                                                                | `"flow" \| "milestones" \| "steps" \| "timeline"` | `'steps'`   |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-process --> sami-icon
  style sami-process fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
