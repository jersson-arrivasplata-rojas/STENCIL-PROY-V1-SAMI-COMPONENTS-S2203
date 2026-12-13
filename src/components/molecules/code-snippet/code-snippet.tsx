import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { CodeToken, dedent, formatHtml, tokenize } from '../../../utils/code';
import { hostChildren } from '../../../utils/slots';

export interface CodeSource {
  /** Nombre de la pestaña («HTML», «JavaScript», «React»…). */
  label: string;
  /** Lenguaje para el resaltado: html, js, ts, css, json, shell o text. */
  language: string;
  code: string;
}

const NAMES: Record<string, string> = { html: 'HTML', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', tsx: 'TSX', jsx: 'JSX', css: 'CSS', scss: 'SCSS', json: 'JSON', shell: 'Terminal', bash: 'Terminal', text: 'Texto', vue: 'Vue', angular: 'Angular', react: 'React' };

/**
 * Cuadro de código para copiar y pegar: «Cómo usarlo» en la documentación,
 * la galería y las demos. Resalta HTML, JS/TS, CSS, JSON y comandos sin usar
 * `innerHTML` (el código se pinta siempre como texto).
 *
 * El código sale de `code` o de hijos `<script type="text/plain">` (uno por
 * pestaña, con `data-label` y `data-language`): así el HTML de ejemplo se escribe
 * tal cual, sin escapar, y no se ejecuta ni se pinta.
 *
 * ```html
 * <sami-code-snippet>
 *   <script type="text/plain" data-language="html">
 *     <sami-button label="Guardar"></sami-button>
 *   </script>
 * </sami-code-snippet>
 * ```
 *
 * Dentro de esos `<script>`, escribe `<\/script>` para mostrar un cierre de script.
 *
 * Con `collapsible` va plegado en un `<details>` (por defecto en la galería).
 *
 * Como ventana de editor (portadas de portafolio, tutoriales): `hide-heading`
 * quita la cabecera y deja las pestañas de archivo; `runnable` añade «Ejecutar»,
 * que emite `samiRun` y muestra el panel de salida (`slot="output"`).
 *
 * @slot output - Resultado que aparece al pulsar «Ejecutar» (o desde el inicio con `output-open`).
 */
@Component({
  tag: 'sami-code-snippet',
  styleUrl: 'code-snippet.scss',
})
export class CodeSnippet {
  @Element() host: HTMLElement;

  /** Código (si no se usan hijos `<script type="text/plain">`). */
  @Prop() code?: string;

  /** Lenguaje de `code`. */
  @Prop() language: string = 'html';

  /** Título. Por defecto «Cómo usarlo». */
  @Prop() heading?: string;

  /** Plegable (`<details>`). */
  @Prop() collapsible: boolean = false;

  /** Abierto, si es plegable. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Alto máximo del código antes de desplazarse (CSS). */
  @Prop() maxHeight: string = '360px';

  /** Ordena el HTML (una etiqueta por línea): útil con HTML generado por código. */
  @Prop() format: boolean = false;

  /** Números de línea. */
  @Prop() lineNumbers: boolean = false;

  /** Sin cabecera: solo la barra (lenguaje o pestañas de archivo) y el código. */
  @Prop() hideHeading: boolean = false;

  /** Muestra el botón «Ejecutar» (emite `samiRun` y abre la salida). */
  @Prop() runnable: boolean = false;

  /** Texto del botón de ejecutar. Por defecto «Ejecutar». */
  @Prop() runLabel?: string;

  /** Panel de salida visible. */
  @Prop({ mutable: true, reflect: true }) outputOpen: boolean = false;

  /** Título del panel de salida. Por defecto «Salida». */
  @Prop() outputLabel?: string;

  /** Al pulsar «Ejecutar»; detalle: pestaña visible (`label`, `language`, `code`). */
  @Event() samiRun: EventEmitter<CodeSource>;

  /** Al copiar; detalle: el código copiado. */
  @Event() samiCopy: EventEmitter<string>;

  @State() sources: CodeSource[] = [];
  @State() active = 0;

  private id = uniqueId('sami-code');
  private hasOutput = false;

  componentWillLoad() {
    this.hasOutput = hostChildren(this.host).some(c => c.getAttribute('slot') === 'output');
    this.read();
  }

  private run = () => {
    const src = this.sources[this.active];
    this.outputOpen = true;
    if (src) this.samiRun.emit({ ...src });
  };

  @Watch('code')
  @Watch('language')
  @Watch('format')
  onCode() {
    this.read();
  }

  /** Vuelve a leer los `<script type="text/plain">` hijos (si cambian). */
  @Method()
  async refresh() {
    this.read();
  }

  /** Código de la pestaña visible. */
  @Method()
  async getCode(): Promise<string> {
    const s = this.sources[this.active];
    return s ? s.code : '';
  }

  private read() {
    const list: CodeSource[] = [];
    if (this.code) {
      const html = this.format && /^(html|vue|angular|xml)$/.test(this.language);
      list.push({ label: NAMES[this.language] || this.language.toUpperCase(), language: this.language, code: html ? formatHtml(this.code) : dedent(this.code) });
    }
    Array.from(this.host.querySelectorAll('script[type="text/plain"]')).forEach((el: HTMLScriptElement) => {
      if (el.closest('sami-code-snippet') !== this.host) return;
      const lang = (el.getAttribute('data-language') || 'html').toLowerCase();
      list.push({ label: el.getAttribute('data-label') || NAMES[lang] || lang.toUpperCase(), language: lang, code: dedent((el.textContent || '').replace(/<\\\/script/gi, '</script')) });
    });
    this.sources = list;
    if (this.active >= list.length) this.active = 0;
  }

  private onTabKey = (ev: KeyboardEvent) => {
    const n = this.sources.length;
    const next = ev.key === 'ArrowRight' ? (this.active + 1) % n : ev.key === 'ArrowLeft' ? (this.active - 1 + n) % n : ev.key === 'Home' ? 0 : ev.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    ev.preventDefault();
    this.active = next;
    requestAnimationFrame(() => {
      const tab = this.host.querySelector(`#${this.id}-tab-${next}`) as HTMLElement;
      if (tab) tab.focus();
    });
  };

  private renderTokens(tokens: CodeToken[]) {
    return tokens.map(tk => (tk.type === 'plain' ? tk.text : <span class={`sami-code-snippet__tk sami-code-snippet__tk--${tk.type}`}>{tk.text}</span>));
  }

  private renderCode(src: CodeSource) {
    const tokens = tokenize(src.code, src.language);
    if (!this.lineNumbers) return this.renderTokens(tokens);
    // Una línea por fila para numerarlas (los tokens multilínea se parten)
    const lines: CodeToken[][] = [[]];
    tokens.forEach(tk =>
      tk.text.split('\n').forEach((part, i) => {
        if (i > 0) lines.push([]);
        if (part) lines[lines.length - 1].push({ type: tk.type, text: part });
      }),
    );
    return lines.map(l => <span class="sami-code-snippet__line">{this.renderTokens(l)}{'\n'}</span>);
  }

  private renderBody() {
    const src = this.sources[this.active];
    if (!src) return null;
    const many = this.sources.length > 1;
    return (
      <div class="sami-code-snippet__body">
        <div class="sami-code-snippet__bar">
          {many ? (
            <div class="sami-code-snippet__tabs" role="tablist" aria-label={this.heading || t('codeHowTo')}>
              {this.sources.map((s, i) => (
                <button
                  type="button"
                  role="tab"
                  id={`${this.id}-tab-${i}`}
                  class={{ 'sami-code-snippet__tab': true, 'is-active': i === this.active }}
                  aria-selected={i === this.active ? 'true' : 'false'}
                  aria-controls={`${this.id}-panel`}
                  tabindex={i === this.active ? 0 : -1}
                  onClick={() => (this.active = i)}
                  onKeyDown={this.onTabKey}
                >
                  {s.label}
                </button>
              ))}
            </div>
          ) : (
            <span class="sami-code-snippet__lang">{src.label}</span>
          )}
          {this.runnable ? (
            <button type="button" class="sami-code-snippet__run" aria-controls={this.hasOutput ? `${this.id}-out` : undefined} onClick={this.run}>
              <sami-icon name="play" size={12}></sami-icon>
              <span>{this.runLabel || t('codeRun')}</span>
            </button>
          ) : null}
          <sami-copy-button
            class="sami-code-snippet__copy"
            text={src.code}
            size="sm"
            variant="ghost"
            label={t('codeCopy')}
            copiedLabel={t('codeCopied')}
            onSamiCopy={(ev: CustomEvent<string>) => {
              ev.stopPropagation();
              this.samiCopy.emit(ev.detail);
            }}
          ></sami-copy-button>
        </div>
        <pre
          class={{ 'sami-code-snippet__pre': true, 'has-lines': this.lineNumbers }}
          id={`${this.id}-panel`}
          role={many ? 'tabpanel' : 'region'}
          aria-labelledby={many ? `${this.id}-tab-${this.active}` : undefined}
          aria-label={many ? undefined : `${this.heading || t('codeHowTo')} · ${src.label}`}
          tabindex={0}
          style={{ maxHeight: this.maxHeight }}
          {...({ translate: 'no' } as any)}
        >
          <code class={`sami-code-snippet__code language-${src.language}`}>{this.renderCode(src)}</code>
        </pre>
        {this.hasOutput ? (
          <div class="sami-code-snippet__output" id={`${this.id}-out`} role="status" aria-live="polite" hidden={!this.outputOpen}>
            <span class="sami-code-snippet__output-label">{this.outputLabel || t('codeOutput')}</span>
            <div class="sami-code-snippet__output-body">
              <slot name="output"></slot>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  render() {
    const heading = this.heading || t('codeHowTo');
    return (
      <Host>
        <div class="sami-code-snippet__src" hidden>
          <slot></slot>
        </div>
        {this.collapsible ? (
          <details class="sami-code-snippet is-collapsible" open={this.open} onToggle={(ev: Event) => (this.open = (ev.target as HTMLDetailsElement).open)}>
            <summary class="sami-code-snippet__summary">
              <sami-icon name="code" size={16}></sami-icon>
              <span>{heading}</span>
              <sami-icon class="sami-code-snippet__chevron" name="chevron-down" size={16}></sami-icon>
            </summary>
            {this.renderBody()}
          </details>
        ) : (
          <figure class={{ 'sami-code-snippet': true, 'is-bare': this.hideHeading }} aria-label={this.hideHeading ? heading : undefined}>
            {this.hideHeading ? null : (
              <figcaption class="sami-code-snippet__summary is-static">
                <sami-icon name="code" size={16}></sami-icon>
                <span>{heading}</span>
              </figcaption>
            )}
            {this.renderBody()}
          </figure>
        )}
      </Host>
    );
  }
}
