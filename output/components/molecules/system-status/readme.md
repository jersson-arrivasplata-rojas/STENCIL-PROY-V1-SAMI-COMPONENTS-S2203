# sami-system-status



<!-- Auto Generated Below -->


## Overview

Estado del equipo de un vistazo: hora del sistema, zona horaria, idioma,
conexión, pantalla, tema claro u oscuro, batería, dispositivo y navegador. Se
actualiza solo (cada segundo la hora; el resto cuando cambia).

## Properties

| Property | Attribute | Description                                                                                                                                                                                                          | Type      | Default                                                             |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------- |
| `hour12` | `hour12`  | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma.                                                                                                                                              | `boolean` | `undefined`                                                         |
| `items`  | `items`   | Datos que se muestran, en orden y separados por coma: `time`, `date`, `zone`, `language`, `connection`, `screen`, `scheme`, `battery`, `device`, `browser`. La batería solo aparece si el navegador la da a conocer. | `string`  | `'time,date,zone,language,connection,screen,scheme,battery,device'` |
| `label`  | `label`   | Título.                                                                                                                                                                                                              | `string`  | `undefined`                                                         |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-system-status --> sami-icon
  style sami-system-status fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
