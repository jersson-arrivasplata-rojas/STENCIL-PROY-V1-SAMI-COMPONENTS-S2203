<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-system-status>` — Estado del sistema

**System status** · *Status do sistema* · Categoría: Widgets · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-system-status.html

Estado del equipo de un vistazo: hora del sistema, zona horaria, idioma,
conexión, pantalla, tema claro u oscuro, batería, dispositivo y navegador. Se
actualiza solo (cada segundo la hora; el resto cuando cambia).

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `hour12` | `hour12` | `boolean` | — | Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. |
| `items` | `items` | `string` | `'time,date,zone,language,connection,screen,scheme,battery,device'` | Datos que se muestran, en orden y separados por coma: `time`, `date`, `zone`, `language`, `connection`, `screen`, `scheme`, `battery`, `device`, `browser`. La batería solo aparece si el navegador la da a conocer. |
| `label` | `label` | `string` | — | Título. |

## Usa por dentro

`sami-icon`
