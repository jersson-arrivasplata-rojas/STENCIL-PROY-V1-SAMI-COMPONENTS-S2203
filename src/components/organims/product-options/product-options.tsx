import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { moneyFormat, parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface ProductOption {
  id: string;
  label: string;
  description?: string;
  /** Precio adicional (0 o vacío: sin costo). */
  price?: number;
  disabled?: boolean;
  /** Máximo de esta opción en grupos `quantity`. */
  max?: number;
}

export interface ProductOptionGroup {
  id: string;
  label: string;
  description?: string;
  /** `single`: elegir una (radio). `multi`: varias (casillas). `quantity`: cantidad por opción. */
  type?: 'single' | 'multi' | 'quantity';
  /** Mínimo de elecciones (1 o más lo hace obligatorio). */
  min?: number;
  /** Máximo de elecciones (o de unidades en `quantity`). */
  max?: number;
  options: ProductOption[];
}

/** `{ grupo: { opción: cantidad } }`. */
export type ProductOptionsValue = Record<string, Record<string, number>>;

export interface ProductOptionsDetail {
  value: ProductOptionsValue;
  quantity: number;
  notes: string;
  unitPrice: number;
  total: number;
  valid: boolean;
  summary: string;
}

/**
 * Opciones de un producto (tamaño, acompañamientos, extras): grupos
 * obligatorios u opcionales con mínimo y máximo, precio adicional por
 * opción, cantidad, instrucciones especiales y total. Al enviar comprueba los
 * grupos obligatorios y lleva el foco al primero que falte.
 */
@Component({
  tag: 'sami-product-options',
  styleUrl: 'product-options.scss',
})
export class ProductOptions {
  @Element() el: HTMLElement;

  /** Grupos (array o JSON). */
  @Prop() groups: string | ProductOptionGroup[] = [];

  /** Precio base del producto. */
  @Prop() basePrice: number = 0;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Selección: `{ grupo: { opción: cantidad } }` (objeto o JSON). */
  @Prop({ mutable: true }) value: string | ProductOptionsValue = {};

  /** Cantidad del producto. */
  @Prop({ mutable: true }) quantity: number = 1;

  /** Máximo del producto por pedido. */
  @Prop() maxQuantity: number = 20;

  /** Muestra el selector de cantidad. */
  @Prop() showQuantity: boolean = true;

  /** Muestra el campo de instrucciones especiales. */
  @Prop() showNotes: boolean = true;

  /** Instrucciones especiales. */
  @Prop({ mutable: true }) notes: string = '';

  /** Muestra el botón de enviar con el total. */
  @Prop() showSubmit: boolean = true;

  /** Texto del botón (`{n}` = cantidad, `{total}` = total). */
  @Prop() submitLabel?: string;

  /** Al cambiar cualquier elección. */
  @Event() samiChange: EventEmitter<ProductOptionsDetail>;

  /** Al enviar con todo lo obligatorio elegido. */
  @Event() samiSubmit: EventEmitter<ProductOptionsDetail>;

  @State() showErrors = false;

  private id = uniqueId('sami-popt');

  private list(): ProductOptionGroup[] {
    return parseJson<ProductOptionGroup[]>(this.groups, []);
  }

  private sel(): ProductOptionsValue {
    return parseJson<ProductOptionsValue>(this.value, {}) || {};
  }

  private count(g: ProductOptionGroup, v = this.sel()) {
    const m = v[g.id] || {};
    return Object.keys(m).reduce((s, k) => s + (m[k] || 0), 0);
  }

  private groupMax(g: ProductOptionGroup) {
    if (g.type === 'single') return 1;
    return g.max ?? (g.type === 'quantity' ? 99 : g.options.length);
  }

  private groupValid(g: ProductOptionGroup, v = this.sel()) {
    const n = this.count(g, v);
    return n >= (g.min || 0) && n <= this.groupMax(g);
  }

  private unitPrice(v = this.sel()) {
    let p = Number(this.basePrice) || 0;
    this.list().forEach(g => {
      const m = v[g.id] || {};
      g.options.forEach(o => (p += (o.price || 0) * (m[o.id] || 0)));
    });
    return p;
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }

  private summaryOf(v = this.sel()) {
    const parts: string[] = [];
    this.list().forEach(g => {
      const m = v[g.id] || {};
      g.options.forEach(o => {
        const n = m[o.id] || 0;
        if (n) parts.push(n > 1 ? `${n}× ${o.label}` : o.label);
      });
    });
    return parts.join(', ');
  }

  private detail(): ProductOptionsDetail {
    const v = this.sel();
    const unit = this.unitPrice(v);
    return {
      value: v,
      quantity: this.quantity,
      notes: this.notes,
      unitPrice: unit,
      total: unit * this.quantity,
      valid: this.list().every(g => this.groupValid(g, v)),
      summary: this.summaryOf(v),
    };
  }

  /** Comprueba los grupos obligatorios; si falta alguno, muestra los errores y lleva el foco al primero. */
  @Method()
  async validate(): Promise<boolean> {
    const bad = this.list().find(g => !this.groupValid(g));
    if (!bad) return true;
    this.showErrors = true;
    requestAnimationFrame(() => {
      const fs = this.el.querySelector(`[data-group="${bad.id}"]`) as HTMLElement;
      fs?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      (fs?.querySelector('input:not(:disabled), button:not(:disabled)') as HTMLElement)?.focus({ preventScroll: true });
    });
    return false;
  }

  /** Datos actuales (selección, total, resumen). */
  @Method()
  async getDetail(): Promise<ProductOptionsDetail> {
    return this.detail();
  }

  private update(v: ProductOptionsValue) {
    this.value = { ...v };
    this.samiChange.emit(this.detail());
  }

  private pick(g: ProductOptionGroup, o: ProductOption, on: boolean) {
    const v = this.sel();
    const m = { ...(v[g.id] || {}) };
    if (g.type === 'single') {
      v[g.id] = on ? { [o.id]: 1 } : {};
    } else {
      if (on) {
        if (this.count(g, v) >= this.groupMax(g)) return;
        m[o.id] = 1;
      } else delete m[o.id];
      v[g.id] = m;
    }
    this.update(v);
  }

  private qty(g: ProductOptionGroup, o: ProductOption, n: number) {
    const v = this.sel();
    const m = { ...(v[g.id] || {}) };
    const others = this.count(g, v) - (m[o.id] || 0);
    n = Math.max(0, Math.min(n, o.max ?? 99, this.groupMax(g) - others));
    if (n) m[o.id] = n;
    else delete m[o.id];
    v[g.id] = m;
    this.update(v);
  }

  private rule(g: ProductOptionGroup) {
    const min = g.min || 0;
    const max = this.groupMax(g);
    if (g.type === 'single') return t('optChooseOne');
    if (min && min === max) return t('optChooseN', { n: min });
    if (min) return t('optChooseRange', { min, max });
    return t('optChooseUpTo', { n: max });
  }

  private async submit() {
    if (!(await this.validate())) return;
    this.samiSubmit.emit(this.detail());
  }

  render() {
    const v = this.sel();
    const d = this.detail();
    return (
      <Host>
        <div class="sami-popt">
          {this.list().map(g => {
            const n = this.count(g, v);
            const max = this.groupMax(g);
            const required = (g.min || 0) > 0;
            const ok = this.groupValid(g, v);
            const err = this.showErrors && !ok;
            const gid = `${this.id}-${g.id}`;
            return (
              <fieldset class={{ 'sami-popt__group': true, 'is-error': err }} data-group={g.id} aria-describedby={`${gid}-rule`}>
                <legend class="sami-popt__legend">
                  <span class="sami-popt__name">{g.label}</span>
                  <span class={{ 'sami-popt__req': true, 'is-done': required && ok, 'is-optional': !required }}>
                    {required ? (
                      ok ? (
                        <span>
                          <sami-icon name="check" size={12}></sami-icon>
                          {t('optDone')}
                        </span>
                      ) : (
                        t('optRequired')
                      )
                    ) : (
                      t('optOptional')
                    )}
                  </span>
                </legend>
                <p class="sami-popt__rule" id={`${gid}-rule`}>
                  {g.description ? `${g.description} · ` : ''}
                  {this.rule(g)}
                  {g.type !== 'single' && max > 1 ? <span class="sami-popt__count"> · {t('optCount', { n, max })}</span> : null}
                </p>
                {err ? (
                  <p class="sami-field__error" role="alert">
                    <sami-icon name="alert-triangle" size={14}></sami-icon>
                    {t('optMissing', { name: g.label })}
                  </p>
                ) : null}
                <ul class="sami-popt__list">
                  {g.options.map(o => {
                    const on = (v[g.id] || {})[o.id] || 0;
                    const oid = `${gid}-${o.id}`;
                    const full = g.type !== 'single' && !on && n >= max;
                    const price = o.price ? <span class="sami-popt__price">+ {this.money(o.price)}</span> : null;
                    if (g.type === 'quantity') {
                      return (
                        <li class="sami-popt__opt">
                          <span class="sami-popt__label">
                            <span>{o.label}</span>
                            {o.description ? <span class="sami-popt__desc">{o.description}</span> : null}
                          </span>
                          {price}
                          <sami-quantity-stepper
                            size="sm"
                            variant="outline"
                            name={o.label}
                            value={on}
                            max={Math.min(o.max ?? 99, max - (n - on))}
                            disabled={o.disabled || (full && !on)}
                            onSamiChange={(ev: CustomEvent<number>) => {
                              ev.stopPropagation();
                              this.qty(g, o, ev.detail);
                            }}
                          ></sami-quantity-stepper>
                        </li>
                      );
                    }
                    return (
                      <li class={{ 'sami-popt__opt': true, 'is-on': !!on, 'is-disabled': !!o.disabled || full }}>
                        <input
                          id={oid}
                          class="sami-popt__input"
                          type={g.type === 'single' ? 'radio' : 'checkbox'}
                          name={gid}
                          checked={!!on}
                          disabled={o.disabled || full}
                          onChange={(e: any) => this.pick(g, o, e.target.checked)}
                        />
                        <label class="sami-popt__label" htmlFor={oid}>
                          <span>{o.label}</span>
                          {o.description ? <span class="sami-popt__desc">{o.description}</span> : null}
                        </label>
                        {price}
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            );
          })}
          {this.showNotes ? (
            <sami-textarea
              class="sami-popt__notes"
              label={t('optNotes')}
              placeholder={t('optNotesPlaceholder')}
              maxlength={140}
              rows={2}
              value={this.notes}
              onSamiInput={(ev: CustomEvent<string>) => {
                ev.stopPropagation();
                this.notes = ev.detail;
              }}
              onSamiChange={(ev: CustomEvent) => ev.stopPropagation()}
            ></sami-textarea>
          ) : null}
          {this.showSubmit || this.showQuantity ? (
            <div class="sami-popt__foot">
              {this.showQuantity ? (
                <sami-quantity-stepper
                  collapsible={false}
                  min={1}
                  max={this.maxQuantity}
                  value={this.quantity}
                  onSamiChange={(ev: CustomEvent<number>) => {
                    ev.stopPropagation();
                    this.quantity = ev.detail;
                    this.samiChange.emit(this.detail());
                  }}
                ></sami-quantity-stepper>
              ) : null}
              {this.showSubmit ? (
                <sami-button class="sami-popt__submit" variant="primary" block onClick={() => this.submit()}>
                  {(this.submitLabel || t('optSubmit')).replace('{n}', new Intl.NumberFormat(getLocale()).format(this.quantity)).replace('{total}', this.money(d.total))}
                </sami-button>
              ) : null}
            </div>
          ) : null}
        </div>
      </Host>
    );
  }
}
