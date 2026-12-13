<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->

# `<sami-language-switcher>` — Selector de idioma

**Language switcher** · *Seletor de idioma* · Categoría: Navegación · Ejemplos: https://sami.jerssonarrivasplata.com/demo/componente-language-switcher.html

Selector de idioma (español, inglés, portugués). Cambia `<html lang>` y vuelve
a pintar los componentes de SAMI al momento; con `storage-key` recuerda la
elección. Si la página tiene sus propios textos, escucha `samiChange` (o usa
`reload`) para traducirlos.

```html
<sami-language-switcher storage-key="sami-lang"></sami-language-switcher>
```

## Propiedades

| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |
|---|---|---|---|---|
| `apply` | `apply` | `boolean` | `true` | Aplica el idioma a la página (`<html lang>` + repintado). Desactívalo para solo emitir el evento. |
| `languages` | `languages` | `string \| string[]` | `['es', 'en', 'pt']` | Idiomas ofrecidos (códigos separados por comas o array). |
| `reload` | `reload` | `boolean` | `false` | Recarga la página tras cambiar (para páginas con textos propios). |
| `show-name` | `showName` | `boolean` | `false` | Muestra el nombre del idioma además del código. |
| `storage-key` | `storageKey` | `string` | — | Guarda la elección en `localStorage` y la aplica al cargar. |
| `value` | `value` | `string` | — | Idioma actual. Por defecto, el de `<html lang>`. |

Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr='[…]'`).

## Eventos

Todos llevan el dato en `event.detail`.

| Evento | `detail` | Descripción |
|---|---|---|
| `samiChange` | `{ value: string; }` | Al elegir un idioma. |

## Usa por dentro

`sami-popover`, `sami-icon`, `sami-menu-item`
