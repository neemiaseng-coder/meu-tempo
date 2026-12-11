/* Folha de pagamento: holerite por colaborador (proventos, descontos, INSS, IRRF, FGTS), lançamentos manuais e fechamento do mês. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S, C = window.LXCalc;
  const brl = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  G.brl = brl;
  const doc = ym => S.folha.find(f => f.id === ym) || { id: ym, mes: ym, status: 'aberta', lanc: {}, snap: {} };
  const calc = (p, ym, d) => d.status === 'fechada' && d.snap?.[p.id] ? d.snap[p.id] : C.holerite(p, G.pontoDoc(p.id, ym), ym, d.lanc?.[p.id] || [], { hoje: G.today() });
  const list = () => S.staff.filter(p => p.status !== 'AFASTADO' || true).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  G.views.folha = {
    render() {
      const ym = G.st.pm, d = doc(ym), fechada = d.status === 'fechada';
      const rows = list().map(p => ({ p, h: p.salario || d.snap?.[p.id] ? calc(p, ym, d) : null }));
      const ok = rows.filter(r => r.h), T = ok.reduce((t, r) => ({ b: t.b + r.h.bruto, d: t.d + r.h.descontos, l: t.l + r.h.liquido, f: t.f + r.h.fgts }), { b: 0, d: 0, l: 0, f: 0 });
      return html`<div class="head"><div><h1>Folha de pagamento</h1><p>Holerites do mês com INSS, IRRF, FGTS, horas extras e faltas do Ponto</p></div><div class="actions">${G.monthNav('pm', ym, 'pmShift')}</div></div>
        <div class="kpis k5"><div class="kpi"><span>COLABORADORES</span><b>${ok.length}</b></div><div class="kpi"><span>TOTAL BRUTO</span><b>${brl(T.b)}</b></div><div class="kpi"><span>DESCONTOS</span><b>${brl(T.d)}</b></div><div class="kpi"><span>TOTAL LÍQUIDO</span><b>${brl(T.l)}</b></div><div class="kpi"><span>FGTS (EMPRESA)</span><b>${brl(T.f)}</b></div></div>
        <section class="card"><header><div><h2>Competência ${G.monthLabel(ym)}</h2><p class="how">${fechada ? 'Folha fechada: os valores estão congelados.' : 'Folha aberta: os valores acompanham o Ponto e os lançamentos.'} Estimativa para conferência com o contador.</p></div>
          <div class="right row"><span class="chip ${fechada ? 'ok' : 'warn'}">${fechada ? 'FECHADA' : 'ABERTA'}</span><button class="x-btn sm" type="button" data-act="flCsv">${ico('upload')} Exportar CSV</button>${fechada ? html`<button class="x-btn sm" type="button" data-act="flReopen">Reabrir</button>` : html`<button class="x-btn primary sm" type="button" data-act="flClose">Fechar folha</button>`}</div></header>
          <div class="list fl-list"><div class="item header"><div class="cell">COLABORADOR</div><div class="cell">SALÁRIO</div><div class="cell">BRUTO</div><div class="cell">DESCONTOS</div><div class="cell">LÍQUIDO</div><div class="cell"></div></div>
          ${rows.length ? rows.map(({ p, h }) => html`<div class="item fl-row"><div class="cell"><strong>${p.name}</strong><div class="muted small">${(S.funcoes.find(f => f.id === p.funcao) || {}).nome || 'SEM FUNÇÃO'}</div></div>
            ${h ? html`<div class="cell" data-l="SALÁRIO">${brl(p.salario)}</div><div class="cell" data-l="BRUTO">${brl(h.bruto)}</div><div class="cell" data-l="DESCONTOS">${brl(h.descontos)}</div><div class="cell" data-l="LÍQUIDO"><b>${brl(h.liquido)}</b></div>
              <div class="cell right"><button class="x-btn sm" type="button" data-act="flSlip" data-id="${p.id}">Holerite</button></div>`
            : html`<div class="cell" style="grid-column:span 4"><span class="chip warn">SEM SALÁRIO CADASTRADO</span></div><div class="cell right"><button class="x-btn sm primary" type="button" data-act="contratoOpen" data-id="${p.id}">Cadastrar contrato</button></div>`}</div>`)
            : html`<div class="empty"><h2>Nenhum colaborador</h2><p>Cadastre a equipe para gerar a folha.</p><a class="x-btn primary" href="#equipe">Ir para Equipe</a></div>`}</div></section>`;
    },
  };
  const slip = (p, ym, d) => {
    const h = calc(p, ym, d), fechada = d.status === 'fechada', L = d.lanc?.[p.id] || [], line = x => html`<div class="sl-r"><span>${x.c}</span><i>${x.ref || ''}</i><b>${brl(x.v)}</b>${x.manual && !fechada ? html`<button class="x-btn ghost sm" type="button" data-act="flLancDel" data-id="${p.id}" data-i="${x.i}" aria-label="Remover">×</button>` : ''}</div>`;
    const P = h.P, D = h.D;
    return html`<div class="dh"><h2>Holerite · ${G.monthLabel(ym)}</h2><p class="muted small">${p.name}${p.admissao ? ' · ADMISSÃO ' + G.fmtDateFull(p.admissao) : ''}</p></div><div class="db sl">
      <div class="sl-t">PROVENTOS</div>${P.map(line)}<div class="sl-s"><span>TOTAL DE PROVENTOS</span><b>${brl(h.bruto)}</b></div>
      <div class="sl-t">DESCONTOS</div>${D.map(line)}<div class="sl-s"><span>TOTAL DE DESCONTOS</span><b>${brl(h.descontos)}</b></div>
      <div class="sl-liq"><span>LÍQUIDO A RECEBER</span><b>${brl(h.liquido)}</b></div>
      <p class="muted small">BASE INSS ${brl(h.baseInss)} · BASE IRRF ${brl(h.irrf.base)}${h.irrf.redutor ? ' · REDUTOR LEI 15.270 ' + brl(h.irrf.redutor) : ''} · FGTS DO MÊS ${brl(h.fgts)}${h.ponto ? ' · EXTRAS ' + C.hhmm(h.ponto.he50 + h.ponto.he100) + ' · FALTAS ' + h.ponto.faltas : ''}</p>
      ${fechada ? '' : html`<div class="sl-add"><select class="input" id="lc-t"><option value="prov">PROVENTO</option><option value="desc">DESCONTO</option></select><input class="input" id="lc-d" placeholder="DESCRIÇÃO (EX.: BÔNUS, ADIANTAMENTO)"><input class="input" id="lc-v" inputmode="decimal" placeholder="VALOR"><button class="x-btn" type="button" data-act="flLancAdd" data-id="${p.id}">Adicionar</button></div>`}
    </div><div class="df"><button class="x-btn ghost" data-act="close" type="button">Fechar</button><button class="x-btn" data-act="contratoOpen" data-id="${p.id}" type="button">Contrato</button><button class="x-btn primary" data-act="flPrint" type="button">Imprimir</button></div>`;
  };
  const openSlip = id => { const p = S.staff.find(x => x.id === id); document.querySelector('dialog[open]')?.close(); const dl = G.modal(slip(p, G.st.pm, doc(G.st.pm))); dl.classList.add('slip'); document.activeElement?.blur?.(); dl.scrollTop = 0; };
  G.act.flSlip = b => openSlip(b.dataset.id);
  G.act.flPrint = () => window.print();
  const putDoc = async d => { const ok = await G.run(() => G.store.set('folha', d)); if (ok) { const i = S.folha.findIndex(x => x.id === d.id); if (i >= 0) S.folha[i] = d; else S.folha.push(d); } return ok; };
  G.act.flLancAdd = async b => {
    const dlg = b.closest('dialog'), desc = dlg.querySelector('#lc-d').value.trim(), v = parseFloat(dlg.querySelector('#lc-v').value.replace(/\./g, '').replace(',', '.'));
    if (!desc || !(v > 0)) { G.toast('Informe descrição e valor.', true); return; }
    const d = JSON.parse(JSON.stringify(doc(G.st.pm))); (d.lanc[b.dataset.id] ||= []).push({ tipo: dlg.querySelector('#lc-t').value, desc, valor: v });
    if (await putDoc(d)) openSlip(b.dataset.id);
  };
  G.act.flLancDel = async b => { const d = JSON.parse(JSON.stringify(doc(G.st.pm))); d.lanc[b.dataset.id].splice(+b.dataset.i, 1); if (await putDoc(d)) openSlip(b.dataset.id); };
  G.act.flClose = async () => {
    const ym = G.st.pm, d = JSON.parse(JSON.stringify(doc(ym))); d.status = 'fechada'; d.fechadaEm = Date.now(); d.snap = {};
    list().filter(p => p.salario).forEach(p => { d.snap[p.id] = C.holerite(p, G.pontoDoc(p.id, ym), ym, d.lanc?.[p.id] || [], { hoje: G.today() }); });
    if (await putDoc(d)) { G.toast('Folha fechada.'); G.render(); }
  };
  G.act.flReopen = async () => { const d = JSON.parse(JSON.stringify(doc(G.st.pm))); d.status = 'aberta'; d.snap = {}; if (await putDoc(d)) { G.toast('Folha reaberta.'); G.render(); } };
  G.act.flCsv = () => {
    const ym = G.st.pm, d = doc(ym), rows = [['COLABORADOR', 'SALÁRIO', 'BRUTO', 'INSS', 'IRRF', 'OUTROS DESCONTOS', 'LÍQUIDO', 'FGTS']];
    list().filter(p => p.salario).forEach(p => { const h = calc(p, ym, d), f = n => String(n.toFixed(2)).replace('.', ','); rows.push([p.name, f(+p.salario), f(h.bruto), f(h.inss), f(h.irrf.valor), f(h.descontos - h.inss - h.irrf.valor), f(h.liquido), f(h.fgts)]); });
    G.saveFile(`folha-${ym}.csv`, new Blob([G.csv(rows)], { type: 'text/csv;charset=utf-8' }));
  };
})();
