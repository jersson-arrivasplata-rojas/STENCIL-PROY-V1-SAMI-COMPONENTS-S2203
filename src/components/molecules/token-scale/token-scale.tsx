import { Component, h, Host, Prop, State, Watch } from '@stencil/core';
import { readToken, tokenList, watchTokens } from '../../../utils/tokens-list';

/** Tokens de cada escala de SAMI, en orden. */
const DEFAULTS: Record<string, string[]> = {
  text: ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl'].map(k => `--sami-text-${k}`),
  space: ['1', '2', '3', '4', '5', '6', '8', '10', '12', '16'].map(k => `--sami-space-${k}`),
  radius: ['xs', 'sm', 'md', 'lg', 'full'].map(k => `--sami-radius-${k}`),
  shadow: ['1', '2', 'pop'].map(k => `--sami-shadow-${k}`),
};

/**
 * Una escala del sistema de diseño dibujada con sus propios tokens: tamaños de letra (con un
 * texto de muestra), espacios (barras), radios o sombras (casillas). Lee los valores de la
 * página, así que enseña también tu tema y se actualiza si cambia.
 * - `kind`: text, space, radius o shadow. Sin `tokens`, la escala de SAMI.
 * - `tokens`: tus propios tokens (array, JSON o separados por comas), p. ej. `--mi-espacio-1, …`.
 */
@Component({
  tag: 'sami-token-scale',
  styleUrl: 'token-scale.scss',
})
export class TokenScale {
  /** Qué escala dibuja. */
  @Prop({ reflect: true }) kind: 'text' | 'space' | 'radius' | 'shadow' = 'space';

  /** Tokens propios; si se omite, los de SAMI para ese `kind`. */
  @Prop() tokens?: string | string[];

  /** Texto de muestra de la escala de letra. */
  @Prop() sample: string = 'Aa';

  /** Nombre accesible de la lista. */
  @Prop() label?: string;

  @State() values: Record<string, string> = {};

  private stop?: () => void;

  componentDidLoad() {
    this.read();
    this.stop = watchTokens(() => this.read());
  }

  disconnectedCallback() {
    if (this.stop) this.stop();
  }

  @Watch('tokens')
  @Watch('kind')
  onChange() {
    requestAnimationFrame(() => this.read());
  }

  private list(): string[] {
    const own = tokenList(this.tokens);
    return own.length ? own : DEFAULTS[this.kind] || [];
  }

  private read() {
    const root = typeof document !== 'undefined' ? document.documentElement : null;
    const next: Record<string, string> = {};
    this.list().forEach(n => (next[n] = readToken(root, n)));
    this.values = next;
  }

  /** «--sami-radius-md» => «radius-md» en las casillas. */
  private short(name: string) {
    return name.replace(/^--(sami-)?/, '');
  }

  render() {
    const list = this.list();
    const tiles = this.kind === 'radius' || this.kind === 'shadow';
    return (
      <Host>
        <ul class={{ 'sami-token-scale': true, 'sami-token-scale--tiles': tiles }} aria-label={this.label}>
          {list.map(name => {
            const v = this.values[name] || '';
            const ref = `var(${name})`;
            if (tiles)
              return (
                <li class="sami-token-scale__tile" style={this.kind === 'radius' ? { borderRadius: ref } : { boxShadow: ref }} title={`${name}: ${v}`}>
                  <code translate="no">{this.short(name)}</code>
                </li>
              );
            return (
              <li class="sami-token-scale__row">
                <code translate="no">
                  {name}
                  {v ? ` · ${v}` : ''}
                </code>
                {this.kind === 'text' ? (
                  <span class="sami-token-scale__sample" style={{ fontSize: ref }}>
                    {this.sample}
                  </span>
                ) : (
                  <span class="sami-token-scale__bar" style={{ width: ref }} aria-hidden="true"></span>
                )}
              </li>
            );
          })}
        </ul>
      </Host>
    );
  }
}
