/* Seleção por situação: cada etapa tem tela própria com painel interativo, filtro por período,
   experiência, vaga, cidade e motivo. Cartões com cor lateral por situação. Carrega depois de views.js. */
(() => {
  'use strict';
  const { G } = window, { html } = G, S = G.S, V = G.views;

  /* ------------------------------------------------------------------ ícones */
  const P = {
    inbox: 'M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z',
    event: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z',
    hour: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z',
    flask: 'M19.8 18.4L14 10.67V6.5l1.35-1.69c.26-.33.03-.81-.39-.81H9.04c-.42 0-.65.48-.39.81L10 6.5v4.17L4.2 18.4c-.49.66-.02 1.6.8 1.6h14c.82 0 1.29-.94.8-1.6z',
    ok: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    block: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z',
    users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    child: 'M9 11.75c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25-.56-1.25-1.25-1.25zm6 0c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25-.56-1.25-1.25-1.25zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8 0-.29.02-.58.05-.86 2.36-1.05 4.23-2.98 5.21-5.37C11.07 8.33 14.05 10 17.42 10c.78 0 1.53-.09 2.25-.26.21.71.33 1.47.33 2.26 0 4.41-3.59 8-8 8z',
    gavel: 'M1 21h12v2H1v-2zM5.24 8.07l2.83-2.83 14.14 14.14-2.83 2.83L5.24 8.07zM12.32 1l5.66 5.66-2.83 2.83-5.66-5.66L12.32 1zM3.83 9.48l5.66 5.66-2.83 2.83L1 12.31l2.83-2.83z',
    shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z',
    school: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
    busy: 'M9.31 17l2.44-2.44L14.19 17l1.06-1.06-2.44-2.44 2.44-2.44L14.19 10l-2.44 2.44L9.31 10l-1.06 1.06 2.44 2.44-2.44 2.44L9.31 17zM19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z',
    exit: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
    clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
    help: 'M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z',
    alert: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    work: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    cake: 'M12 6c1.11 0 2-.9 2-2 0-.38-.1-.73-.29-1.03L12 0l-1.71 2.97c-.19.3-.29.65-.29 1.03 0 1.1.9 2 2 2zm6 3h-5V7h-2v2H6c-1.66 0-3 1.34-3 3v9c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-9c0-1.66-1.34-3-3-3z',
    pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
    phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
    id: 'M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM9 12c.83 0 1.5.67 1.5 1.5S9.83 15 9 15s-1.5-.67-1.5-1.5S8.17 12 9 12zm3 6H6v-.75c0-1 2-1.5 3-1.5s3 .5 3 1.5V18zm1-9h-2V4h2v5zm5 7.5h-4V15h4v1.5zm0-3h-4V12h4v1.5z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    filter: 'M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    chart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
    cal: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z',
    open: 'M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
  };
  const I = n => G.raw(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.help}"/></svg>`);

  /* ---------------------------------------------------- situações e motivos */
  const SIT = [
    { k: 'novo', t: 'TRIAGEM', s: 'Chegaram e aguardam análise', c: '#b7791f', i: 'inbox' },
    { k: 'agendada', t: 'ENTREVISTA AGENDADA', s: 'Com data marcada', c: '#2f6aa8', i: 'event' },
    { k: 'entrevistada', t: 'AGUARDANDO DECISÃO', s: 'Entrevistados sem decisão', c: '#6b4fa3', i: 'hour' },
    { k: 'teste', t: 'EM TESTE', s: 'Em teste prático', c: '#c0612b', i: 'flask' },
    { k: 'contratado', t: 'CONTRATADOS', s: 'Aprovados e contratados', c: '#4a6b37', i: 'ok' },
    { k: 'free', t: 'BANCO DE FREE', s: 'Disponíveis para extra', c: '#8a7344', i: 'star' },
    { k: 'descl', t: 'DESCLASSIFICADOS', s: 'Fora do processo, com motivo', c: '#8e2a25', i: 'block' },
  ];
  G.SIT = SIT;
  const sit = k => SIT.find(s => s.k === k) || SIT[0];

  G.CATEGORIES = ['MENOR DE IDADE', 'PROCESSO TRABALHISTA', 'PROCESSO CRIMINAL', 'DESALINHAMENTO CULTURAL', 'SEM EXPERIÊNCIA', 'NÃO COMPARECEU', 'DESISTÊNCIA', 'SEM DISPONIBILIDADE DE HORÁRIO', 'SEM RETORNO AO CONTATO', 'OUTROS'];
  const CAT = {
    'MENOR DE IDADE': { c: '#c0612b', i: 'child' }, 'PROCESSO TRABALHISTA': { c: '#6b4fa3', i: 'gavel' },
    'PROCESSO CRIMINAL': { c: '#5b1a17', i: 'shield' }, 'DESALINHAMENTO CULTURAL': { c: '#8e2a25', i: 'users' },
    'SEM EXPERIÊNCIA': { c: '#b7791f', i: 'school' }, 'NÃO COMPARECEU': { c: '#2f6aa8', i: 'busy' },
    'DESISTÊNCIA': { c: '#4a6b37', i: 'exit' }, 'SEM DISPONIBILIDADE DE HORÁRIO': { c: '#3d7c78', i: 'clock' },
    'SEM RETORNO AO CONTATO': { c: '#5c6f86', i: 'phone' },
    'OUTROS': { c: '#7a7570', i: 'help' }, 'MOTIVO PENDENTE': { c: '#b3261e', i: 'alert' },
  };
  const catMeta = k => CAT[k] || CAT.OUTROS;
  // motivos antigos passam para os critérios atuais (só na tela; o banco guarda o original)
  const LEGACY = { 'PERFIL DESALINHADO': 'DESALINHAMENTO CULTURAL', 'PROCESSOS CRIMINAIS': 'PROCESSO CRIMINAL', 'PRETENSÃO SALARIAL INCOMPATÍVEL': 'OUTROS', 'DOCUMENTAÇÃO IRREGULAR': 'OUTROS' };
  const normCat = d => {
    if (!d) return d;
    let k = LEGACY[d.category] || d.category || '';
    if (k === 'OUTROS' && G.norm(d.reason).includes('menor de idade')) k = 'MENOR DE IDADE';
    if (k === 'OUTROS' && /nao responde|tentativas de contato|sem retorno/.test(G.norm(d.reason))) k = 'SEM RETORNO AO CONTATO';
    const o = { ...d, category: k }; if (k !== d.category) Object.defineProperty(o, 'legacy', { value: d.category, enumerable: false }); return o;
  };
  // motivo pendente: sem categoria ou sem descrição própria (só o status genérico do Equipe Já)
  const ejMotivo = c => { const m = /STATUS NO EQUIPE JÁ:\s*DESCLASSIFICADO\s*\(([^)]*)\)/i.exec(c.ficha?.notas || ''); return m ? m[1] : ''; };
  G.pendOf = c => {
    if (c.stage !== 'descl') return false;
    const d = c.decision || {}, cat = d.category, r = G.norm(d.reason || '');
    if (!cat || !r) return true;
    if (d.src) return false;
    if (cat === 'MENOR DE IDADE' && (G.ageOf(c) ?? 99) < 18) return false;
    if (cat === 'SEM RETORNO AO CONTATO') return false;
    return [cat, d.legacy, ejMotivo(c)].filter(Boolean).some(x => G.norm(x) === r);
  };
  G.sugOf = c => (c.decision?.category) || (G.ageOf(c) != null && G.ageOf(c) < 18 ? 'MENOR DE IDADE' : '');
  G.catOf = c => c.stage !== 'descl' ? '' : G.pendOf(c) ? 'MOTIVO PENDENTE' : c.decision.category;

  const normalize = () => { for (const c of S.candidates) if (c.decision && c.decision.type === 'descl' && !c.decision.__n) { c.decision = normCat(c.decision); Object.defineProperty(c.decision, '__n', { value: 1, enumerable: false }); } };

  /* ---------------------------------------------------- dados do candidato */
  G.expOf = c => {
    const f = c.ficha || {}, t = G.norm(f.ejInfo || ((f.notas || '') + ' ' + (f.experiencia || '')));
    if (/experiencia:\s*com|com experiencia/.test(t)) return 'sim';
    if (/experiencia:\s*sem|sem experiencia/.test(t)) return 'nao';
    return 'ni';
  };
  const EXP = { sim: { t: 'COM EXPERIÊNCIA', c: '#4a6b37', i: 'work' }, nao: { t: 'SEM EXPERIÊNCIA', c: '#b7791f', i: 'school' }, ni: { t: 'NÃO INFORMADO', c: '#7a7570', i: 'help' } };
  G.ageOf = c => {
    const f = c.ficha || {};
    if (f.nascimento && /^\d{4}-\d{2}-\d{2}$/.test(f.nascimento)) { const [y, m, d] = f.nascimento.split('-').map(Number), n = new Date(); return n.getFullYear() - y - ((n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) ? 1 : 0); }
    return f.idade ? Number(f.idade) : null;
  };
  const unitOf = c => { const m = /\(([^)]+)\)/.exec(c.vacancy || ''); return m ? m[1].trim() : (c.city || ''); };
  const dkey = ts => { if (!ts) return ''; const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dstart = s => G.parseDate(s).getTime();

  /* ---------------------------------------------------------------- estado */
  const st = G.st.sx = G.st.sx || { per: 'tudo', from: '', to: '', exp: 'todos', vac: '', city: '', cat: '', day: '', q: '', lim: 60 };

  const period = () => {
    const today = G.today();
    if (st.per === 'custom' && (st.from || st.to)) return { a: st.from || '2000-01-01', b: st.to || today };
    const n = { '7': 6, '30': 29, '90': 89, '365': 364 }[st.per];
    if (n !== undefined) return { a: G.addDays(today, -n), b: today };
    return null;
  };
  const inPeriod = c => { const p = period(); if (!p) return true; const k = dkey(c.createdAt); if (!k) return false; return k >= p.a && k <= p.b; };

  const base = k => S.candidates.filter(c => (k === 'todos' || c.stage === k) && inPeriod(c));
  const apply = (list, k) => {
    const q = G.norm(st.q), qd = G.digits(st.q);
    return list.filter(c =>
      (st.exp === 'todos' || G.expOf(c) === st.exp) && (!st.vac || c.vacancy === st.vac) && (!st.city || unitOf(c) === st.city) &&
      (!st.cat || k !== 'descl' || G.catOf(c) === st.cat) && (!st.day || dkey(c.createdAt) === st.day) &&
      (!q || G.norm(`${c.name} ${c.vacancy} ${c.city}`).includes(q) || (qd.length > 2 && (G.digits(c.phone).includes(qd) || G.digits(c.cpf).includes(qd)))));
  };

  /* ---------------------------------------------------------- componentes */
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const kpi = (label, value, sub, color, icon, act, k, on) => html`<button type="button" class="sx-kpi${on ? ' on' : ''}" style="--k:${color}" ${act ? G.raw(`data-act="${act}" data-k="${k}"`) : G.raw('disabled')}><span class="sx-ki">${I(icon)}</span><span class="sx-kt"><small>${label}</small><b>${value}</b>${sub ? html`<em>${sub}</em>` : ''}</span></button>`;

  const timeline = list => {
    const p = period();
    const keys = list.map(c => dkey(c.createdAt)).sort();
    const a = p ? p.a : (keys[0] || G.today()), b = p ? p.b : G.today();
    const span = Math.max(1, G.daysBetween(a, b) + 1);
    const week = span > 45;
    const buckets = [];
    if (week) { for (let d = a; d <= b; d = G.addDays(d, 7)) buckets.push({ a: d, b: G.addDays(d, 6) < b ? G.addDays(d, 6) : b }); }
    else { for (let d = a; d <= b; d = G.addDays(d, 1)) buckets.push({ a: d, b: d }); }
    const counts = buckets.map(x => list.filter(c => { const k = dkey(c.createdAt); return k >= x.a && k <= x.b; }).length);
    const max = Math.max(1, ...counts);
    const step = Math.ceil(buckets.length / 12);
    return html`<div class="sx-bars ${buckets.length > 40 ? 'dense' : ''}">${buckets.map((x, i) => html`<button type="button" class="sx-bar${st.day === x.a && !week ? ' on' : ''}" ${G.raw(week ? 'disabled' : `data-act="sxDay" data-k="${x.a}"`)} title="${week ? G.fmtDate(x.a) + ' a ' + G.fmtDate(x.b) : G.dayLabel(x.a)}: ${counts[i]}"><i style="height:${counts[i] / max * 100}%"></i><span>${i % step === 0 ? G.fmtDate(x.a) : ''}</span>${counts[i] ? html`<em>${counts[i]}</em>` : ''}</button>`)}</div>
      <p class="sx-cap">${week ? 'Barras por semana' : 'Barras por dia · toque numa barra para filtrar o dia'}</p>`;
  };
  const hrank = (rows, act, cur, total) => {
    const max = Math.max(1, ...rows.map(r => r.v));
    return html`<div class="sx-rank">${rows.length ? rows.map(r => html`<button type="button" class="sx-rk${cur === r.k ? ' on' : ''}" data-act="${act}" data-k="${r.k}" style="--k:${r.c}"><span class="sx-rki">${I(r.i)}</span><span class="sx-rkl">${r.t}</span><span class="sx-rkb"><i style="width:${r.v / max * 100}%"></i></span><b>${r.v}<em>${pct(r.v, total)}%</em></b></button>`) : html`<p class="muted small">Sem dados no período.</p>`}</div>`;
  };

  const card = c => {
    const s = sit(c.stage), e = EXP[G.expOf(c)], age = G.ageOf(c), cat = G.catOf(c), cm = catMeta(cat);
    const f = c.ficha || {};
    const pend = cat === 'MOTIVO PENDENTE', sug = pend ? G.sugOf(c) : '';
    const dk = dkey(c.createdAt), days = dk ? Math.round((G.parseDate(G.today()) - G.parseDate(dk)) / 864e5) : null;
    const when = dk ? G.fmtDateFull(dk) + (days === 0 ? ' · hoje' : days === 1 ? ' · ontem' : ' · há ' + days + ' dias') : 'Data não informada';
    const resumo = (f.experiencia || '').split(' || ENTREVISTA: ')[0];
    return html`<article class="sx-card${pend ? ' pend' : ''}" style="--s:${pend ? '#b3261e' : s.c}">
      <header>${G.av(c.name)}<div class="sx-nm"><a href="#candidato-${c.id}"><strong>${c.name}</strong></a>
        <span class="sx-sub2">${age != null ? age + ' anos' : 'Idade —'}${age != null && age < 18 ? html` <b class="sx-warn">MENOR</b>` : ''}${c.city ? ' · ' + c.city : ''}</span></div>
        <span class="sx-st" style="--k:${pend ? '#b3261e' : s.c}">${pend ? 'MOTIVO PENDENTE' : s.t}</span>${G.appsBadge(c)}</header>
      <div class="sx-vg">${I('work')}<span>${c.vacancy || 'SEM VAGA'}</span></div>
      <div class="sx-exp" style="--k:${e.c}"><b>${I(e.i)}${e.t}</b>${resumo ? html`<p>${resumo}</p>` : ''}</div>
      ${c.stage === 'descl' ? (pend
        ? html`<div class="sx-why" style="--k:#b3261e"><b>${I('alert')}Falta o motivo</b><p>${sug ? html`Sugestão: <strong>${sug}</strong>. ` : ''}Informe motivo e descrição.</p></div>`
        : html`<div class="sx-why" style="--k:${cm.c}"><b>${I(cm.i)}${cat}</b><p>${c.decision.reason}</p></div>`) : ''}
      <p class="sx-meta">${I('cal')}${when}<span>${c.source || ''}</span></p>
      <footer>
        ${c.phone ? html`<a class="x-btn sm icon" title="WhatsApp" aria-label="WhatsApp" target="_blank" rel="noopener" href="${G.waLink(c.phone)}">${I('phone')}</a>` : ''}
        <a class="x-btn sm" href="#candidato-${c.id}">Abrir</a>
        ${c.stage === 'descl' ? html`<button class="x-btn sm ${pend ? 'primary' : ''}" type="button" data-act="discard" data-id="${c.id}">${pend ? 'Informar motivo' : 'Editar motivo'}</button>` : c.stage === 'novo' ? html`<button class="x-btn ghost sm" type="button" data-act="discard" data-id="${c.id}">Desclassificar</button><button class="x-btn primary sm" type="button" data-act="schedule" data-id="${c.id}">Agendar</button>` : G.primaryBtn(c)}
      </footer></article>`;
  };

  /* --------------------------------------------------------------- tela */
  const screen = k => {
    const meta = k === 'todos' ? { t: 'TODOS OS CANDIDATOS', s: 'Visão geral de todas as situações', c: '#435a33', i: 'users' } : sit(k);
    const pool = base(k);
    const seenCpf = new Set();
    const list = apply(pool, k).sort((a, b) => b.createdAt - a.createdAt).filter(c => { const x = G.cpfKey(c); if (!x) return true; if (seenCpf.has(x)) return false; seenCpf.add(x); return true; });
    const tot = pool.length;
    const ne = x => pool.filter(c => G.expOf(c) === x).length;
    const ages = pool.map(G.ageOf).filter(a => a != null);
    const avgAge = ages.length ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : '—';
    const last7 = pool.filter(c => dkey(c.createdAt) >= G.addDays(G.today(), -6)).length;
    const vacs = [...new Set(S.candidates.map(c => c.vacancy).filter(Boolean))].sort();
    const cities = [...new Set(S.candidates.map(unitOf).filter(Boolean))].sort();

    let side;
    if (k === 'descl') {
      const keys = ['MOTIVO PENDENTE', ...G.CATEGORIES];
      side = html`<section class="sx-panel"><h3>${I('block')} MOTIVOS DE DESCLASSIFICAÇÃO</h3>${hrank(keys.map(x => ({ k: x, t: x, v: pool.filter(c => G.catOf(c) === x).length, c: catMeta(x).c, i: catMeta(x).i })).filter(r => r.v || G.CATEGORIES.slice(0, 4).includes(r.k)).sort((a, b) => b.v - a.v), 'sxCat', st.cat, tot)}</section>`;
    } else if (k === 'todos') {
      side = html`<section class="sx-panel"><h3>${I('chart')} POR SITUAÇÃO</h3>${hrank(SIT.map(s => ({ k: s.k, t: s.t, v: pool.filter(c => c.stage === s.k).length, c: s.c, i: s.i })), 'sxGo', '', tot)}</section>`;
    } else {
      const vrows = vacs.map(v => ({ k: v, t: v, v: pool.filter(c => c.vacancy === v).length, c: meta.c, i: 'work' })).filter(r => r.v).sort((a, b) => b.v - a.v).slice(0, 8);
      side = html`<section class="sx-panel"><h3>${I('work')} POR VAGA</h3>${hrank(vrows, 'sxVac', st.vac, tot)}</section>`;
    }

    const PER = [['7', '7 DIAS'], ['30', '30 DIAS'], ['90', '90 DIAS'], ['365', '12 MESES'], ['tudo', 'TUDO'], ['custom', 'PERSONALIZADO']];
    const active = [
      st.exp !== 'todos' && ['exp', EXP[st.exp].t], st.vac && ['vac', st.vac], st.city && ['city', st.city],
      st.cat && k === 'descl' && ['cat', st.cat], st.day && ['day', 'DIA ' + G.fmtDateFull(st.day)], st.q && ['q', 'BUSCA: ' + st.q],
    ].filter(Boolean);

    return html`
      <div class="sx-hero" style="--s:${meta.c}"><span class="sx-hi">${I(meta.i)}</span><div><h1>${meta.t}</h1><p>${meta.s} · ${tot} no período</p></div>
        <div class="sx-ha">${k === 'novo' && tot ? html`<a class="x-btn" href="#triagem">${I('inbox')} Um por vez</a>` : ''}<button class="x-btn primary" type="button" data-act="newCandidate">${I('plus')} Novo</button></div></div>

      <nav class="sx-sits" aria-label="Situações">
        <a href="#candidatos" style="--k:#435a33" ${G.raw(k === 'todos' ? 'aria-current="page"' : '')}>${I('users')}<span>TODOS</span><b>${S.candidates.filter(inPeriod).length}</b></a>
        ${SIT.map(s => html`<a href="#etapa-${s.k}" style="--k:${s.c}" ${G.raw(k === s.k ? 'aria-current="page"' : '')}>${I(s.i)}<span>${s.t}</span><b>${S.candidates.filter(c => c.stage === s.k && inPeriod(c)).length}</b></a>`)}
      </nav>

      <div class="sx-per">${I('cal')}<span class="sx-pl">PERÍODO</span>
        ${PER.map(([v, t]) => html`<button type="button" data-act="sxPer" data-k="${v}" aria-pressed="${st.per === v}">${t}</button>`)}
        ${st.per === 'custom' ? html`<label>DE <input class="input" type="date" id="sx-from" value="${st.from}"></label><label>ATÉ <input class="input" type="date" id="sx-to" value="${st.to}"></label>` : ''}
      </div>

      ${(() => { const np = (k === 'descl' || k === 'todos') ? pool.filter(G.pendOf).length : 0; return np ? html`<div class="sx-alert">${I('alert')}<div><b>${np} ${np === 1 ? 'desclassificado aguarda' : 'desclassificados aguardam'} o motivo</b><span>Cartões com a etiqueta MOTIVO PENDENTE. Informe o motivo e a descrição para fechar o histórico.</span></div>${k === 'descl' ? html`<button class="x-btn primary sm" type="button" data-act="sxCat" data-k="MOTIVO PENDENTE">${st.cat === 'MOTIVO PENDENTE' ? 'Ver todos' : 'Ver pendentes'}</button>` : html`<button class="x-btn primary sm" type="button" data-act="sxPend">Ver pendentes</button>`}</div>` : ''; })()}
      <div class="sx-kpis">
        ${kpi('TOTAL', tot, `${last7} nos últimos 7 dias`, meta.c, meta.i, 'sxExp', 'todos', st.exp === 'todos')}
        ${kpi('COM EXPERIÊNCIA', ne('sim'), `${pct(ne('sim'), tot)}% · toque para filtrar`, EXP.sim.c, 'work', 'sxExp', 'sim', st.exp === 'sim')}
        ${kpi('SEM EXPERIÊNCIA', ne('nao'), `${pct(ne('nao'), tot)}%`, EXP.nao.c, 'school', 'sxExp', 'nao', st.exp === 'nao')}
        ${kpi('NÃO INFORMADO', ne('ni'), `${pct(ne('ni'), tot)}%`, EXP.ni.c, 'help', 'sxExp', 'ni', st.exp === 'ni')}
        ${kpi('IDADE MÉDIA', avgAge, ages.length ? `${ages.filter(a => a < 18).length} menores de 18` : '', '#8a7344', 'cake')}
      </div>

      <div class="sx-dash">
        <section class="sx-panel"><h3>${I('chart')} ENTRADAS NO PERÍODO</h3>${timeline(pool)}</section>
        ${side}
      </div>

      <div class="sx-filters">
        <div class="sx-search">${I('filter')}<input class="input" id="sx-q2" type="search" placeholder="BUSCAR NOME, CPF, TELEFONE OU VAGA" value="${st.q}"></div>
        <div class="sx-seg" role="group" aria-label="Experiência">${[['todos', 'TODOS'], ['sim', 'COM EXP.'], ['nao', 'SEM EXP.'], ['ni', 'NÃO INF.']].map(([v, t]) => html`<button type="button" data-act="sxExp" data-k="${v}" aria-pressed="${st.exp === v}">${v !== 'todos' ? I(EXP[v].i) : ''}${t}</button>`)}</div>
        <select class="input" id="sx-vac" aria-label="Vaga">${G.options(vacs, st.vac, 'TODAS AS VAGAS')}</select>
        <select class="input" id="sx-city" aria-label="Unidade">${G.options(cities, st.city, 'TODAS AS UNIDADES')}</select>
        ${k === 'descl' ? html`<select class="input" id="sx-cat" aria-label="Motivo">${G.options(['MOTIVO PENDENTE', ...G.CATEGORIES], st.cat, 'TODOS OS MOTIVOS')}</select>` : ''}
      </div>
      ${active.length ? html`<div class="sx-active">${active.map(([f, t]) => html`<button type="button" data-act="sxClr" data-k="${f}">${t} ${I('close')}</button>`)}<button type="button" class="sx-clrall" data-act="sxClr" data-k="all">LIMPAR FILTROS</button></div>` : ''}

      <p class="sx-count"><b>${list.length}</b> ${list.length === 1 ? 'candidato' : 'candidatos'} na lista</p>
      ${list.length ? html`<div class="sx-grid">${list.slice(0, st.lim).map(card)}</div>${list.length > st.lim ? html`<div class="sx-more"><button class="x-btn" type="button" data-act="sxMore">Mostrar mais ${Math.min(60, list.length - st.lim)}</button></div>` : ''}`
        : html`<div class="card"><div class="empty"><h2>Nenhum candidato neste filtro</h2><p>Mude o período ou limpe os filtros.</p></div></div>`}`;
  };

  const bind = () => {
    const on = (id, ev, fn) => document.getElementById(id)?.addEventListener(ev, fn);
    let tq;
    on('sx-q2', 'input', e => { clearTimeout(tq); const v = e.target.value; tq = setTimeout(() => { st.q = v.trim(); st.lim = 60; G.render(); }, 250); });
    on('sx-vac', 'change', e => { st.vac = e.target.value; st.lim = 60; G.render(); });
    on('sx-city', 'change', e => { st.city = e.target.value; st.lim = 60; G.render(); });
    on('sx-cat', 'change', e => { st.cat = e.target.value; st.lim = 60; G.render(); });
    on('sx-from', 'change', e => { st.from = e.target.value; G.render(); });
    on('sx-to', 'change', e => { st.to = e.target.value; G.render(); });
  };
  const leave = () => { st.cat = ''; st.day = ''; st.lim = 60; };

  V.candidatos = { render: () => screen('todos'), after: bind, leave };
  V.etapa = { render: r => screen(r.k), after: bind, leave };

  G.act.sxPer = b => { st.per = b.dataset.k; st.day = ''; st.lim = 60; G.keep('sxper', st.per); G.render(); };
  G.act.sxExp = b => { st.exp = st.exp === b.dataset.k && b.dataset.k !== 'todos' ? 'todos' : b.dataset.k; st.lim = 60; G.render(); };
  G.act.sxCat = b => { st.cat = st.cat === b.dataset.k ? '' : b.dataset.k; st.lim = 60; G.render(); };
  G.act.sxVac = b => { st.vac = st.vac === b.dataset.k ? '' : b.dataset.k; st.lim = 60; G.render(); };
  G.act.sxDay = b => { st.day = st.day === b.dataset.k ? '' : b.dataset.k; st.lim = 60; G.render(); };
  G.act.sxGo = b => { location.hash = '#etapa-' + b.dataset.k; };
  G.act.sxPend = () => { location.hash = '#etapa-descl'; setTimeout(() => { st.cat = 'MOTIVO PENDENTE'; st.lim = 60; G.render(); }, 60); };
  // modal de motivo: para quem já está desclassificado vira "Informar motivo", com a sugestão marcada
  const openD0 = G.openDiscard;
  G.openDiscard = (id, then) => {
    openD0(id, then);
    const c = G.byId(id); if (!c || c.stage !== 'descl') return;
    const d = document.querySelector('dialog[open]'); if (!d) return;
    const h = d.querySelector('.dh h2'); if (h) h.textContent = (G.pendOf(c) ? 'Informar motivo · ' : 'Editar motivo · ') + c.name;
    const sel = d.querySelector('#ds-cat'), sug = G.sugOf(c); if (sel && sug && G.CATEGORIES.includes(sug)) sel.value = sug;
    const ta = d.querySelector('#ds-reason'); if (ta && !G.pendOf(c) && c.decision?.reason) ta.value = c.decision.reason;
    const bt = d.querySelector('[data-act="doDiscard"]'); if (bt) bt.textContent = 'Salvar motivo';
  };
  G.act.sxMore = () => { st.lim += 60; G.render(); };
  G.act.sxClr = b => { const f = b.dataset.k; if (f === 'all') Object.assign(st, { exp: 'todos', vac: '', city: '', cat: '', day: '', q: '' }); else st[f] = f === 'exp' ? 'todos' : ''; st.lim = 60; G.render(); };
  st.per = G.keep('sxper') || st.per;

  /* ------------------------------------------------------- rotas e menu */
  const route0 = G.route;
  G.route = () => { const m = /^etapa-(novo|agendada|entrevistada|teste|contratado|free|descl)$/.exec(location.hash.replace(/^#/, '')); return m ? { name: 'etapa', k: m[1], id: m[1] } : route0(); };
  const render0 = G.render;
  G.render = () => {
    render0();
    const r = G.route();
    if (r.name === 'etapa' || r.name === 'candidatos') {
      const key = r.name === 'etapa' ? 'etapa-' + r.k : 'candidatos';
      document.querySelectorAll('.lx-side [data-r]').forEach(a => { if (a.dataset.r === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.querySelectorAll('.lx-tabs [data-r]').forEach(a => { if (a.dataset.r === 'candidatos') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const t = r.name === 'etapa' ? sit(r.k).t : 'CANDIDATOS';
      for (const id of ['lx-page', 'lx-mtitle']) { const n = document.getElementById(id); if (n) n.textContent = t; }
      const a = document.getElementById('lx-area'); if (a && !a.textContent.trim()) a.textContent = 'RECRUTAMENTO E SELEÇÃO';
    }
    document.querySelectorAll('[data-badge^="sit-"]').forEach(b => { const k = b.dataset.badge.slice(4), n = S.candidates.filter(c => c.stage === k).length; b.textContent = n; b.hidden = !n; if (k === 'descl') { const p = S.candidates.filter(G.pendOf).length; b.classList.toggle('sx-bpend', p > 0); b.title = p ? `${p} com motivo pendente` : ''; } });
  };
  const refresh0 = G.refresh;
  G.refresh = () => { normalize(); refresh0(); };

  // desclassificados sem motivo ou fora da lista ganham destaque no detalhe
  const next0 = G.nextStep;
  G.nextStep = c => c.stage === 'descl' ? G.catOf(c) : next0(c);
})();
