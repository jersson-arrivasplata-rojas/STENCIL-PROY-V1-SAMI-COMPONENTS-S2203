import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { initials, parseJson, relativeTime, uniqueId } from '../../../utils/format';
import { confirmDialog } from '../../../utils/dialogs';
import { getLocale, t } from '../../../utils/i18n';

export interface CommentItem {
  id: string;
  author: string;
  avatar?: string;
  /** Fecha (ISO). */
  date: string;
  text: string;
  likes?: number;
  liked?: boolean;
  /** Fijado arriba. */
  pinned?: boolean;
  /** Es el autor del contenido (insignia «Autor»). */
  isAuthor?: boolean;
  /** Es del usuario actual (puede editar y eliminar). */
  mine?: boolean;
  edited?: boolean;
  replies?: CommentItem[];
}

export interface CommentUser {
  name: string;
  avatar?: string;
}

/**
 * Hilo de comentarios: caja para escribir (Ctrl + Intro publica), orden por
 * relevancia o recientes, «Leer más» en textos largos, me gusta, responder
 * (un nivel), «Ver N respuestas», fijado, insignia de autor, editar y
 * eliminar los propios. Los cambios se ven al momento y se avisan con
 * eventos para guardarlos en el servidor.
 */
@Component({
  tag: 'sami-comments',
  styleUrl: 'comments.scss',
})
export class Comments {
  @Element() el: HTMLElement;

  /** Comentarios (array o JSON). */
  @Prop() comments: string | CommentItem[] = [];

  /** Total a mostrar en el título (por defecto, los cargados). */
  @Prop() count?: number;

  /** Usuario actual (objeto o JSON). Sin él, no se puede comentar. */
  @Prop() currentUser?: string | CommentUser;

  /** Orden. */
  @Prop({ mutable: true }) sort: 'top' | 'new' = 'top';

  /** Título. */
  @Prop() heading?: string;

  /** Máximo de caracteres. */
  @Prop() maxLength: number = 1000;

  /** Solo lectura. */
  @Prop() readonly: boolean = false;

  /** Al publicar un comentario o respuesta. */
  @Event() samiComment: EventEmitter<{ comment: CommentItem; parentId?: string }>;

  /** Al marcar o quitar «me gusta». */
  @Event() samiLike: EventEmitter<{ id: string; liked: boolean; likes: number }>;

  /** Al editar un comentario propio. */
  @Event() samiEdit: EventEmitter<{ id: string; text: string }>;

  /** Al eliminar un comentario propio. */
  @Event() samiDelete: EventEmitter<{ id: string }>;

  @State() items: CommentItem[] = [];
  @State() draft = '';
  @State() composing = false;
  @State() replyTo?: string;
  @State() replyDraft = '';
  @State() editing?: string;
  @State() editDraft = '';
  @State() openReplies: Record<string, boolean> = {};
  @State() expanded: Record<string, boolean> = {};
  @State() notice = '';

  private id = uniqueId('sami-cmt');
  private focusSel?: string;

  @Watch('comments')
  load() {
    this.items = parseJson<CommentItem[]>(this.comments, []);
  }

  componentWillLoad() {
    this.load();
  }

  componentDidRender() {
    if (!this.focusSel) return;
    const el = this.el.querySelector(this.focusSel) as HTMLElement;
    this.focusSel = undefined;
    el?.focus();
  }

  private user(): CommentUser | null {
    return this.currentUser ? parseJson<CommentUser>(this.currentUser, null as any) : null;
  }

  private sorted(list: CommentItem[]) {
    const pinned = list.filter(c => c.pinned);
    const rest = list.filter(c => !c.pinned);
    const when = (c: CommentItem) => Date.parse(c.date) || 0;
    rest.sort((a, b) => (this.sort === 'new' ? when(b) - when(a) : (b.likes || 0) - (a.likes || 0) || when(b) - when(a)));
    return [...pinned, ...rest];
  }

  private map(fn: (c: CommentItem) => CommentItem | null, list = this.items): CommentItem[] {
    return list
      .map(c => {
        const r = fn(c);
        if (!r) return null;
        return r.replies ? { ...r, replies: this.map(fn, r.replies) } : r;
      })
      .filter(Boolean) as CommentItem[];
  }

  /** Publica un comentario (también lo hace el botón). */
  @Method()
  async addComment(text: string, parentId?: string) {
    const u = this.user();
    const body = text.trim().slice(0, this.maxLength);
    if (!u || !body) return;
    const c: CommentItem = { id: `local-${Date.now()}`, author: u.name, avatar: u.avatar, date: new Date().toISOString(), text: body, likes: 0, mine: true };
    if (parentId) {
      this.items = this.items.map(p => (p.id === parentId ? { ...p, replies: [...(p.replies || []), c] } : p));
      this.openReplies = { ...this.openReplies, [parentId]: true };
    } else this.items = [c, ...this.items];
    this.notice = t('cmtPublished');
    this.samiComment.emit({ comment: c, parentId });
  }

  private like(c: CommentItem) {
    const liked = !c.liked;
    const likes = Math.max(0, (c.likes || 0) + (liked ? 1 : -1));
    this.items = this.map(x => (x.id === c.id ? { ...x, liked, likes } : x));
    this.samiLike.emit({ id: c.id, liked, likes });
  }

  private async remove(c: CommentItem) {
    const ok = await confirmDialog({ title: t('cmtDeleteTitle'), message: t('cmtDeleteMsg'), confirmLabel: t('delete'), tone: 'danger' });
    if (!ok) return;
    this.items = this.map(x => (x.id === c.id ? null : x));
    this.notice = t('cmtDeleted');
    this.samiDelete.emit({ id: c.id });
    this.focusSel = `#${this.id}-new`;
  }

  private saveEdit(c: CommentItem) {
    const text = this.editDraft.trim();
    if (!text) return;
    this.items = this.map(x => (x.id === c.id ? { ...x, text, edited: true } : x));
    this.editing = undefined;
    this.samiEdit.emit({ id: c.id, text });
    this.focusSel = `[data-cmt="${c.id}"] .sami-cmt__text`;
  }

  private composer(kind: 'new' | 'reply' | 'edit', c?: CommentItem, parent?: CommentItem) {
    const u = this.user();
    const value = kind === 'new' ? this.draft : kind === 'reply' ? this.replyDraft : this.editDraft;
    const set = (v: string) => (kind === 'new' ? (this.draft = v) : kind === 'reply' ? (this.replyDraft = v) : (this.editDraft = v));
    const submit = () => {
      if (kind === 'edit') return this.saveEdit(c!);
      const pid = kind === 'reply' ? (parent || c)!.id : undefined;
      this.addComment(value, pid);
      set('');
      if (kind === 'new') this.composing = false;
      else this.replyTo = undefined;
    };
    const cancel = () => {
      set('');
      if (kind === 'new') this.composing = false;
      else if (kind === 'reply') this.replyTo = undefined;
      else this.editing = undefined;
    };
    const tid = kind === 'new' ? `${this.id}-new` : `${this.id}-${kind}-${c!.id}`;
    const open = kind !== 'new' || this.composing || !!value;
    return (
      <div class={{ 'sami-cmt__composer': true, [`is-${kind}`]: true }}>
        {kind === 'edit' ? null : (
          <span class="sami-cmt__avatar is-sm" aria-hidden="true">
            {u?.avatar ? <img src={u.avatar} alt="" loading="lazy" decoding="async" /> : initials(u?.name || '')}
          </span>
        )}
        <div class="sami-cmt__field">
          <label class="sami-visually-hidden" htmlFor={tid}>
            {kind === 'reply' ? t('cmtReplyTo', { name: (c || parent)!.author }) : kind === 'edit' ? t('cmtEdit') : t('cmtAdd')}
          </label>
          <textarea
            id={tid}
            class="sami-cmt__input"
            rows={open ? 2 : 1}
            maxlength={this.maxLength}
            placeholder={kind === 'reply' ? t('cmtReplyPlaceholder') : t('cmtPlaceholder')}
            value={value}
            onFocus={() => kind === 'new' && (this.composing = true)}
            onInput={(e: any) => set(e.target.value)}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                submit();
              } else if (e.key === 'Escape' && kind !== 'new') cancel();
            }}
          ></textarea>
          {open ? (
            <div class="sami-cmt__cbar">
              <span class="sami-cmt__chars">{value.length > this.maxLength * 0.8 ? `${value.length} / ${this.maxLength}` : ''}</span>
              <sami-button size="sm" variant="ghost" onClick={cancel}>
                {t('cancel')}
              </sami-button>
              <sami-button size="sm" variant="primary" disabled={!value.trim()} onClick={submit}>
                {kind === 'edit' ? t('save') : kind === 'reply' ? t('cmtReplyBtn') : t('cmtPublish')}
              </sami-button>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  private renderComment(c: CommentItem, parent?: CommentItem) {
    const long = c.text.length > 280 || c.text.split('\n').length > 4;
    const exp = !!this.expanded[c.id];
    const replies = c.replies || [];
    const repOpen = !!this.openReplies[c.id];
    const nf = new Intl.NumberFormat(getLocale());
    const u = this.user();
    return (
      <li class={{ 'sami-cmt__item': true, 'is-pinned': !!c.pinned }} data-cmt={c.id}>
        <span class="sami-cmt__avatar" aria-hidden="true">
          {c.avatar ? <img src={c.avatar} alt="" loading="lazy" decoding="async" /> : initials(c.author)}
        </span>
        <div class="sami-cmt__main">
          {c.pinned ? (
            <p class="sami-cmt__pin">
              <sami-icon name="bookmark" size={12}></sami-icon>
              {t('cmtPinned')}
            </p>
          ) : null}
          <p class="sami-cmt__head">
            <span class={{ 'sami-cmt__author': true, 'is-author': !!c.isAuthor }}>{c.author}</span>
            {c.isAuthor ? <span class="sami-cmt__badge">{t('cmtAuthor')}</span> : null}
            {c.date && !isNaN(Date.parse(c.date)) ? <time dateTime={c.date}>{relativeTime(c.date)}</time> : null}
            {c.edited ? <span class="sami-cmt__edited">({t('cmtEdited')})</span> : null}
          </p>
          {this.editing === c.id ? (
            this.composer('edit', c)
          ) : (
            <div>
              <p class={{ 'sami-cmt__text': true, 'is-clamped': long && !exp }} tabindex={-1}>
                {c.text}
              </p>
              {long ? (
                <button type="button" class="sami-cmt__more" aria-expanded={exp ? 'true' : 'false'} onClick={() => (this.expanded = { ...this.expanded, [c.id]: !exp })}>
                  {exp ? t('showLess') : t('cmtReadMore')}
                </button>
              ) : null}
            </div>
          )}
          {this.editing === c.id ? null : (
            <div class="sami-cmt__actions">
              <button type="button" class={{ 'sami-cmt__act': true, 'is-on': !!c.liked }} aria-pressed={c.liked ? 'true' : 'false'} disabled={this.readonly || !u} onClick={() => this.like(c)}>
                <sami-icon name="thumbs-up" size={14}></sami-icon>
                <span class="sami-visually-hidden">{t('cmtLike')}</span>
                {c.likes ? <span>{nf.format(c.likes)}</span> : null}
              </button>
              {!this.readonly && u ? (
                <button
                  type="button"
                  class="sami-cmt__act"
                  onClick={() => {
                    this.replyTo = c.id;
                    this.replyDraft = parent ? `@${c.author} ` : '';
                    this.focusSel = `#${this.id}-reply-${c.id}`;
                  }}
                >
                  {t('cmtReply')}
                </button>
              ) : null}
              {c.mine && !this.readonly ? (
                <button
                  type="button"
                  class="sami-cmt__act"
                  onClick={() => {
                    this.editing = c.id;
                    this.editDraft = c.text;
                    this.focusSel = `#${this.id}-edit-${c.id}`;
                  }}
                >
                  {t('edit')}
                </button>
              ) : null}
              {c.mine && !this.readonly ? (
                <button type="button" class="sami-cmt__act is-danger" onClick={() => this.remove(c)}>
                  {t('delete')}
                </button>
              ) : null}
            </div>
          )}
          {this.replyTo === c.id ? this.composer('reply', c, parent) : null}
          {replies.length ? (
            <div class="sami-cmt__replies">
              <button type="button" class="sami-cmt__toggle" aria-expanded={repOpen ? 'true' : 'false'} onClick={() => (this.openReplies = { ...this.openReplies, [c.id]: !repOpen })}>
                <sami-icon name={repOpen ? 'chevron-up' : 'chevron-down'} size={16}></sami-icon>
                {repOpen ? t('cmtHideReplies') : t(replies.length === 1 ? 'cmtShowReply' : 'cmtShowReplies', { n: replies.length })}
              </button>
              {repOpen ? <ul class="sami-cmt__list is-replies">{replies.map(r => this.renderComment(r, c))}</ul> : null}
            </div>
          ) : null}
        </div>
      </li>
    );
  }

  render() {
    const total = this.count ?? this.items.reduce((s, c) => s + 1 + (c.replies || []).length, 0);
    const nf = new Intl.NumberFormat(getLocale());
    return (
      <Host>
        <section class="sami-cmt" aria-labelledby={`${this.id}-h`}>
          <header class="sami-cmt__top">
            <h3 class="sami-cmt__title" id={`${this.id}-h`}>
              {this.heading || t('cmtHeading')} <span>{nf.format(total)}</span>
            </h3>
            <sami-segmented
              size="sm"
              label={t('cmtSort')}
              options={[
                { value: 'top', label: t('cmtTop') },
                { value: 'new', label: t('cmtNew') },
              ]}
              value={this.sort}
              onSamiChange={(ev: CustomEvent<string>) => {
                ev.stopPropagation();
                this.sort = ev.detail as any;
              }}
            ></sami-segmented>
          </header>
          {!this.readonly && this.user() ? this.composer('new') : null}
          {this.items.length ? <ul class="sami-cmt__list">{this.sorted(this.items).map(c => this.renderComment(c))}</ul> : <p class="sami-cmt__empty">{t('cmtEmpty')}</p>}
          <p class="sami-visually-hidden" aria-live="polite">
            {this.notice}
          </p>
        </section>
      </Host>
    );
  }
}
