<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-app-sidebar>` — Barra lateral de aplicación

**App sidebar** · *Barra lateral do aplicativo* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-app-sidebar.html

Barra lateral de aplicación: cabecera con la marca o un selector de espacio de
trabajo, cuerpo con desplazamiento propio (normalmente un `sami-nav`), zona extra
(uso del plan) y pie con un menú (cuenta, ayuda).

- Anchos: `width="sm|md|lg|xl"` (232, 272, 312 o 352 px) o un número en px.
  Con `resizable` se ajusta arrastrando el borde o con las flechas del teclado;
  doble clic vuelve al ancho elegido.
- `collapsible` añade el botón para contraerla a 64 px (solo iconos): el `sami-nav`
  pasa a `collapsed` y la `sami-usage-card` a `compact` sin tocar nada más.
- Colores: `variant="dark|light|muted|tinted|accent|inverse"`; un color propio con
  los tokens `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`,
  `-accent`, `-input`, `-badge` y `-link` (en :root, en el shell o en la barra).
- `storage-key` recuerda ancho y estado.
- Dentro de `sami-app-shell` (con `slot="sidebar"`) el shell sigue su ancho y su
  estado; en móvil se abre como panel, siempre expandida.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `collapsed` | `collapsed` | `boolean` | `false` | Contraída a 64 px (solo iconos). |
| `collapsible` | `collapsible` | `boolean` | `true` | Muestra el botón para contraer. |
| `drawer` | `drawer` | `boolean` | `false` | La pone `sami-app-shell` en móvil: panel deslizante, siempre expandida. |
| `footer-avatar` | `footerAvatar` | `string` | — | Nombre para el avatar del pie (en lugar del icono). |
| `footer-avatar-src` | `footerAvatarSrc` | `string` | — | Foto del avatar del pie (si no carga, se ven las iniciales de `footer-avatar`). |
| `footer-description` | `footerDescription` | `string` | — | Segunda línea del pie. |
| `footer-heading` | `footerHeading` | `string` | — | Título del pie («Ana Torres», «Ayuda y recursos»). |
| `footer-icon` | `footerIcon` | `string` | — | Icono del pie. |
| `footer-menu` | `footerMenu` | `SidebarMenuItem[] \| string` | `[]` | Opciones del menú del pie. |
| `heading` | `heading` | `string` | — | Nombre de la marca o del espacio actual. |
| `href` | `href` | `string` | — | Enlace de la marca (cuando no hay selector de espacios). |
| `label` | `label` | `string` | — | Nombre accesible. Por defecto «Barra lateral». |
| `logo` | `logo` | `string` | — | Logotipo (URL de imagen). |
| `logo-text` | `logoText` | `string` | — | Iniciales en el logotipo si no hay imagen («SA»). |
| `resizable` | `resizable` | `boolean` | `false` | Permite cambiar el ancho arrastrando el borde o con el teclado. |
| `storage-key` | `storageKey` | `string` | — | Guarda en `localStorage` el ancho y si está contraída. |
| `subheading` | `subheading` | `string` | — | Segunda línea (plan, organización). |
| `variant` | `variant` | `"accent" \| "dark" \| "inverse" \| "light" \| "muted" \| "tinted"` | `'dark'` | Colores: dark (rail de marca), light (superficie), muted (gris), tinted (tinte del acento), accent (color de marca) o inverse (negro). |
| `width` | `width` | `number \| string` | `'md'` | Ancho: tamaño o número de píxeles. |
| `workspace` | `workspace` | `string` | — | Espacio actual (valor). |
| `workspace-actions` | `workspaceActions` | `SidebarMenuItem[] \| string` | `[]` | Opciones bajo los espacios («Ajustes del espacio», «Crear espacio»). |
| `workspaces` | `workspaces` | `SidebarWorkspace[] \| string` | `[]` | Espacios de trabajo: con más de uno, la cabecera abre un selector. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiCollapse` | `{ collapsed: boolean; }` | Al contraer o expandir. |
| `samiMenuSelect` | `{ menu: "footer" \| "workspace"; value?: string; href?: string; }` | Al elegir una opción de un menú de la barra (también las que llevan `href`). |
| `samiResize` | `{ width: number; }` | Al cambiar el ancho. |
| `samiSidebarState` | `SidebarState` | Estado completo (lo escucha `sami-app-shell`). |
| `samiWorkspaceChange` | `{ value: string; }` | Al elegir otro espacio de trabajo. |

## Métodos

Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined('sami-app-sidebar')`.

| Método | Firma | Descripción |
|---|---|---|
| `getWidth` | `getWidth() => Promise<number>` | Ancho actual en píxeles (expandida). |
| `setWidth` | `setWidth(px: number) => Promise<void>` | Fija el ancho en píxeles (entre 200 y 440). |
| `toggle` | `toggle(force?: boolean) => Promise<void>` | Contrae o expande (sin argumento, alterna). |

## Slots

| Slot | Contenido |
|---|---|
| (por defecto) | Cuerpo: navegación (`sami-nav`) u otro contenido. |
| `extra` | Entre el cuerpo y el pie (p. ej. `sami-usage-card`). |
| `footer` | Pie propio (si no se usan `footer-heading` / `footer-menu`). |

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `SidebarMenuItem`

```ts
export interface SidebarMenuItem {
  label?: string;
  value?: string;
  href?: string;
  icon?: string;
  hint?: string;
  description?: string;
  meta?: string;
  tone?: 'default' | 'danger';
  /** Opción marcable (tema, densidad…). */
  type?: 'item' | 'checkbox' | 'radio';
  checked?: boolean;
  /** Grupo de opciones radio. */
  group?: string;
  disabled?: boolean;
  /** Destino del enlace (`_blank` añade `rel="noopener noreferrer"`). */
  target?: string;
  /** Línea separadora (ignora el resto de campos). */
  separator?: boolean;
  /** Título de sección (ignora el resto de campos). */
  heading?: string;
}
```

### `SidebarVariant`

```ts
export type SidebarVariant = 'dark' | 'light' | 'muted' | 'tinted' | 'accent' | 'inverse';
```

### `SidebarWidth`

```ts
export type SidebarWidth = 'sm' | 'md' | 'lg' | 'xl';
```

### `SidebarWorkspace`

```ts
export interface SidebarWorkspace {
  value: string;
  label: string;
  description?: string;
}
```

### `SidebarState`

```ts
export interface SidebarState {
  collapsed: boolean;
  width: number;
  variant: SidebarVariant;
  /** Se está arrastrando el borde (sin transiciones). */
  resizing: boolean;
}
```

## Usa por dentro

`sami-menu-item`, `sami-popover`, `sami-icon`, `sami-avatar`
