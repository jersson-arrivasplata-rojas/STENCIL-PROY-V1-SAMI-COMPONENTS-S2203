import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface ArchitectureNode {
  /** Nombre del servicio o pieza («Gateway», «Auth»). */
  title?: string;
  /** Dato en monoespaciada debajo: tecnología o identificador («API-AUTH»). */
  meta?: string;
  /** Resaltado (punto de entrada, pieza central). */
  emphasis?: boolean;
  /** Enlace (repositorio, documentación). */
  href?: string;
  /** Línea divisoria a todo el ancho del carril (separa grupos: dominio / infraestructura). */
  separator?: boolean;
}

export interface ArchitectureLane {
  /** Nombre del carril («cliente», «entrada», «servicios de dominio»). */
  label: string;
  /** Piezas del carril. */
  nodes: ArchitectureNode[];
  /** Columnas de piezas dentro del carril (1–4). */
  columns?: number;
}

/** Parte las piezas de un carril en grupos por cada `separator`. */
function groupsOf(nodes: ArchitectureNode[]): ArchitectureNode[][] {
  const out: ArchitectureNode[][] = [[]];
  nodes.forEach(n => (n && n.separator ? out.push([]) : n && out[out.length - 1].push(n)));
  return out.filter(g => g.length);
}

/**
 * Diagrama de arquitectura por carriles: de izquierda a derecha, por dónde
 * entra una petición y qué la atiende (cliente → gateway → servicios). Cada
 * carril es una lista con nombre y cada pieza una caja con su tecnología;
 * una línea une cada carril con el siguiente. En pantallas estrechas los
 * carriles se apilan.
 *
 * Para diagramas libres (flechas, cajas donde quieras) usa sami-whiteboard.
 */
@Component({
  tag: 'sami-architecture',
  styleUrl: 'architecture.scss',
})
export class Architecture {
  /** Carriles: array o JSON `[{ "label": "cliente", "nodes": [{ "title": "Web", "meta": "Angular" }] }]`. */
  @Prop() lanes: string | ArchitectureLane[] = [];

  /** Nombre accesible del diagrama. */
  @Prop() label?: string;

  private renderNode(n: ArchitectureNode) {
    const body = [<span class="sami-arch__title">{n.title}</span>, n.meta ? <span class="sami-arch__meta">{n.meta}</span> : null];
    const href = n.href ? safeUrl(n.href) : undefined;
    return (
      <li class={{ 'sami-arch__node': true, 'is-emphasis': !!n.emphasis }}>
        {href ? (
          <a class="sami-arch__box" href={href}>
            {body}
          </a>
        ) : (
          <span class="sami-arch__box">{body}</span>
        )}
      </li>
    );
  }

  render() {
    const lanes = parseJson<ArchitectureLane[]>(this.lanes, []);
    const cols = lanes.map(l => Math.min(4, Math.max(1, Math.round(l.columns || 1))));
    return (
      <Host>
        <div class="sami-arch" role="group" aria-label={this.label || t('architectureLabel')} style={{ '--sami-arch-cols': cols.map(c => `${c}fr`).join(' ') }}>
          {lanes.map((lane, i) => (
            <section class="sami-arch__lane" aria-label={lane.label}>
              <p class="sami-arch__lane-label" aria-hidden="true">
                {lane.label}
              </p>
              {groupsOf(lane.nodes || []).map((g, j) => [
                j > 0 ? <hr class="sami-arch__sep" /> : null,
                <ul class="sami-arch__nodes" style={{ '--sami-arch-lane-cols': String(cols[i]) }}>
                  {g.map(n => this.renderNode(n))}
                </ul>,
              ])}
            </section>
          ))}
        </div>
      </Host>
    );
  }
}
