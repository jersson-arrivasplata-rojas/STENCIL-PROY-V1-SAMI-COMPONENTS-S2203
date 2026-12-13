<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-refresher>` — Deslizar para actualizar

**Pull to refresh** · *Puxar para atualizar* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-refresher.html

Deslizar para actualizar (pull to refresh). Envuelve el contenido de una lista:
al tirar hacia abajo estando arriba del todo aparece el indicador y, al soltar
pasado el umbral, emite `samiRefresh`. Llama a `detail.complete()` (o al método
`complete()`) cuando lleguen los datos. Funciona con el dedo y con el ratón.

Sin gestos (teclado o lector de pantalla), ofrece la misma acción con el método
`refresh()`: pon un botón «Actualizar» en la barra.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | Desactiva el gesto. |
| `pull-text` | `pullText` | `string` | — | Texto mientras se tira. |
| `refreshing-text` | `refreshingText` | `string` | — | Texto mientras se actualiza. |
| `release-text` | `releaseText` | `string` | — | Texto cuando ya se puede soltar. |
| `threshold` | `threshold` | `number` | `72` | Distancia (px) que hay que tirar para actualizar. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiPull` | `{ progress: number; }` | Avance del gesto, de 0 a 1 (para animaciones propias). |
| `samiRefresh` | `RefreshDetail` | Se emite al soltar pasado el umbral (o con `refresh()`). Llama a `detail.complete()` al terminar. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-refresher')`.

| Método | Firma | Descripción |
|---|---|---|
| `complete` | `complete() => Promise<void>` | Termina la actualización y oculta el indicador. |
| `refresh` | `refresh() => Promise<void>` | Actualiza sin gesto (botón «Actualizar», teclado). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | El contenido que se actualiza (lista, tarjetas…). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `RefreshDetail`

```ts
export interface RefreshDetail {
  /** Llámala cuando terminen de llegar los datos: oculta el indicador. */
  complete: () => void;
}
```

## Usa por dentro

`sami-spinner`, `sami-icon`
