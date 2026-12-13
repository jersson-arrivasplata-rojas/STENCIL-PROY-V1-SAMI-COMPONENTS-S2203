# sami-modal



<!-- Auto Generated Below -->


## Overview

Diálogo modal sobre <dialog> nativo: foco atrapado, Esc, capa superior y
devolución del foco al cerrar. Úsalo solo cuando la tarea necesite foco
protegido (crear, programar, compartir); lo demás va en línea.

## Properties

| Property          | Attribute          | Description                                                                                                                                                                                             | Type                                                                                                                                                                                                                                                                                                                                                                                                                                      | Default     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `description`     | `description`      | Descripción bajo el título.                                                                                                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                  | `undefined` |
| `fullscreenBelow` | `fullscreen-below` | Pantalla completa solo por debajo de este ancho (sm 640, md 768, lg 1024).                                                                                                                              | `"lg" \| "md" \| "sm"`                                                                                                                                                                                                                                                                                                                                                                                                                    | `undefined` |
| `heading`         | `heading`          | Título del diálogo (nombre accesible).                                                                                                                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                  | `''`        |
| `hideClose`       | `hide-close`       | Oculta la X (el diálogo debe ofrecer otra forma de cerrar en el pie).                                                                                                                                   | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                 | `false`     |
| `icon`            | `icon`             | Icono junto al título.                                                                                                                                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                  | `undefined` |
| `open`            | `open`             | Abierto/cerrado.                                                                                                                                                                                        | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                 | `false`     |
| `persistent`      | `persistent`       | Si true, el clic en el fondo no cierra (formularios largos con cambios); el diálogo «rebota» para indicarlo.                                                                                            | `boolean`                                                                                                                                                                                                                                                                                                                                                                                                                                 | `false`     |
| `size`            | `size`             | Ancho: sm 420px, md 560px, lg 760px, xl 1040px, 2xl 1320px o pantalla completa.                                                                                                                         | `"2xl" \| "fullscreen" \| "lg" \| "md" \| "sm" \| "xl"`                                                                                                                                                                                                                                                                                                                                                                                   | `'md'`      |
| `tone`            | `tone`             | `danger` o `critical` para confirmar acciones destructivas: icono de aviso y `role="alertdialog"`. Acepta también los estados de `utils/status` (`forbidden`, `expired`, `maintenance`…), con su icono. | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "default" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'default'` |


## Events

| Event              | Description                                                                                                                                         | Type                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `samiClose`        | Se emite al cerrar (Esc, fondo, botón X o close()).                                                                                                 | `CustomEvent<void>`                                     |
| `samiOpen`         | Se emite al abrir.                                                                                                                                  | `CustomEvent<void>`                                     |
| `samiRequestClose` | Antes de cerrar por Esc, fondo o X; detalle: el motivo. Cancelable: con `preventDefault()` el diálogo sigue abierto (p. ej. «¿Descartar cambios?»). | `CustomEvent<"backdrop" \| "close-button" \| "escape">` |


## Methods

### `close() => Promise<void>`

Cierra el diálogo.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Abre el diálogo.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                           |
| ---------- | ------------------------------------- |
|            | Cuerpo del diálogo.                   |
| `"footer"` | Acciones (la principal a la derecha). |


## Dependencies

### Used by

 - [sami-amenities](../amenities)
 - [sami-comments](../../organims/comments)
 - [sami-whiteboard](../../organims/whiteboard)

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-modal --> sami-icon
  sami-modal --> sami-button
  sami-button --> sami-icon
  sami-amenities --> sami-modal
  sami-comments --> sami-modal
  sami-whiteboard --> sami-modal
  style sami-modal fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
