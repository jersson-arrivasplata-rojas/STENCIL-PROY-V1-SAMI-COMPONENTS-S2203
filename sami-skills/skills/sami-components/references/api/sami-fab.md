<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-fab>` — Botón flotante

**Floating action button** · *Botão flutuante* · Categoría: Botones · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-fab.html

Botón flotante en una esquina: contacto directo (WhatsApp, llamada), menú
de acciones que se despliega hacia arriba, o «Volver arriba»
(`kind="top"`, aparece tras desplazar la página). Esc cierra el menú y
devuelve el foco. Respeta la barra inferior de móvil y las zonas seguras.
Con `heading` el menú es una tarjeta con cabecera («Norte Labs · Responde
en minutos») y las acciones en filas, como un panel de contacto.

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `actions` | `actions` | `FabAction[] \| string` | `[]` | Acciones (con `kind="menu"`; array o JSON). |
| `description` | `description` | `string` | — | Texto bajo el título del panel (horario, tiempo de respuesta). |
| `extended` | `extended` | `boolean` | `false` | Muestra el texto junto al icono. |
| `external` | `external` | `boolean` | `false` | Abre el enlace en otra pestaña. |
| `heading` | `heading` | `string` | — | Título del panel del menú (con `kind="menu"`): lo convierte en tarjeta de contacto. |
| `href` | `href` | `string` | — | Enlace (con `kind="link"`). |
| `icon` | `icon` | `string` | `'message-square'` | Icono. |
| `kind` | `kind` | `"link" \| "menu" \| "top"` | `'link'` | `link` (un enlace), `menu` (acciones) o `top` (volver arriba). |
| `label` | `label` | `string` | — | Texto (nombre accesible; visible con `extended`). |
| `position` | `position` | `"bottom-left" \| "bottom-right"` | `'bottom-right'` | Esquina. |
| `threshold` | `threshold` | `number` | `480` | Desplazamiento (px) a partir del cual aparece «Volver arriba». |
| `tone` | `tone` | `"accent" \| "neutral" \| "success"` | `'accent'` | Color. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Tipos de datos

Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).

### `FabAction`

```ts
export interface FabAction {
  label: string;
  icon: string;
  href?: string;
  /** Abre el enlace en otra pestaña. */
  external?: boolean;
  tone?: 'accent' | 'success' | 'neutral';
}
```

## Usa por dentro

`sami-icon`
