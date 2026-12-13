# sami-stopwatch



<!-- Auto Generated Below -->


## Overview

Cronómetro (cuenta hacia arriba, con vueltas) o temporizador (cuenta atrás desde
`duration`, con tiempos rápidos). Sigue contando bien aunque la pestaña quede en
segundo plano: mide con la hora del sistema, no sumando intervalos.

Anuncia a los lectores de pantalla cuando empieza, se pausa, marca una vuelta o
termina (no cada segundo).

## Properties

| Property   | Attribute  | Description                                                                             | Type                     | Default             |
| ---------- | ---------- | --------------------------------------------------------------------------------------- | ------------------------ | ------------------- |
| `duration` | `duration` | Temporizador: duración en segundos.                                                     | `number`                 | `300`               |
| `label`    | `label`    | Título.                                                                                 | `string`                 | `undefined`         |
| `laps`     | `laps`     | Cronómetro: permite marcar vueltas.                                                     | `boolean`                | `true`              |
| `mode`     | `mode`     | Cronómetro o temporizador.                                                              | `"stopwatch" \| "timer"` | `'stopwatch'`       |
| `presets`  | `presets`  | Temporizador: tiempos rápidos, en segundos y separados por coma. Vacío para ocultarlos. | `string`                 | `'60,300,600,1500'` |
| `tenths`   | `tenths`   | Muestra las décimas de segundo.                                                         | `boolean`                | `true`              |


## Events

| Event       | Description                     | Type                                |
| ----------- | ------------------------------- | ----------------------------------- |
| `samiEnd`   | Temporizador: al llegar a cero. | `CustomEvent<void>`                 |
| `samiLap`   | Al marcar una vuelta.           | `CustomEvent<StopwatchLap>`         |
| `samiPause` | Al pausar.                      | `CustomEvent<{ elapsed: number; }>` |
| `samiReset` | Al volver a cero.               | `CustomEvent<void>`                 |
| `samiStart` | Al empezar o seguir.            | `CustomEvent<{ elapsed: number; }>` |


## Methods

### `lap() => Promise<void>`

Cronómetro: marca una vuelta.

#### Returns

Type: `Promise<void>`



### `pause() => Promise<void>`

Pausa.

#### Returns

Type: `Promise<void>`



### `reset() => Promise<void>`

Vuelve a cero (y borra las vueltas).

#### Returns

Type: `Promise<void>`



### `start() => Promise<void>`

Empieza o sigue.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [sami-icon](../../atoms/icon)
- [sami-button](../../atoms/button)

### Graph
```mermaid
graph TD;
  sami-stopwatch --> sami-icon
  sami-stopwatch --> sami-button
  sami-button --> sami-icon
  style sami-stopwatch fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
