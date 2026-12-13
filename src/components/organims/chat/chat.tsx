import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { addDays, formatDate, parseISODate, sameDay, today } from '../../../utils/date';

export interface ChatMessage {
  id: string;
  /** Nombre de quien escribe. */
  author: string;
  text: string;
  /** Fecha y hora ISO. */
  time: string;
  /** Mensaje propio (a la derecha). */
  mine?: boolean;
  avatar?: string;
  /** Estado de un mensaje propio. */
  status?: 'sending' | 'sent' | 'read';
}

/**
 * Conversación: burbujas agrupadas por autor y por día, desplazamiento al
 * último mensaje y redactor (Enter envía, Mayús+Enter salta de línea).
 * El hilo es un role="log": los lectores de pantalla anuncian lo nuevo.
 *
 * samiSend se puede cancelar (preventDefault) si la app añade el mensaje por su cuenta.
 */
@Component({
  tag: 'sami-chat',
  styleUrl: 'chat.scss',
})
export class Chat {
  @Element() host: HTMLElement;

  /** Mensajes: array o JSON, del más antiguo al más reciente. */
  @Prop({ mutable: true }) messages: string | ChatMessage[] = [];

  /** Nombre del contacto o del canal (cabecera). */
  @Prop() heading?: string;

  /** Texto bajo el nombre (p. ej. «En línea»). */
  @Prop() subheading?: string;

  /** Avatar del contacto en la cabecera. */
  @Prop() avatar?: string;

  /** Estado del contacto. */
  @Prop() status?: 'online' | 'away' | 'busy' | 'offline';

  /** Tu nombre, para los mensajes enviados desde el redactor. */
  @Prop() me: string = '';

  /** Muestra el redactor. */
  @Prop() composer: boolean = true;

  /** Placeholder del redactor. */
  @Prop() placeholder?: string;

  /** Altura del hilo (CSS); por defecto ocupa el alto disponible. */
  @Prop() height?: string;

  /** Nombre accesible del hilo de mensajes (por defecto «Mensajes»). */
  @Prop() label?: string;

  /** Envío desde el redactor; detalle: el texto. Cancelable. */
  @Event({ cancelable: true }) samiSend: EventEmitter<string>;

  @State() draft = '';

  private id = uniqueId('sami-chat');
  private logEl?: HTMLElement;
  private inputEl?: HTMLTextAreaElement;
  private lastCount = -1;

  private list(): ChatMessage[] {
    return parseJson<ChatMessage[]>(this.messages, []);
  }

  /** Añade un mensaje al final (p. ej. la respuesta recibida por websocket). */
  @Method()
  async addMessage(msg: ChatMessage) {
    this.messages = this.list().concat(msg);
  }

  /** Enfoca el redactor. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  componentDidRender() {
    const n = this.list().length;
    if (n !== this.lastCount && this.logEl) {
      this.lastCount = n;
      this.logEl.scrollTop = this.logEl.scrollHeight;
    }
  }

  private send = () => {
    const text = this.draft.trim();
    if (!text) return;
    const ev = this.samiSend.emit(text);
    if (!ev.defaultPrevented) {
      this.messages = this.list().concat({ id: `${Date.now()}`, author: this.me || t('you'), text, time: new Date().toISOString(), mine: true, status: 'sent' });
    }
    this.draft = '';
    if (this.inputEl) {
      this.inputEl.value = '';
      this.inputEl.style.height = '';
      this.inputEl.focus();
    }
  };

  private clock(iso: string): string {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric', minute: '2-digit' }).format(d);
    } catch (e) {
      return iso.slice(11, 16);
    }
  }

  private dayLabel(d: Date): string {
    const now = today();
    if (sameDay(d, now)) return t('today');
    if (sameDay(d, addDays(now, -1)) && typeof (Intl as any).RelativeTimeFormat === 'function') {
      const s = new (Intl as any).RelativeTimeFormat(getLocale(), { numeric: 'auto' }).format(-1, 'day');
      return s.charAt(0).toUpperCase() + s.slice(1);
    }
    return formatDate(d, 'medium');
  }

  render() {
    const list = this.list();
    let prevDay = '';
    let prevAuthor = '';
    return (
      <Host>
        <section class="sami-chat" aria-labelledby={this.heading ? `${this.id}-title` : undefined}>
          {this.heading ? (
            <header class="sami-chat__head">
              <sami-avatar name={this.heading} src={this.avatar} size={36} status={this.status} decorative></sami-avatar>
              <div class="sami-chat__who">
                <h2 class="sami-chat__title" id={`${this.id}-title`}>
                  {this.heading}
                </h2>
                {this.subheading ? <p class="sami-chat__sub">{this.subheading}</p> : null}
              </div>
              <div class="sami-chat__actions">
                <slot name="actions"></slot>
              </div>
            </header>
          ) : null}
          <div class="sami-chat__log" role="log" aria-live="polite" aria-label={this.label || t('messages')} tabindex="0" ref={el => (this.logEl = el)} style={this.height ? { height: this.height } : undefined}>
            {list.map(m => {
              const d = parseISODate(m.time) || today();
              const dayKey = m.time.slice(0, 10);
              const sep = dayKey !== prevDay;
              const first = sep || m.author !== prevAuthor;
              prevDay = dayKey;
              prevAuthor = m.author;
              return [
                sep ? (
                  <div class="sami-chat__day" role="separator">
                    <span>{this.dayLabel(d)}</span>
                  </div>
                ) : null,
                <div class={{ 'sami-chat__msg': true, 'is-mine': !!m.mine, 'is-first': first }}>
                  {!m.mine ? <span class="sami-chat__avatar">{first ? <sami-avatar name={m.author} src={m.avatar} size={28} decorative></sami-avatar> : null}</span> : null}
                  <div class="sami-chat__bubble-wrap">
                    {first && !m.mine ? <span class="sami-chat__author">{m.author}</span> : <span class="sami-visually-hidden">{m.mine ? t('you') : m.author}: </span>}
                    <p class="sami-chat__bubble">{m.text}</p>
                    <span class="sami-chat__meta">
                      <time dateTime={m.time}>{this.clock(m.time)}</time>
                      {m.mine && m.status ? (
                        <span class={`sami-chat__status sami-chat__status--${m.status}`} title={m.status === 'read' ? t('read') : undefined}>
                          <sami-icon name={m.status === 'read' ? 'check-check' : m.status === 'sending' ? 'clock' : 'check'} size={12}></sami-icon>
                          {m.status === 'read' ? <span class="sami-visually-hidden">{t('read')}</span> : null}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>,
              ];
            })}
          </div>
          {this.composer ? (
            <form
              class="sami-chat__composer"
              onSubmit={(ev: Event) => {
                ev.preventDefault();
                this.send();
              }}
            >
              <slot name="composer-start"></slot>
              <label class="sami-visually-hidden" htmlFor={`${this.id}-input`}>
                {this.placeholder || t('typeMessage')}
              </label>
              <textarea
                id={`${this.id}-input`}
                ref={el => (this.inputEl = el)}
                class="sami-chat__input"
                rows={1}
                placeholder={this.placeholder || t('typeMessage')}
                onInput={(ev: Event) => {
                  const el = ev.target as HTMLTextAreaElement;
                  this.draft = el.value;
                  el.style.height = 'auto';
                  el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
                }}
                onKeyDown={(ev: KeyboardEvent) => {
                  if (ev.key === 'Enter' && !ev.shiftKey && !(ev as any).isComposing) {
                    ev.preventDefault();
                    this.send();
                  }
                }}
              ></textarea>
              <sami-button type="submit" variant="primary" icon="send" iconOnly label={t('send')} disabled={!this.draft.trim()}></sami-button>
            </form>
          ) : null}
        </section>
      </Host>
    );
  }
}
