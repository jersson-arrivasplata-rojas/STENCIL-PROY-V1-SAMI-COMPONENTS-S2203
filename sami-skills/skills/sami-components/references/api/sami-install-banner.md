<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-install-banner>` — Banner de instalación

**Install banner** · *Banner de instalação* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-install-banner.html

Banner para instalar la web como app (PWA). En Chrome, Edge y Samsung Internet usa el
aviso de instalación del navegador (`beforeinstallprompt`); en iPhone y iPad, donde no
existe, explica cómo hacerlo: «Compartir» y «Agregar a inicio». No sale si la app ya
está instalada o corre dentro de Capacitor o Cordova, ni durante `snooze-days` días
después de cerrarlo.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Texto bajo el nombre. |
| `heading` | `heading` | `string` | — | Nombre de la app. |
| `icon` | `icon` | `string` | — | Icono de la app (URL). |
| `position` | `position` | `"bottom" \| "inline" \| "top"` | `'bottom'` | Dónde se muestra. |
| `preview` | `preview` | `boolean` | `false` | Muéstralo aunque no haya aviso del navegador (para probarlo o en la documentación). |
| `snooze-days` | `snoozeDays` | `number` | `14` | Días sin volver a mostrarlo después de cerrarlo. |
| `storage-key` | `storageKey` | `string` | `'sami-install-banner'` | Clave en localStorage para recordar que se cerró. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiDismiss` | `void` | Se emite al cerrar el banner. |
| `samiInstall` | `{ outcome: string; }` | Resultado de instalar: `{ outcome: 'accepted' \| 'dismissed' \| 'ios' }`. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-install-banner')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss() => Promise<void>` | Cierra el banner y lo pospone `snooze-days` días. |
| `install` | `install() => Promise<void>` | Abre el aviso de instalación (o las instrucciones en iOS). |

## Usa por dentro

`sami-icon`, `sami-button`
