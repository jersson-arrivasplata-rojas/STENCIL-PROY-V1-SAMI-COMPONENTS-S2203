<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-modal>` — Modal

**Modal** · *Modal* · Categoría: Modales y capas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-modal.html

Diálogo modal sobre <dialog> nativo: foco atrapado, Esc, capa superior y
devolución del foco al cerrar. Úsalo solo cuando la tarea necesite foco
protegido (crear, programar, compartir); lo demás va en línea.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `description` | `description` | `string` | — | Descripción bajo el título. |
| `fullscreen-below` | `fullscreenBelow` | `"lg" \| "md" \| "sm"` | — | Pantalla completa solo por debajo de este ancho (sm 640, md 768, lg 1024). |
| `heading` | `heading` | `string` | `''` | Título del diálogo (nombre accesible). |
| `hide-close` | `hideClose` | `boolean` | `false` | Oculta la X (el diálogo debe ofrecer otra forma de cerrar en el pie). |
| `icon` | `icon` | `string` | — | Icono junto al título. |
| `open` | `open` | `boolean` | `false` | Abierto/cerrado. |
| `persistent` | `persistent` | `boolean` | `false` | Si true, el clic en el fondo no cierra (formularios largos con cambios); el diálogo «rebota» para indicarlo. |
| `size` | `size` | `"2xl" \| "fullscreen" \| "lg" \| "md" \| "sm" \| "xl"` | `'md'` | Ancho: sm 420px, md 560px, lg 760px, xl 1040px, 2xl 1320px o pantalla completa. |
| `tone` | `tone` | `"accent" \| "cancelled" \| "completed" \| "confirmation" \| "critical" \| "danger" \| "default" \| "degraded" \| "deprecated" \| "disabled" \| "discovery" \| "error" \| "experimental" \| "expired" \| "failed" \| "forbidden" \| "info" \| "loading" \| "maintenance" \| "neutral" \| "new" \| "offline" \| "online" \| "pending" \| "processing" \| "secure" \| "success" \| "unauthorized" \| "updated" \| "warning" \| string & {}` | `'default'` | `danger` o `critical` para confirmar acciones destructivas: icono de aviso y `role="alertdialog"`. Acepta también los estados de `utils/status` (`forbidden`, `expired`, `maintenance`…), con su icono. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiClose` | `void` | Se emite al cerrar (Esc, fondo, botón X o close()). |
| `samiOpen` | `void` | Se emite al abrir. |
| `samiRequestClose` | `"backdrop" \| "close-button" \| "escape"` | Antes de cerrar por Esc, fondo o X; detalle: el motivo. Cancelable: con `preventDefault()` el diálogo sigue abierto (p. ej. «¿Descartar cambios?»). |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-modal')`.

| Método | Firma | Descripción |
|---|---|---|
| `close` | `close() => Promise<void>` | Cierra el diálogo. |
| `show` | `show() => Promise<void>` | Abre el diálogo. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Cuerpo del diálogo. |
| `footer` | Acciones (la principal a la derecha). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ToneOrStatus`

```ts
export type ToneOrStatus = BaseTone | SamiStatus | (string & {});
```

## Usa por dentro

`sami-icon`, `sami-button`
