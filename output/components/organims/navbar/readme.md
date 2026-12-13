# sami-navbar



<!-- Auto Generated Below -->


## Overview

Barra de navegación para sitios y portales (para la app con rail lateral
usa sami-app-shell + sami-topbar). Marca, enlaces con submenús y acciones;
por debajo de `expand` los enlaces pasan a un panel lateral con su botón.

Para tiendas: `categories` añade el botón «Categorías» con su panel (sami-category-menu),
el slot `search` deja un buscador junto a la marca y `layout="stacked"` pasa los enlaces
a una segunda fila. En pantallas estrechas el buscador baja a su propia fila y los botones
de `actions` con icono muestran solo el icono.

## Properties

| Property          | Attribute          | Description                                                                                      | Type                               | Default     |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------ | ---------------------------------- | ----------- |
| `brand`           | `brand`            | Nombre de la marca (también nombre accesible del enlace de inicio).                              | `string`                           | `''`        |
| `brandHref`       | `brand-href`       | Destino del enlace de la marca.                                                                  | `string`                           | `'/'`       |
| `categories`      | `categories`       | Categorías de la tienda: añade el botón «Categorías» antes de la marca (ver sami-category-menu). | `CategoryMenuItem[] \| string`     | `undefined` |
| `categoriesLabel` | `categories-label` | Texto del botón de categorías.                                                                   | `string`                           | `undefined` |
| `expand`          | `expand`           | Desde qué ancho se ven los enlaces en la barra (por debajo, menú en panel).                      | `"always" \| "lg" \| "md" \| "sm"` | `'md'`      |
| `items`           | `items`            | Enlaces: array o JSON.                                                                           | `NavbarLink[] \| string`           | `[]`        |
| `label`           | `label`            | Nombre accesible del `nav`.                                                                      | `string`                           | `undefined` |
| `layout`          | `layout`           | `inline`: marca, enlaces y acciones en una fila. `stacked`: los enlaces van en una segunda fila. | `"inline" \| "stacked"`            | `'inline'`  |
| `logo`            | `logo`             | Logo (URL de imagen); decorativo, el nombre va en `brand`.                                       | `string`                           | `undefined` |
| `sticky`          | `sticky`           | Queda fija arriba al desplazar.                                                                  | `boolean`                          | `false`     |
| `translucent`     | `translucent`      | Fondo translúcido con desenfoque (sobre portadas con imagen).                                    | `boolean`                          | `false`     |
| `variant`         | `variant`          | Superficie normal o invertida (oscura).                                                          | `"inverse" \| "surface"`           | `'surface'` |


## Slots

| Slot        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
| `"actions"` | Botones a la derecha (iniciar sesión, CTA). Se ven siempre.      |
| `"brand"`   | Marca propia (sustituye a `brand`/`logo`).                       |
| `"search"`  | Buscador entre la marca y las acciones (ocupa el espacio libre). |


## Dependencies

### Depends on

- [sami-popover](../../molecules/popover)
- [sami-icon](../../atoms/icon)
- [sami-menu-item](../../molecules/menu-item)
- [sami-category-menu](../category-menu)
- [sami-drawer](../drawer)

### Graph
```mermaid
graph TD;
  sami-navbar --> sami-popover
  sami-navbar --> sami-icon
  sami-navbar --> sami-menu-item
  sami-navbar --> sami-category-menu
  sami-navbar --> sami-drawer
  sami-menu-item --> sami-icon
  sami-category-menu --> sami-icon
  sami-drawer --> sami-button
  sami-button --> sami-icon
  style sami-navbar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
