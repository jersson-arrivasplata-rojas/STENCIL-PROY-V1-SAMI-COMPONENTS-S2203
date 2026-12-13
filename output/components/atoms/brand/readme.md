# sami-brand



<!-- Auto Generated Below -->


## Overview

Marca de la aplicación: logotipo, nombre y una segunda línea (espacio de
trabajo, plan). Va en la barra lateral de `sami-app-shell`, en `.sami-sidebar`
o en cualquier cabecera; dentro de la barra lateral toma sus colores.

## Properties

| Property            | Attribute     | Description                                                                                               | Type                 | Default     |
| ------------------- | ------------- | --------------------------------------------------------------------------------------------------------- | -------------------- | ----------- |
| `description`       | `description` | Segunda línea: espacio de trabajo, plan, entorno…                                                         | `string`             | `undefined` |
| `href`              | `href`        | Enlace (normalmente a la página de inicio).                                                               | `string`             | `undefined` |
| `label`             | `label`       | Nombre accesible del enlace, si debe decir algo más que el nombre (p. ej. «SAMI Suite, inicio»).          | `string`             | `undefined` |
| `layout`            | `layout`      | En fila (logo y nombre al lado) o apilada (logo encima, centrada: presentación de marca, acceso, splash). | `"row" \| "stacked"` | `'row'`     |
| `name` _(required)_ | `name`        | Nombre de la aplicación o la empresa.                                                                     | `string`             | `undefined` |


## Slots

| Slot     | Description                                                             |
| -------- | ----------------------------------------------------------------------- |
| `"logo"` | Logotipo (SVG o imagen de unos 32 px). Sin él se dibujan las iniciales. |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
