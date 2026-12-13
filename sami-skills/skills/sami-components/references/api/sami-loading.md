<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-loading>` — Carga a pantalla completa

**Full-screen loading** · *Carregamento em tela cheia* · Categoría: Móvil e híbridas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-loading.html

Carga a pantalla completa: bloquea la app mientras termina algo que no se puede
interrumpir (pagar, enviar, sincronizar). Muestra un indicador y un mensaje que se
anuncia a los lectores de pantalla. No se cierra con Esc ni con el botón «atrás».
Con `duration` se cierra sola. Desde código: `const l = sami.loading('Enviando…'); … l.dismiss()`.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `duration` | `duration` | `number` | `0` | Se cierra sola tras estos milisegundos (0: no). |
| `message` | `message` | `string` | — | Mensaje bajo el indicador. |
| `open` | `open` | `boolean` | `false` | Visible. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiClose` | `void` | Se emite al cerrarse. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-loading')`.

| Método | Firma | Descripción |
|---|---|---|
| `dismiss` | `dismiss() => Promise<void>` | Quita la carga. |
| `present` | `present() => Promise<void>` | Muestra la carga. |

## Usa por dentro

`sami-spinner`
