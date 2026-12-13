<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-stopwatch>` — Cronómetro

**Stopwatch** · *Cronômetro* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-stopwatch.html

Cronómetro (cuenta hacia arriba, con vueltas) o temporizador (cuenta atrás desde
`duration`, con tiempos rápidos). Sigue contando bien aunque la pestaña quede en
segundo plano: mide con la hora del sistema, no sumando intervalos.

Anuncia a los lectores de pantalla cuando empieza, se pausa, marca una vuelta o
termina (no cada segundo).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `duration` | `duration` | `number` | `300` | Temporizador: duración en segundos. |
| `label` | `label` | `string` | — | Título. |
| `laps` | `laps` | `boolean` | `true` | Cronómetro: permite marcar vueltas. |
| `mode` | `mode` | `"stopwatch" \| "timer"` | `'stopwatch'` | Cronómetro o temporizador. |
| `presets` | `presets` | `string` | `'60,300,600,1500'` | Temporizador: tiempos rápidos, en segundos y separados por coma. Vacío para ocultarlos. |
| `tenths` | `tenths` | `boolean` | `true` | Muestra las décimas de segundo. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiEnd` | `void` | Temporizador: al llegar a cero. |
| `samiLap` | `StopwatchLap` | Al marcar una vuelta. |
| `samiPause` | `{ elapsed: number; }` | Al pausar. |
| `samiReset` | `void` | Al volver a cero. |
| `samiStart` | `{ elapsed: number; }` | Al empezar o seguir. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-stopwatch')`.

| Método | Firma | Descripción |
|---|---|---|
| `lap` | `lap() => Promise<void>` | Cronómetro: marca una vuelta. |
| `pause` | `pause() => Promise<void>` | Pausa. |
| `reset` | `reset() => Promise<void>` | Vuelve a cero (y borra las vueltas). |
| `start` | `start() => Promise<void>` | Empieza o sigue. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `StopwatchLap`

```ts
export interface StopwatchLap {
  /** Número de vuelta (1, 2…). */
  n: number;
  /** Duración de la vuelta, en ms. */
  lap: number;
  /** Tiempo total al marcarla, en ms. */
  total: number;
}
```

## Usa por dentro

`sami-icon`, `sami-button`
