import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export type LessonType = 'video' | 'reading' | 'quiz' | 'project' | 'live' | 'file';
export type LessonStatus = 'done' | 'current' | 'locked' | 'available';

export interface Lesson {
  id: string;
  title: string;
  type?: LessonType;
  /** Duración en minutos (o texto). */
  duration?: number | string;
  status?: LessonStatus;
  /** Clase de muestra (se puede ver sin inscribirse). */
  preview?: boolean;
  href?: string;
}

export interface CurriculumModule {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
}

const TYPE_ICON: Record<LessonType, string> = { video: 'play', reading: 'file-text', quiz: 'help-circle', project: 'wrench', live: 'video', file: 'download' };

/**
 * Temario de un curso: módulos plegables con sus clases (vídeo, lectura,
 * cuestionario, proyecto, en vivo), duración, clases completadas, la actual
 * («Viendo ahora»), bloqueadas y de muestra. Arriba, totales y progreso;
 * «Expandir todo» abre o cierra todos los módulos.
 */
@Component({
  tag: 'sami-curriculum',
  styleUrl: 'curriculum.scss',
})
export class Curriculum {
  /** Módulos (array o JSON). */
  @Prop() modules: string | CurriculumModule[] = [];

  /** Clase actual (si no, la que tenga `status: 'current'`). */
  @Prop({ mutable: true }) current?: string;

  /** Título. */
  @Prop() heading?: string;

  /** Abre todos los módulos al cargar (si no, solo el de la clase actual o el primero). */
  @Prop() expanded: boolean = false;

  /** Muestra totales y progreso. */
  @Prop() showSummary: boolean = true;

  /** Al elegir una clase disponible. */
  @Event() samiSelect: EventEmitter<{ lesson: Lesson; module: CurriculumModule }>;

  /** Al pulsar una clase bloqueada. */
  @Event() samiLocked: EventEmitter<{ lesson: Lesson; module: CurriculumModule }>;

  @State() open: Record<string, boolean> = {};

  private id = uniqueId('sami-curr');

  private list(): CurriculumModule[] {
    return parseJson<CurriculumModule[]>(this.modules, []);
  }

  private currentId(): string | undefined {
    if (this.current) return this.current;
    for (const m of this.list()) for (const l of m.lessons) if (l.status === 'current') return l.id;
    return undefined;
  }

  @Watch('modules')
  @Watch('expanded')
  init() {
    const mods = this.list();
    const cur = this.currentId();
    const open: Record<string, boolean> = {};
    mods.forEach((m, i) => {
      open[m.id] = this.expanded || (cur ? m.lessons.some(l => l.id === cur) : i === 0);
    });
    this.open = open;
  }

  componentWillLoad() {
    this.init();
  }

  private mins(d: number | string | undefined): number {
    return typeof d === 'number' ? d : 0;
  }

  private dur(min: number): string {
    if (!min) return '';
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return h ? (m ? t('durHM', { h, m }) : t('durH', { h })) : t('durM', { m });
  }

  private choose(l: Lesson, m: CurriculumModule) {
    if (l.status === 'locked' && !l.preview) {
      this.samiLocked.emit({ lesson: l, module: m });
      return;
    }
    this.current = l.id;
    this.samiSelect.emit({ lesson: l, module: m });
  }

  render() {
    const mods = this.list();
    const cur = this.currentId();
    const all = mods.reduce((a, m) => a.concat(m.lessons), [] as Lesson[]);
    const done = all.filter(l => l.status === 'done').length;
    const total = all.reduce((s, l) => s + this.mins(l.duration), 0);
    const nf = new Intl.NumberFormat(getLocale());
    const allOpen = mods.every(m => this.open[m.id]);
    const anyProgress = all.some(l => l.status === 'done' || l.status === 'current');
    return (
      <Host>
        <section class="sami-curr" aria-label={this.heading || t('curriculum')}>
          {this.heading || this.showSummary ? (
            <header class="sami-curr__head">
              <div>
                {this.heading ? <h3 class="sami-curr__title">{this.heading}</h3> : null}
                {this.showSummary ? (
                  <p class="sami-curr__sum">
                    {[t(mods.length === 1 ? 'modulesOne' : 'modulesN', { n: nf.format(mods.length) }), t(all.length === 1 ? 'lessonsOne' : 'lessonsN', { n: nf.format(all.length) }), this.dur(total)].filter(Boolean).join(' · ')}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                class="sami-curr__all"
                onClick={() => {
                  const o: Record<string, boolean> = {};
                  mods.forEach(m => (o[m.id] = !allOpen));
                  this.open = o;
                }}
              >
                {allOpen ? t('collapseAll') : t('expandAll')}
              </button>
            </header>
          ) : null}
          {this.showSummary && anyProgress ? (
            <div class="sami-curr__progress">
              <div class="sami-curr__bar" role="progressbar" aria-label={t('courseProgress')} aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={done} aria-valuetext={t('lessonsDone', { n: done, total: all.length })}>
                <span style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }}></span>
              </div>
              <span>{t('lessonsDone', { n: nf.format(done), total: nf.format(all.length) })}</span>
            </div>
          ) : null}
          <ol class="sami-curr__modules">
            {mods.map((m, mi) => {
              const isOpen = !!this.open[m.id];
              const mDone = m.lessons.filter(l => l.status === 'done').length;
              const mMin = m.lessons.reduce((s, l) => s + this.mins(l.duration), 0);
              const pid = `${this.id}-${mi}`;
              return (
                <li class={{ 'sami-curr__module': true, 'is-open': isOpen }}>
                  <h4 class="sami-curr__mh">
                    <button type="button" class="sami-curr__toggle" aria-expanded={isOpen ? 'true' : 'false'} aria-controls={pid} onClick={() => (this.open = { ...this.open, [m.id]: !isOpen })}>
                      <span class="sami-curr__mtext">
                        <span class="sami-curr__mnum">{t('moduleN', { n: mi + 1 })}</span>
                        <span class="sami-curr__mtitle">{m.title}</span>
                        <span class="sami-curr__mmeta">
                          {t('lessonsDone', { n: mDone, total: m.lessons.length })}
                          {mMin ? ` · ${this.dur(mMin)}` : ''}
                        </span>
                      </span>
                      <sami-icon class="sami-curr__chev" name="chevron-down" size={18}></sami-icon>
                    </button>
                  </h4>
                  <div id={pid} class="sami-curr__panel" hidden={!isOpen}>
                    {m.description ? <p class="sami-curr__mdesc">{m.description}</p> : null}
                    <ol class="sami-curr__lessons">
                      {m.lessons.map((l, li) => {
                        const isCur = l.id === cur;
                        const st: LessonStatus = isCur ? 'current' : l.status || 'available';
                        const locked = st === 'locked' && !l.preview;
                        const icon = st === 'done' ? 'check' : locked ? 'lock' : TYPE_ICON[l.type || 'video'];
                        const inner = [
                          <span class={`sami-curr__icon is-${st}`} aria-hidden="true">
                            <sami-icon name={icon} size={14}></sami-icon>
                          </span>,
                          <span class="sami-curr__ltext">
                            <span class="sami-curr__ltitle">
                              {mi + 1}.{li + 1} {l.title}
                            </span>
                            <span class="sami-curr__lmeta">
                              {t('lessonType_' + (l.type || 'video'))}
                              {l.duration ? ` · ${typeof l.duration === 'number' ? this.dur(l.duration) : l.duration}` : ''}
                              {isCur ? <span class="sami-curr__now"> · {t('lessonNow')}</span> : null}
                            </span>
                          </span>,
                          l.preview && st === 'locked' ? <span class="sami-curr__preview">{t('lessonPreview')}</span> : null,
                          <span class="sami-visually-hidden">
                            {st === 'done' ? t('lessonDone') : locked ? t('lessonLocked') : ''}
                          </span>,
                        ];
                        return (
                          <li class={{ 'sami-curr__lesson': true, 'is-current': isCur, 'is-locked': locked }}>
                            {l.href && !locked ? (
                              <a class="sami-curr__btn" href={safeUrl(l.href)} aria-current={isCur ? 'step' : undefined} onClick={() => this.choose(l, m)}>
                                {inner}
                              </a>
                            ) : (
                              <button type="button" class="sami-curr__btn" aria-current={isCur ? 'step' : undefined} aria-disabled={locked ? 'true' : undefined} onClick={() => this.choose(l, m)}>
                                {inner}
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </Host>
    );
  }
}
