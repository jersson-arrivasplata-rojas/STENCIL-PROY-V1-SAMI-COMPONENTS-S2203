<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-infinite-scroll>` — Scroll infinito

**Infinite scroll** · *Rolagem infinita* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-infinite-scroll.html

Scroll infinito: ponlo al final de una lista. Cuando queda a `threshold` del borde
visible emite `samiInfinite`; añade la página nueva y llama a `detail.complete()`.
Con `disabled` deja de pedir (no hay más datos) y muestra `end-text` si lo tiene.

Accesible: siempre ofrece un botón «Cargar más», visible al recibir el foco o si el
navegador no tiene IntersectionObserver, para teclado y lectores de pantalla.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `disabled` | `disabled` | `boolean` | `false` | No pide más (se acabaron los datos o hubo un error). |
| `end-text` | `endText` | `string` | — | Texto al final, con `disabled` (por ejemplo «No hay más mensajes»). |
| `loading-text` | `loadingText` | `string` | — | Texto mientras carga. |
| `threshold` | `threshold` | `string` | `'200px'` | Distancia al borde visible a la que se pide la página siguiente (CSS: `200px`, `15%`…). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiInfinite` | `InfiniteDetail` | Se emite al acercarse al final. Llama a `detail.complete()` cuando la página nueva esté añadida. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-infinite-scroll')`.

| Método | Firma | Descripción |
|---|---|---|
| `complete` | `complete() => Promise<void>` | Termina la carga en curso; si el final sigue a la vista, pide la siguiente. |
| `loadMore` | `loadMore() => Promise<void>` | Pide la página siguiente sin esperar al scroll. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `InfiniteDetail`

```ts
export interface InfiniteDetail {
  /** Llámala cuando la página nueva ya esté en la lista. */
  complete: () => void;
}
```

## Usa por dentro

`sami-spinner`
