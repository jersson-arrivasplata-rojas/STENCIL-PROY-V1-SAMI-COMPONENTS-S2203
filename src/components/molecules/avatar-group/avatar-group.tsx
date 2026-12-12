import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface AvatarGroupItem {
  name: string;
  src?: string;
  status?: 'online' | 'away' | 'busy' | 'offline';
}

/**
 * Avatares apilados con un contador «+N» para el resto (equipo de un
 * proyecto, participantes). El contador lista los nombres ocultos en su
 * nombre accesible y en el tooltip nativo.
 */
@Component({
  tag: 'sami-avatar-group',
  styleUrl: 'avatar-group.scss',
})
export class AvatarGroup {
  /** Personas: array o JSON `[{ "name": "Ana Torres", "src": "…" }]`. */
  @Prop() items: string | AvatarGroupItem[] = [];

  /** Máximo de avatares visibles antes del «+N». */
  @Prop() max: number = 4;

  /** Tamaño en px. */
  @Prop() size: number = 36;

  /** Forma de los avatares. */
  @Prop() shape: 'circle' | 'square' = 'circle';

  /** Nombre accesible del grupo (p. ej. «Equipo del proyecto»). */
  @Prop() label?: string;

  render() {
    const items = parseJson<AvatarGroupItem[]>(this.items, []);
    const max = Math.max(1, this.max);
    // Si solo sobra uno, se muestra en lugar del «+1»
    const visible = items.length > max + 1 ? items.slice(0, max) : items;
    const hidden = items.slice(visible.length);
    // Los cuadrados se solapan menos: con esquinas rectas el solape se lee como un bloque
    // Solape ligero: cada avatar se ve casi entero y las iniciales no se tapan
    const overlap = Math.round(this.size * (this.shape === 'square' ? 0.06 : 0.1));
    return (
      <Host style={{ '--sami-avatar-overlap': `-${overlap}px` }}>
        <ul class={{ 'sami-avatar-group': true, [`sami-avatar-group--${this.shape}`]: true }} aria-label={this.label}>
          {visible.map(p => (
            <li class="sami-avatar-group__item" title={p.name}>
              <sami-avatar name={p.name} src={p.src} size={this.size} status={p.status} shape={this.shape}></sami-avatar>
            </li>
          ))}
          {hidden.length ? (
            <li class="sami-avatar-group__item">
              <span
                class="sami-avatar-group__more"
                role="img"
                aria-label={`${t('moreItems', { n: hidden.length })}: ${hidden.map(p => p.name).join(', ')}`}
                title={hidden.map(p => p.name).join('\n')}
                style={{ width: `${this.size}px`, height: `${this.size}px`, fontSize: `${Math.max(10, Math.round(this.size * 0.36))}px` }}
              >
                +{hidden.length}
              </span>
            </li>
          ) : null}
        </ul>
      </Host>
    );
  }
}
