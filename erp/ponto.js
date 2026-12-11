/* Ponto: espelho mensal por colaborador (4 marcações/dia), apuração de horas extras, atrasos, faltas e saldo. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S, C = window.LXCalc;
  const WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const MES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
  const TIPOS = [['', 'NORMAL'], ['falta', 'FALTA'], ['atestado', 'ATESTADO'], ['folga', 'FOLGA'], ['ferias', 'FÉRIAS']];
  G.MES = MES; G.TIPOS_PONTO = TIPOS;
  G.st.pm = G.keep('pm') || G.today().slice(0, 7);
  G.monthLabel = ym => MES[+ym.slice(5) - 1] + ' DE ' + ym.slice(0, 4);
  G.monthShift = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  G.monthNav = (key, ym, act) => html`<div class="mnav"><button class="x-btn ghost sm" type="button" data-act="${act}" data-n="-1" aria-label="Mês anterior">${ico('back')}</button><b>${G.monthLabel(ym)}</b><button class="x-btn ghost sm" type="button" data-act="${act}" data-n="1" aria-label="Próximo mês"><span style="display:inline-block;transform:scaleX(-1)">${ico('back')}</span></button></div>`;
  G.act.pmShift = b => { G.st.pm = G.monthShift(G.st.pm, +b.dataset.n); G.keep('pm', G.st.pm); G.render(); };
  G.staffActive = () => S.staff.filter(p => p.status !== 'AFASTADO' || true).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  G.pontoDoc = (staffId, ym) => S.ponto.find(p => p.id === staffId + '_' + ym) || { id: staffId + '_' + ym, staffId, mes: ym, dias: {} };
  const jorn = p => p.jornada && p.jornada.ent ? `${p.jornada.ent}–${p.jornada.sai}` : '';
  const hm = n => n ? C.hhmm(n) : '—';
  G.csv = rows => '﻿' + rows.map(r => r.map(c => { const s = String(c ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');

  /* ---------------------------------------------------------- contrato (jornada + folha) */
  G.openContrato = p => {
    const j = p.jornada || { ent: '08:00', sai: '17:00', intervalo: 60 };
    G.modal(html`<div class="dh"><h2>Contrato e jornada</h2><p class="muted small">${p.name}</p></div><div class="db form">
      <div class="grid2"><label class="lb"><span>Salário base (R$)</span><input class="input" id="ct-sal" inputmode="decimal" value="${p.salario ? String(p.salario).replace('.', ',') : ''}" placeholder="0,00"></label>
        <label class="lb"><span>Admissão</span><input class="input" id="ct-adm" type="date" value="${p.admissao || ''}"></label></div>
      <div class="grid2"><label class="lb"><span>Entrada</span><input class="input" id="ct-ent" type="time" value="${j.ent}"></label><label class="lb"><span>Saída</span><input class="input" id="ct-sai" type="time" value="${j.sai}"></label></div>
      <div class="grid2"><label class="lb"><span>Intervalo (min)</span><input class="input" id="ct-int" inputmode="numeric" value="${j.intervalo ?? 60}"></label>
        <label class="lb"><span>Horas por semana</span><input class="input" id="ct-hs" inputmode="numeric" value="${p.horasSemana || 44}"></label></div>
      <div class="grid2"><label class="lb"><span>Dependentes (IRRF)</span><input class="input" id="ct-dep" inputmode="numeric" value="${p.dependentes || 0}"></label>
        <label class="lb"><span>Custo mensal do VT (R$)</span><input class="input" id="ct-vtm" inputmode="decimal" value="${p.vtMensal ? String(p.vtMensal).replace('.', ',') : ''}" placeholder="OPCIONAL"></label></div>
      <label class="opt-row"><input type="checkbox" id="ct-vt" ${p.vt ? 'checked' : ''}><span>Recebe vale-transporte (desconto de até 6%)</span></label>
      <label class="opt-row"><input type="checkbox" id="ct-bh" ${p.bancoHoras ? 'checked' : ''}><span>Banco de horas (extras não são pagas na folha, viram saldo)</span></label>
      <p class="muted small">Os dias de trabalho são os definidos na Equipe. Valores calculados são estimativas: confira com o contador.</p></div>
      <div class="df"><button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn primary" data-act="contratoSave" data-id="${p.id}" type="button">Salvar</button></div>`);
  };
  const num = v => { const n = parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  G.act.contratoSave = async b => {
    const d = b.closest('dialog'), p = S.staff.find(x => x.id === b.dataset.id); if (!p) return;
    const q = s => d.querySelector(s), o = { ...p, salario: num(q('#ct-sal').value), admissao: q('#ct-adm').value, horasSemana: +q('#ct-hs').value || 44, dependentes: +q('#ct-dep').value || 0, vtMensal: num(q('#ct-vtm').value), vt: q('#ct-vt').checked, bancoHoras: q('#ct-bh').checked,
      jornada: { ent: q('#ct-ent').value, sai: q('#ct-sai').value, intervalo: +q('#ct-int').value || 0 } };
    b.disabled = true; const ok = await G.run(() => G.store.set('staff', o), 'Contrato salvo.'); if (ok) { Object.assign(p, o); d.close(); G.cur = null; G.render(); } else b.disabled = false;
  };
  G.act.contratoOpen = b => G.openContrato(S.staff.find(x => x.id === b.dataset.id));

  /* ---------------------------------------------------------- lista do mês */
  G.views.ponto = {
    render() {
      const ym = G.st.pm, hoje = G.today(), q = G.norm(G.st.pq || '');
      const rows = G.staffActive().filter(p => !q || G.norm(p.name).includes(q)).map(p => ({ p, a: C.apurar(p, G.pontoDoc(p.id, ym), ym, hoje), n: Object.values(G.pontoDoc(p.id, ym).dias).filter(x => x.e1 || x.tipo).length }));
      const tot = rows.reduce((t, r) => ({ he: t.he + r.a.he50 + r.a.he100, at: t.at + r.a.atraso, fa: t.fa + r.a.faltas }), { he: 0, at: 0, fa: 0 });
      return html`<div class="head"><div><h1>Ponto</h1><p>Controle de jornada por colaborador, com horas extras, atrasos e faltas</p></div><div class="actions">${G.monthNav('pm', ym, 'pmShift')}</div></div>
        <div class="kpis k4"><div class="kpi"><span>COLABORADORES</span><b>${rows.length}</b></div><div class="kpi"><span>HORAS EXTRAS</span><b>${hm(tot.he)}</b></div><div class="kpi"><span>ATRASOS</span><b>${hm(tot.at)}</b></div><div class="kpi"><span>FALTAS</span><b>${tot.fa}</b></div></div>
        <div class="toolbar"><input class="input inline" id="pt-q" type="search" placeholder="BUSCAR COLABORADOR" value="${G.st.pq || ''}"></div>
        <section class="card"><div class="list pt-list">
          <div class="item header"><div class="cell">COLABORADOR</div><div class="cell">JORNADA</div><div class="cell">DIAS</div><div class="cell">TRABALHADO</div><div class="cell">EXTRAS</div><div class="cell">ATRASOS</div><div class="cell">FALTAS</div><div class="cell">SALDO</div></div>
          ${rows.length ? rows.map(({ p, a, n }) => html`<a class="item pt-row" href="#ponto-${p.id}"><div class="cell"><strong>${p.name}</strong><div class="muted small">${(S.funcoes.find(f => f.id === p.funcao) || {}).nome || 'SEM FUNÇÃO'}</div></div>
            <div class="cell" data-l="JORNADA">${jorn(p) ? html`${jorn(p)}` : html`<span class="chip warn">DEFINIR</span>`}</div><div class="cell" data-l="DIAS">${n}</div><div class="cell" data-l="TRABALHADO">${hm(a.trabalhado)}</div>
            <div class="cell" data-l="EXTRAS">${hm(a.he50 + a.he100)}</div><div class="cell" data-l="ATRASOS">${hm(a.atraso)}</div><div class="cell" data-l="FALTAS">${a.faltas || '—'}</div><div class="cell" data-l="SALDO"><b class="${a.saldo < 0 ? 'neg' : a.saldo > 0 ? 'pos' : ''}">${a.saldo ? C.hhmm(a.saldo) : '—'}</b></div></a>`)
            : html`<div class="empty"><h2>Nenhum colaborador</h2><p>Cadastre colaboradores em Equipe para controlar o ponto.</p><a class="x-btn primary" href="#equipe">Ir para Equipe</a></div>`}
        </div></section>`;
    },
    after() { const i = document.getElementById('pt-q'); i?.addEventListener('input', e => { G.st.pq = e.target.value; clearTimeout(G._pq); G._pq = setTimeout(() => { G.render(); const n = document.getElementById('pt-q'); n?.focus(); n?.setSelectionRange(n.value.length, n.value.length); }, 200); }); },
  };

  /* ---------------------------------------------------------- espelho do colaborador */
  const dayRow = (l, rg) => {
    const f = (k, ph) => html`<input class="input tm" type="time" data-d="${l.d}" data-f="${k}" value="${rg[k] || ''}" aria-label="${ph}" ${rg.tipo && rg.tipo !== 'atestado' ? 'disabled' : ''}>`;
    return html`<div class="pd ${l.w === 0 || l.feriado ? 'off' : ''} ${!l.escalado && !l.feriado && l.w !== 0 ? 'folga' : ''}" data-row="${l.d}">
      <div class="pd-day"><b>${l.d.slice(8)}</b><span>${WD[l.w]}</span>${l.feriado ? html`<em class="chip">${l.feriado}</em>` : ''}</div>
      <div class="pd-in">${f('e1', 'Entrada')}${f('s1', 'Saída para o intervalo')}${f('e2', 'Volta do intervalo')}${f('s2', 'Saída')}</div>
      <select class="input" data-d="${l.d}" data-f="tipo" aria-label="Tipo do dia">${TIPOS.map(([v, t]) => html`<option value="${v}" ${v === (rg.tipo || '') ? 'selected' : ''}>${t}</option>`)}</select>
      <div class="pd-calc" data-calc="${l.d}"></div></div>`;
  };
  const calcText = l => l.tipo === 'falta' ? html`<span class="chip bad">FALTA</span>` : l.w1 == null ? (l.vazio ? html`<span class="chip warn">SEM MARCAÇÃO</span>` : html``) : html`<b>${C.hhmm(l.w1)}</b> <small class="${l.saldo < 0 ? 'neg' : l.saldo > 0 ? 'pos' : ''}">${l.saldo ? (l.saldo > 0 ? '+' : '') + C.hhmm(l.saldo) : 'OK'}</small>`;
  G.views.espelho = {
    render(r) {
      const p = S.staff.find(x => x.id === r.id); if (!p) return html`<div class="card"><div class="empty"><h2>Colaborador não encontrado</h2><a class="x-btn primary" href="#ponto">Voltar</a></div></div>`;
      const ym = G.st.pm, reg = G.pontoDoc(p.id, ym), a = C.apurar(p, reg, ym, G.today());
      return html`<div class="head"><div><a class="back" href="#ponto">${ico('back')} Ponto</a><h1>${p.name}</h1><p>${jorn(p) ? 'Jornada ' + jorn(p) + ' · intervalo ' + (p.jornada.intervalo || 0) + ' min' : 'Defina a jornada para calcular extras e atrasos'}</p></div>
        <div class="actions">${G.monthNav('pm', ym, 'pmShift')}<button class="x-btn" type="button" data-act="contratoOpen" data-id="${p.id}">${ico('cog')} Jornada e contrato</button></div></div>
        <div class="kpis k5" id="pt-kpi"></div>
        <section class="card"><header><div><h2>Espelho de ponto</h2><p class="how">Preencha entrada, saída para intervalo, volta e saída. Salva sozinho. Tolerância de ${C.TAB.tolerancia} min por dia.</p></div><div class="right row"><button class="x-btn sm" type="button" data-act="ptFill" data-id="${p.id}">Preencher jornada padrão</button><button class="x-btn sm" type="button" data-act="ptCsv" data-id="${p.id}">${ico('upload')} Exportar CSV</button><span class="chip" id="pt-save">SALVO</span></div></header>
          <div class="body pd-wrap">${a.linhas.map(l => dayRow(l, reg.dias[l.d] || {}))}</div></section>`;
    },
    after(r) {
      G.hold = true; const p = S.staff.find(x => x.id === r.id); if (!p) return;
      const ym = G.st.pm; let reg = JSON.parse(JSON.stringify(G.pontoDoc(p.id, ym))), tm;
      const paint = () => {
        const a = C.apurar(p, reg, ym, G.today()); a.linhas.forEach(l => { const el = document.querySelector(`[data-calc="${l.d}"]`); if (el) el.innerHTML = calcText(l).s ?? ''; const row = document.querySelector(`[data-row="${l.d}"]`); row?.classList.toggle('miss', !!l.vazio); });
        const k = document.getElementById('pt-kpi'); if (k) k.innerHTML = html`<div class="kpi"><span>ESPERADO</span><b>${hm(a.esperado)}</b></div><div class="kpi"><span>TRABALHADO</span><b>${hm(a.trabalhado)}</b></div><div class="kpi"><span>EXTRAS</span><b>${hm(a.he50 + a.he100)}</b></div><div class="kpi"><span>ATRASOS</span><b>${hm(a.atraso)}</b></div><div class="kpi"><span>FALTAS</span><b>${a.faltas || '—'}</b></div>`.s;
      };
      G._ptReg = () => reg; G._ptPaint = paint; G._ptSet = nr => { reg = nr; };
      const save = () => { const s = document.getElementById('pt-save'); if (s) s.textContent = 'SALVANDO…'; clearTimeout(tm); tm = setTimeout(async () => { const ok = await G.run(() => G.store.set('ponto', { ...reg, staffId: p.id, mes: ym })); const s2 = document.getElementById('pt-save'); if (s2) s2.textContent = ok ? 'SALVO' : 'ERRO AO SALVAR'; }, 500); };
      G._ptSave = save;
      document.querySelector('.pd-wrap')?.addEventListener('input', e => {
        const t = e.target, d = t.dataset.d, f = t.dataset.f; if (!d || !f) return; const rg = (reg.dias[d] ||= {}); if (t.value) rg[f] = t.value; else delete rg[f];
        if (f === 'tipo') { const row = t.closest('.pd'); row.querySelectorAll('.tm').forEach(i => { i.disabled = !!t.value && t.value !== 'atestado'; }); }
        if (!Object.keys(rg).length) delete reg.dias[d]; paint(); save();
      });
      paint();
    },
    leave() { G.hold = false; },
  };
  G.act.ptFill = b => {
    const p = S.staff.find(x => x.id === b.dataset.id), j = p.jornada; if (!j?.ent) { G.toast('Defina a jornada do colaborador primeiro.', true); return G.openContrato(p); }
    const reg = G._ptReg(), hoje = G.today(), ap = C.apurar(p, reg, G.st.pm, hoje), meio = (C.mins(j.ent) + (C.jornadaMin(j) + (+j.intervalo || 0)) / 2); let n = 0;
    ap.linhas.forEach(l => { if (!l.escalado || l.d > hoje || reg.dias[l.d]) return; const e = C.mins(j.ent), s = C.mins(j.sai), h = x => C.hhmm(x % 1440);
      reg.dias[l.d] = j.intervalo ? { e1: j.ent, s1: h(e + Math.floor((s - e - j.intervalo) / 2)), e2: h(e + Math.floor((s - e - j.intervalo) / 2) + +j.intervalo), s2: j.sai } : { e1: j.ent, s2: j.sai }; n++; });
    G._ptSet(reg); { const i = S.ponto.findIndex(x => x.id === reg.id); if (i >= 0) S.ponto[i] = reg; else S.ponto.push(reg); } G.cur = null; G.hold = false; G.render(); G._ptSave?.(); G.toast(n ? `${n} dias preenchidos.` : 'Nada para preencher.');
  };
  G.act.ptCsv = b => {
    const p = S.staff.find(x => x.id === b.dataset.id), reg = G._ptReg(), a = C.apurar(p, reg, G.st.pm, G.today());
    const rows = [['DATA', 'DIA', 'TIPO', 'ENTRADA', 'SAÍDA INT.', 'VOLTA INT.', 'SAÍDA', 'TRABALHADO', 'SALDO']].concat(a.linhas.map(l => { const r = reg.dias[l.d] || {}; return [G.fmtDateFull(l.d), WD[l.w] + (l.feriado ? ' · ' + l.feriado : ''), r.tipo || '', r.e1 || '', r.s1 || '', r.e2 || '', r.s2 || '', l.w1 == null ? '' : C.hhmm(l.w1), l.saldo ? C.hhmm(l.saldo) : '']; }));
    rows.push([], ['TOTAL ESPERADO', C.hhmm(a.esperado)], ['TOTAL TRABALHADO', C.hhmm(a.trabalhado)], ['EXTRAS', C.hhmm(a.he50 + a.he100)], ['ATRASOS', C.hhmm(a.atraso)], ['FALTAS', a.faltas]);
    G.saveFile(`ponto-${p.name.toLowerCase().replace(/\s+/g, '-')}-${G.st.pm}.csv`, new Blob([G.csv(rows)], { type: 'text/csv;charset=utf-8' }));
  };
})();
