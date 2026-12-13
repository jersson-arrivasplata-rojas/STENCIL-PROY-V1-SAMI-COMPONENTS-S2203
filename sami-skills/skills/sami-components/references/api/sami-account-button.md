<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-account-button>` — Botón de cuenta

**Account button** · *Botão de conta* · Categoría: Avatares, insignias y marca · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-account-button.html

Botón de la cuenta para la barra superior: avatar, nombre, cargo y flecha.
Se usa como disparador de un menú: `<sami-popover><sami-account-button slot="trigger" …>`.
En pantallas estrechas (o con `compact`) solo se ve el avatar.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `compact` | `compact` | `boolean` | `false` | Solo el avatar, a cualquier ancho. |
| `description` | `description` | `string` | — | Segunda línea: cargo, correo o espacio de trabajo. |
| `label` | `label` | `string` | — | Nombre accesible. Por defecto «Cuenta de {nombre}». |
| `name` | `name` | `string` | — | **Obligatoria.** Nombre de la persona. |
| `src` | `src` | `string` | — | Foto (si no, iniciales). |
| `status` | `status` | `"away" \| "busy" \| "offline" \| "online"` | — | Estado de presencia del avatar. |

## Usa por dentro

`sami-avatar`, `sami-icon`
