import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';

export interface CommandItem {
  id?: string;
  label: string;
  group?: string;
  icon?: string;
  href?: string;
  hint?: string;
  keywords?: string;
}

/**
 * Paleta de comandos / buscador global (⌘K o Ctrl K, o el buscador de <sami-topbar>).
 * Patrón combobox + listbox: ↑↓ mueven, Enter abre, Esc limpia y luego cierra.
 */
@Component({
  tag: 'sami-command-palette',
  styleUrl: 'command-palette.scss',
})
export class CommandPalette {
  @Element() host: HTMLElement;

  /** Elementos buscables (array o JSON). */
  @Prop() items: string | CommandItem[] = [];

  /** Placeholder del campo. */
  @Prop() placeholder: string = 'Busca páginas, informes y acciones…';

  /** Atajo global ⌘K / Ctrl K. */
  @Prop() hotkey: boolean = true;

  @State() open = false;
  @State() query = '';
  @State() activeIndex = 0;

  /** Se emite al elegir un elemento (si no tiene href, gestiona tú la acción). */
  @Event() samiSelect: EventEmitter<CommandItem>;

  private dialogEl?: HTMLDialogElement;
  private inputEl?: HTMLInputElement;
  private listId = uniqueId('sami-cmd-list');

  /** Abre la paleta. */
  @Method()
  async show() {
    this.setOpen(true);
  }

  /** Cierra la paleta. */
  @Method()
  async hide() {
    this.setOpen(false);
  }

  @Listen('keydown', { target: 'document' })
  onHotkey(ev: KeyboardEvent) {
    if (!this.hotkey) return;
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      this.setOpen(!this.open);
    }
  }

  @Listen('samiOpenCommand', { target: 'document' })
  onOpenRequest() {
    this.setOpen(true);
  }

  private setOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      this.query = '';
      this.activeIndex = 0;
      openDialog(dlg, () => this.setOpen(false));
      this.open = true;
      requestAnimationFrame(() => this.inputEl?.focus());
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  private all(): CommandItem[] {
    return parseJson<CommandItem[]>(this.items, []);
  }

  private results(): CommandItem[] {
    const q = norm(this.query.trim());
    const list = this.all();
    if (!q) return list;
    const terms = q.split(/\s+/);
    return list
      .map(it => {
        const hay = norm(`${it.label} ${it.group || ''} ${it.keywords || ''}`);
        if (!terms.every(term => hay.includes(term))) return null;
        const score = norm(it.label).startsWith(terms[0]) ? 0 : 1;
        return { it, score };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score)
      .map(x => x.it);
  }

  private choose(item?: CommandItem) {
    if (!item) return;
    const ev = this.samiSelect.emit(item);
    this.setOpen(false);
    if (item.href && !ev.defaultPrevented) window.location.href = item.href;
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    const res = this.results();
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.activeIndex = res.length ? (this.activeIndex + 1) % res.length : 0;
      this.scrollActive();
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.activeIndex = res.length ? (this.activeIndex - 1 + res.length) % res.length : 0;
      this.scrollActive();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      this.choose(res[this.activeIndex]);
    } else if (ev.key === 'Escape' && this.query) {
      // primer Esc limpia; el segundo cierra (cancel nativo del <dialog>)
      ev.preventDefault();
      this.query = '';
      this.activeIndex = 0;
    }
  };

  private scrollActive() {
    requestAnimationFrame(() => {
      const el = this.host.querySelector(`#${this.listId}-opt-${this.activeIndex}`);
      el?.scrollIntoView({ block: 'nearest' });
    });
  }

  render() {
    const res = this.results();
    let lastGroup: string | undefined;
    const activeId = res.length ? `${this.listId}-opt-${this.activeIndex}` : undefined;
    return (
      <Host>
        <dialog
          class="sami-cmd"
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          aria-label={t('search')}
          onClose={() => (this.open = false)}
          {...({
            onCancel: (ev: Event) => {
              if (this.query) {
                ev.preventDefault();
                this.query = '';
              }
            },
          } as any)}
          onClick={(ev: MouseEvent) => {
            if (ev.target === this.dialogEl) this.setOpen(false);
          }}
        >
          <div class="sami-cmd__box">
            <div class="sami-cmd__search">
              <sami-icon name="search" size={18}></sami-icon>
              <input
                ref={el => (this.inputEl = el)}
                class="sami-cmd__input"
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={this.listId}
                aria-activedescendant={activeId}
                aria-autocomplete="list"
                autoComplete="off"
                maxLength={256}
                spellcheck={false}
                placeholder={this.placeholder}
                value={this.query}
                onInput={(ev: Event) => {
                  this.query = (ev.target as HTMLInputElement).value;
                  this.activeIndex = 0;
                }}
                onKeyDown={this.onKeyDown}
              />
              <sami-kbd>Esc</sami-kbd>
            </div>
            <ul class="sami-cmd__list" id={this.listId} role="listbox" aria-label={t('search')}>
              {res.map((it, i) => {
                const header = it.group && it.group !== lastGroup ? it.group : null;
                lastGroup = it.group;
                return [
                  header ? (
                    <li class="sami-cmd__group" role="presentation">
                      {header}
                    </li>
                  ) : null,
                  <li
                    id={`${this.listId}-opt-${i}`}
                    role="option"
                    aria-selected={i === this.activeIndex ? 'true' : 'false'}
                    class={{ 'sami-cmd__option': true, 'is-active': i === this.activeIndex }}
                    onPointerMove={() => i !== this.activeIndex && (this.activeIndex = i)}
                    onClick={() => this.choose(it)}
                  >
                    <sami-icon name={it.icon || 'arrow-right'} size={16}></sami-icon>
                    <span class="sami-cmd__label">{it.label}</span>
                    {it.hint ? <span class="sami-cmd__hint">{it.hint}</span> : null}
                  </li>,
                ];
              })}
            </ul>
            {!res.length ? (
              <div class="sami-cmd__empty" role="status">
                <p class="sami-cmd__empty-title">{t('noResultsFor', { q: this.query.trim() })}</p>
                <p class="sami-cmd__empty-hint">{t('noResultsHint')}</p>
              </div>
            ) : null}
            <footer class="sami-cmd__foot" aria-hidden="true">
              <span>
                <sami-kbd>↑</sami-kbd>
                <sami-kbd>↓</sami-kbd> {t('moveHint')}
              </span>
              <span>
                <sami-kbd>Enter</sami-kbd> {t('selectHint')}
              </span>
              <span>
                <sami-kbd>Esc</sami-kbd> {t('closeHint')}
              </span>
            </footer>
          </div>
        </dialog>
      </Host>
    );
  }
}

function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
