# sami-curriculum



<!-- Auto Generated Below -->


## Overview

Temario de un curso: módulos plegables con sus clases (vídeo, lectura,
cuestionario, proyecto, en vivo), duración, clases completadas, la actual
(«Viendo ahora»), bloqueadas y de muestra. Arriba, totales y progreso;
«Expandir todo» abre o cierra todos los módulos.

## Properties

| Property      | Attribute      | Description                                                                        | Type                           | Default     |
| ------------- | -------------- | ---------------------------------------------------------------------------------- | ------------------------------ | ----------- |
| `current`     | `current`      | Clase actual (si no, la que tenga `status: 'current'`).                            | `string`                       | `undefined` |
| `expanded`    | `expanded`     | Abre todos los módulos al cargar (si no, solo el de la clase actual o el primero). | `boolean`                      | `false`     |
| `heading`     | `heading`      | Título.                                                                            | `string`                       | `undefined` |
| `modules`     | `modules`      | Módulos (array o JSON).                                                            | `CurriculumModule[] \| string` | `[]`        |
| `showSummary` | `show-summary` | Muestra totales y progreso.                                                        | `boolean`                      | `true`      |


## Events

| Event        | Description                     | Type                                                         |
| ------------ | ------------------------------- | ------------------------------------------------------------ |
| `samiLocked` | Al pulsar una clase bloqueada.  | `CustomEvent<{ lesson: Lesson; module: CurriculumModule; }>` |
| `samiSelect` | Al elegir una clase disponible. | `CustomEvent<{ lesson: Lesson; module: CurriculumModule; }>` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-curriculum --> sami-icon
  style sami-curriculum fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
