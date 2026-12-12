import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Atajo de teclado. Con `shortcut="mod+k"` muestra ⌘K en Mac y Ctrl K en el resto.
 *
 * @slot - Texto libre de la tecla (si no se usa `shortcut`).
 */
@Component({
  tag: 'sami-kbd',
  styleUrl: 'kbd.scss',
})
export class Kbd {
  /** Atajo con modificadores: "mod+k", "shift+enter"… `mod` = ⌘ en Mac, Ctrl en el resto. */
  @Prop() shortcut?: string;

  private isMac(): boolean {
    return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  }

  private keys(): string[] {
    if (!this.shortcut) return [];
    const mac = this.isMac();
    const map: Record<string, string> = {
      mod: mac ? '⌘' : 'Ctrl',
      shift: mac ? '⇧' : 'Shift',
      alt: mac ? '⌥' : 'Alt',
      enter: 'Enter',
      esc: 'Esc',
      up: '↑',
      down: '↓',
    };
    return this.shortcut.split('+').map(k => map[k.toLowerCase()] || k.toUpperCase());
  }

  render() {
    const keys = this.keys();
    return (
      <Host>
        {keys.length ? (
          keys.map(k => <kbd class="sami-kbd">{k}</kbd>)
        ) : (
          <kbd class="sami-kbd">
            <slot></slot>
          </kbd>
        )}
      </Host>
    );
  }
}
