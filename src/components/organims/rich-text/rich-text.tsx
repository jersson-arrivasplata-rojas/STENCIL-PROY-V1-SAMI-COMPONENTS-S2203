import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { htmlText, safeHref, sanitizeHtml } from '../../../utils/sanitize';

type Tool = 'bold' | 'italic' | 'underline' | 'strike' | 'heading' | 'bulletList' | 'numberedList' | 'quote' | 'code' | 'codeBlock' | 'hr' | 'link' | 'clear' | 'undo' | 'redo' | '|';

const TOOLS: Record<Exclude<Tool, '|'>, { icon: string; label: string; key?: string; toggle?: boolean }> = {
  bold: { icon: 'bold', label: 'bold', key: 'B', toggle: true },
  italic: { icon: 'italic', label: 'italic', key: 'I', toggle: true },
  underline: { icon: 'underline', label: 'underline', key: 'U', toggle: true },
  strike: { icon: 'strikethrough', label: 'strike', toggle: true },
  heading: { icon: 'heading', label: 'heading', toggle: true },
  bulletList: { icon: 'list', label: 'bulletList', toggle: true },
  numberedList: { icon: 'list-ordered', label: 'numberedList', toggle: true },
  quote: { icon: 'quote', label: 'quote', toggle: true },
  code: { icon: 'code', label: 'inlineCode', key: 'E', toggle: true },
  codeBlock: { icon: 'square-code', label: 'codeBlock', toggle: true },
  hr: { icon: 'separator', label: 'divider' },
  link: { icon: 'link', label: 'link', key: 'K', toggle: true },
  clear: { icon: 'remove-formatting', label: 'clearFormat' },
  undo: { icon: 'undo', label: 'undo', key: 'Z' },
  redo: { icon: 'redo', label: 'redo', key: 'Y' },
};

const DEFAULT_TOOLBAR = 'bold italic underline strike code | heading bulletList numberedList quote codeBlock hr | link clear | undo redo';

/** Atajos tipo Markdown al principio de una línea (seguidos de espacio). */
const MD_BLOCKS: Record<string, [string, string?]> = {
  '#': ['formatBlock', '<h2>'],
  '##': ['formatBlock', '<h2>'],
  '###': ['formatBlock', '<h3>'],
  '>': ['formatBlock', '<blockquote>'],
  '-': ['insertUnorderedList'],
  '*': ['insertUnorderedList'],
  '1.': ['insertOrderedList'],
};

/**
 * Editor de texto enriquecido ligero: negrita, cursiva, subrayado, tachado,
 * título, listas, cita y enlaces. El valor es HTML saneado (solo etiquetas
 * básicas, sin estilos ni scripts), también al pegar desde Word o la web.
 *
 * Teclado: Ctrl/⌘ + B, I, U, E (código), K (enlace), Z, Y. En la barra, ← →
 * recorren los botones y Tab vuelve al texto. Atajos Markdown al empezar una
 * línea: `# ` título, `- ` o `* ` lista, `1. ` lista numerada, `> ` cita,
 * ` ``` ` + Intro bloque de código y `---` + Intro separador.
 */
@Component({
  tag: 'sami-rich-text',
  styleUrl: 'rich-text.scss',
})
export class RichText {
  @Element() host: HTMLElement;

  /** Etiqueta. */
  @Prop() label?: string;

  /** Oculta la etiqueta visible. */
  @Prop() hideLabel: boolean = false;

  /** Contenido HTML. Se sanea al asignarlo. */
  @Prop({ mutable: true }) value: string = '';

  /** Texto cuando está vacío. */
  @Prop() placeholder?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** Máximo de caracteres (de texto, sin etiquetas). Muestra contador. */
  @Prop() maxlength?: number;

  /** Altura mínima en líneas. */
  @Prop() rows: number = 6;

  /** Herramientas, separadas por espacios; `|` agrupa. */
  @Prop() toolbar: string = DEFAULT_TOOLBAR;

  /** Nombre para formularios (se envía el HTML saneado). */
  @Prop() name?: string;

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Solo lectura: muestra el contenido con formato, sin barra ni edición. */
  @Prop() readonly: boolean = false;

  /** Muestra el número de palabras en el pie. */
  @Prop() wordCount: boolean = false;

  /** Atajos Markdown al principio de línea (`# `, `- `, `1. `, `> `…). */
  @Prop() markdownShortcuts: boolean = true;

  /** En cada cambio; detalle: HTML saneado. */
  @Event() samiInput: EventEmitter<string>;

  /** Al salir del editor si el contenido cambió. */
  @Event() samiChange: EventEmitter<string>;

  @State() active: Record<string, boolean> = {};
  @State() linkOpen = false;
  @State() linkUrl = '';
  @State() linkError = false;
  @State() chars = 0;
  @State() words = 0;
  @State() empty = true;
  @State() toolIndex = 0;

  private id = uniqueId('sami-rte');
  private editorEl?: HTMLElement;
  private linkInput?: HTMLInputElement;
  private savedRange: Range | null = null;
  private lastEmitted = '';
  private valueAtFocus = '';

  componentWillLoad() {
    // Contador y estado vacío antes del primer render
    const clean = sanitizeHtml(this.value || '');
    this.updateCounts(clean);
  }

  componentDidLoad() {
    this.writeValue(this.value);
    document.addEventListener('selectionchange', this.onSelection);
  }

  disconnectedCallback() {
    document.removeEventListener('selectionchange', this.onSelection);
  }

  @Watch('value')
  onValue(v: string) {
    // Solo si viene de fuera: reescribir el DOM mueve el cursor
    if (v !== this.lastEmitted) this.writeValue(v);
  }

  private writeValue(v: string) {
    if (!this.editorEl) return;
    const clean = sanitizeHtml(v || '');
    this.editorEl.innerHTML = clean;
    this.lastEmitted = clean;
    this.updateCounts(clean);
  }

  private updateCounts(html: string) {
    const text = htmlText(html);
    this.chars = text.length;
    const w = text.trim().match(/\S+/g);
    this.words = w ? w.length : 0;
    this.empty = !html;
  }

  private tools(): Tool[] {
    return (this.toolbar || DEFAULT_TOOLBAR).split(/\s+/).filter(x => x === '|' || (TOOLS as any)[x]) as Tool[];
  }

  private exec(cmd: string, arg?: string) {
    try {
      document.execCommand(cmd, false, arg);
    } catch (e) {
      /* navegador sin el comando: no hace nada */
    }
  }

  private inEditor(node: Node | null): boolean {
    return !!node && !!this.editorEl && (node === this.editorEl || this.editorEl.contains(node));
  }

  private onSelection = () => {
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount || !this.inEditor(sel.anchorNode)) return;
    const block = String(this.query('formatBlock') || '').toLowerCase();
    const anchor = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? (sel.anchorNode as Element) : sel.anchorNode.parentElement);
    this.active = {
      bold: this.state('bold'),
      italic: this.state('italic'),
      underline: this.state('underline'),
      strike: this.state('strikeThrough'),
      heading: block === 'h2' || block === 'h3',
      bulletList: this.state('insertUnorderedList'),
      numberedList: this.state('insertOrderedList'),
      quote: block === 'blockquote' || !!(anchor && anchor.closest && anchor.closest('blockquote')),
      code: !!(anchor && anchor.closest && anchor.closest('code')) && !(anchor && anchor.closest && anchor.closest('pre')),
      codeBlock: block === 'pre' || !!(anchor && anchor.closest && anchor.closest('pre')),
      link: !!(anchor && anchor.closest && anchor.closest('a')),
    };
  };

  private state(cmd: string): boolean {
    try {
      return document.queryCommandState(cmd);
    } catch (e) {
      return false;
    }
  }

  private query(cmd: string): string {
    try {
      return document.queryCommandValue(cmd);
    } catch (e) {
      return '';
    }
  }

  private emitInput() {
    if (!this.editorEl) return;
    const html = sanitizeHtml(this.editorEl.innerHTML);
    this.lastEmitted = html;
    this.value = html;
    this.updateCounts(html);
    this.samiInput.emit(html);
  }

  /** Código en línea: envuelve la selección en <code> o lo quita si ya lo está. */
  private toggleCode() {
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount) return;
    const node = sel.anchorNode;
    const el = node && (node.nodeType === 1 ? (node as Element) : node.parentElement);
    const code = el && el.closest ? (el.closest('code') as HTMLElement | null) : null;
    if (code && this.inEditor(code)) {
      const text = document.createTextNode(code.textContent || '');
      code.parentNode?.replaceChild(text, code);
      const r = document.createRange();
      r.selectNodeContents(text);
      sel.removeAllRanges();
      sel.addRange(r);
      return;
    }
    if (sel.isCollapsed) return;
    this.exec('insertHTML', `<code>${escapeHtml(sel.toString())}</code>&#8203;`);
  }

  /** Bloque actual (hijo directo del editor) que contiene el cursor. */
  private currentBlock(): HTMLElement | null {
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount || !this.editorEl) return null;
    let n: Node | null = sel.anchorNode;
    while (n && n.parentNode !== this.editorEl) n = n.parentNode;
    return n && n.nodeType === 1 ? (n as HTMLElement) : null;
  }

  /** Vacía el bloque y deja el cursor dentro, para aplicar un formato de bloque. */
  private resetBlock(block: HTMLElement) {
    block.innerHTML = '<br>';
    const r = document.createRange();
    r.setStart(block, 0);
    r.collapse(true);
    const sel = document.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(r);
  }

  /** Atajos Markdown: devuelve true si se aplicó alguno. */
  private markdown(ev: KeyboardEvent): boolean {
    if (!this.markdownShortcuts || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
    if (ev.key !== ' ' && ev.key !== 'Enter') return false;
    const sel = document.getSelection();
    if (!sel || !sel.isCollapsed) return false;
    const block = this.currentBlock();
    if (!block || !/^(P|DIV)$/.test(block.nodeName)) return false;
    const text = (block.textContent || '').replace(/\u00a0/g, ' ').trim();
    if (ev.key === ' ' && MD_BLOCKS[text]) {
      ev.preventDefault();
      const [cmd, arg] = MD_BLOCKS[text];
      this.resetBlock(block);
      this.exec(cmd, arg);
      if (text === '###') this.exec('formatBlock', '<h3>');
      return true;
    }
    if (ev.key === 'Enter' && (text === '---' || text === '***')) {
      ev.preventDefault();
      this.resetBlock(block);
      this.exec('insertHorizontalRule');
      return true;
    }
    if (ev.key === 'Enter' && text === '```') {
      ev.preventDefault();
      this.resetBlock(block);
      this.exec('formatBlock', '<pre>');
      return true;
    }
    return false;
  }

  private run(tool: Exclude<Tool, '|'>) {
    if (this.disabled || this.readonly) return;
    this.editorEl?.focus();
    switch (tool) {
      case 'bold':
        this.exec('bold');
        break;
      case 'italic':
        this.exec('italic');
        break;
      case 'underline':
        this.exec('underline');
        break;
      case 'strike':
        this.exec('strikeThrough');
        break;
      case 'heading':
        this.exec('formatBlock', this.active.heading ? '<p>' : '<h2>');
        break;
      case 'quote':
        this.exec('formatBlock', this.active.quote ? '<p>' : '<blockquote>');
        break;
      case 'code':
        this.toggleCode();
        break;
      case 'codeBlock':
        this.exec('formatBlock', this.active.codeBlock ? '<p>' : '<pre>');
        break;
      case 'hr':
        this.exec('insertHorizontalRule');
        break;
      case 'bulletList':
        this.exec('insertUnorderedList');
        break;
      case 'numberedList':
        this.exec('insertOrderedList');
        break;
      case 'clear':
        this.exec('removeFormat');
        this.exec('unlink');
        this.exec('formatBlock', '<p>');
        break;
      case 'undo':
        this.exec('undo');
        break;
      case 'redo':
        this.exec('redo');
        break;
      case 'link':
        this.openLink();
        return;
    }
    this.onSelection();
    this.emitInput();
  }

  private openLink() {
    const sel = document.getSelection();
    this.savedRange = sel && sel.rangeCount && this.inEditor(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    const anchor = this.savedRange && (this.savedRange.startContainer.nodeType === 1 ? (this.savedRange.startContainer as Element) : this.savedRange.startContainer.parentElement);
    const a = anchor && anchor.closest ? (anchor.closest('a') as HTMLAnchorElement | null) : null;
    this.linkUrl = a ? a.getAttribute('href') || '' : 'https://';
    this.linkError = false;
    this.linkOpen = true;
    requestAnimationFrame(() => {
      this.linkInput?.focus();
      this.linkInput?.select();
    });
  }

  private restoreSelection() {
    this.editorEl?.focus();
    if (!this.savedRange) return;
    const sel = document.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(this.savedRange);
  }

  private applyLink = () => {
    const href = safeHref(this.linkUrl);
    if (!href) {
      this.linkError = true;
      this.linkInput?.focus();
      return;
    }
    this.restoreSelection();
    const sel = document.getSelection();
    if (sel && sel.isCollapsed) this.exec('insertHTML', `<a href="${href.replace(/"/g, '&quot;')}">${escapeHtml(href)}</a>`);
    else this.exec('createLink', href);
    this.linkOpen = false;
    this.emitInput();
  };

  private removeLink = () => {
    this.restoreSelection();
    this.exec('unlink');
    this.linkOpen = false;
    this.emitInput();
  };

  private cancelLink = () => {
    this.linkOpen = false;
    this.restoreSelection();
  };

  private onEditorKey = (ev: KeyboardEvent) => {
    if (this.markdown(ev)) {
      this.onSelection();
      this.emitInput();
      return;
    }
    const mod = ev.ctrlKey || ev.metaKey;
    if (!mod || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'k') {
      ev.preventDefault();
      this.run('link');
    } else if (k === 'e') {
      ev.preventDefault();
      this.run('code');
    } else if (k === 'b' || k === 'i' || k === 'u') {
      // Los navegadores ya lo aplican; solo se refresca el estado de la barra
      requestAnimationFrame(() => {
        this.onSelection();
        this.emitInput();
      });
    }
  };

  private onPaste = (ev: ClipboardEvent) => {
    const data = ev.clipboardData;
    if (!data) return;
    ev.preventDefault();
    const html = data.getData('text/html');
    if (html) this.exec('insertHTML', sanitizeHtml(html));
    else this.exec('insertText', data.getData('text/plain'));
    this.emitInput();
  };

  private onToolbarKey = (ev: KeyboardEvent) => {
    const buttons = Array.from(this.host.querySelectorAll('.sami-rte__tool')) as HTMLButtonElement[];
    if (!buttons.length) return;
    let i = this.toolIndex;
    if (ev.key === 'ArrowRight') i = (i + 1) % buttons.length;
    else if (ev.key === 'ArrowLeft') i = (i - 1 + buttons.length) % buttons.length;
    else if (ev.key === 'Home') i = 0;
    else if (ev.key === 'End') i = buttons.length - 1;
    else return;
    ev.preventDefault();
    this.toolIndex = i;
    buttons[i].focus();
  };

  render() {
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const countId = `${this.id}-count`;
    const labelId = `${this.id}-label`;
    const over = !!this.maxlength && this.chars > this.maxlength;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null, this.maxlength ? countId : null].filter(Boolean).join(' ') || undefined;
    let btn = -1;

    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-rte': true, 'sami-rte--readonly': this.readonly, 'sami-field--invalid': !!this.error || over, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <span id={labelId} class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </span>
          ) : null}
          <div class="sami-rte__box">
            <div key="toolbar" class="sami-rte__toolbar" hidden={this.readonly} role="toolbar" aria-label={t('formatting')} aria-controls={`${this.id}-editor`} onKeyDown={this.onToolbarKey}>
              {this.tools().map(tool => {
                if (tool === '|') return <span class="sami-rte__sep" aria-hidden="true"></span>;
                const def = TOOLS[tool];
                btn++;
                const mine = btn;
                const label = t(def.label) + (def.key ? ` (${isMac() ? '⌘' : 'Ctrl+'}${def.key})` : '');
                return (
                  <button
                    type="button"
                    class={{ 'sami-rte__tool': true, 'is-on': !!this.active[tool] }}
                    tabindex={mine === this.toolIndex ? 0 : -1}
                    aria-label={label}
                    title={label}
                    aria-pressed={def.toggle ? (this.active[tool] ? 'true' : 'false') : undefined}
                    disabled={this.disabled}
                    onPointerDown={(ev: PointerEvent) => ev.preventDefault() /* conserva la selección del texto */}
                    onFocus={() => (this.toolIndex = mine)}
                    onClick={() => this.run(tool)}
                  >
                    <sami-icon name={def.icon} size={16}></sami-icon>
                  </button>
                );
              })}
            </div>
            {this.linkOpen ? (
              <div key="linkbar" class="sami-rte__linkbar">
                <label class="sami-visually-hidden" htmlFor={`${this.id}-url`}>
                  {t('linkUrl')}
                </label>
                <div class={{ 'sami-field__control': true, 'sami-field__control--sm': true, 'sami-rte__url': true }}>
                  <input
                    ref={el => (this.linkInput = el)}
                    id={`${this.id}-url`}
                    class="sami-field__input"
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                    value={this.linkUrl}
                    aria-invalid={this.linkError ? 'true' : undefined}
                    aria-describedby={this.linkError ? `${this.id}-urlerr` : undefined}
                    onInput={(ev: Event) => {
                      this.linkUrl = (ev.target as HTMLInputElement).value;
                      this.linkError = false;
                    }}
                    onKeyDown={(ev: KeyboardEvent) => {
                      if (ev.key === 'Enter') {
                        ev.preventDefault();
                        this.applyLink();
                      } else if (ev.key === 'Escape') {
                        ev.preventDefault();
                        ev.stopPropagation();
                        this.cancelLink();
                      }
                    }}
                  />
                </div>
                <sami-button size="sm" variant="primary" label={t('apply')} onClick={this.applyLink}></sami-button>
                {this.active.link ? <sami-button size="sm" variant="ghost" label={t('removeLink')} onClick={this.removeLink}></sami-button> : null}
                <sami-button size="sm" variant="ghost" label={t('cancel')} onClick={this.cancelLink}></sami-button>
                {this.linkError ? (
                  <p class="sami-field__error sami-rte__urlerr" id={`${this.id}-urlerr`}>
                    <sami-icon name="alert-triangle" size={14}></sami-icon>
                    <span>{t('invalidUrl')}</span>
                  </p>
                ) : null}
              </div>
            ) : null}
            <div
              key="editor"
              ref={el => (this.editorEl = el)}
              id={`${this.id}-editor`}
              class={{ 'sami-rte__editor': true, 'is-empty': this.empty }}
              contentEditable={this.disabled || this.readonly ? 'false' : 'true'}
              role="textbox"
              aria-multiline="true"
              aria-labelledby={this.label ? labelId : undefined}
              aria-label={this.label ? undefined : t('formatting')}
              aria-describedby={describedBy}
              aria-invalid={this.error || over ? 'true' : undefined}
              aria-required={this.required ? 'true' : undefined}
              aria-disabled={this.disabled ? 'true' : undefined}
              aria-readonly={this.readonly ? 'true' : undefined}
              data-placeholder={this.placeholder}
              style={{ minHeight: `calc(${Math.max(2, this.rows)} * 1.6em + 24px)` }}
              onInput={() => this.emitInput()}
              onKeyDown={this.onEditorKey}
              onPaste={this.onPaste}
              onFocus={() => {
                this.exec('defaultParagraphSeparator', 'p');
                this.valueAtFocus = this.lastEmitted;
              }}
              onBlur={() => {
                if (this.lastEmitted !== this.valueAtFocus) this.samiChange.emit(this.lastEmitted);
              }}
            ></div>
          </div>
          {this.name ? <input type="hidden" name={this.name} value={this.value} /> : null}
          {this.hint || this.maxlength || this.wordCount ? (
            <div class="sami-rte__foot">
              {this.hint ? (
                <p class="sami-field__hint" id={hintId}>
                  {this.hint}
                </p>
              ) : (
                <span></span>
              )}
              {this.maxlength || this.wordCount ? (
                <span class={{ 'sami-rte__count': true, 'is-over': over }} id={countId}>
                  {[this.wordCount ? t('wordsCount', { n: this.words }) : null, this.maxlength ? t('characters', { n: this.chars, max: this.maxlength }) : null].filter(Boolean).join(' · ')}
                </span>
              ) : null}
            </div>
          ) : null}
          {this.error ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{this.error}</span>
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function isMac(): boolean {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
}
