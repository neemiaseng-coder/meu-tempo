/* Agenda de entrevistas: semana, lista do dia e início da entrevista. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S;
  const WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const monday = d => { const x = G.parseDate(d), k = (x.getDay() + 6) % 7; return G.addDays(d, -k); };
  G.st.ag = null;

  G.views.entrevistas = {
    render() {
      const today = G.today(), sel = G.st.ag || today, mon = monday(sel);
      const all = S.candidates;
      const sched = all.filter(c => c.stage === 'agendada' && c.schedule);
      const week = Array.from({ length: 7 }, (_, i) => G.addDays(mon, i));
      const cnt = d => sched.filter(c => c.schedule.date === d).length;
      const day = sched.filter(c => c.schedule.date === sel).sort((a, b) => a.schedule.time.localeCompare(b.schedule.time));
      const late = sched.filter(c => c.schedule.date < today).sort((a, b) => (a.schedule.date + a.schedule.time).localeCompare(b.schedule.date + b.schedule.time));
      const done = all.filter(c => c.interviewedAt && new Date(c.interviewedAt).toISOString().slice(0, 10) === sel && c.stage !== 'agendada');
      const decidir = all.filter(c => c.stage === 'entrevistada').sort((a, b) => b.updatedAt - a.updatedAt);
      const waiting = all.filter(c => c.stage === 'novo').length;
      const row = (c, showDate) => html`<div class="ag-row"><div class="ag-time">${showDate ? html`<small>${G.fmtDate(c.schedule.date)}</small>` : ''}${c.schedule.time}</div>
        <div class="ag-who"><a href="#candidato-${c.id}"><strong>${c.name}</strong></a><div class="muted small">${c.vacancy || 'SEM VAGA'}${c.schedule.place ? ' · ' + c.schedule.place : ''}${c.schedule.by ? ' · COM ' + c.schedule.by : ''}</div></div>
        <div class="ag-act">${c.phone ? html`<a class="x-btn ghost sm" target="_blank" rel="noopener" href="${G.waLink(c.phone, G.waText(c, c.schedule))}" title="Lembrar no WhatsApp">${ico('phone')}</a>` : ''}<button class="x-btn ghost sm" type="button" data-act="schedule" data-id="${c.id}">Reagendar</button><a class="x-btn primary sm" href="#entrevista-${c.id}">Iniciar entrevista</a></div></div>`;
      const mm = G.parseDate(sel).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      return html`<div class="head"><div><h1>Agenda</h1><p>Entrevistas e compromissos agendados</p></div><div class="actions"><button class="x-btn primary" type="button" data-act="pickSchedule">${ico('plus')} Agendar entrevista</button></div></div>
        ${late.length ? html`<section class="card" style="margin-bottom:16px;border-color:var(--x-danger)"><header><h2 style="color:var(--x-danger)">Atrasadas</h2><span class="chip danger">${late.length}</span></header><div class="ag-list">${late.map(c => row(c, true))}</div></section>` : ''}
        <section class="card"><header><h2 style="text-transform:uppercase">${mm}</h2><span class="right row"><button class="x-btn ghost sm" type="button" data-act="agWeek" data-d="-7" aria-label="Semana anterior">‹</button><button class="x-btn sm" type="button" data-act="agToday">Hoje</button><button class="x-btn ghost sm" type="button" data-act="agWeek" data-d="7" aria-label="Próxima semana">›</button></span></header>
          <div class="body"><div class="weekstrip">${week.map(d => html`<button type="button" data-act="agDay" data-d="${d}" aria-pressed="${d === sel}" class="${d === today ? 'today' : ''}"><span>${WD[G.parseDate(d).getDay()]}</span><b>${d.slice(8)}</b><em class="${cnt(d) ? 'on' : ''}">${cnt(d) || ''}</em></button>`)}</div>
          <h3 class="daytitle">${G.dayLabel(sel)}</h3>
          ${day.length ? html`<div class="ag-list">${day.map(c => row(c))}</div>` : html`<div class="empty small"><p>Nenhuma entrevista neste dia.</p><button class="x-btn sm" type="button" data-act="pickSchedule">${ico('plus')} Agendar</button>${waiting ? '' : ''}</div>`}
          ${done.length ? html`<h3 class="daytitle">Realizadas neste dia</h3><div class="ag-list">${done.map(c => html`<div class="ag-row"><div class="ag-time">${c.schedule?.time || ''}</div><div class="ag-who"><a href="#candidato-${c.id}"><strong>${c.name}</strong></a><div class="muted small">${c.vacancy || ''}</div></div><div class="ag-act">${G.chip(c)}</div></div>`)}</div>` : ''}</div></section>
        ${decidir.length ? html`<section class="card" style="margin-top:16px"><header><h2>Aguardando decisão</h2><span class="chip warn">${decidir.length}</span></header><div class="ag-list">${decidir.map(c => html`<div class="ag-row"><div class="ag-who"><a href="#candidato-${c.id}"><strong>${c.name}</strong></a><div class="muted small">${c.vacancy || ''}</div></div><div class="ag-act"><a class="x-btn primary sm" href="#entrevista-${c.id}">Decidir</a></div></div>`)}</div></section>` : ''}
        ${waiting ? html`<p class="muted small" style="margin-top:14px">${waiting} candidato${waiting > 1 ? 's' : ''} na triagem aguardando agendamento. <a href="#triagem">Ver triagem</a></p>` : ''}`;
    },
  };
  G.act.agDay = btn => { G.st.ag = btn.dataset.d; G.render(); };
  G.act.agToday = () => { G.st.ag = G.today(); G.render(); };
  G.act.agWeek = btn => { G.st.ag = G.addDays(G.st.ag || G.today(), +btn.dataset.d); G.render(); };
  G.act.pickSchedule = () => {
    const list = S.candidates.filter(c => c.stage === 'novo').sort((a, b) => a.createdAt - b.createdAt);
    G.st.schedDate = G.st.ag || G.today();
    if (!list.length) { G.modal(html`<div class="dh"><h2>Agendar entrevista</h2></div><div class="db"><p>Não há candidatos na triagem. Cadastre um candidato para agendar.</p></div><div class="df"><button class="x-btn ghost" data-act="close" type="button">Fechar</button><button class="x-btn primary" data-act="closeNew" type="button">Novo candidato</button></div>`); return; }
    G.modal(html`<div class="dh"><h2>Agendar entrevista</h2><p class="muted">Escolha quem vai ser entrevistado.</p></div><div class="db form">
      <label class="lb"><span class="req">Candidato</span><select class="input" id="pk-c">${list.map(c => html`<option value="${c.id}">${c.name} · ${c.vacancy || 'SEM VAGA'}</option>`)}</select></label></div>
      <div class="df"><button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn primary" data-act="pickGo" type="button">Continuar</button></div>`);
  };
  G.act.pickGo = btn => { const d = btn.closest('dialog'), id = d.querySelector('#pk-c').value; d.close(); G.openSchedule(id); };
  G.act.closeNew = () => { G.close(); G.openCandidate(); };
  G.afterSchedule = id => { const c = G.byId(id); };
})();
