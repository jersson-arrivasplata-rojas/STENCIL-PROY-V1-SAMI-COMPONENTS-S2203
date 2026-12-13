# sami-world-clock



<!-- Auto Generated Below -->


## Overview

La hora en varias ciudades a la vez: hora, si es de día o de noche, si allí ya es
mañana (o aún ayer) y la diferencia con la hora local. Útil para equipos repartidos,
soporte en varios países o viajes.

## Properties

| Property    | Attribute    | Description                                                                                                                                                       | Type                                     | Default                                         |
| ----------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------- |
| `at`        | `at`         | Hora fija (ISO o milisegundos), para capturas y pruebas.                                                                                                          | `number \| string`                       | `undefined`                                     |
| `hour12`    | `hour12`     | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma.                                                                                           | `boolean`                                | `undefined`                                     |
| `label`     | `label`      | Título.                                                                                                                                                           | `string`                                 | `undefined`                                     |
| `seconds`   | `seconds`    | Muestra los segundos.                                                                                                                                             | `boolean`                                | `false`                                         |
| `showLocal` | `show-local` | Incluye primero la zona del sistema («Aquí»).                                                                                                                     | `boolean`                                | `true`                                          |
| `zones`     | `zones`      | Zonas: «America/Lima\|Lima, Europe/Madrid\|Madrid» (zona y nombre opcional) o JSON (`["Asia/Tokyo"]`, `[{ "zone": "Asia/Tokyo", "label": "Oficina de Tokio" }]`). | `(string \| WorldClockZone)[] \| string` | `'Europe/Madrid, America/New_York, Asia/Tokyo'` |


## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)

### Graph
```mermaid
graph TD;
  sami-world-clock --> sami-icon
  style sami-world-clock fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
