/* Núcleo do sistema: modelo de dados, banco do Artifact, rotas, diálogos e utilidades. */
(() => {
  'use strict';
  const G = window.G = { S: { candidates: [], vacancies: [], empresas: [], unidades: [], funcoes: [], setores: [], staff: [], ponto: [], folha: [], ready: false, db: null, error: '' }, views: {}, act: {}, st: {}, hold: false };
  const S = G.S;

  /* ------------------------------------------------------------- templates */
  class Raw { constructor(s) { this.s = s; } }
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = v => v instanceof Raw ? v.s : Array.isArray(v) ? v.map(val).join('') : v == null || v === false ? '' : esc(v);
  G.esc = esc;
  G.raw = s => new Raw(s);
  G.html = (strings, ...vals) => new Raw(strings.reduce((out, s, i) => out + s + (i < vals.length ? val(vals[i]) : ''), ''));
  const html = G.html;

  const PATHS = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    calendar: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z',
    briefcase: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    team: 'M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58C.48 14.9 0 15.62 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85-.85-.37-1.79-.58-2.78-.58-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    inbox: 'M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z',
    clip: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z',
    alert: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
    file: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
    more: 'M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    cog: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z'
  };
  G.ico = name => new Raw(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name] || ''}"/></svg>`);

  /* -------------------------------------------------------------- utilidades */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  G.uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
  G.clean = o => JSON.parse(JSON.stringify(o));
  G.today = () => iso(new Date());
  G.parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  G.addDays = (s, n) => { const d = G.parseDate(s); d.setDate(d.getDate() + n); return iso(d); };
  G.daysBetween = (a, b) => Math.round((G.parseDate(b) - G.parseDate(a)) / 86400000);
  G.fmtDate = s => s ? s.split('-').reverse().slice(0, 2).join('/') : '';
  G.fmtDateFull = s => s ? s.split('-').reverse().join('/') : '';
  const WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  G.relDay = s => { const n = G.daysBetween(G.today(), s); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : WD[G.parseDate(s).getDay()]; };
  G.dayLabel = s => { const r = G.relDay(s); const cap = r[0].toUpperCase() + r.slice(1); return ['Hoje', 'Amanhã', 'Ontem'].includes(cap) ? `${cap}, ${G.fmtDate(s)}` : `${cap}, ${G.fmtDate(s)}`; };
  G.ago = ts => { const n = Math.floor((Date.now() - ts) / 86400000); return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`; };
  G.digits = s => String(s ?? '').replace(/\D/g, '');
  G.fmtPhone = s => { const d = G.digits(s).replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : String(s ?? ''); };
  G.fmtCpf = s => { const d = G.digits(s); return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : String(s ?? ''); };
  G.waLink = (phone, text) => { let d = G.digits(phone); if (d.length === 10 || d.length === 11) d = '55' + d; return d ? `https://wa.me/${d}${text ? '?text=' + encodeURIComponent(text) : ''}` : ''; };
  G.cap = t => String(t ?? '').toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  G.first = name => String(name ?? '').trim().split(/\s+/)[0] || '';
  G.norm = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  G.keep = (key, value) => { try { if (value === undefined) return localStorage.getItem('gdb-' + key); localStorage.setItem('gdb-' + key, value); } catch { /* sem armazenamento local */ } return null; };

  /* -------------------------------------------------------------------- etapas */
  G.STAGES = [
    { k: 'novo', label: 'Triagem', tone: '' }, { k: 'agendada', label: 'Entrevista agendada', tone: 'info' },
    { k: 'entrevistada', label: 'Aguardando decisão', tone: 'warn' }, { k: 'teste', label: 'Em teste', tone: 'accent' },
    { k: 'contratado', label: 'Contratado', tone: 'solid' }, { k: 'free', label: 'Banco de Free', tone: 'gold' },
    { k: 'descl', label: 'Desclassificado', tone: 'danger' },
  ];
  G.stage = k => G.STAGES.find(s => s.k === k) || G.STAGES[0];
  G.chip = c => { const s = G.stage(c.stage); return html`<span class="chip ${s.tone}">${s.label}</span>`; };
  G.CATEGORIES = ['PROCESSO TRABALHISTA', 'PROCESSOS CRIMINAIS', 'SEM EXPERIÊNCIA', 'DESISTÊNCIA', 'PERFIL DESALINHADO', 'NÃO COMPARECEU', 'SEM DISPONIBILIDADE DE HORÁRIO', 'PRETENSÃO SALARIAL INCOMPATÍVEL', 'DOCUMENTAÇÃO IRREGULAR', 'OUTROS'];
  G.SOURCES = ['EQUIPE JÁ', 'INDICAÇÃO', 'PRESENCIAL', 'WHATSAPP', 'OUTRO'];
  G.TENANT = 'local';

  G.nextStep = c => {
    const today = G.today();
    if (c.stage === 'novo') return `Chegou ${G.ago(c.createdAt)}`;
    if (c.stage === 'agendada' && c.schedule) { const n = G.daysBetween(today, c.schedule.date); return `${n < 0 ? 'Atrasada · ' : ''}${G.relDay(c.schedule.date)} ${G.fmtDate(c.schedule.date)} às ${c.schedule.time}`; }
    if (c.stage === 'entrevistada') return 'Entrevista feita, falta decidir';
    if (c.stage === 'teste' && c.trialStart) { const n = G.daysBetween(c.trialStart, today); return n < 0 ? `Teste prático começa ${G.fmtDate(c.trialStart)}` : `Teste prático desde ${G.fmtDate(c.trialStart)} (dia ${n + 1})`; }
    if (c.stage === 'contratado') return [c.hireModel, c.hiredAt ? (c.hiredAt > today ? 'Começa ' : 'Desde ') + G.fmtDateFull(c.hiredAt) : ''].filter(Boolean).join(' · ');
    if (c.stage === 'descl') return c.decision?.category || '';
    return '';
  };
  G.primary = c => {
    const id = c.id;
    if (c.stage === 'novo') return { label: 'Agendar', act: 'schedule', id };
    if (c.stage === 'agendada') return { label: 'Iniciar entrevista', href: '#entrevista-' + id };
    if (c.stage === 'entrevistada') return { label: 'Decidir', href: '#entrevista-' + id };
    if (c.stage === 'teste') return { label: 'Decidir teste', href: '#candidato-' + id };
    return { label: 'Abrir', href: '#candidato-' + id };
  };
  G.primaryBtn = (c, cls = 'primary sm') => { const p = G.primary(c); return p.href ? html`<a class="x-btn ${cls}" href="${p.href}">${p.label}</a>` : html`<button class="x-btn ${cls}" type="button" data-act="${p.act}" data-id="${p.id}">${p.label}</button>`; };
  G.byId = id => S.candidates.find(c => c.id === id);
  G.vacancyList = () => S.vacancies.filter(v => v.active !== false).sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));

  /* ------------------------------------------------------------ banco de dados */
  const claudeApi = () => (window.claude?.use ? window.claude : null);
  async function waitClaude(ms) { const end = Date.now() + ms; while (!claudeApi() && Date.now() < end) await new Promise(r => setTimeout(r, 100)); return claudeApi(); }
  G.thaw = o => { try { return structuredClone(o); } catch { return JSON.parse(JSON.stringify(o)); } };
  G.store = {
    async set(name, obj) { obj.tenantId ||= G.TENANT; obj.id ||= G.uid(); await S.db.doc(name + '/' + obj.id).set(G.clean(obj)); return obj; },
    async get(name, id) { const sn = await S.db.doc(name + '/' + id).get(); return sn.exists ? G.thaw(sn.data()) : null; },
    async del(name, id) { await S.db.doc(name + '/' + id).delete(); },
    watch(name, cb, err) { return S.db.collection(name).onSnapshot(sn => cb(sn.docs.map(d => G.thaw(d.data()))), err); },
  };
  G.log = (c, text) => { (c.log ||= []).unshift({ at: Date.now(), text }); if (c.log.length > 60) c.log.length = 60; };
  G.save = async c => { c.updatedAt = Date.now(); await G.store.set('candidates', c); if (!G.byId(c.id)) S.candidates.push(c); return c; };
  G.patch = async (id, fn) => {
    if (!S.db) throw new Error('Banco de dados indisponível.');
    const c = await G.store.get('candidates', id);
    if (!c) throw new Error('Candidato não encontrado.');
    fn(c);
    c.updatedAt = Date.now();
    c.revision = (c.revision || 0) + 1;
    await G.store.set('candidates', c);
    return c;
  };
  G.newCandidate = f => {
    const now = Date.now();
    const c = { id: G.uid(), name: f.name.trim(), phone: G.digits(f.phone), cpf: G.digits(f.cpf), email: (f.email || '').trim(), city: (f.city || '').trim(),
      vacancy: (f.vacancy || '').trim(), source: f.source || 'MANUAL', tenantId: G.TENANT, stage: 'novo', createdAt: now, updatedAt: now, revision: 1, schedule: null, ficha: {}, decision: null, log: [] };
    G.log(c, 'Candidato adicionado' + (c.source && c.source !== 'MANUAL' ? ` (${c.source})` : ''));
    return c;
  };
  /* ---- candidaturas do mesmo candidato (mesmo CPF) ---- */
  G.cpfKey = c => { const d = G.digits(c?.cpf); return d.length === 11 ? d : ''; };
  G.appsOf = c => { const k = G.cpfKey(c); if (!k) return c ? [c] : []; return S.candidates.filter(x => G.cpfKey(x) === k).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)); };
  G.appNo = c => G.appsOf(c).findIndex(x => x.id === c.id) + 1;
  G.appsBadge = c => { const n = G.appsOf(c).length; return n > 1 ? html`<button type="button" class="apps-badge" data-act="appsHist" data-id="${c.id}" title="Ver as ${n} candidaturas"><b>${n}</b> candidaturas</button>` : ''; };
  G.act.appsHist = btn => {
    const c = G.byId(btn.dataset.id); if (!c) return;
    const apps = G.appsOf(c);
    G.modal(html`<div class="dh"><h2>Candidaturas de ${c.name}</h2></div>
      <div class="db"><p class="muted small">CPF ${G.fmtCpf(c.cpf)} · ${apps.length} candidaturas, da mais antiga para a mais recente.</p>
        <ol class="apps-hist">${apps.map((a, i) => html`<li class="${a.id === c.id ? 'on' : ''}"><span class="apps-n">${i + 1}ª</span>
          <div><strong>${a.vacancy || 'Sem vaga'}</strong><span class="muted small">${a.createdAt ? G.fmtDateFull(new Date(a.createdAt).toISOString().slice(0, 10)) : '—'} · ${a.source || ''}</span>
            <span>${G.chip(a)}${a.decision?.reason ? html` <span class="muted small">${a.decision.reason}</span>` : ''}</span>
            ${(a.log || []).length ? html`<ul class="apps-log">${a.log.slice(0, 6).map(l => html`<li>${l.text}<span class="muted small"> · ${G.ago(l.at)}</span></li>`)}</ul>` : ''}</div>
          <a class="x-btn sm" href="#candidato-${a.id}" data-act="close">Abrir</a></li>`)}</ol></div>
      <div class="df"><button class="x-btn ghost" type="button" data-act="close">Fechar</button></div>`);
  };
  G.run = async (fn, okMsg) => {
    try { const r = await fn(); if (okMsg) G.toast(okMsg); return r; }
    catch (e) { console.error(e); G.toast(e?.code === 'quota_exceeded' ? 'O banco atingiu o limite de armazenamento.' : (e?.message || 'Não foi possível salvar. Tente de novo.'), true); return null; }
  };

  async function boot() {
    const claude = await waitClaude(6000);
    const db = claude ? await claude.use('db').catch(() => null) : null;
    if (!db) { S.error = 'nodb'; S.ready = true; G.render(); return; }
    S.db = db;
    const names = ['candidates', 'vacancies', 'empresas', 'unidades', 'funcoes', 'setores', 'staff', 'ponto', 'folha'];
    const loaded = new Set();
    const fail = () => { S.error = 'db'; S.ready = true; G.render(); };
    for (const k of names) G.store.watch(k, list => { S[k] = list; loaded.add(k); if (loaded.size === names.length && !S.ready) S.ready = true; if (S.ready) G.refresh(); }, fail);
    setTimeout(() => { if (!S.ready) fail(); }, 12000);
  }

  /* --------------------------------------------------------------------- rotas */
  const NAMES = ['dashboard', 'triagem', 'candidatos', 'entrevistas', 'importar', 'equipe', 'config', 'ponto', 'folha'];
  G.route = () => {
    const h = location.hash.replace(/^#/, '');
    let m;
    if ((m = /^candidato-([A-Za-z0-9-]+)$/.exec(h))) return { name: 'candidato', id: m[1] };
    if ((m = /^entrevista-([A-Za-z0-9-]+)$/.exec(h))) return { name: 'entrevista', id: m[1] };
    if ((m = /^ponto-([A-Za-z0-9-]+)$/.exec(h))) return { name: 'espelho', id: m[1] };
    if ((m = /^config-(empresas|unidades|setores|funcoes|vagas)$/.exec(h))) { G.st.cfg = m[1]; G.keep('cfg', m[1]); return { name: 'config', tab: m[1] }; }
    return { name: NAMES.includes(h) ? h : 'dashboard' };
  };
  const NAV = { dashboard: 'dashboard', triagem: 'candidatos', candidatos: 'candidatos', candidato: 'candidatos', importar: 'candidatos', entrevistas: 'entrevistas', entrevista: 'entrevistas', equipe: 'equipe', config: 'config', ponto: 'ponto', espelho: 'ponto', folha: 'folha' };
  function updateNav() {
    const r = G.route();
    const key = r.name === 'config' ? 'config-' + G.st.cfg : r.name === 'triagem' ? 'triagem' : r.name === 'importar' ? 'importar' : NAV[r.name];
    document.querySelectorAll('.lx-side [data-r]').forEach(a => { if (a.dataset.r === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.querySelectorAll('.lx-tabs [data-r]').forEach(a => { if (a.dataset.r === NAV[r.name]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const cg = document.querySelector('.lx-side [aria-current="page"]')?.closest('.lx-grp');
    if (cg && cg.dataset.g !== G.st.lastGrp) { G.st.lastGrp = cg.dataset.g; G.menuSet(cg.dataset.g, true); }
    const today = G.today();
    const counts = {
      candidatos: S.candidates.filter(c => c.stage === 'novo').length,
      entrevistas: S.candidates.filter(c => c.stage === 'agendada' && c.schedule?.date <= today).length,
    };
    const AREA = { dashboard: 'rec', triagem: 'rec', candidatos: 'rec', candidato: 'rec', importar: 'rec', entrevistas: 'rec', entrevista: 'rec', equipe: 'eq', config: 'cfg', ponto: 'pt', espelho: 'pt', folha: 'fp' };
    const TITLE = { dashboard: 'DASHBOARD', triagem: 'TRIAGEM', candidatos: 'CANDIDATOS', candidato: 'CANDIDATO', importar: 'IMPORTAR', entrevistas: 'AGENDA', entrevista: 'ENTREVISTA', equipe: 'EQUIPE', config: 'CONFIGURAÇÕES', ponto: 'PONTO', espelho: 'PONTO', folha: 'FOLHA' };
    const ar = AREA[r.name] || 'rec', AN = { rec: 'RECRUTAMENTO E SELEÇÃO', eq: 'EQUIPE', cfg: 'CONFIGURAÇÕES', pt: 'PONTO', fp: 'FOLHA' };
    document.body.dataset.area = ar; document.body.classList.toggle('in-iv', r.name === 'entrevista'); document.body.classList.toggle('in-cd', r.name === 'candidato');
    const PARENT = { espelho: '#ponto', candidato: '#candidatos', triagem: '#candidatos', importar: '#candidatos', entrevista: '#entrevistas' };
    const bk = document.getElementById('lx-back'); if (bk) { const par = PARENT[r.name]; bk.hidden = !par; if (par) bk.setAttribute('href', par); } document.body.classList.toggle('has-back', !!PARENT[r.name]);
    const set = (id, v) => { const n = document.getElementById(id); if (n) n.textContent = v; };
    const TT = r.name === 'config' ? { empresas: 'EMPRESAS', unidades: 'UNIDADES', setores: 'SETORES E EQUIPE POR DIA', funcoes: 'FUNÇÕES', vagas: 'VAGAS' }[G.st.cfg] || TITLE.config : TITLE[r.name];
    set('lx-area', AN[ar]); set('lx-page', TT); set('lx-marea', AN[ar].split(' ')[0]); set('lx-mtitle', TT);
    if (r.name === 'entrevista' || r.name === 'candidato') { const ci = S.candidates.find(x => x.id === r.id); if (ci) { set('lx-marea', r.name === 'entrevista' ? 'ENTREVISTA' : 'CANDIDATO'); set('lx-mtitle', ci.name); } }
    document.querySelectorAll('[data-badge]').forEach(b => { const n = counts[b.dataset.badge] || 0; b.textContent = n; b.hidden = !n; });
  }
  const skeleton = () => html`<div class="stack"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>`;
  G.render = () => {
    const el = document.getElementById('view');
    if (!el) return;
    const r = G.route();
    const v = G.views[r.name];
    const prev = G.cur;
    const same = prev && prev.name === r.name && prev.id === r.id;
    if (prev && !same) { G.views[prev.name]?.leave?.(); G.hold = false; }
    updateNav();
    if (same && G.hold) return;
    const a = document.activeElement;
    const focus = a && el.contains(a) && a.id ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null;
    if (!S.ready) el.innerHTML = skeleton().s;
    else if (S.error) el.innerHTML = html`<div class="card"><div class="empty"><h2>Não foi possível abrir o banco de dados</h2><p>Abra o sistema pelo link do Claude, com a conta autorizada, e recarregue a página.</p></div></div>`.s;
    else el.innerHTML = v.render(r).s;
    if (focus) { const n = document.getElementById(focus.id); if (n) { n.focus(); try { n.setSelectionRange(focus.s, focus.e); } catch { /* campo sem seleção */ } } }
    G.cur = r;
    if (S.ready && !S.error) v.after?.(r, same);
    if (!same) window.scrollTo(0, 0);
  };
  G.refresh = () => { if (S.ready && !G.hold) G.render(); else updateNav(); };
  G.av = name => { let h = 0; for (const ch of String(name || '?')) h = (h * 31 + ch.charCodeAt(0)) % 360; const p = String(name || '?').trim().split(/\s+/); return html`<span class="av" style="--h:${h}" aria-hidden="true">${((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()}</span>`; };
  const opt = (act, a, ic, t1, t2, href) => `<${href ? 'a href="' + href + '"' : 'button type="button"'} class="lx-opt" data-a="${a}" data-act="${act}"><span class="ic"><svg viewBox="0 0 24 24"><path d="${ic}"/></svg></span><span>${t1}<small>${t2}</small></span></${href ? 'a' : 'button'}>`;
  const IC = { plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', cal: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z', inbox: 'M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z', team: 'M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58C.48 14.9 0 15.62 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85-.85-.37-1.79-.58-2.78-.58-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z', cog: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z', up: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z', map: 'M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z', moon: 'M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z', search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z' };
  G.act.mFab = () => { G.modal(html`<div class="dh"><h2>O que você quer fazer?</h2></div><div class="db"><div class="lx-fab-sheet">${G.raw(opt('mNew', 'rec', IC.plus, 'NOVO CANDIDATO', 'Cadastrar em segundos') + opt('mSched', 'rec', IC.cal, 'AGENDAR ENTREVISTA', 'Escolher candidato e horário') + opt('mGo', 'rec', IC.inbox, 'TRIAGEM', 'Quem chegou e ainda não foi agendado', '#triagem'))}</div></div>`); };
  G.act.mMenu = () => { G.modal(html`<div class="dh"><h2>Menu</h2></div><div class="db"><div class="lx-fab-sheet">${G.raw(opt('mGo', 'eq', IC.map, 'PLANO ORIGINAL', 'Estudo das escalas 6x1 e 5x2', 'plano-original.html') + opt('theme', 'cfg', IC.moon, 'CLARO OU ESCURO', 'Alternar modo'))}</div></div>`); };
  G.act.mSearch = () => { G.modal(html`<div class="dh"><h2>Buscar candidato</h2></div><div class="db form"><input class="input" id="m-q" type="search" placeholder="NOME, TELEFONE OU VAGA" autofocus></div><div class="df"><button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn primary" data-act="mSearchGo" type="button">Buscar</button></div>`); };
  G.act.mSearchGo = () => { const q = (document.getElementById('m-q')?.value || '').trim(); G.close(); G.st.q = q; G.st.stage = 'todos'; G.keep('q', q); if (location.hash === '#candidatos') G.render(); else G.go('candidatos'); };
  G.act.mNew = () => { G.close(); G.openCandidate(); };
  G.act.mSched = () => { G.close(); G.act.pickSchedule(); };
  G.act.mStaff = () => { G.close(); G.openStaff?.(); };
  G.act.mGo = (b) => { const h = b.getAttribute('href'); G.close(); if (h && !h.startsWith('#')) location.href = h; };
  /* menu com submenus que recolhem */
  const mem = () => { try { return JSON.parse(G.keep('menu') || '{}'); } catch { return {}; } };
  G.menuSet = (g, open) => { const s = mem(); s[g] = open; G.keep('menu', JSON.stringify(s)); G.menuPaint(); };
  G.menuPaint = () => { const s = mem(); document.querySelectorAll('.lx-grp').forEach(el => { const soon = el.classList.contains('soon'); const o = s[el.dataset.g] ?? !soon; el.classList.toggle('closed', !o); el.querySelector('.lx-gh')?.setAttribute('aria-expanded', String(o)); }); };
  G.act.mGrp = b => { const g = b.dataset.g, s = mem(), el = b.closest('.lx-grp'); G.menuSet(g, el.classList.contains('closed')); };
  G.act.rail = () => { const on = !document.body.classList.contains('lx-rail'); document.body.classList.toggle('lx-rail', on); G.keep('menuopen', on ? '' : '1'); };
  /* temas de cores (bancos e redes sociais) */
  G.SKINS = [['lunex', 'PADRÃO', '#8e2a25', '#445a33'], ['nubank', 'NUBANK', '#820ad1', '#820ad1'], ['inter', 'INTER', '#ff7a00', '#ff7a00'], ['bradesco', 'BRADESCO', '#cc092f', '#cc092f'], ['pan', 'PAN', '#0b5fff', '#0b5fff'], ['bb', 'BANCO DO BRASIL', '#0038a8', '#fae128'], ['whatsapp', 'WHATSAPP', '#128c7e', '#075e54'], ['instagram', 'INSTAGRAM', '#e1306c', '#e1306c'], ['linkedin', 'LINKEDIN', '#0a66c2', '#0a66c2']];
  G.applySkin = k => { if (!G.SKINS.some(s => s[0] === k)) k = 'lunex'; document.body.dataset.skin = 'lunex'; };
  G.act.skins = () => { const cur = document.body.dataset.skin; G.modal(html`<div class="dh"><h2>Tema de cores</h2><p class="muted">Escolha a identidade visual do sistema.</p></div><div class="db"><div class="skins">${G.SKINS.map(s => html`<button type="button" class="skin" data-act="skinSet" data-k="${s[0]}" aria-pressed="${s[0] === cur}"><i style="background:${s[2]}"><b style="background:${s[3]}"></b></i><span>${s[1]}</span></button>`)}</div></div><div class="df"><button class="x-btn primary" data-act="close" type="button">Pronto</button></div>`); };
  G.act.skinSet = b => { G.applySkin(b.dataset.k); G.keep('skin', b.dataset.k); b.closest('.skins').querySelectorAll('.skin').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
  G.go = name => { location.hash = '#' + name; };

  /* ----------------------------------------------------------- diálogos e avisos */
  G.toast = (msg, err) => {
    const box = document.getElementById('toasts');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast' + (err ? ' err' : ''); t.setAttribute('role', err ? 'alert' : 'status'); t.textContent = msg;
    box.append(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.remove(), err ? 6000 : 3600);
  };
  G.modal = (tpl, onOpen) => {
    const d = document.createElement('dialog');
    d.innerHTML = tpl.s;
    document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.showModal();
    onOpen?.(d);
    return d;
  };
  G.close = () => document.querySelector('dialog[open]')?.close();
  G.copy = async text => {
    try { await navigator.clipboard.writeText(text); G.toast('Copiado.'); }
    catch { G.toast('Não foi possível copiar. Selecione o texto e copie manualmente.', true); }
  };
  const need = (d, sel) => { const n = d.querySelector(sel); const ok = n && n.value.trim(); if (n) n.setAttribute('aria-invalid', ok ? 'false' : 'true'); return !!ok; };

  const options = (list, current, blank) => html`${blank ? html`<option value="">${blank}</option>` : ''}${list.map(o => html`<option ${o === current ? 'selected' : ''}>${o}</option>`)}`;
  G.options = options;

  /* ---- candidato: novo / editar ---- */
  G.openCandidate = id => {
    const c = id ? G.byId(id) : null;
    const vac = G.vacancyList().map(v => v.title);
    if (c?.vacancy && !vac.includes(c.vacancy)) vac.push(c.vacancy);
    G.modal(html`
      <div class="dh"><h2>${c ? 'Editar candidato' : 'Novo candidato'}</h2></div>
      <div class="db form">
        <label class="lb"><span class="req">Nome completo</span><input class="input" id="cf-name" value="${c?.name || ''}" autocomplete="off"></label>
        <div class="grid2">
          <label class="lb"><span class="req">Telefone (WhatsApp)</span><input class="input" id="cf-phone" inputmode="tel" value="${c ? G.fmtPhone(c.phone) : ''}" placeholder="(18) 99999-0000"></label>
          <label class="lb"><span>CPF</span><input class="input" id="cf-cpf" inputmode="numeric" value="${c ? G.fmtCpf(c.cpf) : ''}"></label>
        </div>
        <label class="lb"><span class="req">Vaga</span><select class="input" id="cf-vac">${options(vac, c?.vacancy, 'Selecione a vaga')}</select></label>
        <div class="grid2">
          <label class="lb"><span>Cidade</span><input class="input" id="cf-city" value="${c?.city || ''}"></label>
          <label class="lb"><span>Origem</span><select class="input" id="cf-src">${options(G.SOURCES, c?.source || 'PRESENCIAL')}</select></label>
        </div>
        <label class="lb"><span>E-mail</span><input class="input" id="cf-email" type="email" value="${c?.email || ''}"></label>
        <div class="dup-box" id="cf-dup" hidden></div>
        <p class="errtxt" id="cf-err" role="alert" hidden>Preencha nome, telefone e vaga.</p>
      </div>
      <div class="df">
        ${c ? html`<button class="x-btn danger" type="button" data-act="askDelete" data-id="${c.id}" style="margin-right:auto">Excluir</button>` : ''}
        <button class="x-btn ghost" type="button" data-act="close">Cancelar</button>
        <button class="x-btn primary" type="button" data-act="saveCandidate" data-id="${c?.id || ''}">${c ? 'Salvar' : 'Adicionar candidato'}</button>
      </div>`, d => { d.querySelector('#cf-name').focus(); if (!c) { const inp = d.querySelector('#cf-cpf'); inp.addEventListener('input', () => G.checkDup(d)); inp.addEventListener('blur', () => G.checkDup(d)); } });
  };
  /* CPF já cadastrado: puxa os dados; em triagem abre direto; senão pergunta (ver processo atual ou nova candidatura) */
  G.checkDup = d => {
    const cpf = G.digits(d.querySelector('#cf-cpf').value), box = d.querySelector('#cf-dup');
    if (cpf.length !== 11) { box.hidden = true; d.dataset.dup = ''; return null; }
    const apps = S.candidates.filter(x => G.cpfKey(x) === cpf).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!apps.length) { box.hidden = true; d.dataset.dup = ''; return null; }
    if (d.dataset.dup === cpf) return apps;
    d.dataset.dup = cpf; d.dataset.newApp = '';
    const last = apps[0];
    const fill = (sel, v) => { const n = d.querySelector(sel); if (n && !n.value.trim() && v) n.value = v; };
    fill('#cf-name', last.name); fill('#cf-phone', G.fmtPhone(last.phone)); fill('#cf-email', last.email); fill('#cf-city', last.city);
    const tri = apps.find(x => x.stage === 'novo');
    if (tri) { d.close(); G.toast(`${tri.name} já está cadastrado e em triagem. Abrindo o cadastro.`); G.go('candidato-' + tri.id); return apps; }
    box.innerHTML = html`<b>Este CPF já tem cadastro${apps.length > 1 ? ` (${apps.length} candidaturas)` : ''}.</b>
      <p>${last.name} · ${last.vacancy || 'sem vaga'} · situação atual: <strong>${G.stage(last.stage).label}</strong>${last.decision?.reason ? ' · ' + last.decision.reason : ''}</p>
      <div class="dup-acts"><a class="x-btn sm" href="#candidato-${last.id}" data-act="close">Ver processo atual</a><button class="x-btn primary sm" type="button" data-act="dupNewApp">Criar nova candidatura</button></div>`.s;
    box.hidden = false;
    return apps;
  };
  G.act.dupNewApp = btn => { const d = btn.closest('dialog'); d.dataset.newApp = '1'; const box = d.querySelector('#cf-dup'); box.innerHTML = '<b>Nova candidatura.</b><p>Ela fica junto das anteriores no mesmo card. Escolha a vaga e salve.</p>'; d.querySelector('#cf-vac').focus(); };
  G.act.saveCandidate = async btn => {
    const d = btn.closest('dialog');
    const ok = need(d, '#cf-name') & need(d, '#cf-vac') & (G.digits(d.querySelector('#cf-phone').value).length >= 10 ? 1 : (d.querySelector('#cf-phone').setAttribute('aria-invalid', 'true'), 0));
    d.querySelector('#cf-err').hidden = !!ok;
    if (!ok) return;
    const f = { name: d.querySelector('#cf-name').value, phone: d.querySelector('#cf-phone').value, cpf: d.querySelector('#cf-cpf').value, email: d.querySelector('#cf-email').value,
      city: d.querySelector('#cf-city').value, vacancy: d.querySelector('#cf-vac').value, source: d.querySelector('#cf-src').value };
    const id = btn.dataset.id;
    btn.disabled = true;
    if (id) {
      const c = await G.run(() => G.patch(id, c => { Object.assign(c, { name: f.name.trim(), phone: G.digits(f.phone), cpf: G.digits(f.cpf), email: f.email.trim(), city: f.city.trim(), vacancy: f.vacancy, source: f.source }); G.log(c, 'Dados atualizados'); }), 'Dados salvos.');
      if (c) d.close(); else btn.disabled = false;
    } else {
      const dup = G.checkDup(d);
      if (dup && dup.length && d.dataset.newApp !== '1') { btn.disabled = false; d.querySelector('#cf-dup').scrollIntoView({ block: 'nearest' }); return; }
      const c = G.newCandidate(f);
      if (dup && dup.length) G.log(c, `Nova candidatura (${dup.length + 1}ª) do mesmo candidato`);
      const ok2 = await G.run(() => G.save(c), 'Candidato adicionado.');
      if (ok2) { d.close(); G.openSchedule(c.id, { offer: true }); } else btn.disabled = false;
    }
  };
  G.act.askDelete = btn => {
    const c = G.byId(btn.dataset.id);
    if (!c) return;
    G.close();
    G.modal(html`<div class="dh"><h2>Excluir ${c.name}?</h2></div><div class="db"><p>Todos os dados e a ficha de entrevista deste candidato serão removidos. Esta ação não pode ser desfeita.</p></div>
      <div class="df"><button class="x-btn ghost" type="button" data-act="close">Cancelar</button><button class="x-btn danger solid" type="button" data-act="doDelete" data-id="${c.id}">Excluir definitivamente</button></div>`);
  };
  G.act.doDelete = async btn => {
    btn.disabled = true;
    const ok = await G.run(async () => { await G.store.del('candidates', btn.dataset.id); return true; }, 'Candidato excluído.');
    G.close();
    if (ok) G.go('candidatos');
  };
  G.act.close = () => G.close();
  G.act.newCandidate = () => G.openCandidate();
  G.act.editCandidate = btn => G.openCandidate(btn.dataset.id);

  /* ---- agendar entrevista ---- */
  G.empresaOf = c => { const v = S.vacancies.find(x => x.title === c.vacancy); const e = S.empresas.find(x => x.id === (v?.empresa || c.empresa)); return e?.nome || ''; };
  G.waText = (c, s) => `Olá, ${G.cap(G.first(c.name))}! Aqui é do RH${G.empresaOf(c) ? ' da ' + G.cap(G.empresaOf(c)) : ''}. Sua entrevista para a vaga de ${G.cap(c.vacancy) || 'nossa equipe'} está marcada para ${G.relDay(s.date)} (${G.fmtDate(s.date)}) às ${s.time}${s.place ? `, em ${s.place}` : ''}. Você consegue confirmar presença? Obrigado!`;
  G.openSchedule = (id, opts = {}) => {
    const c = G.byId(id);
    if (!c) return;
    const s = c.schedule || {};
    const vac = S.vacancies.find(x => x.title === c.vacancy);
    const places = S.unidades.map(u => u.nome);
    const place = s.place || S.unidades.find(u => u.id === vac?.unidade)?.nome || '';
    const tomorrow = G.addDays(G.today(), 1);
    const cur = { date: s.date || (G.st.schedDate && G.st.schedDate >= G.today() ? G.st.schedDate : tomorrow), time: s.time || G.keep('time') || '14:00', place, by: s.by || G.keep('by') || '' };
    G.modal(html`
      <div class="dh"><h2>${s.date ? 'Reagendar' : 'Agendar'} entrevista</h2><p class="muted">${c.name} · ${c.vacancy || 'sem vaga'}</p></div>
      <div class="db form" data-id="${c.id}">
        <div class="grid2">
          <label class="lb"><span class="req">Dia</span><input class="input" id="sc-date" type="date" min="${G.today()}" value="${cur.date}"></label>
          <label class="lb"><span class="req">Horário</span><input class="input" id="sc-time" type="time" value="${cur.time}"></label>
        </div>
        <div class="grid2">
          <label class="lb"><span>Local</span><select class="input" id="sc-place">${options([...places, ...(cur.place && !places.includes(cur.place) ? [cur.place] : [])], cur.place, 'SEM LOCAL DEFINIDO')}</select></label>
          <label class="lb"><span>Entrevistador</span><input class="input" id="sc-by" value="${cur.by}" placeholder="Quem vai conduzir"></label>
        </div>
        <div><p class="hint" style="margin-bottom:6px">Mensagem para o candidato</p><div class="wa" id="sc-msg"></div></div>
        <p class="errtxt" id="sc-err" role="alert" hidden>Escolha o dia e o horário.</p>
      </div>
      <div class="df">
        <button class="x-btn ghost" type="button" data-act="close">${opts.offer ? 'Agendar depois' : 'Cancelar'}</button>
        <button class="x-btn" type="button" data-act="copyWa">Copiar mensagem</button>
        <a class="x-btn" id="sc-wa" target="_blank" rel="noopener" href="#" data-act="saveSchedule" data-wa="1" data-id="${c.id}">Agendar e abrir WhatsApp</a>
        <button class="x-btn primary" type="button" data-act="saveSchedule" data-id="${c.id}">Agendar</button>
      </div>`, d => {
      const sync = () => {
        const sch = { date: d.querySelector('#sc-date').value, time: d.querySelector('#sc-time').value, place: d.querySelector('#sc-place').value };
        const text = sch.date && sch.time ? G.waText(c, sch) : '';
        d.querySelector('#sc-msg').textContent = text || 'Escolha o dia e o horário para gerar a mensagem.';
        d.querySelector('#sc-wa').href = text && c.phone ? G.waLink(c.phone, text) : '#';
      };
      d.addEventListener('input', sync); d.addEventListener('change', sync); sync();
    });
  };
  G.act.copyWa = btn => { const t = btn.closest('dialog').querySelector('#sc-msg').textContent; G.copy(t); };
  G.act.schedule = btn => G.openSchedule(btn.dataset.id);
  G.act.saveSchedule = async (btn, ev) => {
    const d = btn.closest('dialog');
    const date = d.querySelector('#sc-date').value, time = d.querySelector('#sc-time').value;
    if (!date || !time) { ev.preventDefault(); d.querySelector('#sc-err').hidden = false; return; }
    if (btn.dataset.wa && btn.getAttribute('href') === '#') ev.preventDefault();
    const sch = { date, time, place: d.querySelector('#sc-place').value, by: d.querySelector('#sc-by').value.trim() };
    G.keep('time', time); G.keep('by', sch.by);
    const id = btn.dataset.id;
    const done = await G.run(() => G.patch(id, c => {
      const re = !!c.schedule;
      c.schedule = sch; c.scheduledAt ||= Date.now(); if (c.stage === 'novo' || c.stage === 'agendada') c.stage = 'agendada';
      G.log(c, `${re ? 'Entrevista reagendada' : 'Entrevista agendada'} para ${G.fmtDate(date)} às ${time}`);
    }), `Entrevista marcada para ${G.relDay(date)}, ${G.fmtDate(date)}, às ${time}.`);
    if (done) { d.close(); G.st.ag = date; }
    G.afterSchedule?.(id);
  };
  G.act.cancelSchedule = async btn => {
    await G.run(() => G.patch(btn.dataset.id, c => { c.schedule = null; c.stage = 'novo'; G.log(c, 'Agendamento cancelado, candidato voltou para a triagem'); }), 'Agendamento cancelado.');
  };

  /* ---- desclassificar / banco de free ---- */
  G.openDiscard = (id, then) => {
    const c = G.byId(id);
    if (!c) return;
    G.modal(html`<div class="dh"><h2>Desclassificar ${c.name}</h2></div>
      <div class="db form">
        <label class="lb"><span class="req">Motivo</span><select class="input" id="ds-cat">${options(G.CATEGORIES, '', 'Selecione o motivo')}</select></label>
        <label class="lb"><span class="req">Detalhe da decisão</span><textarea class="input" id="ds-reason" maxlength="500" placeholder="Registre o que levou à decisão"></textarea></label>
        <p class="errtxt" id="ds-err" role="alert" hidden>Informe o motivo e o detalhe.</p>
      </div>
      <div class="df"><button class="x-btn ghost" type="button" data-act="close">Cancelar</button><button class="x-btn danger solid" type="button" data-act="doDiscard" data-id="${c.id}">Desclassificar</button></div>`);
    G.afterDiscard = then;
  };
  G.act.discard = btn => G.openDiscard(btn.dataset.id, btn.dataset.then);
  G.act.doDiscard = async btn => {
    const d = btn.closest('dialog');
    const ok = need(d, '#ds-cat') & need(d, '#ds-reason');
    d.querySelector('#ds-err').hidden = !!ok;
    if (!ok) return;
    const cat = d.querySelector('#ds-cat').value, reason = d.querySelector('#ds-reason').value.trim();
    const done = await G.run(() => G.patch(btn.dataset.id, c => { c.stage = 'descl'; c.schedule = null; c.decision = { type: 'descl', category: cat, reason, at: Date.now() }; G.log(c, `Desclassificado: ${cat}`); }), 'Candidato desclassificado.');
    if (done) { d.close(); G.afterDiscard?.(); }
  };
  G.act.toFree = async btn => { await G.run(() => G.patch(btn.dataset.id, c => { c.stage = 'free'; c.schedule = null; c.decision = { type: 'free', at: Date.now() }; G.log(c, 'Enviado para o Banco de Free'); }), 'Enviado para o Banco de Free.'); G.afterFree?.(); };
  /* ---- contratar: data de início + modelo ---- */
  G.MODELS = ['CLT', 'FREE', 'MOTOBOY'];
  G.modelSug = c => { const v = G.norm(c.vacancy || ''); return /motoboy|entregador/.test(v) ? 'MOTOBOY' : /free/.test(v) ? 'FREE' : 'CLT'; };
  G.openHire = (id, then) => {
    const c = G.byId(id); if (!c) return;
    const m0 = c.hireModel || G.modelSug(c);
    G.modal(html`<div class="dh"><h2>Contratar ${c.name}</h2></div>
      <div class="db form">
        <label class="lb"><span class="req">Data de início</span><input class="input" id="hr-date" type="date" value="${c.hiredAt || G.today()}"></label>
        <div class="lb"><span class="req">Modelo de contratação</span><div class="seg hr-model" role="radiogroup">${G.MODELS.map(m => html`<label><input type="radio" name="hr-model" value="${m}" ${m === m0 ? 'checked' : ''}><span>${m}</span></label>`)}</div></div>
        <label class="lb"><span>Observação</span><textarea class="input" id="hr-obs" maxlength="300" placeholder="Opcional: função, unidade, combinado"></textarea></label>
        <p class="errtxt" id="hr-err" role="alert" hidden>Informe a data de início e o modelo.</p>
      </div>
      <div class="df"><button class="x-btn ghost" type="button" data-act="close">Cancelar</button><button class="x-btn primary" type="button" data-act="doHire" data-id="${c.id}">Confirmar contratação</button></div>`);
    G.afterHire = then;
  };
  G.act.hire = btn => G.openHire(btn.dataset.id, btn.dataset.then);
  G.act.doHire = async btn => {
    const d = btn.closest('dialog');
    const date = d.querySelector('#hr-date').value, model = d.querySelector('input[name="hr-model"]:checked')?.value, obs = d.querySelector('#hr-obs').value.trim().toUpperCase();
    d.querySelector('#hr-err').hidden = !!(date && model); if (!date || !model) return;
    const done = await G.run(() => G.patch(btn.dataset.id, c => { c.stage = 'contratado'; c.schedule = null; c.hiredAt = date; c.hireModel = model; if (obs) c.hireObs = obs; c.decision = { type: 'contratar', model, at: Date.now() }; G.log(c, `Contratado · ${model} · início ${G.fmtDateFull(date)}${obs ? ' · ' + obs : ''}`); }), 'Contratação registrada.');
    if (done) { d.close(); G.afterHire?.(); }
  };
  G.act.reopen = async btn => { await G.run(() => G.patch(btn.dataset.id, c => { c.stage = 'novo'; c.decision = null; c.schedule = null; G.log(c, 'Candidato reaberto na triagem'); }), 'Candidato voltou para a triagem.'); };

  /* ------------------------------------------------------------ eventos globais */
  document.addEventListener('input', e => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) || t.dataset.keep !== undefined) return;
    if (!['text', 'search', 'tel', 'textarea', ''].includes(t.type)) return;
    const u = t.value.toUpperCase();
    if (u !== t.value) { const a = t.selectionStart, b = t.selectionEnd; t.value = u; try { t.setSelectionRange(a, b); } catch { /* sem seleção */ } }
  }, true);
  const applyTheme = m => { const r = document.documentElement; if (m === 'light' || m === 'dark') r.dataset.theme = m; else delete r.dataset.theme; };
  applyTheme(G.keep('theme'));
  G.act.theme = () => { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); const m = dark ? 'light' : 'dark'; applyTheme(m); G.keep('theme', m); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const fn = G.act[t.dataset.act];
    if (!fn) return;
    if (t.tagName !== 'A') e.preventDefault();
    fn(t, e);
  });
  window.addEventListener('hashchange', () => G.render());
  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('x-has-side'); G.applySkin(G.keep('skin')); if (G.keep('menuopen') !== '1') document.body.classList.add('lx-rail'); G.menuPaint();
    document.getElementById('sx-new')?.addEventListener('click', e => { e.preventDefault(); G.openCandidate(); });
    document.getElementById('sx-q')?.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      G.st.q = e.target.value.trim(); G.st.stage = 'todos'; G.keep('q', G.st.q);
      e.target.value = '';
      if (location.hash === '#candidatos') G.render(); else G.go('candidatos');
    });
    G.render();
    boot();
  });
})();
