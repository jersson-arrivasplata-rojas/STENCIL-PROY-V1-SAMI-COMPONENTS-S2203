import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';
import type { ComboboxOption } from '../../atoms/fields/combobox/combobox';

export interface FeedbackKind {
  value: string;
  label: string;
  /** Texto de ayuda bajo la opción. */
  description?: string;
}

export interface FeedbackRequest {
  kind: string;
  /** Texto visible del tipo («Mejora de un componente»). */
  kindLabel: string;
  /** Componente o página a la que se refiere (puede ir vacío). */
  topic: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  link: string;
  /** La solicitud en Markdown (para una incidencia, un correo o un chat). */
  markdown: string;
}

const MAX_TITLE = 120;
const MIN_DESC = 20;

/**
 * Formulario para pedir mejoras, componentes nuevos o informar de errores.
 * Valida al enviar (título y descripción obligatorios), arma la solicitud en Markdown y emite
 * `samiSubmit` (cancelable). Con `issue-url` (p. ej. `https://github.com/tu-org/tu-repo/issues/new`)
 * abre además la incidencia ya rellenada en una pestaña nueva: el sitio no envía nada por su cuenta.
 */
@Component({
  tag: 'sami-feedback-form',
  styleUrl: 'feedback-form.scss',
})
export class FeedbackForm {
  @Element() el!: HTMLElement;

  /** Tipos de solicitud. Por defecto: componente nuevo, mejora, error y documentación. */
  @Prop() kinds: string | FeedbackKind[] = [];

  /** Componentes o páginas para «¿Sobre qué?» (con buscador). Sin lista, es un campo de texto. */
  @Prop() topics: string | Array<ComboboxOption | string> = [];

  /** Tipo elegido al empezar. */
  @Prop() kind?: string;

  /** Dirección de «nueva incidencia» (GitHub, GitLab…). Si existe, al enviar se abre con el título y el texto. */
  @Prop() issueUrl?: string;

  /** Texto del botón de enviar. Por defecto «Enviar solicitud». */
  @Prop() submitLabel?: string;

  /** Al enviar sin errores. Cancelable: `preventDefault()` para no abrir `issue-url` y enviarla tú. */
  @Event({ cancelable: true }) samiSubmit: EventEmitter<FeedbackRequest>;

  @State() private value = { kind: '', topic: '', title: '', description: '', impact: 'medium' as FeedbackRequest['impact'], link: '' };
  @State() private errors: { title?: string; description?: string; link?: string } = {};
  @State() private sent: FeedbackRequest | null = null;

  private id = uniqueId('sami-fb');

  componentWillLoad() {
    this.value = { ...this.value, kind: this.kind || this.kindList()[0].value };
  }

  private kindList(): FeedbackKind[] {
    const given = parseJson<FeedbackKind[]>(this.kinds as any, []).filter(k => k && k.value);
    if (given.length) return given;
    return [
      { value: 'feature', label: t('fbKindFeature') },
      { value: 'improvement', label: t('fbKindImprovement') },
      { value: 'bug', label: t('fbKindBug') },
      { value: 'docs', label: t('fbKindDocs') },
    ];
  }

  private impactLabel(v: string) {
    return v === 'high' ? t('fbImpactHigh') : v === 'low' ? t('fbImpactLow') : t('fbImpactMedium');
  }

  private build(): FeedbackRequest {
    const v = this.value;
    const kind = this.kindList().find(k => k.value === v.kind) || this.kindList()[0];
    const lines = [`**${t('fbKind')}:** ${kind.label}`];
    if (v.topic.trim()) lines.push(`**${t('fbTopicShort')}:** ${v.topic.trim()}`);
    lines.push(`**${t('fbImpact')}:** ${this.impactLabel(v.impact)}`, '', `### ${t('fbDescription')}`, '', v.description.trim());
    if (v.link.trim()) lines.push('', `### ${t('fbLinkShort')}`, '', v.link.trim());
    return {
      kind: kind.value,
      kindLabel: kind.label,
      topic: v.topic.trim(),
      title: v.title.trim(),
      description: v.description.trim(),
      impact: v.impact,
      link: v.link.trim(),
      markdown: lines.join('\n'),
    };
  }

  /** Comprueba los campos, muestra los errores y enfoca el primero. */
  @Method()
  async validate(): Promise<boolean> {
    const v = this.value;
    const errors: { title?: string; description?: string; link?: string } = {};
    if (!v.title.trim()) errors.title = t('fbTitleRequired');
    if (v.description.trim().length < MIN_DESC) errors.description = t('fbDescriptionRequired', { n: MIN_DESC });
    if (v.link.trim() && !/^https?:\/\//i.test(v.link.trim())) errors.link = t('fbLinkInvalid');
    this.errors = errors;
    const first = Object.keys(errors)[0];
    if (first) {
      const target = this.el.querySelector(`[data-fb="${first}"] input, [data-fb="${first}"] textarea`) as HTMLElement | null;
      if (target) target.focus();
    }
    return !first;
  }

  /** La solicitud con los valores actuales (sin validar). */
  @Method()
  async getValue(): Promise<FeedbackRequest> {
    return this.build();
  }

  /** Valida y envía. Devuelve la solicitud o `null` si hay errores. */
  @Method()
  async submit(): Promise<FeedbackRequest | null> {
    if (!(await this.validate())) return null;
    const req = this.build();
    const ev = this.samiSubmit.emit(req);
    if (!ev.defaultPrevented) this.open(req);
    this.sent = req;
    return req;
  }

  /** Vacía el formulario. */
  @Method()
  async reset(): Promise<void> {
    this.value = { kind: this.kind || this.kindList()[0].value, topic: '', title: '', description: '', impact: 'medium', link: '' };
    this.errors = {};
    this.sent = null;
  }

  private issueHref(req: FeedbackRequest): string | undefined {
    const base = safeUrl(this.issueUrl);
    if (!base) return undefined;
    const sep = base.indexOf('?') >= 0 ? '&' : '?';
    const title = (req.topic ? `[${req.topic}] ` : '') + req.title;
    return `${base}${sep}title=${encodeURIComponent(title)}&body=${encodeURIComponent(req.markdown)}`;
  }

  private open(req: FeedbackRequest) {
    const href = this.issueHref(req);
    if (href && typeof window !== 'undefined' && typeof window.open === 'function') window.open(href, '_blank', 'noopener,noreferrer');
  }

  private set(key: keyof FeedbackForm['value'], v: string) {
    this.value = { ...this.value, [key]: v } as any;
    if ((this.errors as any)[key]) this.errors = { ...this.errors, [key]: undefined };
  }

  render() {
    const v = this.value;
    const topics = parseJson<Array<ComboboxOption | string>>(this.topics as any, []);
    if (this.sent) {
      const href = this.issueHref(this.sent);
      return (
        <Host>
          <div class="sami-fb sami-fb--sent">
            <sami-alert tone="success" heading={t('fbSentTitle')}>
              <span>{href ? t('fbSentIssue') : t('fbSent')}</span>
            </sami-alert>
            <div class="sami-fb__actions">
              {href ? <sami-button variant="primary" icon="external-link" href={href} target="_blank" label={t('fbOpenAgain')}></sami-button> : null}
              <sami-copy-button text={this.sent.markdown} label={t('fbCopy')}></sami-copy-button>
              <sami-button variant="ghost" icon="plus" label={t('fbNew')} onClick={() => this.reset()}></sami-button>
            </div>
          </div>
        </Host>
      );
    }
    return (
      <Host>
        <form
          class="sami-fb"
          noValidate
          aria-describedby={`${this.id}-note`}
          onSubmit={(ev: Event) => {
            ev.preventDefault();
            this.submit();
          }}
        >
          <sami-radio-group
            class="sami-fb__kind"
            label={t('fbKind')}
            name="kind"
            orientation="horizontal"
            value={v.kind}
            options={this.kindList() as any}
            onSamiChange={(ev: CustomEvent<string>) => this.set('kind', ev.detail)}
          ></sami-radio-group>
          <div class="sami-fb__row">
            {topics.length ? (
              <sami-combobox
                label={t('fbTopic')}
                name="topic"
                options={topics as any}
                value={v.topic}
                placeholder={t('fbTopicPlaceholder')}
                onSamiChange={(ev: CustomEvent<any>) => this.set('topic', String(ev.detail == null ? '' : typeof ev.detail === 'object' ? ev.detail.value || '' : ev.detail))}
              ></sami-combobox>
            ) : (
              <sami-text-field
                label={t('fbTopic')}
                name="topic"
                value={v.topic}
                placeholder={t('fbTopicPlaceholder')}
                onSamiInput={(ev: CustomEvent<string>) => this.set('topic', ev.detail)}
              ></sami-text-field>
            )}
            <sami-select
              label={t('fbImpact')}
              name="impact"
              value={v.impact}
              options={[
                { value: 'low', label: t('fbImpactLow') },
                { value: 'medium', label: t('fbImpactMedium') },
                { value: 'high', label: t('fbImpactHigh') },
              ] as any}
              onSamiChange={(ev: CustomEvent<string>) => this.set('impact', ev.detail)}
            ></sami-select>
          </div>
          <sami-text-field
            data-fb="title"
            label={t('fbTitle')}
            name="title"
            required
            maxlength={MAX_TITLE}
            placeholder={t('fbTitlePlaceholder')}
            value={v.title}
            error={this.errors.title}
            onSamiInput={(ev: CustomEvent<string>) => this.set('title', ev.detail)}
          ></sami-text-field>
          <sami-textarea
            data-fb="description"
            label={t('fbDescription')}
            name="description"
            required
            rows={5}
            hint={t('fbDescriptionHint')}
            value={v.description}
            error={this.errors.description}
            onSamiInput={(ev: CustomEvent<string>) => this.set('description', ev.detail)}
          ></sami-textarea>
          <sami-text-field
            data-fb="link"
            label={t('fbLink')}
            name="link"
            type="url"
            placeholder="https://"
            value={v.link}
            error={this.errors.link}
            onSamiInput={(ev: CustomEvent<string>) => this.set('link', ev.detail)}
          ></sami-text-field>
          <p class="sami-fb__note" id={`${this.id}-note`}>
            {this.issueUrl ? t('fbNoteIssue') : t('fbNote')}
          </p>
          <div class="sami-fb__actions">
            <sami-button type="submit" variant="primary" icon="send" label={this.submitLabel || t('fbSend')}></sami-button>
            <sami-copy-button text={this.build().markdown} label={t('fbCopy')}></sami-copy-button>
          </div>
        </form>
      </Host>
    );
  }
}
