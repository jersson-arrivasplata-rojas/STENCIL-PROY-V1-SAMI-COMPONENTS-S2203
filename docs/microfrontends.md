# Microfrontends, eventos y estado compartido

Los componentes SAMI son Custom Elements estándar. Por eso varias apps pueden compartir una página y los mismos componentes, cada una con su framework: un shell en HTML, un catálogo en React y un carrito en Angular, por ejemplo. Esta guía explica cómo comunicarlas, cómo compartir datos, idioma y tema, y cómo dar a cada app su marca.

Versión con ejemplos en vivo: `demo/components-personalizar.html#sami-docs-mfe`.

## Reglas para convivir

1. **Carga SAMI una sola vez.** Lo carga el shell: `sami.css`, más `sami.esm.js` o `defineCustomElements()`. Un nombre de etiqueta solo se puede registrar una vez por página. Si dos apps cargan SAMI, la segunda reutiliza las etiquetas ya registradas, pero entonces todas deben usar la misma versión. Con Module Federation decláralo `singleton`; con single-spa o import maps, como dependencia común.
2. **Versiones distintas, en iframes.** Si dos apps necesitan versiones distintas de SAMI, ponlas en iframes: los elementos personalizados son únicos por documento.
3. **El idioma y el tema son de la página.** Están en `<html lang>` y `data-theme`. `setLocale('en')` o `sami-language-switcher` cambian el idioma de todas las apps a la vez; entre iframes y pestañas, usa `syncDocument()`.
4. **Los eventos de los componentes suben** (`bubbles`). Escúchalos en el contenedor de cada app, no en `document`, si dos apps usan el mismo componente.
5. **Usa temas con prefijo**, por ejemplo `carrito:agregar`, `sesion:usuario` o `ui:idioma`, o un ámbito por equipo con `bus.scope('pagos')`.
6. **CSS sin choques.** Las clases de SAMI empiezan por `sami-` y las del kit «solo CSS» viven en la capa `@layer sami-kit`: usa también un prefijo propio en cada app.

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

## Petición y respuesta: `request()` y `reply()`

Cuando una app necesita un dato que tiene otra, `request()` emite la petición y devuelve una promesa con la primera respuesta. Se rechaza si nadie contesta a tiempo (5 s por defecto) o si quien contesta lanza un error.

```js
// Shell
bus.reply('sesion:usuario', () => ({ id: 'U-0042', nombre: 'Lucía Paredes' }));
bus.reply('pagos:puede-aprobar', async ({ monto }) => monto <= (await api.limite()));

// App de pagos
const usuario = await bus.request('sesion:usuario');
const ok = await bus.request('pagos:puede-aprobar', { monto: 1800 }, { timeout: 3000 });
```

Las respuestas viajan por el tema `<tema>/reply`, así que funcionan igual entre iframes y pestañas.

## Ámbitos por equipo: `scope()`

```js
const pagos = bus.scope('pagos');
pagos.emit('cobrado', { factura: 'F001-000123' }); // tema «pagos/cobrado»
pagos.on('*', (datos, meta) => log(meta.topic));    // solo «pagos/…», sin el prefijo
pagos.reply('saldo', () => cuenta.saldo);           // otra app: bus.request('pagos/saldo')
```

## Idioma y tema compartidos: `syncDocument()`

```js
import { createBus, syncDocument } from '@jersson-arrivasplata-rojas/sami';

// Shell: manda al arrancar y contesta a quien llega
syncDocument(createBus('norte', { source: 'shell', crossTab: true }), { announce: true });

// App en un iframe: pide el idioma y el tema al arrancar y sigue los cambios
const bus = createBus('norte', { source: 'pagos' });
bus.connectFrame(window.parent, 'https://app.norte.example');
syncDocument(bus, { onChange: (tipo, valor) => console.log(tipo, valor) });
```

- Temas del bus: `sami:lang` (`{ lang }`), `sami:theme` (`{ theme }`) y la petición `sami:document`.
- Opciones: `lang` y `theme` (ambas `true` por defecto), `announce`, `timeout` (2000 ms) y `onChange`.
- No hay bucles: solo se emite cuando el atributo cambia de verdad. `sami-theme-toggle` se actualiza solo cuando otra app cambia `data-theme`.
- Devuelve una función para dejar de sincronizar.

## Una marca y un tema por app

```js
// El portal en azul y la app de pagos en verde, en la misma página
applyBrand('#0b7a5a', { selector: '#app-pagos', id: 'marca-pagos' });
```

```html
<!-- Una app embebida en oscuro dentro de un portal claro -->
<section id="app-pagos" data-theme="dark">…</section>
```

## Navegación con tu router

Los menús de SAMI usan enlaces normales. Con un router, escucha `samiNavigate` y cancela la navegación del navegador:

```js
// sami-breadcrumbs y sami-bottom-nav: el evento se puede cancelar
migas.addEventListener('samiNavigate', e => {
  e.preventDefault();
  router.push(e.detail.item.href);
});

// sami-nav: cancela el clic original
menu.addEventListener('samiNavigate', e => {
  e.detail.originalEvent.preventDefault();
  router.push(e.detail.item.href);
});
```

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
