# sami-toggle-button



<!-- Auto Generated Below -->


## Overview

Botón de dos estados (`aria-pressed`): negrita, favorito, «mostrar detalles».
Con `target` además alterna una clase o un atributo de otro elemento, sin
escribir JavaScript (equivale al «toggler»):

  <sami-toggle-button label="Modo compacto" target="#tabla" value="is-compact"></sami-toggle-button>
  <sami-toggle-button label="Ver filtros" target="#filtros" attribute="hidden" pressed></sami-toggle-button>

Con `attribute="hidden"` el estado se invierte: pulsado = visible.

## Properties

| Property       | Attribute       | Description                                                                                                 | Type           | Default     |
| -------------- | --------------- | ----------------------------------------------------------------------------------------------------------- | -------------- | ----------- |
| `attribute`    | `attribute`     | Atributo que se alterna en el destino: `class` (por defecto) u otro (`hidden`, `open`, `data-*`, `aria-*`). | `string`       | `'class'`   |
| `disabled`     | `disabled`      | Deshabilitado.                                                                                              | `boolean`      | `false`     |
| `icon`         | `icon`          | Icono.                                                                                                      | `string`       | `undefined` |
| `iconOnly`     | `icon-only`     | Solo icono (`label` queda como nombre accesible).                                                           | `boolean`      | `false`     |
| `iconPressed`  | `icon-pressed`  | Icono cuando está pulsado (p. ej. `star` → `star-filled`).                                                  | `string`       | `undefined` |
| `label`        | `label`         | Texto (y nombre accesible).                                                                                 | `string`       | `''`        |
| `labelPressed` | `label-pressed` | Texto cuando está pulsado (opcional; el nombre accesible no cambia).                                        | `string`       | `undefined` |
| `pressed`      | `pressed`       | Estado.                                                                                                     | `boolean`      | `false`     |
| `size`         | `size`          | Tamaño.                                                                                                     | `"md" \| "sm"` | `'md'`      |
| `target`       | `target`        | Selector del elemento que se modifica al alternar.                                                          | `string`       | `undefined` |
| `value`        | `value`         | Valor: la clase que se alterna, o el valor del atributo (vacío = atributo booleano).                        | `string`       | `''`        |


## Events

| Event        | Description                         | Type                   |
| ------------ | ----------------------------------- | ---------------------- |
| `samiChange` | Cambio de estado; detalle: pulsado. | `CustomEvent<boolean>` |


## Dependencies

### Depends on

- [sami-icon](../icon)

### Graph
```mermaid
graph TD;
  sami-toggle-button --> sami-icon
  style sami-toggle-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
