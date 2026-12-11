import { downloadDashboard } from './quadro-png.js';
import { cltRoles, isClt, isFree, staffingCounts, freeCoverage } from './cobertura.js';

const cities = { birigui: 'Birigui', aracatuba: 'Araçatuba' };
const sectors = { cozinha: 'Cozinha', salao: 'Salão', caixa: 'Caixa', preparacao: 'Preparação', motoboy: 'Motoboy' };
const citySectors = { birigui: ['cozinha', 'salao', 'caixa', 'preparacao', 'motoboy'], aracatuba: ['cozinha', 'caixa', 'motoboy'] };
const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const dayStates = { '-': ['Em branco', '—'], T: ['Trabalha', 'T'], F: ['Folga', 'F'] };
const roles = { supervisao: 'Supervisão', clt: 'CLT', freelancer: 'Free' };
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const readOnly = document.documentElement.dataset.mode === 'diretoria';
const get = id => document.getElementById(id);
const saves = new Map();
const saveDelay = 400;
let positions;
let dashboardUnit = '';
let rosterRole = '';
let removalTarget;
const staffing = {
  // Apresentação 6x1 × 5x2 V39. Segunda a domingo; CLT inclui supervisão.
  'birigui/preparacao': { clt: [2, 2, 2, 3, 1, 3, 2], free: [0, 1, 1, 1, 2, 1, 0] },
  'birigui/salao': { clt: [2, 3, 2, 4, 3, 4, 2], free: [0, 3, 0, 3, 3, 3, 3] },
  'birigui/caixa': { clt: [1, 1, 2, 1, 2, 2, 1], free: [0, 0, 0, 1, 1, 1, 1] },
  'birigui/cozinha': { clt: [3, 5, 5, 4, 7, 7, 4], free: [1, 1, 2, 2, 3, 3, 4] },
  'aracatuba/cozinha': { clt: [3, 5, 5, 4, 7, 7, 4], free: [1, 1, 2, 2, 3, 3, 4] },
  'aracatuba/caixa': { clt: [1, 1, 2, 2, 1, 2, 1], free: [1, 1, 1, 0, 2, 2, 2] },
};
const statuses = { open: 'Aberto', active: 'Ativo', inactive: 'Inativo', trial: 'Em teste' };
const occupiedStatuses = { active: 'Ativo', inactive: 'Inativo', trial: 'Em teste' };
const vacancyStatuses = { open: 'Aberto' };
const vinculos = { registered: 'Registrado', fixed_extra: 'Extra Fixo' };
const canRemove = row => row && !row.base && (row.sector === 'motoboy' || isClt(row) || row.staffing_status === 'trial');
const canSwitchRole = row => row && !row.base && !row.name.trim() && (row.role === 'clt' || isFree(row));

let lastSector = 'birigui/cozinha';
function currentView() {
  const [unit, sector, page] = location.hash.slice(1).split('/');
  if (unit === 'total') return { unit };
  const city = Object.hasOwn(cities, unit) ? unit : 'birigui';
  return { unit: city, sector: citySectors[city].includes(sector) ? sector : citySectors[city][0],
    schedule: page === 'escala' };
}

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function freeSummary({ required, label, state }) {
  const summary = node('div', undefined, 'free-summary');
  const status = node('strong', label, 'free-state');
  status.dataset.state = state;
  summary.append(node('span', 'Necessários ' + required), status);
  return summary;
}

function renderTotalMetrics(rows) {
  const { planned, filled, open, ratio } = staffingCounts(rows);
  const trial = rows.filter(row => isClt(row) && row.staffing_status === 'trial').length;
  const metrics = node('div', undefined, 'metrics metrics-total');
  metrics.setAttribute('aria-label', 'Resumo de CLT e supervisão');
  metrics.setAttribute('role', 'group');
  const filledLabel = ratio === null ? 'Posições preenchidas' : 'Preenchidas · ' + percent.format(ratio) + ' da meta';
  const entries = [['Meta CLT e supervisão', planned, 'needed'], [filledLabel, filled, 'filled'],
    ['Vagas CLT em aberto', open, 'open'], ['CLT em teste', trial, 'trial']];
  metrics.append(...entries.map(([label, count, style]) => {
    const card = node('div', undefined, 'metric ' + style);
    card.append(node('strong', count), node('span', label));
    return card;
  }));
  get('total-metrics').replaceChildren(metrics);
}

function renderSectorDashboard(rows) {
  const { open } = staffingCounts(rows);
  const states = node('dl', undefined, 'sector-states');
  for (const [key, label] of Object.entries(statuses)) {
    const group = node('div');
    group.dataset.status = key;
    const quantity = key === 'open' ? open : rows.filter(row => isClt(row) && row.staffing_status === key).length;
    group.append(node('dt', key === 'open' ? 'Em aberto no plano' : label), node('dd', quantity));
    states.append(group);
  }
  get('sector-dashboard-content').replaceChildren(states);
}

function sectorCards(units) {
  const section = node('section', undefined, 'sector-overview');
  section.append(node('h3', 'Preenchimento por setor'));
  for (const { key, label, sectors: entries } of units) {
    const card = node('section', undefined, 'sector-unit');
    card.dataset.unit = key;
    card.append(node('h4', label));
    const table = node('table', undefined, 'sector-table');
    table.setAttribute('aria-label', 'Preenchimento por setor · ' + label);
    const header = table.createTHead().insertRow();
    for (const label of ['Setor', 'CLT', 'Free']) {
      const heading = node('th', label);
      heading.scope = 'col';
      header.append(heading);
    }
    const body = table.createTBody();
    for (const entry of entries) {
      const row = body.insertRow();
      const title = node('th', undefined, 'sector-name');
      title.scope = 'row';
      const link = node('a', entry.label);
      link.href = '#' + entry.key;
      title.append(link);
      const clt = node('td', undefined, 'sector-role');
      clt.append(node('span', entry.clt.filled + ' de ' + entry.clt.planned),
        node('strong', entry.clt.ratio === null ? '—' : percent.format(entry.clt.ratio)));
      const free = node('td');
      free.append(freeSummary(entry.free));
      row.append(title, clt, free);
    }
    card.append(table);
    section.append(card);
  }
  return section;
}

function staffingTable(plan) {
  const wrapper = node('div', undefined, 'table-scroll');
  const table = node('table', undefined, 'staffing-table');
  const header = table.createTHead().insertRow();
  ['Equipe', ...days].forEach((label, index) => {
    const th = node('th', index ? label.slice(0, 3) : label);
    if (index) th.title = label;
    th.scope = 'col';
    header.append(th);
  });
  const body = table.createTBody();
  for (const [label, values] of [['CLT', plan.clt], ['Free necessários', plan.free]]) {
    const row = body.insertRow();
    const th = node('th', label);
    th.scope = 'row';
    row.append(th, ...values.map(value => node('td', value)));
  }
  wrapper.append(table);
  return wrapper;
}

function renderSectorPlan(view) {
  const heading = node('div', undefined, 'panel-heading');
  heading.append(node('h3', 'Equipe necessária por dia'), node('span', 'Plano 5x2 V39'));
  const note = node('p', 'CLT inclui supervisão.', 'plan-note');
  get('sector-coverage').replaceChildren(heading, staffingTable(staffing[view.unit + '/' + view.sector]), note);
}

function staffingByDay(unit) {
  const plans = Object.entries(staffing).filter(([key]) => !unit || key.startsWith(unit + '/')).map(([, plan]) => plan);
  return days.map((_, day) => plans.reduce(({ clt, free }, plan) =>
    ({ clt: clt + plan.clt[day], free: free + plan.free[day] }), { clt: 0, free: 0 }));
}

function staffingChart(unit) {
  const totals = staffingByDay(unit);
  const max = Math.max(...totals.map(({ clt }) => clt), 1);
  const figure = node('figure', undefined, 'staffing-chart');
  const columns = node('div', undefined, 'staffing-columns');
  totals.forEach(({ clt, free }, index) => {
    const column = node('div', undefined, 'staffing-column');
    const track = node('div', undefined, 'staffing-track');
    const stack = node('div', undefined, 'staffing-stack');
    stack.style.height = (clt / max * 100) + '%';
    track.append(stack);
    const text = days[index] + ', ' + clt + ' CLT, ' + free + ' Free necessários';
    column.append(node('span', text, 'sr-only'));
    const visual = node('div', undefined, 'staffing-visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(node('strong', clt), track, node('span', days[index].slice(0, 3), 'staffing-day'),
      node('span', free, 'staffing-free'));
    column.append(visual);
    columns.append(column);
  });
  const legend = node('figcaption', undefined, 'chart-legend');
  legend.append(node('span', 'CLT e supervisão', 'legend-clt'), node('span', 'Free necessários', 'legend-free'));
  figure.append(columns, legend);
  return figure;
}

function progressBar(ratio) {
  const track = node('div', undefined, 'progress-track');
  const bar = node('div', undefined, 'progress-fill');
  bar.style.width = (Math.min(ratio ?? 0, 1) * 100) + '%';
  track.append(bar);
  return track;
}

function renderPlanCoverage(rows) {
  const clt = staffingCounts(rows);
  const free = freeCoverage(rows);
  const meters = [
    ['CLT e supervisão', clt.filled, clt.planned, clt.ratio, 'clt', ''],
    ['Free', free.covered, free.required, free.ratio, 'free', free.label],
  ].map(([title, filled, planned, ratio, kind, note]) => {
    const card = node('div', undefined, 'plan-meter');
    card.dataset.kind = kind;
    const heading = node('div', undefined, 'plan-meter-heading');
    const formatted = ratio === null ? '—' : percent.format(ratio);
    const count = filled + ' de ' + planned;
    heading.append(node('span', title), node('strong', formatted));
    const track = progressBar(ratio);
    if (ratio !== null) {
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', title);
      track.setAttribute('aria-valuenow', 100 * Math.min(ratio, 1));
      track.setAttribute('aria-valuetext', formatted + ' · ' + count);
    }
    card.append(heading, track, node('p', note ? count + ' · ' + note : count));
    return card;
  });
  get('plan-coverage-meters').replaceChildren(...meters);
}

function staffingLabel({ planned, filled, ratio }) {
  return ratio === null ? filled + ' · sem meta' : filled + ' de ' + planned + ' · ' + percent.format(ratio);
}

function progressRow(title, summary) {
  const line = node('div', undefined, 'progress-row');
  const label = node('div', undefined, 'progress-label');
  label.append(node('span', title), node('b', staffingLabel(summary)));
  line.append(label);
  if (summary.ratio !== null) line.append(progressBar(summary.ratio));
  return line;
}

function sectorUnits(rows, unit) {
  const selectedCities = unit ? [unit] : Object.keys(cities);
  return selectedCities.map(city => ({
    key: city, label: cities[city],
    sectors: citySectors[city].map(sector => ({
      key: city + '/' + sector, label: sectors[sector],
      ...exportSummary(rows.filter(row => row.city === city && row.sector === sector)),
    })),
  }));
}

function exportSummary(rows) {
  return { clt: staffingCounts(rows), free: freeCoverage(rows) };
}

async function exportTotal() {
  const button = get('export-dashboard');
  const feedback = get('export-feedback');
  button.disabled = true;
  feedback.textContent = 'Gerando imagem…';
  try {
    const rows = selectedRows({ unit: 'total' });
    const unit = dashboardUnit;
    await downloadDashboard({
      date: new Date(),
      overall: staffingCounts(rows),
      overallFree: freeCoverage(rows),
      trials: rows.filter(row => isClt(row) && row.staffing_status === 'trial').length,
      units: Object.entries(cities).map(([key, label]) =>
        ({ label, ...exportSummary(rows.filter(row => row.city === key)) })),
      sectorUnits: sectorUnits(rows, unit),
      scope: cities[unit] ?? 'Birigui e Araçatuba',
      daily: staffingByDay(unit).map((count, index) => ({ label: days[index].slice(0, 3), ...count })),
    });
    if (currentView().unit === 'total') feedback.textContent = 'Imagem gerada em PNG.';
  } catch {
    if (currentView().unit === 'total') feedback.textContent = 'Não foi possível gerar a imagem. Tente novamente.';
  } finally {
    button.disabled = false;
  }
}

function renderTotal(rows) {
  const demand = node('section', undefined, 'panel daily-dashboard');
  const heading = node('div', undefined, 'panel-heading');
  const title = node('div');
  title.append(node('h3', 'Equipe necessária por dia'), node('p', 'Plano 5x2 V39 · segunda a domingo'));
  const filter = node('label', 'Unidade', 'dashboard-filter');
  const unit = node('select');
  unit.append(new Option('Todas as unidades', ''), ...Object.entries(cities).map(([key, label]) => new Option(label, key)));
  unit.value = dashboardUnit;
  filter.append(unit);
  heading.append(title, filter);
  const chart = node('div');
  demand.append(heading, chart);

  const units = node('section', undefined, 'panel unit-dashboard');
  const unitHeading = node('div', undefined, 'panel-heading');
  unitHeading.append(node('h3', 'Preenchimento por unidade'));
  units.append(unitHeading);
  for (const [key, label] of Object.entries(cities)) {
    const group = node('div', undefined, 'unit-group');
    const link = node('a', label);
    link.href = '#' + key;
    const unitRows = rows.filter(row => row.city === key);
    const summary = exportSummary(unitRows);
    const free = node('div', undefined, 'unit-free');
    free.append(node('span', 'Free', 'unit-free-label'), freeSummary(summary.free));
    group.append(link, progressRow('CLT e supervisão', summary.clt), free);
    units.append(group);
  }

  const summary = node('div', undefined, 'dashboard-grid');
  summary.append(demand, units);
  const sectorPanel = node('div');
  function update() {
    chart.replaceChildren(staffingChart(dashboardUnit));
    sectorPanel.replaceChildren(sectorCards(sectorUnits(rows, dashboardUnit)));
  }
  unit.addEventListener('change', () => {
    dashboardUnit = unit.value;
    update();
  });
  update();
  get('content').replaceChildren(summary, sectorPanel);
}

function labelledInput(label, value, maxLength, placeholder, required = false) {
  const wrapper = node('label');
  wrapper.append(node('span', label, 'field-label'));
  const input = node('input');
  input.value = value;
  input.maxLength = maxLength;
  input.placeholder = placeholder;
  input.required = required;
  wrapper.append(input);
  return { wrapper, input };
}

function paintSaveStatus(form) {
  const id = form.dataset.id;
  const save = saves.get(id);
  const status = form.querySelector('.save-status');
  const message = save?.error ? 'Pendente' : save ? 'Salvando…' : positions.get(id)?.revision ? 'Salvo' : '';
  status.querySelector('.sr-only').textContent = message;
  status.querySelector('.save-icon').textContent = message === 'Salvo' ? '✓' : message;
  status.title = message;
  status.dataset.state = save?.error ? 'error' : save ? 'pending' : 'saved';
  const remove = form.querySelector('.remove-position');
  const swap = form.querySelector('.switch-role');
  const saved = positions.get(id);
  if (remove) {
    remove.hidden = !canRemove(saved);
    remove.disabled = Boolean(save);
  }
  if (swap) {
    swap.hidden = !saved || !canSwitchRole(save?.draft ?? saved);
    swap.disabled = Boolean(save);
  }
  const feedback = form.querySelector('.person-feedback');
  feedback.hidden = !save?.error;
  feedback.querySelector('span').textContent = save?.error ?? '';
  feedback.querySelector('button').hidden = !save?.retryable;
}

function refreshSaveStatus(id) {
  const form = get('content').querySelector(`.person[data-id="${CSS.escape(id)}"]`);
  if (form) paintSaveStatus(form);
  return form;
}

function requestRemoval(id) {
  const row = positions.get(id);
  if (!canRemove(row) || saves.has(id)) return;
  removalTarget = row;
  get('remove-description').textContent = row.name ?
    row.name + ' e a vaga extra ' + row.position + ' serão removidos do mapa.' :
    'A vaga extra ' + row.position + ' será removida do mapa.';
  get('remove-error').textContent = '';
  get('remove-dialog').showModal();
}

async function confirmRemoval(event) {
  event.preventDefault();
  const dialog = get('remove-dialog');
  const confirm = get('confirm-remove');
  const cancel = get('cancel-remove');
  if (!removalTarget || confirm.disabled) return;
  const { id, revision, role } = removalTarget;
  confirm.disabled = cancel.disabled = true;
  get('remove-error').textContent = '';
  try {
    await api('DELETE', { id, revision }).catch(error => {
      if (error.status !== 404) throw error;
    });
    positions.delete(id);
    dialog.close();
    render();
    get('roster-feedback').textContent = 'Vaga extra excluída.';
    const group = cltRoles.includes(role) ? 'clt' : role;
    (get('content').querySelector(`[data-group="${group}"] .group-heading button:not([hidden])`) ?? get('team-link')).focus();
  } catch (error) {
    get('remove-error').textContent = error.message || 'Não foi possível excluir. Tente novamente.';
  } finally {
    confirm.disabled = cancel.disabled = false;
  }
}

function queueSave(save, delay = saveDelay) {
  clearTimeout(save.timer);
  if (!save.sending) save.timer = setTimeout(() => savePosition(save), delay);
}

function markChanged(draft, delay) {
  const save = saves.get(draft.id) ?? { draft, changes: 0 };
  save.changes += 1;
  save.error = '';
  save.retryable = false;
  saves.set(draft.id, save);
  queueSave(save, delay);
  refreshSaveStatus(draft.id);
}

async function savePosition(save) {
  clearTimeout(save.timer);
  if (save.sending) return;
  const { draft } = save;
  const position = draft.position.trim();
  if (!save.request && !position) {
    save.error = 'Informe o cargo para salvar as alterações.';
    refreshSaveStatus(draft.id);
    return;
  }
  if (!save.request && draft.name.trim() && isClt(draft) && !draft.vinculo) {
    save.error = 'Selecione o vínculo para salvar.';
    refreshSaveStatus(draft.id);
    return;
  }
  if (!save.request && draft.staffing_status === 'inactive' && !draft.inactive_reason?.trim()) {
    save.error = 'Informe o motivo da inativação.';
    refreshSaveStatus(draft.id);
    return;
  }
  // Reuse the same payload after an uncertain response so a retry stays idempotent.
  const request = save.request ??= {
    payload: { ...draft, staffing_status: draft.staffing_status === 'vip' ? 'active' : draft.staffing_status, position, name: draft.name.trim(), role: draft.role || null },
    changes: save.changes,
    retried: false,
  };
  save.sending = true;
  save.error = '';
  save.retryable = false;
  refreshSaveStatus(draft.id);
  try {
    const saved = await api(request.payload.revision === undefined ? 'POST' : 'PATCH', request.payload);
    const previous = positions.get(saved.id);
    positions.set(saved.id, saved);
    draft.revision = saved.revision;
    save.request = null;
    save.sending = false;
    const isLatest = save.changes === request.changes;
    if (isLatest) {
      draft.name = saved.name;
      draft.contact = saved.contact;
      draft.staffing_status = saved.staffing_status;
      draft.inactive_reason = saved.inactive_reason;
      saves.delete(saved.id);
    } else queueSave(save, 0);
    const form = refreshSaveStatus(saved.id);
    if (isLatest && form && previous && previous.role !== saved.role) {
      render();
      refreshSaveStatus(saved.id)?.querySelector('[name="name"]')?.focus();
      get('roster-feedback').textContent = 'Vínculo alterado para ' + roles[saved.role] + '.';
      return;
    }
    const input = form?.elements.namedItem('name');
    if (isLatest && input && input !== document.activeElement) input.value = saved.name;
    form?.setAttribute('aria-label', `Posição ${saved.position}`);
    refreshMetrics();
    const view = currentView();
    if (!get('roster-roles').hidden) {
      renderRosterRoles([...selectedRows(view), ...unsavedRowsInView(view)]);
    }
  } catch (error) {
    save.sending = false;
    save.error = error.message || 'Falha ao salvar as alterações.';
    save.retryable = !error.status || error.status >= 500 || error.status === 429;
    if (save.retryable && !request.retried) {
      request.retried = true;
      queueSave(save, 1200);
    }
    refreshSaveStatus(draft.id);
  }
}

function renderWeek(legend, draft, key, changed) {
  const week = node('fieldset', undefined, 'week');
  const caption = node('legend');
  caption.append(node('span', 'Semana ', 'week-prefix'), document.createTextNode(legend));
  week.setAttribute('aria-label', `Semana ${legend}`);
  const grid = node('div', undefined, 'week-grid');
  const count = node('div', undefined, 'week-count');
  const countLabel = node('span', undefined, 'sr-only');
  const countShort = node('span');
  countShort.setAttribute('aria-hidden', 'true');
  count.append(countLabel, countShort);
  count.setAttribute('aria-live', 'polite');
  function paintCount() {
    const work = [...draft[key]].filter(state => state === 'T').length;
    const off = [...draft[key]].filter(state => state === 'F').length;
    countLabel.textContent = `${work} de 5 dias de trabalho e ${off} ${off === 1 ? 'folga' : 'folgas'}`;
    countShort.textContent = work || off ? `${work}T · ${off}F` : '';
    count.title = countLabel.textContent;
  }
  days.forEach((day, index) => {
    const button = node(readOnly ? 'div' : 'button', undefined, 'day');
    const abbreviation = node('span', day.slice(0, 3), 'day-name');
    const status = node('strong');
    function paintDay() {
      const state = draft[key][index];
      const [label, symbol] = dayStates[state];
      button.dataset.state = state;
      if (!readOnly) button.setAttribute('aria-label', `${day}, ${label}`);
      button.title = `${day} · ${label}`;
      status.textContent = symbol;
    }
    button.append(abbreviation, status);
    if (!readOnly) {
      button.type = 'button';
      button.addEventListener('click', () => {
        const state = draft[key][index];
        const atLimit = [...draft[key]].filter(value => value === 'T').length >= 5;
        const next = state === 'F' ? '-' : state === 'T' || atLimit ? 'F' : 'T';
        draft[key] = draft[key].slice(0, index) + next + draft[key].slice(index + 1);
        paintDay();
        paintCount();
        changed();
      });
    }
    paintDay();
    grid.append(button);
  });
  paintCount();
  week.append(caption, grid, count);
  return week;
}

function renderReadOnlyPerson(row, showSchedule) {
  const person = node('div', undefined, 'person director-person');
  const vip = false;
  const label = vip ? 'Vip' : statuses[row.staffing_status] ?? (row.name ? statuses.active : statuses.open);
  const status = node('span', undefined, 'director-status');
  const mark = node('span', vip ? '★' : '', 'director-status-mark');
  mark.setAttribute('aria-hidden', 'true');
  status.append(mark, node('span', label));
  person.dataset.staffing = row.staffing_status;
  if (showSchedule) {
    const identity = node('div', undefined, 'schedule-person');
    identity.append(node('strong', row.name || 'Sem cadastro'), node('span', row.position), status);
    const schedule = node('div', undefined, 'person-schedule');
    schedule.append(renderWeek('A', row, 'week_a'), renderWeek('B', row, 'week_b'));
    person.append(identity, schedule);
  } else {
    const details = node('div', undefined, 'person-top');
    details.append(node('strong', row.name || 'Sem cadastro'), node('span', row.position), status);
    person.append(details);
  }
  return person;
}

function renderPerson(row, showSchedule) {
  if (readOnly) return renderReadOnlyPerson(row, showSchedule);
  const draft = saves.get(row.id)?.draft ?? { ...row };
  const form = node('form', undefined, 'person');
  form.dataset.id = row.id;
  form.setAttribute('aria-label', `Posição ${draft.position}`);
  const status = node('span', undefined, 'save-status');
  status.setAttribute('role', 'status');
  const saveIcon = node('span', undefined, 'save-icon');
  saveIcon.setAttribute('aria-hidden', 'true');
  status.append(saveIcon, node('span', undefined, 'sr-only'));
  const feedback = node('div', undefined, 'person-feedback');
  const error = node('span');
  error.setAttribute('role', 'alert');
  const retry = node('button', 'Tentar novamente', 'button');
  retry.type = 'button';
  retry.addEventListener('click', () => {
    const save = saves.get(row.id);
    if (save) savePosition(save);
  });
  feedback.append(error, retry);
  const actions = node('div', undefined, 'person-actions');
  actions.append(status);
  if (showSchedule) {
    const identity = node('div', undefined, 'schedule-person');
    identity.append(node('strong', draft.name || 'Sem nome'), node('span', draft.position));
    const schedule = node('div', undefined, 'person-schedule');
    const changed = () => markChanged(draft);
    schedule.append(renderWeek('A', draft, 'week_a', changed), renderWeek('B', draft, 'week_b', changed));
    form.append(identity, schedule);
  } else {
    form.append(renderPersonFields(form, draft));
    if (!row.base) {
      const destination = isFree(draft) ? 'clt' : 'freelancer';
      const swap = node('button', '⇄', 'switch-role');
      swap.type = 'button';
      swap.title = 'Trocar vínculo para ' + roles[destination];
      swap.setAttribute('aria-label', swap.title);
      swap.addEventListener('click', () => {
        if (!canSwitchRole(draft) || saves.has(draft.id)) return;
        if (/^(?:CLT|Free|Freelancer)\s+\d+$/i.test(draft.position)) {
          draft.position = nextPositionLabel(destination, draft.city, draft.sector);
        }
        draft.role = destination;
        markChanged(draft, 0);
      });
      const remove = node('button', '×', 'remove-position');
      remove.type = 'button';
      remove.title = 'Excluir vaga extra';
      remove.setAttribute('aria-label', remove.title);
      remove.addEventListener('click', () => requestRemoval(row.id));
      actions.append(swap, remove);
    }
  }
  form.append(actions, feedback);
  paintSaveStatus(form);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const save = saves.get(row.id);
    if (save) savePosition(save);
  });
  return form;
}

function renderPersonFields(form, draft) {
  const top = node('div', undefined, 'person-top');
  const position = labelledInput('Cargo / posição', draft.position, 80, 'Ex.: Auxiliar de cozinha', true);
  const name = labelledInput('Nome', draft.name, 120, 'Sem nome');
  name.input.name = 'name';
  const contact = labelledInput('Contato', draft.contact, 40, 'Telefone');
  contact.input.type = 'tel';
  contact.input.autocomplete = 'off';
  const statusLabel = node('label', undefined, 'staffing-label');
  statusLabel.append(node('span', 'Status', 'field-label'));
  const statusSelect = node('select');
  const statusControl = node('span', undefined, 'status-control');
  const dot = node('span', undefined, 'status-dot');
  dot.setAttribute('aria-hidden', 'true');
  statusControl.append(dot, statusSelect);
  statusLabel.append(statusControl);
  const reason = labelledInput('Motivo da inativação', draft.inactive_reason ?? '', 240, 'Informe o motivo');
  reason.wrapper.className = 'inactive-reason';
  reason.wrapper.firstElementChild.classList.remove('field-label');
  const vinculoLabel = node('label');
  const vinculo = node('select');
  vinculo.append(new Option('Selecione', ''), ...Object.entries(vinculos).map(([value,label]) => new Option(label,value)));
  vinculo.value = draft.vinculo ?? '';
  vinculoLabel.append(node('span', 'Vínculo', 'field-label'), vinculo);
  vinculo.addEventListener('change', () => { draft.vinculo = vinculo.value; paintIdentity(); markChanged(draft); });
  let shownStatuses;
  function paintIdentity() {
    const hasName = Boolean(draft.name.trim());
    vinculoLabel.hidden = !isClt(draft);
    vinculo.dataset.vinculo = vinculo.value;
    vinculo.required = isClt(draft) && hasName;
    top.classList.toggle('has-role', isClt(draft) || !draft.role);
    const status = draft.staffing_status;
    const available = hasName ? occupiedStatuses : vacancyStatuses;
    if (shownStatuses !== available) {
      statusSelect.replaceChildren(...Object.entries(available).map(([value, label]) => new Option(label, value)));
      shownStatuses = available;
    }
    statusSelect.value = hasName && !Object.hasOwn(occupiedStatuses,status) ? 'active' : status;
    reason.wrapper.hidden = status !== 'inactive';
    reason.input.required = !reason.wrapper.hidden;
    form.dataset.staffing = status;
    form.classList.toggle('vacancy', status === 'open');
  }
  function changed() {
    paintIdentity();
    markChanged(draft);
  }
  position.input.addEventListener('input', () => { draft.position = position.input.value; changed(); });
  contact.input.addEventListener('input', () => { draft.contact = contact.input.value; markChanged(draft); });
  contact.input.addEventListener('blur', () => { contact.input.value = draft.contact.trim(); });
  name.input.addEventListener('input', () => {
    const hadName = Boolean(draft.name.trim());
    draft.name = name.input.value;
    if (!draft.name.trim()) {
      draft.staffing_status = 'open';
      draft.vinculo = vinculo.value = '';
      draft.inactive_reason = reason.input.value = '';
    }
    else if (!hadName) draft.staffing_status = 'active';
    changed();
  });
  statusSelect.addEventListener('change', () => {
    draft.staffing_status = statusSelect.value;
    if (draft.staffing_status !== 'inactive') draft.inactive_reason = reason.input.value = '';
    changed();
    if (!reason.wrapper.hidden) reason.input.focus();
  });
  reason.input.addEventListener('input', () => { draft.inactive_reason = reason.input.value; markChanged(draft); });
  reason.input.addEventListener('blur', () => { reason.input.value = (draft.inactive_reason ?? '').trim(); });
  name.input.addEventListener('blur', () => {
    if (!saves.has(draft.id)) name.input.value = draft.name;
  });
  const classifications = node('div', undefined, 'person-classifications');
  classifications.append(statusLabel, vinculoLabel);
  top.append(position.wrapper, name.wrapper, contact.wrapper, classifications, reason.wrapper);
  if (!draft.role) {
    const label = node('label');
    label.append(node('span', 'Categoria', 'field-label'));
    const select = node('select');
    select.append(new Option('A definir', ''), ...Object.entries(roles).map(([key, label]) => new Option(label, key)));
    select.value = draft.role;
    select.addEventListener('change', () => {
      draft.role = select.value;
      if (!isFree(draft) && !Object.hasOwn(statuses, draft.staffing_status)) {
        draft.staffing_status = 'active';
        draft.inactive_reason = reason.input.value = '';
      }
      changed();
    });
    label.append(select);
    top.prepend(label);
    top.classList.add('has-role');
  }
  paintIdentity();
  return top;
}

function nextPositionLabel(role, city, sector) {
  const existing = new Map(positions);
  for (const { draft } of saves.values()) existing.set(draft.id, draft);
  const group = [...existing.values()].filter(row => row.city === city && row.sector === sector && row.role === role);
  const pattern = sector === 'motoboy' ? /^Motoboy\s+(\d+)$/i : role === 'clt' ? /^CLT\s+(\d+)$/i : /^(?:Free|Freelancer)\s+(\d+)$/i;
  const last = group.reduce((highest, row) => {
    const number = Number(pattern.exec(row.position.trim())?.[1]);
    return Number.isSafeInteger(number) && number < Number.MAX_SAFE_INTEGER ? Math.max(highest, number) : highest;
  }, group.length);
  return (sector === 'motoboy' ? 'Motoboy' : roles[role]) + ' ' + (last + 1);
}

function renderGroup(title, rows, role, showSchedule, planned, riders = false) {
  const section = node('section', undefined, 'roster-group');
  section.classList.toggle('schedule-group', showSchedule);
  section.classList.toggle('has-shared-columns', Boolean(role) && !showSchedule);
  const header = node('div', undefined, 'group-heading');
  const identity = node('div', undefined, 'group-identity');
  identity.append(node('h3', title));
  header.append(identity);
  const cards = node('div', undefined, 'people');
  const extras = node('div', undefined, 'people');
  const extraGroup = node('div', undefined, 'extra-roster');
  const extraHeading = node('h4');
  extraHeading.setAttribute('aria-live', 'polite');
  extraGroup.append(extraHeading, extras);
  function updateExtras() {
    const quantity = extras.childElementCount;
    extraGroup.hidden = quantity === 0;
    extraHeading.textContent = riders ? 'Motoboys adicionais' : role === 'freelancer' ? 'Banco de Free' :
      quantity === 1 ? '1 vaga extra' : `${quantity} vagas extras`;
  }
  if (role) {
    section.dataset.group = role;
    identity.append(node('span', role === 'freelancer' ? 'Necessários ' + planned : planned + ' do plano', 'group-counter'));
  }
  if (role && !readOnly) {
    const add = node('button', '+ Incluir ' + (riders ? 'motoboy' : roles[role]), 'button');
    add.hidden = showSchedule || (Boolean(rosterRole) && rosterRole !== role);
    add.type = 'button';
    add.addEventListener('click', () => {
      const { unit, sector } = currentView();
      const row = { id: crypto.randomUUID(), city: unit, sector, role, position: nextPositionLabel(role, unit, sector), name: '', contact: '',
        week_a: '-------', week_b: '-------', staffing_status: 'open' };
      markChanged(row, 0);
      const person = renderPerson(row);
      extras.append(person);
      updateExtras();
      person.elements.namedItem('name').focus();
    });
    header.append(add);
  }
  for (const row of rows) {
    const list = row.base ? cards : extras;
    list.append(renderPerson(row, showSchedule));
  }
  updateExtras();
  section.append(header);
  const roster = node('div', undefined, 'roster-body');
  if (role && !showSchedule) {
    const columns = node('div', undefined, 'roster-columns');
    if (!readOnly) columns.setAttribute('aria-hidden', 'true');
    const fields = node('div', undefined, 'roster-field-headings');
    if (readOnly) {
      fields.append(node('span', 'Nome'), node('span', 'Posição'), node('span', 'Status'));
    } else {
      fields.append(node('span', 'Cargo / posição'), node('span', 'Nome'), node('span', 'Contato'), node('span', 'Status'));
      fields.append(node('span', 'Motivo da inativação', 'reason-heading'));
    }
    columns.append(fields);
    roster.append(columns);
  }
  roster.append(cards, extraGroup);
  section.append(roster);
  return section;
}

function selectedRows(view) {
  const all = [...positions.values()];
  return view.unit === 'total' ? all : all.filter(row => row.city === view.unit && row.sector === view.sector);
}

function refreshMetrics() {
  const view = currentView();
  const rows = selectedRows(view);
  renderPlanCoverage(rows);
  if (view.unit === 'total') {
    renderTotalMetrics(rows);
    renderTotal(rows);
    return;
  }
  renderSectorDashboard(rows);
  if (view.sector === 'motoboy') {
    const planned = rows.filter(row => row.base).length;
    const onSchedule = rows.filter(row => row.staffing_status === 'active').length;
    const inPool = rows.filter(row => row.staffing_status === 'trial').length;
    get('view-subtitle').textContent = planned + ' posições · ' + onSchedule + ' em escala · ' + inPool + ' no banco';
    return;
  }
  const count = (role, singular, plural) => {
    const quantity = rows.filter(row => row.planned_role === role).length;
    return `${quantity} ${quantity === 1 ? singular : plural}`;
  };
  get('view-subtitle').textContent = ['Plano V39', count('supervisao', 'supervisão', 'supervisões'),
    count('clt', 'CLT', 'CLTs'), count('freelancer', 'Free', 'Free')].join(' · ');
}

function unsavedRowsInView(view) {
  return [...saves.values()].map(save => save.draft).filter(row => row.revision === undefined &&
    row.city === view.unit && row.sector === view.sector);
}

function renderRosterRoles(rows) {
  const filters = [
    ['', 'Todas', 'gray', 'Posições no setor'],
    ['supervisao', roles.supervisao, 'violet', 'Posições de liderança'],
    ['clt', roles.clt, 'blue', 'Posições da equipe CLT'],
    ['freelancer', roles.freelancer, 'teal', 'Posições da equipe Free'],
  ];
  const counts = new Map();
  for (const row of rows) counts.set(row.role, (counts.get(row.role) || 0) + 1);
  const root = get('roster-role-cards');
  const focusedRole = root.contains(document.activeElement) ? document.activeElement.dataset.role : undefined;
  root.replaceChildren(...filters.map(([role, label, tone, caption]) => {
    const card = node('button', undefined, 'db-tile');
    card.type = 'button';
    card.dataset.tone = tone;
    card.dataset.role = role;
    card.setAttribute('aria-pressed', String(rosterRole === role));
    card.setAttribute('aria-controls', 'content');
    const top = node('span', undefined, 'db-tile-top');
    const icon = node('span', undefined, 'db-tile-icon');
    icon.setAttribute('aria-hidden', 'true');
    top.append(icon, node('strong', role ? counts.get(role) || 0 : rows.length, 'db-tile-value'));
    card.append(top, node('span', label, 'db-tile-label'), node('span', caption, 'db-tile-caption'));
    card.addEventListener('click', () => {
      rosterRole = role;
      render();
      [...root.children].find(button => button.dataset.role === role)?.focus();
    });
    return card;
  }));
  if (focusedRole !== undefined) [...root.children].find(button => button.dataset.role === focusedRole)?.focus();
}

function render() {
  if (!positions) return;
  const view = currentView();
  const total = view.unit === 'total';
  const rows = selectedRows(view);
  const showRoles = !total && !view.schedule && view.sector !== 'motoboy';
  if (!showRoles || lastSector !== view.unit + '/' + view.sector) rosterRole = '';
  get('roster-roles').hidden = !showRoles;
  if (!total) lastSector = view.unit + '/' + view.sector;
  const pages = [['team-link', '#' + lastSector, !total && !view.schedule],
    ['schedule-link', '#' + lastSector + '/escala', view.schedule], ['total-link', '#total', total]];
  for (const [id, href, selected] of pages) {
    const link = get(id);
    link.href = href;
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  get('sector-bar').hidden = total;
  const suffix = view.schedule ? '/escala' : '';
  get('unit-nav').replaceChildren(...Object.entries(cities).map(([city, label]) => {
    const link = node('a', label);
    const sector = citySectors[city].includes(view.sector) ? view.sector : citySectors[city][0];
    link.href = '#' + city + '/' + sector + suffix;
    if (city === view.unit) link.setAttribute('aria-current', 'page');
    return link;
  }));
  get('sector-nav').replaceChildren(...(citySectors[view.unit] ?? []).map(sector => {
    const link = node('a', sectors[sector]);
    link.href = `#${view.unit}/${sector}${suffix}`;
    if (sector === view.sector) link.setAttribute('aria-current', 'page');
    return link;
  }));
  get('view-kicker').textContent = total ? 'Birigui e Araçatuba' :
    view.schedule ? cities[view.unit] + ' · ' + sectors[view.sector] : cities[view.unit];
  get('view-title').textContent = total ? 'Visão total' : view.schedule ? 'Dias e folgas' : sectors[view.sector];
  if (total) get('view-subtitle').textContent = '';
  get('workspace-grid').classList.toggle('with-sector-dashboard', !total);
  get('sector-dashboard').hidden = total;
  get('total-metrics').hidden = !total;
  get('export-dashboard').hidden = !total;
  get('export-feedback').textContent = '';
  get('roster-feedback').textContent = '';
  get('roster-scroll-help').hidden = readOnly || total || view.schedule;
  get('schedule-help').hidden = !view.schedule;
  get('sector-coverage').hidden = !view.schedule || view.sector === 'motoboy';
  refreshMetrics();
  if (total) return;
  if (view.schedule && view.sector !== 'motoboy') renderSectorPlan(view);
  const roster = [...rows, ...unsavedRowsInView(view)];
  if (showRoles) renderRosterRoles(roster);
  const visible = rosterRole ? roster.filter(row => row.role === rosterRole) : roster;
  const summary = exportSummary(rows);
  if (view.sector === 'motoboy') {
    get('content').replaceChildren(renderGroup('Motoboys', visible, 'freelancer', view.schedule, summary.free.required, true));
    return;
  }
  const groups = [];
  if (rosterRole !== 'freelancer') {
    const groupTitle = rosterRole ? roles[rosterRole] : 'Equipe CLT e supervisão';
    const planned = rosterRole ? rows.filter(row => row.planned_role === rosterRole).length : summary.clt.planned;
    groups.push(renderGroup(groupTitle, visible.filter(isClt), 'clt', view.schedule, planned));
  }
  if (!rosterRole || rosterRole === 'freelancer') {
    groups.push(renderGroup('Equipe Free', visible.filter(isFree), 'freelancer', view.schedule, summary.free.required));
  }
  const unclassified = visible.filter(row => !row.role);
  if (unclassified.length) groups.push(renderGroup('Vínculo a definir', unclassified, null, view.schedule));
  if (rosterRole && !visible.length) {
    groups.unshift(node('p', 'Nenhuma posição nesta categoria neste setor.', 'message'));
  }
  get('content').replaceChildren(...groups);
}

async function api(method = 'GET', payload) {
  const init = { method };
  if (payload) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify(payload);
    init.keepalive = true;
  }
  const response = await fetch('/api/posicoes', init);
  if (!(response.headers.get('content-type') ?? '').includes('application/json')) {
    throw new Error('Não foi possível acessar o mapa. Recarregue a página.');
  }
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error ?? 'Não foi possível acessar o mapa.');
    error.status = response.status;
    throw error;
  }
  return result;
}

async function load() {
  get('message').textContent = 'Carregando o mapa…';
  get('retry').hidden = true;
  try {
    positions = new Map((await api()).map(row => [row.id, row]));
    render();
    get('message').textContent = '';
    get('dashboard').hidden = false;
  } catch (error) {
    get('message').textContent = error.message || 'Não foi possível carregar o mapa.';
    get('retry').hidden = false;
  }
}

const directorTime = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', timeStyle: 'medium' });
let directorSnapshot;
let lastDirectorRefresh;
let refreshingDirector = false;
async function refreshDirector() {
  if (refreshingDirector || document.hidden) return;
  refreshingDirector = true;
  const sync = get('director-sync');
  try {
    const rows = await api();
    const next = JSON.stringify(rows);
    if (directorSnapshot !== next) {
      directorSnapshot = next;
      positions = new Map(rows.map(row => [row.id, row]));
      render();
    }
    get('message').textContent = '';
    get('retry').hidden = true;
    get('dashboard').hidden = false;
    lastDirectorRefresh = directorTime.format();
    sync.textContent = 'Consultado às ' + lastDirectorRefresh;
    sync.hidden = false;
  } catch {
    if (lastDirectorRefresh) {
      sync.textContent = 'Última consulta às ' + lastDirectorRefresh + ' · tentando atualizar';
    } else {
      get('message').textContent = 'Consulta temporariamente indisponível.';
      get('retry').hidden = false;
    }
  } finally {
    refreshingDirector = false;
  }
}

addEventListener('hashchange', () => {
  render();
  const workspace = document.getElementById('db-work');
  if (workspace && workspace.scrollHeight > workspace.clientHeight) workspace.scrollTop = 0;
  else window.scrollTo(0, 0);
});
function flushSaves() {
  for (const save of saves.values()) {
    if (!save.error || save.retryable) savePosition(save);
  }
}
addEventListener('online', flushSaves);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushSaves();
});
addEventListener('beforeunload', event => {
  if (!saves.size) return;
  event.preventDefault();
  event.returnValue = '';
});
get('retry').addEventListener('click', readOnly ? refreshDirector : load);
get('export-dashboard').addEventListener('click', exportTotal);
get('remove-form').addEventListener('submit', confirmRemoval);
get('cancel-remove').addEventListener('click', () => get('remove-dialog').close());
get('remove-dialog').addEventListener('cancel', event => {
  if (get('confirm-remove').disabled) event.preventDefault();
});
get('remove-dialog').addEventListener('close', () => { removalTarget = undefined; });
if (readOnly) {
  refreshDirector();
  setInterval(refreshDirector, 20000);
  document.addEventListener('visibilitychange', refreshDirector);
} else load();
