/*
  Motor de páginas «lista → detalle». Cada entidad se describe una vez y da:
  - Lista: cifras, filtros, tabla seleccionable (abre el detalle), alta en panel lateral,
    archivado en lote y exportación.
  - Detalle: migas, anterior/siguiente, estado, edición, borrado, pestañas
    (resumen, actividad, notas, archivos) y registros relacionados con enlace.
  Los cambios viven en memoria mientras la pestaña esté abierta.
*/
import { esc, j, ok, info, fail, header, stats, panel, grid, chart, drawer, dl, badge, $in, cols, summary } from '../kit.js';
import { rng, seedOf, dateShort, usd, nf, pct, person, PEOPLE } from './data.js';

/** `v ?? d` sin el operador (navegadores anteriores a 2020). */
const nz = (v, d) => (v === null || v === undefined ? d : v);

/** Nota del equipo: avatar, autor, cuándo y texto. */
const note = (who, when, txt) =>
  `<li class="sami-hstack sami-items-start sami-gap-3"><sami-avatar name="${esc(who)}" size="28" decorative></sami-avatar><div class="sami-vstack sami-gap-1 sami-min-w-0"><span><strong>${esc(who)}</strong> <span class="sami-text-muted sami-small">${when}</span></span><p class="sami-m-0">${esc(txt)}</p></div></li>`;

export const ENTITIES = {};
const CACHE = {};

/** Registra una entidad. Ver el comentario de cabecera para los campos. */
export function entity(e) {
  ENTITIES[e.id] = { n: 32, icon: 'file-text', ...e };
  return ENTITIES[e.id];
}

export function rowsOf(id) {
  const e = ENTITIES[id];
  if (!CACHE[id]) {
    const r = rng(seedOf(id));
    CACHE[id] = Array.from({ length: e.n }, (_, i) => ({ ...e.gen(i, r), _i: i }));
  }
  return CACHE[id];
}
export const findRow = (id, key) => rowsOf(id).find(x => String(x.id) === String(key));
export const detailHref = (id, key) => `${ENTITIES[id].detail}/${encodeURIComponent(key)}`;
export const titleOf = (e, row) => (e.titleOf ? e.titleOf(row) : row.name && row.name.name ? row.name.name : row.name || row.title || row.id);
/** Enlace a otro registro: texto + href al detalle de la entidad indicada. */
export const relLink = (id, key, text) => {
  const e = ENTITIES[id];
  if (!e || !e.detail || key === undefined || key === null) return esc(text);
  return `<a href="${detailHref(id, key)}">${esc(text)}</a>`;
};
/** Primera fila cuyo campo coincide (para enlazar por nombre). */
export const rowBy = (id, field, value) => rowsOf(id).find(x => (x[field] && x[field].name ? x[field].name : x[field]) === value);

const show = (c, v) => {
  if (v === null || v === undefined || v === '') return '<span class="sami-text-muted">—</span>';
  switch (c.t) {
    case 'currency':
      return usd(Number(v));
    case 'number':
      return nf(Number(v));
    case 'percent':
      return pct(Number(v));
    case 'date':
      return dateShort(v);
    case 'badge':
      return badge(v, (c.tones || {})[v] || 'neutral');
    case 'user':
      return esc(v.name || v) + (v.sub ? ` <span class="sami-text-muted">· ${esc(v.sub)}</span>` : '');
    case 'delta':
      return `${v > 0 ? '+' : ''}${String(v).replace('.', ',')} %`;
    default:
      return esc(String(v));
  }
};
const tableCols = e =>
  e.cols.filter(c => c.list !== false).map(c => ({ key: c.k, label: c.l, type: c.t === 'link' ? 'text' : c.t || 'text', sortable: c.sort !== false && c.t !== 'badge', tones: c.tones, hideBelow: c.hide, align: c.align }));

/** Valor plano para filtrar y exportar. */
const plain = (c, v) => (v && v.name ? v.name : v);

/* ---------------------------------------------------------------- campos */
function field(c, prefix, row) {
  const v = row ? row[c.k] : c.def;
  const val = v && v.name ? v.name : v === undefined || v === null ? '' : v;
  const id = `${prefix}-${c.k}`;
  const kind = c.form || (c.t === 'currency' || c.t === 'number' || c.t === 'percent' ? 'number' : c.t === 'badge' ? 'select' : c.t === 'date' ? 'date' : 'text');
  const req = c.req ? ' required' : '';
  if (kind === 'select') return `<sami-select id="${id}" label="${esc(c.l)}" value="${esc(val)}" data-opts="${j(c.opts || Object.keys(c.tones || {}))}"${req}></sami-select>`;
  if (kind === 'number')
    return `<sami-number-field id="${id}" label="${esc(c.l)}" value="${val === '' ? '' : Number(val)}" min="0" step="${c.t === 'currency' ? 0.01 : 1}"${c.t === 'currency' ? ' prefix-text="US$" value-format="currency"' : c.t === 'percent' ? ' suffix-text="%"' : ''}${req}></sami-number-field>`;
  if (kind === 'date') return `<sami-date-picker id="${id}" label="${esc(c.l)}" value="${esc(String(val).slice(0, 10))}"${req}></sami-date-picker>`;
  if (kind === 'textarea') return `<sami-textarea id="${id}" label="${esc(c.l)}" value="${esc(val)}" rows="3" auto-resize${req}></sami-textarea>`;
  return `<sami-text-field id="${id}" label="${esc(c.l)}" value="${esc(val)}"${kind === 'email' ? ' type="email"' : ''}${req}></sami-text-field>`;
}
const formCols = e => e.cols.filter(c => c.form !== false && !c.calc);
function hydrateFields(root, prefix, e) {
  formCols(e).forEach(c => {
    const el = $in(root, `#${prefix}-${c.k}`);
    if (el && el.tagName === 'SAMI-SELECT') el.options = JSON.parse(el.dataset.opts || '[]').map(o => ({ value: o, label: o }));
  });
}
function readFields(root, prefix, e, base) {
  const out = { ...base };
  let bad = null;
  formCols(e).forEach(c => {
    const el = $in(root, `#${prefix}-${c.k}`);
    if (!el) return;
    let v = el.value;
    if (c.req && (v === undefined || v === null || String(v).trim() === '')) {
      el.error = 'Este dato es obligatorio';
      bad = bad || el;
      return;
    }
    el.error = undefined;
    if (c.t === 'currency' || c.t === 'number' || c.t === 'percent') v = v === '' || v === undefined || v === null ? null : Number(v);
    if (c.t === 'user') v = { ...(base && base[c.k] && typeof base[c.k] === 'object' ? base[c.k] : {}), name: v };
    out[c.k] = v;
  });
  if (bad && bad.setFocus) bad.setFocus();
  return bad ? null : out;
}

/* ------------------------------------------------------------------ lista */
export function listPage(id) {
  return () => {
    const e = ENTITIES[id];
    const statusCol = e.cols.find(c => c.k === e.status);
    const statuses = statusCol ? Object.keys(statusCol.tones || {}) : [];
    const money = e.cols.find(c => c.t === 'currency' && c.sum !== false);
    const rows = rowsOf(id);
    const defaultStats = () => {
      const out = [{ label: `Total de ${e.title.toLowerCase()}`, value: nf(rows.length), delta: 6.4, trend: [8, 9, 11, 10, 12, 14] }];
      statuses.slice(0, money ? 2 : 3).forEach((s, i) => out.push({ label: s, value: nf(rows.filter(r => r[e.status] === s).length), delta: [4.2, -2.1, 1.3][i], trend: [3, 4, 3, 5, 4, 6].map(x => x + i), invert: (statusCol.tones[s] || '') === 'danger' }));
      if (money) out.push({ label: money.sumLabel || `${money.l} total`, value: usd(rows.reduce((a, r) => a + (Number(r[money.k]) || 0), 0), 0), delta: 9.1, trend: [30, 34, 33, 38, 41, 45] });
      return out.slice(0, 4);
    };
    const newLabel = e.newLabel || `Nuevo ${e.one}`;
    const html =
      header(
        e.title,
        e.desc,
        `<sami-button icon="download" id="cx-export" label="Exportar"></sami-button>${e.noCreate ? '' : `<sami-button variant="primary" icon="plus" id="cx-new" label="${esc(newLabel)}"></sami-button>`}`,
      ) +
      stats(e.stats ? e.stats(rows) : defaultStats()) +
      (e.charts ? grid(...e.charts(rows).map(c => panel(c.title, c.sub, chart(c), c.span || 6))) : '') +
      `<section class="sami-mt-10" aria-labelledby="cx-h">
        <div class="sami-hstack sami-flex-wrap sami-items-end sami-justify-between sami-gap-3 sami-mb-4"><div><h2 class="sami-section-title" id="cx-h">${esc(e.listHeading || `Todos los ${e.title.toLowerCase()}`)}</h2><p class="sami-section-sub">${esc(e.listSub || 'Pulsa una fila para abrir el detalle. Marca varias para archivarlas a la vez.')}</p></div>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-min-w-0 sami-mw-100">${statuses.length && statuses.length <= 5 ? `<sami-segmented id="cx-filter" label="${esc(statusCol.l)}" value="all"></sami-segmented>` : statuses.length ? `<sami-select id="cx-filter" label="${esc(statusCol.l)}" hide-label value="all" size="sm"></sami-select>` : ''}${
            e.card ? `<sami-segmented id="cx-view" label="Vista" value="table" icon-only></sami-segmented>` : ''
          }</div></div>
        <div id="cx-table-wrap"><sami-data-table id="cx-table" caption="${esc(e.title)}" page-size="10" row-clickable selectable search-placeholder="${esc(e.search || 'Buscar…')}">
          <sami-button slot="toolbar" size="sm" variant="danger-ghost" icon="archive" id="cx-archive" label="Archivar" disabled></sami-button>
        </sami-data-table></div>
        <div id="cx-cards" class="sami-grid-fit" style="--sami-min: 220px" hidden></div>
      </section>` +
      (e.noCreate
        ? ''
        : drawer(
            'cx-drawer',
            newLabel,
            `<form class="sami-vstack sami-gap-4" id="cx-form" novalidate>${formCols(e).map(c => field(c, 'cx-f')).join('')}</form>`,
            `<div slot="footer" style="display: contents"><sami-button id="cx-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="cx-save" label="Guardar"></sami-button></div>`,
          ));
    return {
      html,
      init(root) {
        const t = $in(root, '#cx-table');
        t.columns = tableCols(e);
        const filter = $in(root, '#cx-filter');
        let view = 'table';
        const visible = () => {
          const f = filter ? filter.value : 'all';
          return rowsOf(id).filter(r => !r._archived && (f === 'all' || !f || r[e.status] === f));
        };
        const render = () => {
          const list = visible();
          t.rows = list;
          if (e.card) {
            $in(root, '#cx-cards').innerHTML = list.map(r => `<a class="sami-panel sami-panel--interactive sami-vstack sami-items-start sami-gap-2 sami-text-decoration-none sami-text-ink sami-min-w-0" href="${detailHref(id, r.id)}">${e.card(r)}</a>`).join('') || '<sami-empty-state icon="search" heading="Nada con este filtro"></sami-empty-state>';
            $in(root, '#cx-table-wrap').hidden = view !== 'table';
            $in(root, '#cx-cards').hidden = view === 'table';
          }
        };
        if (filter) {
          filter.options = [{ value: 'all', label: 'Todos' }, ...statuses.map(s => ({ value: s, label: s }))];
          filter.addEventListener('samiChange', render);
        }
        if (e.card) {
          const v = $in(root, '#cx-view');
          v.options = [
            { value: 'table', label: 'Tabla', icon: 'table' },
            { value: 'cards', label: 'Tarjetas', icon: 'layout-grid' },
          ];
          v.addEventListener('samiChange', ev => ((view = ev.detail), render()));
        }
        render();
        t.addEventListener('samiRowClick', ev => (location.hash = detailHref(id, ev.detail.id)));
        const arch = $in(root, '#cx-archive');
        t.addEventListener('samiSelectionChange', ev => {
          arch.disabled = !ev.detail.length;
          arch.label = ev.detail.length ? `Archivar (${ev.detail.length})` : 'Archivar';
        });
        arch.addEventListener('click', async () => {
          const keys = t.selected || [];
          if (!keys.length) return;
          const yes = await window.sami.confirm({ title: `¿Archivar ${keys.length} ${keys.length === 1 ? e.one : e.title.toLowerCase()}?`, message: 'Dejan de verse en la lista. Puedes recuperarlos desde «Archivados».', confirmLabel: 'Archivar', tone: 'danger' });
          if (!yes) return;
          rowsOf(id).forEach(r => keys.indexOf(r.id) >= 0 && (r._archived = true));
          t.selected = [];
          arch.disabled = true;
          arch.label = 'Archivar';
          render();
          ok(`${keys.length} archivado${keys.length === 1 ? '' : 's'}`);
        });
        $in(root, '#cx-export').addEventListener('click', () => {
          const cols = e.cols.filter(c => c.list !== false);
          const csv = [cols.map(c => c.l).join(';')].concat(visible().map(r => cols.map(c => String(nz(plain(c, r[c.k]), '')).replace(/;/g, ',')).join(';'))).join('\n');
          ok('CSV listo', `${visible().length} filas · ${csv.length} caracteres`);
        });
        if (!e.noCreate) {
          const d = $in(root, '#cx-drawer');
          hydrateFields(root, 'cx-f', e);
          $in(root, '#cx-new').addEventListener('click', () => d.show());
          $in(root, '#cx-cancel').addEventListener('click', () => d.close());
          const save = () => {
            const r = rng(Date.now() % 100000);
            const base = { ...e.gen(rowsOf(id).length + 1, r), id: e.newId ? e.newId(rowsOf(id).length) : `${e.prefix || 'N'}-${1000 + rowsOf(id).length + 1}` };
            const row = readFields(root, 'cx-f', e, base);
            if (!row) return;
            rowsOf(id).unshift(row);
            d.close();
            render();
            window.sami.toast.success(`${e.oneCap || e.one} creado`, { description: titleOf(e, row), action: { label: 'Abrir', onClick: () => (location.hash = detailHref(id, row.id)) } });
          };
          $in(root, '#cx-save').addEventListener('click', save);
          $in(root, '#cx-form').addEventListener('submit', ev => (ev.preventDefault(), save()));
        }
        if (e.onList) e.onList(root);
      },
    };
  };
}

/* ---------------------------------------------------------------- detalle */
export function detailPage(id) {
  return param => {
    const e = ENTITIES[id];
    const all = rowsOf(id).filter(r => !r._archived);
    const row = findRow(id, decodeURIComponent(param || '')) || all[0];
    if (!row) return { html: header(e.title, 'No hay registros.'), init() {} };
    const idx = all.indexOf(row);
    const prev = all[idx - 1];
    const next = all[idx + 1];
    const name = titleOf(e, row);
    const statusCol = e.cols.find(c => c.k === e.status);
    const facts = e.facts ? e.facts(row) : e.cols.filter(c => c.k !== e.status && c.t !== 'user' && c.k !== 'name' && c.list !== false).slice(0, 4).map(c => [c.l, show(c, row[c.k])]);
    const related = e.related ? e.related(row) : [];
    const owner = row.owner && (row.owner.name || row.owner);
    const r = rng(seedOf(id + row.id));
    const created = e.cols.find(c => c.t === 'date');
    const timeline = e.timeline
      ? e.timeline(row)
      : [
          { title: `${e.oneCap || e.one} creado`, description: `Por ${owner || r.pick(PEOPLE)}`, icon: 'plus', time: created ? row[created.k] : undefined },
          { title: 'Datos actualizados', description: `${r.pick(PEOPLE)} cambió ${r.pick(e.cols.filter(c => c.form !== false)).l.toLowerCase()}`, icon: 'pencil' },
          statusCol ? { title: `Estado: ${row[e.status]}`, description: 'Cambio de estado', icon: 'check', tone: (statusCol.tones || {})[row[e.status]] || 'neutral' } : null,
          { title: 'Comentario', description: `«${r.pick(['Revisado con el equipo.', 'Pendiente de confirmar con el cliente.', 'Todo en orden.', 'Se envió un recordatorio.'])}»`, icon: 'message-square', user: r.pick(PEOPLE) },
        ].filter(Boolean);
    const lines = e.lines ? e.lines(row) : null;
    const extraTabs = e.tabs ? e.tabs(row) : [];
    const tabs = [{ value: 'summary', label: 'Resumen' }, ...extraTabs.map(x => ({ value: x.value, label: x.label })), { value: 'activity', label: 'Actividad' }, { value: 'notes', label: 'Notas', badge: '2' }, { value: 'files', label: 'Archivos' }];
    const html =
      `<sami-breadcrumbs label="Ruta" items="${j([{ label: e.group || 'Inicio', href: e.groupHref || e.list }, { label: e.title, href: e.list }, { label: name }])}"></sami-breadcrumbs>` +
      header(
        name,
        e.subtitle ? e.subtitle(row) : `${e.oneCap || e.one} ${row.id}`,
        `<sami-button-group label="Recorrer ${esc(e.title.toLowerCase())}">
          <sami-button icon="chevron-left" icon-only label="Anterior" ${prev ? `href="${detailHref(id, prev.id)}"` : 'disabled'}></sami-button>
          <sami-button icon="chevron-right" icon-only label="Siguiente" ${next ? `href="${detailHref(id, next.id)}"` : 'disabled'}></sami-button>
        </sami-button-group>
        ${e.primary ? `<sami-button variant="primary" icon="${e.primary.icon || 'check'}" id="cx-primary" label="${esc(e.primary.label)}"></sami-button>` : ''}
        <sami-button icon="pencil" id="cx-edit" label="Editar"></sami-button>
        <sami-popover label="Más acciones" placement="bottom-end">
          <sami-button slot="trigger" icon="more-horizontal" icon-only label="Más acciones"></sami-button>
          <sami-menu-item icon="copy" data-act="dup">Duplicar</sami-menu-item>
          <sami-menu-item icon="printer" data-act="print">Imprimir</sami-menu-item>
          <sami-menu-item icon="trash" tone="danger" data-act="del">Eliminar</sami-menu-item>
        </sami-popover>`,
      ) +
      `<div class="sami-panel sami-hstack sami-flex-wrap sami-items-start sami-gap-6 sami-row-gap-3 sami-py-3">
        ${statusCol ? `<div class="sami-vstack sami-gap-1 sami-min-w-0"><span class="sami-fs-xs sami-text-muted">${esc(statusCol.l)}</span><sami-select id="cx-status" label="${esc(statusCol.l)}" hide-label size="sm" value="${esc(row[e.status])}"></sami-select></div>` : ''}
        ${facts.map(([k, v]) => `<div class="sami-vstack sami-gap-1 sami-min-w-0"><span class="sami-fs-xs sami-text-muted">${esc(k)}</span><strong class="sami-fw-semibold sami-text-break">${v}</strong></div>`).join('')}
      </div>
      ${cols([8, 4], `
          <sami-tabs id="cx-tabs" label="Secciones" value="summary"></sami-tabs>
          <div data-tab="summary">
            ${panel('Datos', null, dl(e.cols.filter(c => !c.hideDetail).map(c => [c.l, c.rel ? relLink(c.rel, row[c.k + 'Id'] || (rowBy(c.rel, 'name', plain(c, row[c.k])) || {}).id, plain(c, row[c.k]) || '—') : show(c, row[c.k])])), 12)}
            ${lines ? panel(lines.title || 'Detalle', lines.sub, `<sami-data-table id="cx-lines" searchable="false" page-size="0" density="compact" caption="${esc(lines.title || 'Detalle')}"></sami-data-table>${lines.total ? `<div class="sami-mt-4 sami-ms-auto" style="max-width: 360px">${summary(lines.total.map(([k, v]) => [esc(k), v]))}</div>` : ''}`, 12) : ''}
            ${e.extra ? e.extra(row) : ''}
          </div>
          ${extraTabs.map(x => `<div data-tab="${x.value}" hidden>${x.html}</div>`).join('')}
          <div data-tab="activity" hidden>${panel('Actividad', 'Lo último primero.', `<sami-timeline items="${j(timeline)}"></sami-timeline>`, 12)}</div>
          <div data-tab="notes" hidden>${panel(
            'Notas',
            'Solo las ve tu equipo.',
            `<form id="cx-note-form" class="sami-vstack sami-gap-4" novalidate><sami-textarea id="cx-note" label="Nueva nota" hide-label placeholder="Escribe una nota… (@ para mencionar)" rows="3" auto-resize></sami-textarea><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4"><sami-button type="submit" variant="primary" size="sm" label="Añadir nota"></sami-button></div></form>
            <ul class="sami-list-unstyled sami-vstack sami-gap-4 sami-mt-4" id="cx-notes">${[
              [r.pick(PEOPLE), 'Llamé y quedamos en revisar los datos el jueves.', 26],
              [r.pick(PEOPLE), 'Adjunté el último documento firmado.', 72],
            ]
              .map(([who, txt, h]) => note(who, `hace ${h} h`, txt))
              .join('')}</ul>`,
            12,
          )}</div>
          <div data-tab="files" hidden>${panel(
            'Archivos',
            null,
            `<sami-file-upload id="cx-up" label="Añadir archivos" hint="PDF, imágenes u hojas de cálculo, hasta 20 MB" multiple max-size-mb="20"></sami-file-upload>
            <sami-list-group class="sami-mt-4" label="Archivos" items="${j([
              { id: 'f1', label: `${String(name).slice(0, 24).replace(/\s+/g, '-').toLowerCase()}.pdf`, description: `PDF · 284 KB · ${r.pick(PEOPLE)}`, icon: 'file-text' },
              { id: 'f2', label: 'detalle.xlsx', description: `Hoja de cálculo · 48 KB · ${r.pick(PEOPLE)}`, icon: 'table' },
            ])}"></sami-list-group>`,
            12,
          )}</div>
        `,
        `${owner ? panel('Responsable', null, `<div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar name="${esc(owner)}" size="40"></sami-avatar><div><strong>${esc(owner)}</strong><br /><span class="sami-text-muted">${esc(e.ownerRole || 'Responsable')}</span></div></div>`, 12) : ''}
          ${related.length ? panel('Relacionado', null, `<ul class="sami-list-unstyled sami-vstack sami-gap-3">${related.map(x => `<li class="sami-hstack sami-items-start sami-gap-2"><sami-icon class="sami-text-muted sami-mt-1" name="${x.icon || 'link'}" size="16"></sami-icon><div class="sami-vstack sami-min-w-0"><span class="sami-text-muted sami-fs-xs">${esc(x.label)}</span>${x.href ? `<a class="sami-text-break" href="${x.href}">${esc(x.text)}</a>` : `<strong class="sami-text-break">${esc(x.text)}</strong>`}</div></li>`).join('')}</ul>`, 12) : ''}
          ${e.side ? e.side(row) : ''}
          ${panel('Siguientes pasos', null, `<div class="sami-vstack sami-gap-4">${(e.steps || ['Revisar los datos', 'Avisar al equipo', 'Programar seguimiento']).map((s, i) => `<sami-checkbox label="${esc(s)}" ${i === 0 ? 'checked' : ''}></sami-checkbox>`).join('')}</div>`, 12)}
          <p class="sami-text-muted sami-m-0"><a href="${e.list}">← Volver a ${esc(e.title.toLowerCase())}</a></p>`,
      )}` +
      drawer('cx-edit-d', `Editar ${e.one}`, `<form class="sami-vstack sami-gap-4" id="cx-edit-form" novalidate>${formCols(e).map(c => field(c, 'cx-e', row)).join('')}</form>`, `<div slot="footer" style="display: contents"><sami-button id="cx-e-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="cx-e-save" label="Guardar cambios"></sami-button></div>`);
    return {
      html,
      init(root, reload) {
        const tabsEl = $in(root, '#cx-tabs');
        tabsEl.items = tabs;
        tabsEl.addEventListener('samiChange', ev => root.querySelectorAll('[data-tab]').forEach(p => (p.hidden = p.dataset.tab !== ev.detail)));
        if (lines) {
          const lt = $in(root, '#cx-lines');
          lt.columns = lines.columns;
          lt.rows = lines.rows;
        }
        const st = $in(root, '#cx-status');
        if (st) {
          st.options = Object.keys(statusCol.tones || {}).map(s => ({ value: s, label: s }));
          st.addEventListener('samiChange', ev => {
            row[e.status] = ev.detail;
            ok('Estado actualizado', `${name}: ${ev.detail}`);
          });
        }
        const d = $in(root, '#cx-edit-d');
        hydrateFields(root, 'cx-e', e);
        $in(root, '#cx-edit').addEventListener('click', () => d.show());
        $in(root, '#cx-e-cancel').addEventListener('click', () => d.close());
        $in(root, '#cx-e-save').addEventListener('click', () => {
          const next = readFields(root, 'cx-e', e, row);
          if (!next) return;
          Object.assign(row, next);
          d.close();
          ok('Cambios guardados', titleOf(e, row));
          reload && reload();
        });
        root.addEventListener('click', async ev => {
          const it = ev.target.closest && ev.target.closest('[data-act]');
          if (!it) return;
          const act = it.dataset.act;
          if (act === 'dup') {
            const copy = { ...row, id: `${row.id}-C` };
            rowsOf(id).unshift(copy);
            window.sami.toast.success('Duplicado', { description: titleOf(e, copy), action: { label: 'Abrir', onClick: () => (location.hash = detailHref(id, copy.id)) } });
          } else if (act === 'print') info('Preparando impresión', 'En una app real se abre el diálogo de impresión.');
          else if (act === 'del') {
            const yes = await window.sami.confirm({ title: `¿Eliminar «${name}»?`, message: 'No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' });
            if (!yes) return;
            row._archived = true;
            ok('Eliminado', name);
            location.hash = e.list;
          }
        });
        $in(root, '#cx-note-form').addEventListener('submit', ev => {
          ev.preventDefault();
          const ta = $in(root, '#cx-note');
          const txt = (ta.value || '').trim();
          if (!txt) {
            ta.error = 'Escribe la nota';
            return;
          }
          ta.error = undefined;
          $in(root, '#cx-notes').insertAdjacentHTML('afterbegin', note('Ana Torres', 'ahora', txt));
          ta.value = '';
          ok('Nota añadida');
        });
        $in(root, '#cx-up').addEventListener('samiChange', ev => ev.detail && ev.detail.length && ok(`${ev.detail.length} archivo${ev.detail.length === 1 ? '' : 's'} subido${ev.detail.length === 1 ? '' : 's'}`));
        if (e.primary) $in(root, '#cx-primary').addEventListener('click', () => e.primary.run(row, root));
        if (e.onDetail) e.onDetail(root, row);
      },
    };
  };
}

export { show, person, fail };
