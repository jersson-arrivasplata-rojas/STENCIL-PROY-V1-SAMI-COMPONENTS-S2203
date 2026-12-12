# Microfrontends y eventos

Los componentes SAMI son Custom Elements estándar. Por eso varias apps pueden compartir una página y los mismos componentes, cada una con su framework: un shell en HTML, un catálogo en React y un carrito en Angular, por ejemplo. Esta guía explica cómo comunicarlas.

## Reglas para convivir

1. **Carga SAMI una sola vez.** Lo carga el shell: `sami.css`, más `sami.esm.js` o `defineCustomElements()`. Un nombre de etiqueta solo se puede registrar una vez por página. Si dos apps cargan SAMI, la segunda reutiliza las etiquetas ya registradas, pero entonces todas deben usar la misma versión.
2. **El idioma y el tema son de la página.** Están en `<html lang>` y `data-theme`. `setLocale('en')` o `sami-language-switcher` cambian el idioma de todas las apps a la vez.
3. **Los eventos de los componentes suben** (`bubbles`). Escúchalos en el contenedor de cada app, no en `document`, si dos apps usan el mismo componente.
4. **Usa temas con prefijo**, por ejemplo `carrito:agregar`, `sesion:usuario` o `ui:idioma`.

## `createBus()`

```js
import { createBus } from '@jersson-arrivasplata-rojas/sami';

const bus = createBus('norte', { source: 'catalogo', crossTab: true });

bus.emit('carrito:agregar', { sku: 'NOR-0042', cantidad: 1 });

const off = bus.on('carrito:agregar', (item, meta) => {
  console.log(meta.source, item); // 'catalogo', { sku, cantidad }
}, { replay: true });

bus.last('sesion:usuario'); // último valor emitido de ese tema
off();                      // dejar de escuchar
bus.destroy();              // al desmontar la app
```

| Canal | Cómo viaja | Cuándo usarlo |
|---|---|---|
| Misma página | Evento `sami:bus` en `window`. | Siempre. Funciona aunque cada app tenga su propio bundle. |
| Otras pestañas | BroadcastChannel `sami-bus:<nombre>` (con `crossTab: true`). | Sesión o carrito abiertos en varias pestañas. |
| Iframes | `bus.connectFrame(iframe.contentWindow, 'https://pagos.norte.example')` usa postMessage. | Apps aisladas en un iframe. Solo se aceptan mensajes del origen indicado, y `'*'` se rechaza. |

Opciones de `on()`:

- `replay: true` entrega enseguida el último valor de ese tema. Sirve para la app que se monta tarde.
- `ignoreSelf: true` ignora lo que emitió el mismo bus.
- El tema `'*'` escucha todos los temas, para depurar.

`bus.forward(elemento, 'samiChange', 'filtros:cambio')` reemite un evento DOM de un componente como tema del bus.

Los datos viajan copiados entre pestañas e iframes. Envía objetos simples, listas, textos y números; no funciones ni nodos DOM.

## Ejemplo: catálogo y carrito

```js
// App de catálogo
const bus = createBus('norte', { source: 'catalogo' });
document.querySelector('#catalogo').addEventListener('samiAdd', e => {
  bus.emit('carrito:agregar', { sku: e.target.dataset.sku, cantidad: 1 });
});

// App de carrito
const bus = createBus('norte', { source: 'carrito' });
bus.on('carrito:agregar', item => carrito.agregar(item), { replay: true });
```

## Seguridad

- Los temas solo admiten letras, números y `. : / - _`, con 120 caracteres como máximo.
- Los mensajes de iframes y pestañas pasan por la misma validación.
- Valida siempre los datos que recibes como si vinieran del usuario.
- No envíes secretos (tokens de sesión) por el bus: cualquier script de la página puede escucharlo.
