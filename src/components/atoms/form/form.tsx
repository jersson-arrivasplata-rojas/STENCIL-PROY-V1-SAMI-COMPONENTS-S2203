import { Component, Element, Event, EventEmitter, Method, Prop, h } from '@stencil/core';
import { ValidationMode, invalidFields, validatableFields } from '../../../utils/validation';

export interface FormSubmitDetail {
  /** Todos los campos son válidos. */
  valid: boolean;
  /** Valores por `name` (un nombre repetido da una lista). */
  values: Record<string, string | string[]>;
}

/**
 * Formulario. Al enviarlo valida sus campos SAMI (`checkValidity()`), marca en rojo
 * los que tienen error y enfoca el primero.
 *
 * `validation` fija cómo se comportan sus campos tras ese primer intento:
 * - `proactive` (por defecto): el error desaparece solo en cuanto el valor es correcto;
 * - `reactive`: el error se queda hasta volver a enviar.
 *
 * Con `action`, si todo es válido se envía como un formulario normal; sin `action`
 * solo emite `samiSubmit` (para enviarlo por código).
 */
@Component({
  tag: 'sami-form',
  styleUrl: 'form.scss'
})
export class Form {
  @Element() host: HTMLElement;
  class: string[] = [];
  method: string;
  action: string;
  private formEl?: HTMLFormElement;

  /** Cómo validan sus campos tras el primer envío: `proactive` (al escribir) o `reactive` (solo al enviar). */
  @Prop({ reflect: true }) validation: ValidationMode = 'proactive';

  /** Al enviar: si es válido y los valores por `name`. */
  @Event() samiSubmit: EventEmitter<FormSubmitDetail>;

  /** Al enviar con errores: cuántos campos no son válidos. */
  @Event() samiInvalid: EventEmitter<{ count: number }>;

  componentWillLoad(){
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';

    // Un custom element no tiene .method/.action: se leen los atributos del host.
    this.method = this.host.getAttribute('method') || undefined;
    this.action = this.host.getAttribute('action') || undefined;
  }

  private getClass(): string {
    return this.class.join(' ');
  }

  /** Valida todos los campos, marca los errores y enfoca el primero. Devuelve si todo es válido. */
  @Method()
  async validate(): Promise<boolean> {
    return (await this.check()) === 0;
  }

  /** Valida y devuelve cuántos campos tienen error. */
  private async check(): Promise<number> {
    const bad = await invalidFields(this.host);
    const samiOk = bad.length === 0;
    const form = this.formEl;
    // Controles nativos sueltos (no dentro de un campo SAMI): su validación del navegador
    if (samiOk && form && typeof form.checkValidity === 'function' && !form.checkValidity()) {
      if (typeof form.reportValidity === 'function') form.reportValidity();
      return 1;
    }
    return bad.length;
  }


  /** Quita los errores calculados de todos los campos (p. ej. al vaciar el formulario). */
  @Method()
  async resetValidation() {
    await Promise.all(
      validatableFields(this.host).map(f => (typeof (f as any).resetValidation === 'function' ? (f as any).resetValidation() : null)),
    );
  }

  /** Valores del formulario por `name`. */
  @Method()
  async getValues(): Promise<Record<string, string | string[]>> {
    return this.values();
  }

  private values(): Record<string, string | string[]> {
    const out: Record<string, string | string[]> = {};
    const form = this.formEl;
    if (!form) return out;
    const add = (k: string, val: string) => {
      const prev = out[k];
      out[k] = prev === undefined ? val : Array.isArray(prev) ? prev.concat(val) : [prev, val];
    };
    // Como FormData: controles con name, sin los deshabilitados ni las casillas sin marcar
    const controls = Array.prototype.slice.call(form.querySelectorAll('input[name], select[name], textarea[name]')) as any[];
    controls.forEach(el => {
      if (el.disabled) return;
      const type = (el.type || '').toLowerCase();
      if ((type === 'checkbox' || type === 'radio') && !el.checked) return;
      if (type === 'submit' || type === 'button' || type === 'reset') return;
      if (type === 'file') {
        Array.prototype.forEach.call(el.files || [], (f: File) => add(el.name, f.name));
        return;
      }
      if (el.tagName === 'SELECT' && el.multiple) {
        Array.prototype.forEach.call(el.options, (o: HTMLOptionElement) => o.selected && add(el.name, o.value));
        return;
      }
      add(el.name, el.value == null ? '' : String(el.value));
    });
    return out;
  }

  private onSubmit = (ev: Event) => {
    ev.preventDefault();
    this.check().then(count => {
      const valid = count === 0;
      const values = this.values();
      if (!valid) this.samiInvalid.emit({ count });
      const sent = this.samiSubmit.emit({ valid, values });
      // Con action y sin preventDefault en samiSubmit: envío normal del navegador
      if (valid && this.action && !sent.defaultPrevented && this.formEl) HTMLFormElement.prototype.submit.call(this.formEl);
    });
  };

  private onReset = () => {
    this.resetValidation();
  };

  render() {
    return (
      <form
        ref={el => (this.formEl = el)}
        class={`sami-form ${this.getClass()}`.trim()}
        method={this.method}
        action={this.action}
        noValidate
        onSubmit={this.onSubmit}
        onReset={this.onReset}>
        <slot />
      </form>
    );
  }
}
