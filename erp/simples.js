/* LUNEX ERP · Modo simples
   Visual mais limpo e didático para quem não é da área e usa pelo celular.
   Liga só para quem tem app_metadata.lunex_ui = 'simples' (hoje: usuário master).
   Não muda dados nem regras: só troca a forma de mostrar o Início e a lista de Candidatos
   e reaproveita as ações que já existem (agendar, entrevistar, decidir, desclassificar). */
(() => {
  'use strict';
  const { G } = window, { html } = G, S = G.S, V = G.views;

  /* ------------------------------------------------------------ liga/desliga */
  const OFF = 'lx-ui-off', FLAG = 'lx-ui-flag';
  const flag = () => {
    const u = window.__lx?.user;
    if (u?.app_metadata?.lunex_ui === 'simples') return true;
    try { return localStorage.getItem(FLAG) === (u?.id || u?.email || '-'); } catch { return false; }
  };
  G.isSimple = () => { if (!flag()) return false; try { return localStorage.getItem(OFF) !== '1'; } catch { return true; } };
  let asked = false;
  const fresh = async () => { // o app_metadata do token só atualiza no próximo login: pergunta ao servidor uma vez
    if (asked) return; asked = true;
    const sb = window.__lx?.sb; if (!sb || window.__lx?.mock) return;
    try { const { data } = await sb.auth.getUser(); const u = data?.user; if (!u) return;
      const key = u.id || u.email;
      if (u.app_metadata?.lunex_ui === 'simples') { localStorage.setItem(FLAG, key); if (!document.body.classList.contains('lx-simple')) G.render(); }
      else if (localStorage.getItem(FLAG)) { localStorage.removeItem(FLAG); G.render(); }
    } catch { /* sem rede: mantém como está */ }
  };
  G.act.uiMode = b => { try { localStorage.setItem(OFF, b.dataset.k === 'completo' ? '1' : '0'); } catch { /* */ } G.render(); };

  /* ------------------------------------------------------------ textos simples */
  const NM = { novo: 'Novos', agendada: 'Entrevista marcada', entrevistada: 'Esperando decisão', teste: 'Em teste', contratado: 'Contratados', free: 'Banco de free', descl: 'Não seguiram' };
  const N1 = { novo: 'Novo', agendada: 'Entrevista marcada', entrevistada: 'Esperando decisão', teste: 'Em teste', contratado: 'Contratado', free: 'Banco de free', descl: 'Não seguiu' };
  const TONE = { novo: 'amber', agendada: 'blue', entrevistada: 'violet', teste: 'orange', contratado: 'green', free: 'gold', descl: 'red' };
  const ORDER = ['novo', 'agendada', 'entrevistada', 'teste', 'contratado', 'free', 'descl'];
  const low = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
  const tc = s => String(s || '').toLowerCase().split(/(\s+|\/|\(|-)/).map((w, i) => (!w.trim() || (i && low.has(w))) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join('');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const P = {
    inbox: 'M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z',
    cal: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z',
    hour: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6zm10 14.5V20H8v-3.5l4-4 4 4zm-4-5l-4-4V4h8v3.5l-4 4z',
    flask: 'M19.8 18.4L14 10.67V6.5l1.35-1.69c.26-.33.03-.81-.39-.81H9.04c-.42 0-.65.48-.39.81L10 6.5v4.17L4.2 18.4c-.49.66-.02 1.6.8 1.6h14c.82 0 1.29-.94.8-1.6z',
    ok: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    alert: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
    work: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
    arrow: 'M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z',
    users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    party: 'M2 22l14-5-9-9-5 14zm10.35-5.82L5.3 18.7l2.52-7.05 4.53 4.53zM14.53 12.53l5.59-5.59c.49-.49 1.28-.49 1.77 0l.59.59 1.06-1.06-.59-.59c-1.07-1.07-2.82-1.07-3.89 0l-5.59 5.59 1.06 1.06zM10.06 6.88l-.59.59 1.06 1.06.59-.59c1.07-1.07 1.07-2.82 0-3.89l-.59-.59-1.06 1.07.59.59c.48.48.48 1.28 0 1.76z',
    swap: 'M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z',
  };
  const I = n => G.raw(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.arrow}"/></svg>`);
  const ini = n => String(n || '?').trim().split(/\s+/).filter(Boolean).map((w, i, a) => (i === 0 || i === a.length - 1) ? w[0] : '').join('').toUpperCase().slice(0, 2);
  const firstName = () => { const u = window.__lx?.user; const n = u?.user_metadata?.full_name || (u?.email || '').split('@')[0]; return tc(String(n).split(/[\s._]/)[0] || ''); };
  const dayStart = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
  const switcher = () => html`<p class="ls-mode"><button type="button" class="ls-link" data-act="uiMode" data-k="completo">${I('swap')} Ver no modo completo</button></p>`;

  /* ------------------------------------------------------------ INÍCIO */
  const PER = [[7, 'Semana'], [30, 'Mês'], [90, '3 meses']];
  const home = () => {
    const all = S.candidates, today = G.today(), N = G.st.dp || 30;
    const hr = new Date().getHours(), hello = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
    const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const nome = firstName();
    const cnt = k => all.filter(c => c.stage === k).length;
    const hoje = all.filter(c => c.stage === 'agendada' && c.schedule?.date === today).length;
    const atras = all.filter(c => c.stage === 'agendada' && c.schedule?.date && c.schedule.date < today).length;
    const pend = all.filter(c => G.pendOf ? G.pendOf(c) : false).length;
    const todo = [
      cnt('novo') && { n: cnt('novo'), t: cnt('novo') === 1 ? 'pessoa nova para avaliar' : 'pessoas novas para avaliar', b: 'Avaliar', h: '#triagem', i: 'inbox', k: 'amber' },
      (hoje + atras) && { n: hoje + atras, t: (hoje + atras === 1 ? 'entrevista ' : 'entrevistas ') + (atras ? 'hoje ou atrasada' + (hoje + atras === 1 ? '' : 's') : 'hoje'), b: 'Ver agenda', h: '#entrevistas', i: 'cal', k: 'blue' },
      cnt('entrevistada') && { n: cnt('entrevistada'), t: cnt('entrevistada') === 1 ? 'pessoa esperando sua resposta' : 'pessoas esperando sua resposta', b: 'Decidir', h: '#etapa-entrevistada', i: 'hour', k: 'violet' },
      cnt('teste') && { n: cnt('teste'), t: cnt('teste') === 1 ? 'pessoa em teste prático' : 'pessoas em teste prático', b: 'Acompanhar', h: '#etapa-teste', i: 'flask', k: 'orange' },
      pend && { n: pend, t: pend === 1 ? 'pessoa que não seguiu está sem motivo' : 'pessoas que não seguiram estão sem motivo', b: 'Informar', act: 'sxPend', i: 'alert', k: 'red' },
    ].filter(Boolean);

    const nx = all.filter(c => c.stage === 'agendada' && c.schedule?.date >= today).sort((a, b) => (a.schedule.date + (a.schedule.time || '')).localeCompare(b.schedule.date + (b.schedule.time || '')))[0];

    // período
    const t0 = dayStart(N - 1), inP = all.filter(c => c.createdAt >= t0);
    const reach = { agendada: c => !!c.scheduledAt || !!c.interviewedAt || ['agendada', 'entrevistada', 'teste', 'contratado'].includes(c.stage), entrevistada: c => !!c.interviewedAt || ['entrevistada', 'teste', 'contratado'].includes(c.stage), teste: c => !!c.trialStart || ['teste', 'contratado'].includes(c.stage) && c.decision?.type === 'teste', contratado: c => c.stage === 'contratado' };
    const chegaram = inP.length, entrev = inP.filter(reach.entrevistada).length, contrat = inP.filter(reach.contratado).length, sairam = inP.filter(c => c.stage === 'descl').length;
    const perName = N === 7 ? 'nesta semana' : N === 30 ? 'neste mês' : 'nos últimos 3 meses';
    const frase = chegaram
      ? html`${G.raw(perName.charAt(0).toUpperCase() + perName.slice(1))} chegaram <b>${plural(chegaram, 'candidato', 'candidatos')}</b>. ${entrev ? html`<b>${entrev}</b> ${entrev === 1 ? 'foi entrevistado' : 'foram entrevistados'}` : 'Ninguém foi entrevistado ainda'}${contrat ? html` e <b>${contrat}</b> ${contrat === 1 ? 'foi contratado' : 'foram contratados'}` : ''}.`
      : html`Nenhum candidato chegou ${perName}.`;
    const regra = entrev ? html`<p class="ls-tip">${I('ok')} A cada <b>10</b> pessoas entrevistadas, <b>${Math.round((contrat / entrev) * 10)}</b> foram contratadas.</p>` : '';

    // caminho (funil)
    const steps = [['Chegaram', chegaram, '#candidatos'], ['Entrevista marcada', inP.filter(reach.agendada).length, '#etapa-agendada'], ['Entrevistados', entrev, '#etapa-entrevistada'], ['Teste prático', inP.filter(reach.teste).length, '#etapa-teste'], ['Contratados', contrat, '#etapa-contratado']];
    const path = html`<ol class="ls-path">${steps.map(([l, v, h], i) => html`<li><a href="${h}"><span class="ls-pn">${i + 1}</span><span class="ls-pl">${l}</span><span class="ls-pb"><i style="width:${Math.max(pct(v, chegaram || 1), v ? 4 : 0)}%"></i></span><b>${v}</b></a></li>`)}</ol>`;

    // vagas
    const vmap = new Map();
    all.filter(c => !['contratado', 'descl'].includes(c.stage)).forEach(c => { const k = c.vacancy || 'Sem vaga'; vmap.set(k, (vmap.get(k) || 0) + 1); });
    const vrows = [...vmap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const vmax = Math.max(1, ...vrows.map(r => r[1]));

    // origem e motivos
    const src = new Map(); inP.forEach(c => { const k = c.source || 'Não informado'; src.set(k, (src.get(k) || 0) + 1); });
    const srows = [...src.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const mot = new Map(); inP.filter(c => c.stage === 'descl').forEach(c => { const k = (G.catOf ? G.catOf(c) : c.decision?.category) || 'Sem motivo'; mot.set(k, (mot.get(k) || 0) + 1); });
    const mrows = [...mot.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const bars = (rows, tot, tone) => { const mx = Math.max(1, ...rows.map(r => r[1])); return html`<ul class="ls-bars ${tone}">${rows.map(([k, v]) => html`<li><span>${tc(k)}</span><i><em style="width:${(v / mx) * 100}%"></em></i><b>${v}<small>${pct(v, tot)}%</small></b></li>`)}</ul>`; };

    if (!all.length) return html`<div class="ls">
      <header class="ls-hello"><div><p class="ls-day">${dia}</p><h1>${hello}${nome ? ', ' + nome : ''}!</h1><p class="ls-sub">Vamos começar? São só 3 passos.</p></div></header>
      <ol class="ls-start"><li><b>1</b><div><h3>Cadastre suas vagas</h3><p>Diga quais funções você está contratando.</p><a class="ls-btn" href="#config-vagas">Cadastrar vagas</a></div></li>
        <li><b>2</b><div><h3>Adicione candidatos</h3><p>Um por um ou importando uma lista.</p><button class="ls-btn" type="button" data-act="newCandidate">Novo candidato</button></div></li>
        <li><b>3</b><div><h3>Marque as entrevistas</h3><p>O sistema avisa o que fazer em cada etapa.</p></div></li></ol>${switcher()}</div>`;

    return html`<div class="ls">
      <header class="ls-hello"><div><p class="ls-day">${dia}</p><h1>${hello}${nome ? ', ' + nome : ''}!</h1>
        <p class="ls-sub">${todo.length ? html`Você tem <b>${plural(todo.length, 'coisa', 'coisas')}</b> para olhar hoje.` : 'Tudo em dia. Nada pendente por aqui.'}</p></div>
        <button class="ls-btn primary" type="button" data-act="newCandidate">${I('plus')} Novo candidato</button></header>

      ${todo.length ? html`<section class="ls-sec"><h2>Para fazer agora</h2><div class="ls-todo">${todo.map(t => html`<${G.raw(t.h ? 'a' : 'button')} class="ls-task ${t.k}" ${G.raw(t.h ? `href="${t.h}"` : `type="button" data-act="${t.act}"`)}><span class="ls-ti">${I(t.i)}</span><span class="ls-tt"><b>${t.n}</b><span>${t.t}</span></span><span class="ls-tb">${t.b} ${I('arrow')}</span></${G.raw(t.h ? 'a' : 'button')}>`)}</div></section>`
        : html`<section class="ls-ok">${I('party')}<div><b>Tudo em dia!</b><span>Nenhuma pendência. Quando chegar candidato novo, ele aparece aqui.</span></div></section>`}

      ${nx ? html`<section class="ls-next"><div class="ls-nd"><small>${nx.schedule.date === today ? 'Hoje' : G.fmtDate(nx.schedule.date)}</small><b>${nx.schedule.time || '--:--'}</b></div><div class="ls-nb"><small>Próxima entrevista</small><b>${tc(nx.name)}</b><span>${tc(nx.vacancy || 'Sem vaga')}</span></div><a class="ls-btn" href="#entrevista-${nx.id}">Entrevistar</a></section>` : ''}

      <section class="ls-sec"><div class="ls-sh"><h2>Resumo</h2><div class="ls-seg" role="group" aria-label="Período">${PER.map(([n, t]) => html`<button type="button" data-act="period" data-n="${n}" aria-pressed="${N === n}">${t}</button>`)}</div></div>
        <div class="ls-card"><p class="ls-frase">${frase}</p>
          <div class="ls-nums"><a href="#candidatos" class="blue"><b>${chegaram}</b><span>chegaram</span></a><a href="#etapa-entrevistada" class="violet"><b>${entrev}</b><span>entrevistados</span></a><a href="#etapa-contratado" class="green"><b>${contrat}</b><span>contratados</span></a><a href="#etapa-descl" class="red"><b>${sairam}</b><span>não seguiram</span></a></div>${regra}</div></section>

      <div class="ls-two">
        <section class="ls-sec"><h2>Caminho do candidato</h2><div class="ls-card"><p class="ls-help">Cada número mostra quantos chegaram até aquela etapa ${perName}.</p>${path}</div></section>
        <section class="ls-sec"><h2>Vagas em andamento</h2><div class="ls-card">${vrows.length ? html`<ul class="ls-vagas">${vrows.map(([k, v]) => html`<li><span class="ls-vi">${I('work')}</span><span class="ls-vn">${tc(k)}</span><i><em style="width:${(v / vmax) * 100}%"></em></i><b>${plural(v, 'pessoa', 'pessoas')}</b></li>`)}</ul>` : html`<p class="ls-help">Nenhum candidato em andamento.</p>`}</div></section>
      </div>
      <div class="ls-two">
        <section class="ls-sec"><h2>De onde vêm</h2><div class="ls-card">${srows.length ? html`<p class="ls-help">A maioria veio de <b>${tc(srows[0][0])}</b> (${pct(srows[0][1], chegaram)}%).</p>${bars(srows, chegaram, 'blue')}` : html`<p class="ls-help">Sem candidatos ${perName}.</p>`}</div></section>
        <section class="ls-sec"><h2>Por que não seguiram</h2><div class="ls-card">${mrows.length ? html`<p class="ls-help">O motivo mais comum foi <b>${tc(mrows[0][0])}</b>.</p>${bars(mrows, sairam, 'red')}` : html`<p class="ls-help">Ninguém saiu do processo ${perName}.</p>`}</div></section>
      </div>
      ${switcher()}</div>`;
  };

  /* ------------------------------------------------------------ CANDIDATOS */
  const st = { q: '', vac: '', lim: 40 };
  const list = k => {
    const pool = S.candidates.filter(c => k === 'todos' || c.stage === k);
    const q = st.q.toLowerCase().replace(/\D/g, '') ? st.q.replace(/\D/g, '') : '';
    const t = st.q.trim().toLowerCase();
    const seen = new Set();
    return pool.filter(c => (!st.vac || c.vacancy === st.vac) && (!t || (c.name || '').toLowerCase().includes(t) || (c.vacancy || '').toLowerCase().includes(t) || (q && ((c.cpf || '').includes(q) || (c.phone || '').replace(/\D/g, '').includes(q)))))
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter(c => { const x = G.cpfKey ? G.cpfKey(c) : ''; if (!x) return true; if (seen.has(x)) return false; seen.add(x); return true; });
  };
  const when = c => {
    const today = G.today();
    if (c.stage === 'agendada' && c.schedule?.date) return (c.schedule.date === today ? 'Entrevista hoje' : c.schedule.date < today ? 'Entrevista atrasada · ' + G.fmtDate(c.schedule.date) : 'Entrevista ' + G.fmtDate(c.schedule.date)) + (c.schedule.time ? ' às ' + c.schedule.time : '');
    if (c.stage === 'descl') { const m = G.catOf ? G.catOf(c) : c.decision?.category; return m === 'MOTIVO PENDENTE' ? 'Falta informar o motivo' : tc(m || ''); }
    const d = Math.round((Date.now() - c.createdAt) / 864e5);
    return d <= 0 ? 'Chegou hoje' : d === 1 ? 'Chegou ontem' : `Chegou há ${d} dias`;
  };
  const row = c => {
    const p = G.primary(c), pend = G.pendOf ? G.pendOf(c) : false;
    const btn = c.stage === 'novo' ? html`<button class="ls-btn sm primary" type="button" data-act="schedule" data-id="${c.id}">Marcar entrevista</button>`
      : c.stage === 'descl' ? html`<button class="ls-btn sm${pend ? ' primary' : ''}" type="button" data-act="discard" data-id="${c.id}">${pend ? 'Informar motivo' : 'Ver motivo'}</button>`
      : p.href ? html`<a class="ls-btn sm primary" href="${p.href}">${p.label}</a>` : html`<button class="ls-btn sm primary" type="button" data-act="${p.act}" data-id="${p.id}">${p.label}</button>`;
    return html`<li class="ls-row ${TONE[c.stage] || ''}${pend ? ' pend' : ''}">
      <a class="ls-ra" href="#candidato-${c.id}"><span class="ls-av">${ini(c.name)}</span>
        <span class="ls-rt"><b>${tc(c.name)}</b><span>${tc(c.vacancy || 'Sem vaga')}</span><small><em class="ls-pill ${TONE[c.stage] || ''}">${pend ? 'Sem motivo' : N1[c.stage] || c.stage}</em> ${when(c)}</small></span></a>
      ${G.appsBadge ? G.appsBadge(c) : ''}
      <span class="ls-ract">${c.phone ? html`<a class="ls-ico" title="Chamar no WhatsApp" aria-label="Chamar no WhatsApp" target="_blank" rel="noopener" href="${G.waLink(c.phone)}">${I('phone')}</a>` : ''}${btn}</span></li>`;
  };
  const cands = k => {
    const L = list(k), vacs = [...new Set(S.candidates.map(c => c.vacancy).filter(Boolean))].sort();
    const n = s => S.candidates.filter(c => s === 'todos' || c.stage === s).length;
    const help = { todos: 'Todas as pessoas que se candidataram.', novo: 'Chegaram agora. Avalie e marque a entrevista ou dispense.', agendada: 'Já têm dia e hora para a entrevista.', entrevistada: 'Já foram entrevistadas. Falta você decidir.', teste: 'Estão fazendo o teste prático.', contratado: 'Aprovados e contratados.', free: 'Disponíveis para trabalhar como extra.', descl: 'Não seguiram no processo.' }[k];
    return html`<div class="ls">
      <header class="ls-hello slim"><div><h1>${k === 'todos' ? 'Candidatos' : NM[k]}</h1><p class="ls-sub">${help}</p></div>
        <button class="ls-btn primary" type="button" data-act="newCandidate">${I('plus')} Novo</button></header>
      <nav class="ls-chips" aria-label="Filtrar por situação">
        <a href="#candidatos" ${G.raw(k === 'todos' ? 'aria-current="page"' : '')}>Todos <b>${n('todos')}</b></a>
        ${ORDER.map(s => html`<a class="${TONE[s]}" href="#etapa-${s}" ${G.raw(k === s ? 'aria-current="page"' : '')}>${NM[s]} <b>${n(s)}</b></a>`)}
      </nav>
      <div class="ls-find"><label class="ls-search">${I('search')}<input id="ls-q" type="search" data-keep placeholder="Buscar por nome, telefone ou CPF" value="${st.q}"></label>
        <select id="ls-vac" class="ls-sel" data-keep aria-label="Vaga"><option value="">Todas as vagas</option>${vacs.map(v => html`<option value="${v}" ${G.raw(st.vac === v ? 'selected' : '')}>${tc(v)}</option>`)}</select></div>
      ${k === 'novo' && L.length ? html`<a class="ls-one" href="#triagem">${I('inbox')}<span><b>Avaliar um por vez</b><small>Mais fácil: o sistema mostra um candidato de cada vez.</small></span>${I('arrow')}</a>` : ''}
      ${L.length ? html`<ul class="ls-list">${L.slice(0, st.lim).map(row)}</ul>${L.length > st.lim ? html`<p class="ls-more"><button class="ls-btn" type="button" data-act="lsMore">Mostrar mais</button></p>` : ''}`
        : html`<div class="ls-empty">${I('users')}<b>Ninguém por aqui</b><span>${st.q || st.vac ? 'Tente outra busca ou escolha "Todas as vagas".' : 'Quando houver candidatos nesta situação, eles aparecem aqui.'}</span></div>`}
      ${switcher()}</div>`;
  };
  const bindC = () => {
    let tq; const q = document.getElementById('ls-q'), v = document.getElementById('ls-vac');
    q?.addEventListener('input', e => { clearTimeout(tq); const val = e.target.value; tq = setTimeout(() => { st.q = val; st.lim = 40; G.render(); }, 250); });
    v?.addEventListener('change', e => { st.vac = e.target.value; st.lim = 40; G.render(); });
  };
  G.act.lsMore = () => { st.lim += 40; G.render(); };

  /* ------------------------------------------------------------ troca das telas */
  const wrap = (view, simple, after) => { if (!view) return; const r0 = view.render, a0 = view.after; view.render = r => G.isSimple() ? simple(r) : r0(r); view.after = (r, same) => G.isSimple() ? after?.(r, same) : a0?.(r, same); };
  wrap(V.dashboard, home);
  wrap(V.candidatos, () => cands('todos'), bindC);
  wrap(V.etapa, r => cands(r.k), bindC);

  /* ------------------------------------------------------------ menu mais simples */
  const RN = { dashboard: 'Início', entrevistas: 'Agenda', importar: 'Importar lista', 'config-vagas': 'Vagas' };
  const shell = on => {
    document.body.classList.toggle('lx-simple', on);
    document.querySelectorAll('.lx-side .lx-item[data-r]').forEach(a => { const sp = a.querySelector('span'); if (!sp) return; if (!sp.dataset.orig) sp.dataset.orig = sp.textContent; sp.textContent = on && RN[a.dataset.r] ? RN[a.dataset.r] : sp.dataset.orig; });
    const cfg = document.querySelector('.lx-side .lx-grp[data-g="cfg"] .lx-gl'); if (cfg) { if (!cfg.dataset.orig) cfg.dataset.orig = cfg.textContent; cfg.textContent = on ? 'Ajustes' : cfg.dataset.orig; }
    // botão para voltar ao modo simples, só para quem tem acesso a ele
    let back = document.getElementById('ls-back');
    const canSimple = flag(), offNow = canSimple && !on;
    if (offNow && !back) { back = document.createElement('button'); back.id = 'ls-back'; back.type = 'button'; back.className = 'ls-backbtn'; back.dataset.act = 'uiMode'; back.dataset.k = 'simples'; back.textContent = 'Voltar ao modo simples'; document.body.appendChild(back); }
    if (back) back.hidden = !offNow;
  };
  const render0 = G.render;
  G.render = () => { const on = G.isSimple(); shell(on); render0(); fresh();
    if (on && G.route().name === 'dashboard') for (const id of ['lx-mtitle', 'lx-page']) { const n = document.getElementById(id); if (n) n.textContent = 'Início'; } };
})();
