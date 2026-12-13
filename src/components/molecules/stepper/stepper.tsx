import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface StepItem {
  label: string;
  description?: string;
}

/**
 * Progreso en formularios por pasos (alta, configuración, checkout…).
 * Cada paso se anuncia con su estado (completado, actual, pendiente) y el
 * actual lleva aria-current="step". Con `clickable`, los pasos completados
 * permiten volver atrás.
 */
@Component({
  tag: 'sami-stepper',
  styleUrl: 'stepper.scss',
})
export class Stepper {
  /** Pasos: array o JSON `[{ "label": "Cuenta", "description": "Datos básicos" }]`. */
  @Prop() steps: string | StepItem[] = [];

  /** Índice del paso actual (desde 0). */
  @Prop({ mutable: true, reflect: true }) current: number = 0;

  /** Disposición. En pantallas estrechas el horizontal muestra solo el paso actual. */
  @Prop() orientation: 'horizontal' | 'vertical' = 'horizontal';

  /** Permite volver a pasos completados haciendo clic. */
  @Prop() clickable: boolean = false;

  /** Nombre accesible de la lista de pasos («Hitos del proyecto»). */
  @Prop() label?: string;

  /** Se emite al pulsar un paso completado (con `clickable`); el detalle es su índice. */
  @Event() samiStepClick: EventEmitter<number>;

  render() {
    const steps = parseJson<StepItem[]>(this.steps, []);
    const cur = Math.min(Math.max(0, this.current || 0), Math.max(0, steps.length - 1));
    return (
      <Host>
        <div class={`sami-stepper sami-stepper--${this.orientation}`}>
          <p class="sami-stepper__summary" aria-hidden="true">
            {t('stepOf', { n: cur + 1, total: steps.length })}
            {steps[cur] ? <strong> · {steps[cur].label}</strong> : null}
          </p>
          <ol class="sami-stepper__list" aria-label={this.label}>
            {steps.map((step, i) => {
              const state = i < cur ? 'done' : i === cur ? 'current' : 'upcoming';
              const stateText = state === 'done' ? t('stepDone') : state === 'current' ? t('stepCurrent') : t('stepUpcoming');
              const inner = [
                <span class="sami-stepper__dot" aria-hidden="true">
                  {state === 'done' ? <sami-icon name="check" size={14} strokeWidth={3}></sami-icon> : i + 1}
                </span>,
                <span class="sami-stepper__text">
                  <span class="sami-stepper__label">{step.label}</span>
                  {step.description ? <span class="sami-stepper__desc">{step.description}</span> : null}
                  <span class="sami-visually-hidden">, {stateText}</span>
                </span>,
              ];
              return (
                <li class={`sami-stepper__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                  {this.clickable && state === 'done' ? (
                    <button
                      type="button"
                      class="sami-stepper__btn"
                      onClick={() => {
                        this.current = i;
                        this.samiStepClick.emit(i);
                      }}
                    >
                      {inner}
                    </button>
                  ) : (
                    <span class="sami-stepper__btn">{inner}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </Host>
    );
  }
}
