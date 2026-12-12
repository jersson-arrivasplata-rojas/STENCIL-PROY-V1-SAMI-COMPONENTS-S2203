import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  /** `single` (una), `multiple` (varias) o `boolean` (verdadero o falso). */
  type?: 'single' | 'multiple' | 'boolean';
  options?: QuizOption[];
  /** Respuesta correcta: id o lista de ids (`true`/`false` en `boolean`). */
  answer: string | string[];
  /** Explicación que se muestra al comprobar. */
  explanation?: string;
}

export interface QuizResult {
  correct: number;
  total: number;
  /** Porcentaje (0–100). */
  score: number;
  passed: boolean;
  answers: Record<string, string[]>;
}

/**
 * Cuestionario o examen: una pregunta por pantalla (opción única, varias o
 * verdadero/falso), «Comprobar» con la respuesta correcta y la explicación,
 * progreso, y al final la nota, si aprueba (`pass-score`), el repaso de las
 * respuestas y «Intentar de nuevo». Con `feedback="end"` no corrige hasta el
 * final.
 */
@Component({
  tag: 'sami-quiz',
  styleUrl: 'quiz.scss',
})
export class Quiz {
  @Element() el: HTMLElement;

  /** Preguntas (array o JSON). */
  @Prop() questions: string | QuizQuestion[] = [];

  /** Título. */
  @Prop() heading?: string;

  /** Nota mínima para aprobar (%). */
  @Prop() passScore: number = 70;

  /** `instant`: corrige cada pregunta. `end`: solo al final. */
  @Prop() feedback: 'instant' | 'end' = 'instant';

  /** Permite repetir. */
  @Prop() allowRetry: boolean = true;

  /** Al responder una pregunta (con `feedback="instant"`, al comprobar). */
  @Event() samiAnswer: EventEmitter<{ question: QuizQuestion; answer: string[]; correct: boolean }>;

  /** Al terminar. */
  @Event() samiFinish: EventEmitter<QuizResult>;

  @State() index = 0;
  @State() answers: Record<string, string[]> = {};
  @State() checked = false;
  @State() finished = false;

  private id = uniqueId('sami-quiz');
  private focusNext: 'question' | 'result' | 'feedback' | null = null;

  private list(): QuizQuestion[] {
    return parseJson<QuizQuestion[]>(this.questions, []);
  }

  @Watch('questions')
  onQuestions() {
    this.restart();
  }

  /** Vuelve a la primera pregunta y borra las respuestas. */
  @Method()
  async reset() {
    this.restart();
  }

  private restart() {
    this.index = 0;
    this.answers = {};
    this.checked = false;
    this.finished = false;
  }

  private opts(q: QuizQuestion): QuizOption[] {
    if (q.type === 'boolean')
      return [
        { id: 'true', text: t('quizTrue') },
        { id: 'false', text: t('quizFalse') },
      ];
    return q.options || [];
  }

  private correctIds(q: QuizQuestion): string[] {
    return (Array.isArray(q.answer) ? q.answer : [q.answer]).map(String);
  }

  private isCorrect(q: QuizQuestion, a = this.answers[q.id] || []) {
    const c = this.correctIds(q);
    return a.length === c.length && c.every(x => a.includes(x));
  }

  private result(): QuizResult {
    const qs = this.list();
    const correct = qs.filter(q => this.isCorrect(q)).length;
    const score = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    return { correct, total: qs.length, score, passed: score >= this.passScore, answers: { ...this.answers } };
  }

  /** Resultado actual. */
  @Method()
  async getResult(): Promise<QuizResult> {
    return this.result();
  }

  private toggle(q: QuizQuestion, id: string, on: boolean) {
    if (this.checked) return;
    const cur = this.answers[q.id] || [];
    const next = q.type === 'multiple' ? (on ? [...cur, id] : cur.filter(x => x !== id)) : [id];
    this.answers = { ...this.answers, [q.id]: next };
  }

  private check(q: QuizQuestion) {
    this.checked = true;
    this.focusNext = 'feedback';
    this.samiAnswer.emit({ question: q, answer: this.answers[q.id] || [], correct: this.isCorrect(q) });
  }

  private next() {
    const qs = this.list();
    if (this.feedback === 'end') {
      const q = qs[this.index];
      this.samiAnswer.emit({ question: q, answer: this.answers[q.id] || [], correct: this.isCorrect(q) });
    }
    if (this.index < qs.length - 1) {
      this.index++;
      this.checked = false;
      this.focusNext = 'question';
    } else {
      this.finished = true;
      this.focusNext = 'result';
      this.samiFinish.emit(this.result());
    }
  }

  componentDidRender() {
    if (!this.focusNext) return;
    const sel = this.focusNext === 'question' ? '.sami-quiz__q' : this.focusNext === 'result' ? '.sami-quiz__score' : '.sami-quiz__feedback';
    this.focusNext = null;
    (this.el.querySelector(sel) as HTMLElement)?.focus();
  }

  private renderResult(qs: QuizQuestion[]) {
    const r = this.result();
    return (
      <div class="sami-quiz__result">
        <div class={{ 'sami-quiz__score': true, 'is-pass': r.passed }} tabindex={-1}>
          <span class="sami-quiz__ring" style={{ '--p': String(r.score) }} aria-hidden="true">
            <span>{r.score} %</span>
          </span>
          <div>
            <p class="sami-quiz__verdict">{r.passed ? t('quizPassed') : t('quizFailed')}</p>
            <p class="sami-quiz__muted">
              {t('quizCorrectOf', { n: r.correct, total: r.total })} · {t('quizPassMark', { n: this.passScore })}
            </p>
          </div>
        </div>
        <ol class="sami-quiz__review">
          {qs.map(q => {
            const ok = this.isCorrect(q);
            const chosen = this.answers[q.id] || [];
            const o = this.opts(q);
            const name = (ids: string[]) => ids.map(id => (o.find(x => x.id === id) || { text: id }).text).join(', ') || '—';
            return (
              <li class={{ 'is-ok': ok }}>
                <sami-icon name={ok ? 'check-circle' : 'x-circle'} size={16}></sami-icon>
                <div>
                  <p class="sami-quiz__rq">{q.text}</p>
                  <p class="sami-quiz__muted">
                    {t('quizYourAnswer')}: {name(chosen)}
                    {ok ? '' : ` · ${t('quizCorrectAnswer')}: ${name(this.correctIds(q))}`}
                  </p>
                </div>
                <span class="sami-visually-hidden">{ok ? t('quizRight') : t('quizWrong')}</span>
              </li>
            );
          })}
        </ol>
        {this.allowRetry ? (
          <sami-button variant="secondary" icon="refresh" onClick={() => {
            this.restart();
            this.focusNext = 'question';
          }}>
            {t('quizRetry')}
          </sami-button>
        ) : null}
      </div>
    );
  }

  render() {
    const qs = this.list();
    if (!qs.length) return <Host></Host>;
    const q = qs[Math.min(this.index, qs.length - 1)];
    const chosen = this.answers[q.id] || [];
    const correct = this.correctIds(q);
    const instant = this.feedback === 'instant';
    const ok = this.isCorrect(q);
    const last = this.index === qs.length - 1;
    const qid = `${this.id}-q`;
    return (
      <Host>
        <section class="sami-quiz" aria-label={this.heading || t('quiz')}>
          <header class="sami-quiz__head">
            {this.heading ? <h3 class="sami-quiz__title">{this.heading}</h3> : null}
            {this.finished ? null : (
              <div class="sami-quiz__progress">
                <span>{t('quizQuestionOf', { n: this.index + 1, total: qs.length })}</span>
                <div class="sami-quiz__bar" aria-hidden="true">
                  <span style={{ width: `${((this.index + (this.checked || !instant ? 1 : 0)) / qs.length) * 100}%` }}></span>
                </div>
              </div>
            )}
          </header>

          {this.finished ? (
            this.renderResult(qs)
          ) : (
            <fieldset class="sami-quiz__fs" aria-describedby={this.checked && instant ? `${this.id}-fb` : undefined}>
              <legend class="sami-quiz__q" id={qid} tabindex={-1}>
                {q.text}
              </legend>
              {q.type === 'multiple' ? <p class="sami-quiz__muted">{t('quizChooseAll')}</p> : null}
              <ul class="sami-quiz__opts">
                {this.opts(q).map(o => {
                  const on = chosen.includes(o.id);
                  const isRight = correct.includes(o.id);
                  const reveal = this.checked && instant;
                  const oid = `${this.id}-${q.id}-${o.id}`;
                  return (
                    <li class={{ 'sami-quiz__opt': true, 'is-on': on, 'is-right': reveal && isRight, 'is-wrong': reveal && on && !isRight }}>
                      <input
                        id={oid}
                        type={q.type === 'multiple' ? 'checkbox' : 'radio'}
                        name={`${this.id}-${q.id}`}
                        checked={on}
                        disabled={reveal}
                        onChange={(e: any) => this.toggle(q, o.id, e.target.checked)}
                      />
                      <label htmlFor={oid}>{o.text}</label>
                      {reveal && isRight ? (
                        <span class="sami-quiz__mark">
                          <sami-icon name="check" size={16}></sami-icon>
                          <span class="sami-visually-hidden">{t('quizCorrectAnswer')}</span>
                        </span>
                      ) : reveal && on ? (
                        <span class="sami-quiz__mark">
                          <sami-icon name="x" size={16}></sami-icon>
                          <span class="sami-visually-hidden">{t('quizWrong')}</span>
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {this.checked && instant ? (
                <div id={`${this.id}-fb`} class={{ 'sami-quiz__feedback': true, 'is-ok': ok }} tabindex={-1} role="status">
                  <p class="sami-quiz__fbtitle">
                    <sami-icon name={ok ? 'check-circle' : 'x-circle'} size={16}></sami-icon>
                    {ok ? t('quizRight') : t('quizWrong')}
                  </p>
                  {q.explanation ? <p>{q.explanation}</p> : null}
                </div>
              ) : null}
            </fieldset>
          )}

          {this.finished ? null : (
            <div class="sami-quiz__actions">
              {instant && !this.checked ? (
                <sami-button variant="primary" disabled={!chosen.length} onClick={() => this.check(q)}>
                  {t('quizCheck')}
                </sami-button>
              ) : (
                <sami-button variant="primary" icon-end={last ? undefined : 'arrow-right'} disabled={!chosen.length} onClick={() => this.next()}>
                  {last ? t('quizFinish') : t('tourNext')}
                </sami-button>
              )}
            </div>
          )}
        </section>
      </Host>
    );
  }
}
