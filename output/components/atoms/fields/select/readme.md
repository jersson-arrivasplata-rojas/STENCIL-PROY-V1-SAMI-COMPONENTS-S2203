# sami-select



<!-- Auto Generated Below -->


## Overview

Selector de una opción con lista propia (mismo estilo en todos los navegadores y temas).
Sigue el patrón «combobox de solo selección» de WAI-ARIA:
↓ ↑ Enter o Espacio abren; dentro, ↑ ↓ Inicio Fin Re Pág Av Pág recorren,
Enter o Espacio eligen, Esc cierra sin cambiar y escribir salta a la opción que empieza así.
Con `native` usa el <select> del sistema (útil en formularios muy largos en móvil).
Con `interface="action-sheet"` las opciones salen en una hoja de acciones desde abajo (apps móviles).

## Properties

| Property        | Attribute        | Description                                                                                | Type                                   | Default     |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------ | -------------------------------------- | ----------- |
| `disabled`      | `disabled`       | Deshabilitado.                                                                             | `boolean`                              | `false`     |
| `error`         | `error`          | Error.                                                                                     | `string`                               | `undefined` |
| `hideLabel`     | `hide-label`     | Oculta la etiqueta visualmente.                                                            | `boolean`                              | `false`     |
| `hint`          | `hint`           | Texto de ayuda.                                                                            | `string`                               | `undefined` |
| `interface`     | `interface`      | Cómo se muestran las opciones: lista bajo el campo o hoja de acciones desde abajo (móvil). | `"action-sheet" \| "list"`             | `'list'`    |
| `label`         | `label`          | Etiqueta visible.                                                                          | `string`                               | `undefined` |
| `labelPosition` | `label-position` | Disposición de la etiqueta: arriba o a la izquierda (barras de filtros).                   | `"inline" \| "top"`                    | `'top'`     |
| `name`          | `name`           | name para formularios.                                                                     | `string`                               | `undefined` |
| `native`        | `native`         | Usa el <select> nativo del sistema en lugar de la lista propia.                            | `boolean`                              | `false`     |
| `options`       | `options`        | Opciones: array o JSON. Acepta strings o {value,label,disabled,description,icon}.          | `(string \| SelectOption)[] \| string` | `[]`        |
| `placeholder`   | `placeholder`    | Opción vacía inicial (p. ej. "Todos los planes").                                          | `string`                               | `undefined` |
| `size`          | `size`           | Tamaño.                                                                                    | `"md" \| "sm"`                         | `'md'`      |
| `value`         | `value`          | Valor seleccionado.                                                                        | `string`                               | `''`        |


## Events

| Event        | Description                       | Type                  |
| ------------ | --------------------------------- | --------------------- |
| `samiChange` | Se emite al cambiar la selección. | `CustomEvent<string>` |


## Methods

### `setFocus() => Promise<void>`

Lleva el foco al control.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [sami-event-form](../../../organims/event-form)
 - [sami-file-converter](../../../organims/file-converter)
 - [sami-theme-editor](../../../organims/theme-editor)
 - [sami-whiteboard](../../../organims/whiteboard)

### Depends on

- [sami-icon](../../icon)
- [sami-action-sheet](../../../mobile/action-sheet)

### Graph
```mermaid
graph TD;
  sami-select --> sami-icon
  sami-select --> sami-action-sheet
  sami-action-sheet --> sami-icon
  sami-event-form --> sami-select
  sami-file-converter --> sami-select
  sami-theme-editor --> sami-select
  sami-whiteboard --> sami-select
  style sami-select fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
