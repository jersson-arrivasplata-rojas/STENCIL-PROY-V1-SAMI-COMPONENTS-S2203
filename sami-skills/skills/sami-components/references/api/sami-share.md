<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-share>` — Compartir

**Share** · *Compartilhar* · Categoría: Tarjetas · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-share.html

Compartir una página: botón «Compartir» que usa el menú del sistema
(`navigator.share`) cuando existe, o una lista de redes (WhatsApp,
Facebook, X, LinkedIn, Telegram, correo) y «Copiar enlace». `variant="buttons"`
muestra la lista siempre a la vista.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `icon-only` | `iconOnly` | `boolean` | `false` | Botón solo con icono. |
| `label` | `label` | `string` | — | Texto del botón. |
| `native` | `native` | `boolean` | `true` | Usa el menú del sistema si existe (solo `menu`). |
| `networks` | `networks` | `string` | `'whatsapp,facebook,x,linkedin,telegram,email,copy'` | Redes (lista separada por comas). Acepta también las añadidas con `registerShareNetwork()`. |
| `text` | `text` | `string` | — | Título o texto que acompaña al enlace. |
| `url` | `url` | `string` | — | Dirección (por defecto, la de la página). |
| `variant` | `variant` | `"buttons" \| "menu"` | `'menu'` | `menu` (botón con panel) o `buttons` (lista a la vista). |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiShare` | `{ network: (string & {}) \| "native" \| ShareNetwork; url: string; }` | Al compartir o copiar. |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `ShareNetwork`

```ts
export type ShareNetwork = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'telegram' | 'email' | 'copy';
```

## Usa por dentro

`sami-icon`, `sami-button`, `sami-popover`, `sami-toaster`
