import { Component, h, Host, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface Amenity {
  label: string;
  icon?: string;
  /** Aclaración («Gratis», «En la habitación»). */
  description?: string;
  /** `false`: no disponible (tachado, al final). */
  available?: boolean;
  /** Grupo en la vista completa («Baño», «Cocina», «Seguridad»). */
  group?: string;
}

/**
 * Lista de servicios o comodidades con icono: «Wifi», «Cocina», «Estacionamiento
 * gratuito»… Muestra unos pocos y «Mostrar los 24 servicios» abre la lista
 * completa por grupos en un diálogo. Los no disponibles salen tachados y al final.
 */
@Component({
  tag: 'sami-amenities',
  styleUrl: 'amenities.scss',
})
export class Amenities {
  /** Servicios (array o JSON). */
  @Prop() items: string | Amenity[] = [];

  /** Cuántos se ven antes de «Mostrar todos» (0 = todos). */
  @Prop() limit: number = 8;

  /** Columnas en la vista resumida. */
  @Prop() columns: number = 2;

  /** Título (también del diálogo). */
  @Prop() heading?: string;

  @State() open = false;

  private id = uniqueId('sami-amen');

  private list(): Amenity[] {
    const l = parseJson<Amenity[]>(this.items, []);
    return [...l.filter(a => a.available !== false), ...l.filter(a => a.available === false)];
  }

  private row(a: Amenity) {
    const off = a.available === false;
    return (
      <li class={{ 'sami-amen__item': true, 'is-off': off }}>
        <sami-icon name={a.icon || 'check'} size={22}></sami-icon>
        <span class="sami-amen__text">
          {off ? <span class="sami-visually-hidden">{t('notAvailable')}: </span> : null}
          <span class="sami-amen__label">{a.label}</span>
          {a.description ? <span class="sami-amen__desc">{a.description}</span> : null}
        </span>
      </li>
    );
  }

  render() {
    const list = this.list();
    const shown = this.limit > 0 ? list.slice(0, this.limit) : list;
    const groups: Record<string, Amenity[]> = {};
    list.forEach(a => {
      const g = a.available === false ? t('notIncluded') : a.group || t('amenitiesOther');
      (groups[g] = groups[g] || []).push(a);
    });
    return (
      <Host>
        <div class="sami-amen">
          {this.heading ? <h3 class="sami-amen__title">{this.heading}</h3> : null}
          <ul class="sami-amen__list" style={{ '--sami-amen-cols': String(Math.max(1, this.columns)) }}>
            {shown.map(a => this.row(a))}
          </ul>
          {shown.length < list.length ? (
            <sami-button class="sami-amen__all" label={t('amenitiesShowAll', { n: list.length })} onClick={() => (this.open = true)}></sami-button>
          ) : null}
          {shown.length < list.length ? (
            <sami-modal heading={this.heading || t('amenities')} size="md" open={this.open} onSamiClose={(ev: Event) => ev.target === ev.currentTarget && (this.open = false)}>
              {Object.keys(groups).map(g => (
                <section class="sami-amen__group" aria-labelledby={`${this.id}-${g}`.replace(/\s+/g, '_')}>
                  <h4 class="sami-amen__group-title" id={`${this.id}-${g}`.replace(/\s+/g, '_')}>
                    {g}
                  </h4>
                  <ul class="sami-amen__list sami-amen__list--full">{groups[g].map(a => this.row(a))}</ul>
                </section>
              ))}
            </sami-modal>
          ) : null}
        </div>
      </Host>
    );
  }
}
