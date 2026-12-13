<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-app-shell>` — Estructura de aplicación

**App shell** · *Estrutura de aplicativo* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-app-shell.html

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `breakpoint` | `breakpoint` | `number` | `1024` | Ancho en px desde el que el rail queda fijo; por debajo es un panel deslizante. |
| `collapsed` | `collapsed` | `boolean` | `false` | Rail contraído a iconos en escritorio. |
| `rail-texture` | `railTexture` | `boolean` | `true` | Aplica la textura de grano al rail (el único efecto de la página). |
| `storage-key` | `storageKey` | `string` | — | Guarda en `localStorage` si el rail está contraído. |

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCollapse` | `{ collapsed: boolean; }` | Al contraer o expandir el rail. |
| `samiDrawerToggle` | `{ open: boolean; }` | Al abrir o cerrar el panel en móvil. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-app-shell')`.

| Método | Firma | Descripción |
|---|---|---|
| `toggleCollapsed` | `toggleCollapsed(force?: boolean) => Promise<void>` | Contrae o expande el rail (escritorio). |
| `toggleSidebar` | `toggleSidebar(force?: boolean) => Promise<void>` | Abre o cierra el rail en pantallas pequeñas. |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | The default slot |
| `footer` | — |
| `sidebar` | — |
| `topbar` | — |
