/* Dashboard de Recrutamento e Seleção: indicadores e gráficos em SVG, sem bibliotecas. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S;
  G.st.dp = Number(G.keep('dp')) || 30;
  const COL = ['var(--x-c1)', 'var(--x-c2)', 'var(--x-c3)', 'var(--x-c4)', 'var(--x-c5)', 'var(--x-c6)'];
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const dayStart = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d.getTime(); };
  const dkey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const reached = {
    agendada: c => !!c.scheduledAt || !!c.interviewedAt || ['agendada', 'entrevistada', 'teste', 'contratado'].includes(c.stage),
    entrevistada: c => !!c.interviewedAt || ['entrevistada', 'teste', 'contratado'].includes(c.stage),
    teste: c => !!c.trialStart || ['teste', 'contratado'].includes(c.stage) && c.decision?.type === 'teste',
    contratado: c => c.stage === 'contratado',
  };

  /* ---- gráficos ---- */
  function bars(items, { h = 170 } = {}) {
    const W = 640, pad = { l: 26, r: 6, t: 10, b: 24 }, n = items.length, max = Math.max(1, ...items.map(i => i.v));
    const top = Math.max(1, Math.ceil(max / 4) * 4), bw = (W - pad.l - pad.r) / n, ih = h - pad.t - pad.b;
    const step = Math.ceil(n / 10);
    const grid = [0, 1, 2, 3, 4].map(i => { const y = pad.t + ih - (ih * i) / 4; return `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}" stroke="var(--x-line)"/><text x="${pad.l - 6}" y="${y + 4}" text-anchor="end" class="ax">${Math.round((top * i) / 4)}</text>`; }).join('');
    const rects = items.map((it, i) => { const bh = (it.v / top) * ih, x = pad.l + i * bw + bw * 0.16, w = bw * 0.68;
      return `<g><title>${G.esc(it.label)}: ${it.v}</title><rect x="${x}" y="${pad.t + ih - bh}" width="${w}" height="${Math.max(bh, it.v ? 2 : 0)}" rx="3" fill="var(--x-c1)"/>${i % step === 0 ? `<text x="${x + w / 2}" y="${h - 6}" text-anchor="middle" class="ax">${G.esc(it.tick)}</text>` : ''}</g>`; }).join('');
    return G.raw(`<svg class="chart" viewBox="0 0 ${W} ${h}" role="img" aria-label="Gráfico de barras">${grid}${rects}</svg>`);
  }
  function hbars(rows, { total } = {}) {
    const max = Math.max(1, ...rows.map(r => r.v));
    return html`<div class="hbars">${rows.map(r => html`<div class="hb"><span class="hl" title="${r.label}">${r.label}</span><div class="ht"><i style="width:${(r.v / max) * 100}%;background:${r.color || COL[0]}"></i></div><b>${r.v}${total ? html` <em>${pct(r.v, total)}%</em>` : ''}</b></div>`)}</div>`;
  }
  function donut(rows) {
    const tot = rows.reduce((a, r) => a + r.v, 0), R = 54, C = 2 * Math.PI * R;
    let off = 0;
    const arcs = rows.map((r, i) => { const len = (r.v / tot) * C; const s = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${COL[i % 6]}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"><title>${G.esc(r.label)}: ${r.v}</title></circle>`; off += len; return s; }).join('');
    return html`<div class="donut"><svg viewBox="0 0 140 140" role="img" aria-label="Motivos de desclassificação">${G.raw(arcs)}<text x="70" y="68" text-anchor="middle" class="dn">${tot}</text><text x="70" y="84" text-anchor="middle" class="ax">TOTAL</text></svg>
      <ul class="legend">${rows.map((r, i) => html`<li><i style="background:${COL[i % 6]}"></i><span>${r.label}</span><b>${r.v} <em>${pct(r.v, tot)}%</em></b></li>`)}</ul></div>`;
  }
  const chartCard = (title, how, body, cls = '') => html`<section class="card chartcard ${cls}"><header><div><h2>${title}</h2><p class="how">${how}</p></div></header><div class="body">${body}</div></section>`;

  G.views.dashboard = {
    render() {
      const all = S.candidates, N = G.st.dp, today = G.today();
      const t0 = dayStart(N - 1), tPrev = dayStart(2 * N - 1);
      const inP = all.filter(c => c.createdAt >= t0), prev = all.filter(c => c.createdAt >= tPrev && c.createdAt < t0);
      const seg = html`<div class="seg">${[7, 30, 90].map(n => html`<button type="button" data-act="period" data-n="${n}" aria-pressed="${N === n}">${n} DIAS</button>`)}</div>`;
      if (!all.length) {
      return html`<div class="head"><div><h1>Dashboard</h1><p>Recrutamento e Seleção</p></div></div>
          <div class="card"><div class="body"><div class="steps-intro">
            <div><b>1</b><strong>Configure</strong><span class="muted">Cadastre empresas, unidades, funções e vagas.</span></div>
            <div><b>2</b><strong>Cadastre candidatos</strong><span class="muted">Um a um ou importando uma lista.</span></div>
            <div><b>3</b><strong>Agende e entreviste</strong><span class="muted">Conduza a entrevista pelo sistema.</span></div>
            <div><b>4</b><strong>Acompanhe</strong><span class="muted">Os gráficos aparecem aqui conforme os dados entram.</span></div></div>
            <div class="row" style="margin-top:16px"><a class="x-btn primary" href="#config">${ico('cog')} Configurar</a><button class="x-btn" data-act="newCandidate" type="button">${ico('plus')} Novo candidato</button><a class="x-btn" href="#importar">Importar lista</a></div></div></div>`;
      }
      const novos = all.filter(c => c.stage === 'novo').length;
      const hoje = all.filter(c => c.stage === 'agendada' && c.schedule?.date <= today).length;
      const decidir = all.filter(c => c.stage === 'entrevistada').length;
      const testes = all.filter(c => c.stage === 'teste').length;
      const semMotivo = all.filter(c => G.pendOf ? G.pendOf(c) : (c.stage === 'descl' && !c.decision?.category)).length;
      const todo = [[novos, 'NA TRIAGEM', '#triagem', 'inbox'], [hoje, 'ENTREVISTAS HOJE OU ATRASADAS', '#entrevistas', 'calendar'], [decidir, 'AGUARDANDO DECISÃO', '#entrevistas', 'clip'], [testes, 'EM TESTE PRÁTICO', '#candidatos', 'clock']].filter(t => t[0]);
      const delta = prev.length ? Math.round(((inP.length - prev.length) / prev.length) * 100) : null;
      const interv = inP.filter(reached.entrevistada).length, hired = inP.filter(reached.contratado).length;
      const descl = inP.filter(c => c.stage === 'descl');
      let kn = 0; const kpi = (v, l, sub, tone = '') => html`<div class="kpi ${tone}" data-t="${++kn}"><span>${l}</span><b>${v}</b><em>${sub || ''}</em></div>`;

      // entradas por dia (semanas quando 90 dias)
      const weekly = N > 30, bins = [];
      if (!weekly) for (let i = N - 1; i >= 0; i--) { const k = dkey(dayStart(i)); bins.push({ k, label: G.fmtDate(k), tick: G.fmtDate(k), v: 0 }); }
      else for (let i = 12; i >= 0; i--) { const a = dayStart(i * 7 + 6), b = dayStart(i * 7 - 1); bins.push({ a, b, label: `${G.fmtDate(dkey(a))} A ${G.fmtDate(dkey(Math.min(b - 1, Date.now())))}`, tick: G.fmtDate(dkey(a)), v: 0 }); }
      inP.forEach(c => { if (!weekly) { const b = bins.find(x => x.k === dkey(c.createdAt)); if (b) b.v++; } else { const b = bins.find(x => c.createdAt >= x.a && c.createdAt < x.b + 0); if (b) b.v++; } });

      // funil
      const fun = [['ENTRADAS', inP.length], ['ENTREVISTA AGENDADA', inP.filter(reached.agendada).length], ['ENTREVISTADOS', interv], ['TESTE PRÁTICO', inP.filter(reached.teste).length], ['CONTRATADOS', hired]];
      const funnel = html`<div class="funnel2">${fun.map(([l, v], i) => html`<div class="fs"><div class="fbar" style="width:${Math.max(pct(v, fun[0][1]), v ? 6 : 0)}%"></div><div class="ft"><span>${l}</span><b>${v}</b><em>${i ? pct(v, fun[i - 1][1]) + '% DA ETAPA ANTERIOR' : '100%'}</em></div></div>`)}</div>`;

      // por vaga (empilhado)
      const byV = new Map();
      inP.forEach(c => { const k = c.vacancy || 'SEM VAGA'; const o = byV.get(k) || { a: 0, t: 0, h: 0, d: 0 }; if (c.stage === 'contratado') o.h++; else if (c.stage === 'descl') o.d++; else if (c.stage === 'teste') o.t++; else o.a++; byV.set(k, o); });
      const vrows = [...byV.entries()].map(([k, o]) => ({ k, ...o, n: o.a + o.t + o.h + o.d })).sort((a, b) => b.n - a.n).slice(0, 10);
      const vmax = Math.max(1, ...vrows.map(r => r.n));
      const stackeds = html`<div class="hbars">${vrows.map(r => html`<div class="hb"><span class="hl" title="${r.k}">${r.k}</span><div class="ht stk" style="width:100%"><div style="display:flex;width:${(r.n / vmax) * 100}%;height:100%">${[[r.a, 0, 'EM ANDAMENTO'], [r.t, 2, 'EM TESTE'], [r.h, 1, 'CONTRATADOS'], [r.d, 3, 'DESCLASSIFICADOS']].map(([v, ci, l]) => v ? html`<i style="flex:${v};background:${COL[ci]}" title="${l}: ${v}"></i>` : '')}</div></div><b>${r.n}</b></div>`)}</div>
        <ul class="legend inline"><li><i style="background:${COL[0]}"></i>EM ANDAMENTO</li><li><i style="background:${COL[2]}"></i>EM TESTE</li><li><i style="background:${COL[1]}"></i>CONTRATADOS</li><li><i style="background:${COL[3]}"></i>DESCLASSIFICADOS</li></ul>`;

      // vaga x dia (14 dias)
      const days = []; for (let i = 13; i >= 0; i--) days.push(dkey(dayStart(i)));
      const vd = new Map(); all.forEach(c => { const k = dkey(c.createdAt); if (!days.includes(k)) return; const v = c.vacancy || 'SEM VAGA'; const o = vd.get(v) || {}; o[k] = (o[k] || 0) + 1; vd.set(v, o); });
      const vdRows = [...vd.entries()].map(([v, o]) => ({ v, o, t: Object.values(o).reduce((a, b) => a + b, 0) })).sort((a, b) => b.t - a.t).slice(0, 10);
      const vmx = Math.max(1, ...vdRows.flatMap(r => Object.values(r.o)));
      const matrix = vdRows.length ? html`<div class="mx-wrap"><table class="mx"><thead><tr><th></th>${days.map(d => html`<th>${G.fmtDate(d).slice(0, 5)}</th>`)}<th>TOTAL</th></tr></thead><tbody>
        ${vdRows.map(r => html`<tr><th title="${r.v}">${r.v}</th>${days.map(d => { const n = r.o[d] || 0; return html`<td ${n ? html`style="--a:${Math.max(0.15, n / vmx)}"` : ''} class="${n ? 'on' : ''}">${n || ''}</td>`; })}<td class="tot">${r.t}</td></tr>`)}</tbody></table></div>` : html`<p class="muted">Nenhuma entrada nos últimos 14 dias.</p>`;

      const mxList = vdRows.length ? html`<div class="mx-list">${vdRows.map(r => html`<div class="mxl"><div class="mxl-h"><span title="${r.v}">${r.v}</span><b>${r.t}</b></div><div class="mxl-s">${days.map(d => { const n = r.o[d] || 0; return html`<i title="${G.fmtDate(d)}: ${n}" style="--a:${n ? Math.max(0.2, n / vmx) : 0}"></i>`; })}</div></div>`)}<div class="mxl-ax"><span>${G.fmtDate(days[0]).slice(0, 5)}</span><span>${G.fmtDate(days[13]).slice(0, 5)}</span></div></div>` : '';

      // motivos
      const mot = new Map(); descl.forEach(c => { const k = (G.catOf ? G.catOf(c) : c.decision?.category) || 'MOTIVO PENDENTE'; mot.set(k, (mot.get(k) || 0) + 1); });
      const motRows = [...mot.entries()].map(([label, v]) => ({ label, v })).sort((a, b) => b.v - a.v);
      const org = new Map(); inP.forEach(c => org.set(c.source || 'SEM ORIGEM', (org.get(c.source || 'SEM ORIGEM') || 0) + 1));
      const orgRows = [...org.entries()].map(([label, v], i) => ({ label, v })).sort((a, b) => b.v - a.v).slice(0, 6);

        const nx = all.filter(c => c.stage === 'agendada' && c.schedule && c.schedule.date >= today).sort((a, b) => (a.schedule.date + a.schedule.time).localeCompare(b.schedule.date + b.schedule.time))[0];
      const hr = new Date().getHours(), hello = hr < 12 ? 'BOM DIA' : hr < 18 ? 'BOA TARDE' : 'BOA NOITE';
      const hero = html`<div class="m-hero m-only"><div class="m-hello">${hello}<b>${novos ? novos + ' NA TRIAGEM' : 'TUDO EM DIA'}</b></div>
        ${nx ? html`<div class="m-next"><small>${nx.schedule.date === today ? 'PRÓXIMA ENTREVISTA · HOJE' : 'PRÓXIMA ENTREVISTA · ' + G.fmtDate(nx.schedule.date)}</small><div class="t">${nx.schedule.time}</div><div class="n">${nx.name}</div><div class="v">${nx.vacancy || 'SEM VAGA'}</div><a class="x-btn" href="#entrevista-${nx.id}">Iniciar entrevista</a></div>` : html`<div class="m-next idle"><small>AGENDA</small><div class="n">Nenhuma entrevista marcada</div><button class="x-btn" type="button" data-act="pickSchedule">Agendar entrevista</button></div>`}
        <div class="m-quick"><button type="button" data-act="newCandidate"><span class="ic">${ico('plus')}</span><span>Novo candidato<small>cadastrar</small></span></button><a href="#triagem"><span class="ic">${ico('inbox')}</span><span>Triagem<small>${novos} aguardando</small></span></a><a href="#entrevistas"><span class="ic">${ico('calendar')}</span><span>Agenda<small>${hoje} hoje/atrasada${hoje === 1 ? '' : 's'}</small></span></a><a href="#candidatos"><span class="ic">${ico('clip')}</span><span>Decidir<small>${decidir} aguardando</small></span></a></div></div>`;
      return html`<div class="head"><div><h1>Dashboard</h1><p>Recrutamento e Seleção · últimos ${N} dias</p></div><div class="actions">${seg}</div></div>
        ${hero}${todo.length ? html`<div class="todo">${todo.map(t => html`<a href="${t[2]}"><span class="ico">${ico(t[3])}</span><b>${t[0]}</b><span>${t[1]}</span></a>`)}</div>` : ''}
        ${semMotivo ? html`<div class="sx-alert"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg><div><b>${semMotivo} ${semMotivo === 1 ? 'desclassificado aguarda' : 'desclassificados aguardam'} o motivo</b><span>Informe motivo e descrição para fechar o histórico.</span></div><button class="x-btn primary sm" type="button" data-act="sxPend">Ver pendentes</button></div>` : ''}
        <div class="kpis">${kpi(inP.length, 'ENTRADAS', delta === null ? 'SEM PERÍODO ANTERIOR PARA COMPARAR' : `${delta >= 0 ? '+' : ''}${delta}% VS. PERÍODO ANTERIOR`)}${kpi(interv, 'ENTREVISTADOS', `${pct(interv, inP.length)}% DAS ENTRADAS`)}${kpi(hired, 'CONTRATADOS', `${pct(hired, inP.length)}% DAS ENTRADAS`, 'good')}${kpi(descl.length, 'DESCLASSIFICADOS', `${pct(descl.length, inP.length)}% DAS ENTRADAS`, 'bad')}${kpi(`${pct(hired, interv)}%`, 'CONVERSÃO NA ENTREVISTA', 'CONTRATADOS ÷ ENTREVISTADOS')}</div>
        <div class="grid-ch">
          ${chartCard('ENTRADAS POR ' + (weekly ? 'SEMANA' : 'DIA'), 'Quantos candidatos chegaram em cada ' + (weekly ? 'semana' : 'dia') + '. Picos indicam divulgação de vaga funcionando.', bars(bins), 'wide')}
          ${chartCard('FUNIL DE SELEÇÃO', 'Em cada etapa: quantos chegaram e que parte da etapa anterior seguiu em frente. Onde a barra cai mais, está o gargalo.', funnel)}
          ${chartCard('CANDIDATOS POR VAGA', 'Cada barra é uma vaga; as cores mostram em que ponto estão os candidatos dela.', vrows.length ? stackeds : html`<p class="muted">Sem candidatos no período.</p>`)}
          ${chartCard('MOTIVOS DE DESCLASSIFICAÇÃO', 'Por que os candidatos saem do processo. Se um motivo domina, revise a divulgação ou a triagem.', motRows.length ? donut(motRows) : html`<p class="muted">Nenhuma desclassificação no período.</p>`)}
          ${chartCard('ORIGEM DOS CANDIDATOS', 'De onde vêm as candidaturas no período.', orgRows.length ? hbars(orgRows, { total: inP.length }) : html`<p class="muted">Sem dados.</p>`)}
          ${chartCard('CANDIDATOS POR VAGA, DIA A DIA', 'Últimos 14 dias. Quanto mais escura a célula, mais candidatos chegaram para aquela vaga naquele dia.', html`${matrix}${mxList}`, 'wide')}
        </div>`;
    },
  };
  G.act.period = btn => { G.st.dp = +btn.dataset.n; G.keep('dp', String(G.st.dp)); G.render(); };
  G.act.goStage = btn => { G.st.stage = btn.dataset.k; G.st.q = ''; G.st.vac = ''; G.go('candidatos'); };
})();
