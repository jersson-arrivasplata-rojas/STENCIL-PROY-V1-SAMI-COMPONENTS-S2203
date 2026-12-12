# sami-topbar



<!-- Auto Generated Below -->


## Overview

Barra superior del dashboard: botón de navegación (móvil), buscador que abre
la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha.

## Properties

| Property      | Attribute      | Description                                                               | Type     | Default     |
| ------------- | -------------- | ------------------------------------------------------------------------- | -------- | ----------- |
| `searchLabel` | `search-label` | Texto del disparador de búsqueda. Si se omite, no se muestra el buscador. | `string` | `undefined` |


## Events

| Event               | Description                                                          | Type                |
| ------------------- | -------------------------------------------------------------------- | ------------------- |
| `samiOpenCommand`   | Pide abrir la paleta de comandos (lo escucha sami-command-palette).  | `CustomEvent<void>` |
| `samiToggleSidebar` | Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell). | `CustomEvent<void>` |


## Slots

| Slot        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
|             | Contenido a la izquierda (migas, título contextual).             |
| `"actions"` | Acciones a la derecha (mensajes, notificaciones, tema, usuario). |


## Dependencies

### Depends on

- [sami-button](../../atoms/button)
- [sami-icon](../../atoms/icon)
- [sami-kbd](../../atoms/kbd)

### Graph
```mermaid
graph TD;
  sami-topbar --> sami-button
  sami-topbar --> sami-icon
  sami-topbar --> sami-kbd
  sami-button --> sami-icon
  style sami-topbar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
