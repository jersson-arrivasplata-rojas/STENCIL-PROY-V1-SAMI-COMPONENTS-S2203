<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-offline-banner>` — Aviso sin conexión

**Offline notice** · *Aviso sem conexão* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-offline-banner.html

Aviso sin conexión: aparece cuando el dispositivo se queda sin red y, al volver,
dice «Conexión recuperada» unos segundos. Usa el plugin `Network` de Capacitor si está
instalado y, si no, los eventos `online` y `offline` del navegador. Se anuncia a los
lectores de pantalla. Con `position="inline"` queda donde lo pongas.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `offline-text` | `offlineText` | `string` | — | Texto sin conexión. |
| `online-duration` | `onlineDuration` | `number` | `3000` | Cuánto se ve «Conexión recuperada» (ms; 0 para no mostrarlo). |
| `online-text` | `onlineText` | `string` | — | Texto al recuperar la conexión. |
| `position` | `position` | `"bottom" \| "inline" \| "top"` | `'top'` | Dónde se muestra. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiNetworkChange` | `{ online: boolean; }` | Se emite al cambiar: `{ online }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-offline-banner')`.

| Método | Firma | Descripción |
|---|---|---|
| `isOnline` | `isOnline() => Promise<boolean>` | Hay conexión. |

## Usa por dentro

`sami-icon`
