<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-page-loader>` — Carga de la página

**Page loader** · *Carregamento da página* · Categoría: Avisos y estados · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-page-loader.html

Carga de la página: se ve desde el primer pintado y se apaga sola cuando la página terminó
de cargar (evento `load`). Ponlo como primer hijo de `<body>`.
- Antes de que llegue JavaScript ya se ve: su aspecto está en sami.css (no espera al componente).
  Si JavaScript fallara, sami.css lo quita a los 12 s para no bloquear la página.
- `variant="overlay"` (por defecto): cubre la página con el indicador y un mensaje, y evita ver
  los componentes a medio pintar. `variant="bar"`: una barra fina arriba que no tapa nada.
- `wait-for="sami-app-shell, sami-chart"`: además espera a que esos componentes estén listos.
- En apps de una página: `show()` al cambiar de ruta y `hide()` al terminar.
- Mientras carga, `<html>` lleva `aria-busy="true"` y el mensaje se anuncia (role="status").
- `contained`: cubre solo su contenedor (un panel que recarga datos, una vista previa) en lugar
  de toda la página. No se apaga solo al cargar la página: lo manejas con `open`, `show()` y
  `hide()`, y `aria-busy` va en el contenedor.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `contained` | `contained` | `boolean` | `false` | Cubre solo su contenedor en lugar de toda la página; se maneja con `open`, `show()` y `hide()`. |
| `logo` | `logo` | `string` | — | Logo sobre el indicador (solo `overlay`). |
| `message` | `message` | `string` | — | Mensaje (visible en `overlay`; en `bar`, solo para lectores de pantalla). Por defecto «Cargando…». |
| `min-duration` | `minDuration` | `number` | `0` | Tiempo mínimo visible en ms, para que no parpadee en cargas muy rápidas. |
| `open` | `open` | `boolean` | `true` | Visible. Empieza visible y pasa a false al cargar la página. |
| `timeout` | `timeout` | `number` | `10000` | Tiempo máximo en ms: pasado este tiempo se quita aunque algo siga cargando. |
| `variant` | `variant` | `"bar" \| "overlay"` | `'overlay'` | Forma: pantalla completa con indicador o barra fina arriba. |
| `wait-for` | `waitFor` | `string` | — | Selectores de componentes que también hay que esperar (separados por comas). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiLoaded` | `void` | Se emite al quitarse. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-page-loader')`.

| Método | Firma | Descripción |
|---|---|---|
| `hide` | `hide() => Promise<void>` | Lo quita (respeta `min-duration`). |
| `show` | `show() => Promise<void>` | Lo vuelve a mostrar (p. ej. al cambiar de ruta en una app de una página). |
