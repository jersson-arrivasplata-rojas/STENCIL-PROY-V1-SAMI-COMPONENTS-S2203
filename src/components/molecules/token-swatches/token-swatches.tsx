import { Component, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { readToken, tokenList, watchTokens } from '../../../utils/tokens-list';

/**
 * Muestras de color de un grupo de tokens: el color y su valor en el tema claro y en el oscuro.
 * Lee los valores reales de la página, así que enseña también tu marca (applyBrand(), un tema
 * propio o tokens redefinidos) y se actualiza sola si cambian.
 * - `tokens`: nombres de variables CSS, como array, JSON o separados por comas.
 * - `themes="false"`: solo el valor del tema actual.
 */
@Component({
  tag: 'sami-token-swatches',
  styleUrl: 'token-swatches.scss',
})
export class TokenSwatches {
  /** Título del grupo («Superficies»). */
  @Prop() heading?: string;

  /** Tokens a mostrar: `["--sami-bg","--sami-surface"]` o `--sami-bg, --sami-surface`. */
  @Prop() tokens: string | string[] = [];

  /** Muestra el valor del tema claro y el del oscuro (si no, solo el actual). */
  @Prop() themes: boolean = true;

  @State() values: Record<string, [string, string]> = {};

  private light?: HTMLElement;
  private dark?: HTMLElement;
  private current?: HTMLElement;
  private stop?: () => void;

  componentDidLoad() {
    this.read();
    this.stop = watchTokens(() => this.read());
  }

  disconnectedCallback() {
    if (this.stop) this.stop();
  }

  @Watch('tokens')
  @Watch('themes')
  onChange() {
    requestAnimationFrame(() => this.read());
  }

  /** Vuelve a leer los valores (p. ej. tras cambiar tokens desde JavaScript). */
  @Method()
  async refresh() {
    this.read();
  }

  private read() {
    const next: Record<string, [string, string]> = {};
    tokenList(this.tokens).forEach(name => {
      next[name] = this.themes ? [readToken(this.light, name), readToken(this.dark, name)] : [readToken(this.current, name), ''];
    });
    this.values = next;
  }

  render() {
    const list = tokenList(this.tokens);
    return (
      <Host>
        {this.heading ? <h3 class="sami-token-swatches__heading">{this.heading}</h3> : null}
        <ul class="sami-token-swatches__grid" aria-label={this.heading}>
          {list.map(name => {
            const [a, b] = this.values[name] || ['', ''];
            return (
              <li class="sami-token-swatches__item">
                <span class="sami-token-swatches__chips" aria-hidden="true">
                  <span style={{ background: a || 'transparent' }}></span>
                  {this.themes ? <span style={{ background: b || 'transparent' }}></span> : null}
                </span>
                <span class="sami-token-swatches__body">
                  <code translate="no">{name}</code>
                  {this.themes ? (
                    [
                      <span>
                        {t('themeLight')} {a}
                      </span>,
                      <span>
                        {t('themeDark')} {b}
                      </span>,
                    ]
                  ) : (
                    <span>{a}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        {/* Sondas ocultas: leen cada token con el tema claro, el oscuro y el actual */}
        <div class="sami-token-swatches__probe" data-theme="light" hidden ref={el => (this.light = el)}></div>
        <div class="sami-token-swatches__probe" data-theme="dark" hidden ref={el => (this.dark = el)}></div>
        <div class="sami-token-swatches__probe" hidden ref={el => (this.current = el)}></div>
      </Host>
    );
  }
}
