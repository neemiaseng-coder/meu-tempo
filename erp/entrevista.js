/* Tela de entrevista: nome em destaque, anotações livres, avaliação, análise comportamental (DISC), relato em 1ª pessoa e decisão. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G;
  const STEPS = [['dados', 'DADOS'], ['notas', 'ENTREVISTA'], ['aval', 'AVALIAÇÃO'], ['comp', 'COMPORTAMENTAL'], ['relato', 'RELATO'], ['dec', 'DECISÃO']];
  const PILLARS = [
    ['EXPERIÊNCIA E CONHECIMENTO DA FUNÇÃO', 'O que já fez em funções parecidas? Como resolve problemas do dia a dia?'],
    ['COMUNICAÇÃO', 'Expressa-se com clareza? Escuta e responde ao que foi perguntado?'],
    ['POSTURA E POSICIONAMENTO PROFISSIONAL', 'Chegou no horário, apresentação, respeito e segurança nas respostas.'],
    ['COMPROMETIMENTO E RESPONSABILIDADE', 'Histórico de permanência, faltas, motivos de saída e disponibilidade real.'],
    ['PERFIL COMPORTAMENTAL E CULTURAL', 'Combina com a equipe, lida bem com pressão e feedback?'],
  ];
  const GUIDE = [
    ['ABERTURA', 'Deixe a pessoa à vontade antes de perguntar.', ['Cumprimente pelo nome, apresente-se e explique como será a conversa (cerca de 20 minutos).', 'Apresente a vaga: função, horário, escala e o que se espera no dia a dia.', 'Pergunte se ela entendeu a vaga e se ainda tem interesse.', 'Confirme os dados do cadastro (nome, telefone, bairro, cidade).']],
    ['1 · EXPERIÊNCIA E CONHECIMENTO DA FUNÇÃO', 'Observe: detalhes concretos, números, nomes de lugares. Respostas vagas pedem “me dê um exemplo”.', ['Conte sobre os seus últimos empregos: onde trabalhou, em qual função e por quanto tempo.', 'Como era o seu dia a dia nessa função, do começo ao fim do turno?', 'Já trabalhou com pizzaria, restaurante, delivery ou atendimento ao público? O que aprendeu?', 'Conte uma situação difícil que viveu no trabalho e como resolveu.', 'O que você sabe fazer melhor? E o que ainda precisa aprender?']],
    ['2 · COMUNICAÇÃO', 'Observe: clareza, se escuta até o fim, se responde ao que foi perguntado.', ['Como você explicaria a tarefa mais difícil do seu último trabalho para um colega novo?', 'Como você lida com um cliente irritado ou com uma reclamação?', 'Como prefere receber uma orientação ou uma crítica do líder?']],
    ['3 · POSTURA E POSICIONAMENTO PROFISSIONAL', 'Observe: pontualidade na chegada, apresentação, respeito, olhar, segurança.', ['Por que você quer trabalhar aqui?', 'Para você, o que é ser um bom profissional?', 'O que você espera da empresa e do líder?']],
    ['4 · COMPROMETIMENTO E RESPONSABILIDADE', 'Observe: motivos de saída coerentes, tempo em cada emprego, disponibilidade real.', ['Por que saiu de cada emprego? (pergunte de cada um)', 'Teve faltas ou atrasos frequentes? O que aconteceu?', 'Tem disponibilidade para finais de semana, feriados e noites? Algum dia é impossível?', 'Como vai chegar ao trabalho e quanto tempo leva no trajeto?', 'Existe alguma pendência ou processo com empregadores anteriores?']],
    ['5 · PERFIL COMPORTAMENTAL E CULTURAL', 'Observe: como fala dos ex-colegas e ex-chefes, reação a pressão, trabalho em equipe.', ['Como você é trabalhando em equipe? Dê um exemplo.', 'Como reage em um sábado à noite lotado, com pedidos atrasados?', 'Já teve conflito com colega ou chefe? Como resolveu?', 'Onde você quer estar profissionalmente daqui a dois anos?']],
    ['FECHAMENTO', 'Termine combinando os próximos passos com clareza.', ['Qual a sua pretensão salarial?', 'Quando você poderia começar?', 'Explique os próximos passos (teste prático, retorno por WhatsApp e prazo).', 'Pergunte se ela tem dúvidas e agradeça pelo tempo.']],
  ];
  const guideCount = f => { let d = 0, n = 0; GUIDE.forEach((g, i) => g[2].forEach((_, j) => { n++; if (f['g_' + i + '_' + j]) d++; })); return [d, n]; };
  const guideHtml = f => { const [d, n] = guideCount(f); return html`<div class="guide"><div class="guide-h"><h2>Guia da entrevista</h2><span class="guide-n" data-gn>${d}/${n}</span></div><div class="guide-bar"><i data-gb style="width:${n ? Math.round(d / n * 100) : 0}%"></i></div>
    ${GUIDE.map(([t, h, qs], i) => html`<details class="gsec" ${i < 2 ? 'open' : ''}><summary><span>${t}</span><b>${qs.filter((_, j) => f['g_' + i + '_' + j]).length}/${qs.length}</b></summary><p class="gh">${h}</p>${qs.map((q, j) => html`<label class="gq"><input type="checkbox" data-k="g_${i}_${j}" ${f['g_' + i + '_' + j] ? 'checked' : ''}><span>${q}</span></label>`)}</details>`)}
    <p class="gtip">Marque as perguntas que já fez. Anote só o que for importante: o sistema organiza o resto no final.</p></div>`; };
  const DISC = [['D', 'DOMINÂNCIA'], ['I', 'INFLUÊNCIA'], ['S', 'ESTABILIDADE'], ['C', 'CONFORMIDADE']];
  let pending = {}, timer = null, curId = null, tick = null;

  const setState = (s, t) => { const el = document.getElementById('savestate'); if (el) { el.dataset.s = s; el.textContent = t; } };
  async function flush() {
    clearTimeout(timer); timer = null;
    const batch = pending; pending = {};
    if (!Object.keys(batch).length || !curId) return true;
    setState('saving', 'SALVANDO…');
    try {
      await G.patch(curId, c => {
        c.ficha = { ...(c.ficha || {}), ...batch }; c.fichaAt = Date.now();
        if (batch.nome && batch.nome.trim()) c.name = batch.nome.trim();
        if ('telefone' in batch) c.phone = G.digits(batch.telefone);
        if ('cpf' in batch) c.cpf = G.digits(batch.cpf);
        if ('email' in batch) c.email = batch.email.trim();
        if ('cidade' in batch) c.city = batch.cidade.trim();
      });
      setState('ok', 'SALVO'); return true;
    } catch (e) { pending = { ...batch, ...pending }; setState('error', 'NÃO SALVOU. TENTANDO DE NOVO…'); timer = setTimeout(flush, 3000); return false; }
  }
  const EJRX = /^(EXPERIÊNCIA:|STATUS NO EQUIPE JÁ:|ORIGEM:|CPF COM|CIDADE: VERIFICAR|\d+ CANDIDATURAS)/i;
  G.splitEj = t => { const L = String(t || '').split('\n'); return { ej: L.filter(l => EJRX.test(l.trim())).join('\n'), rest: L.filter(l => !EJRX.test(l.trim())).join('\n').trim() }; };
  G.ivNotes = f => { if (f.ejInfo) return f.notas ?? ''; const sp = G.splitEj(f.notas); G.st.ivEj = sp.ej; return sp.rest; };
  const queue = (k, v) => { if (k === 'notas' && G.st.ivEj) { pending.ejInfo = G.st.ivEj; G.st.ivEj = ''; } pending[k] = v; setState('saving', 'SALVANDO…'); clearTimeout(timer); timer = setTimeout(flush, 700); };

  const txt = (f, k, label, o = {}) => html`<label class="lb"><span>${label}</span><input class="input ${o.type === 'email' ? 'nouc' : ''}" data-k="${k}" type="${o.type || 'text'}" value="${f[k] ?? ''}" ${o.mode ? `inputmode="${o.mode}"` : ''} autocomplete="off"></label>`;
  const sel = (f, k, label, list) => html`<label class="lb"><span>${label}</span><select class="input" data-k="${k}">${G.options(list, f[k], 'SELECIONE')}</select></label>`;
  const yn = (f, k, label) => html`<div class="lb"><span>${label}</span><div class="radios">${['SIM', 'NÃO'].map(o => html`<label><input type="radio" name="r-${k}" data-k="${k}" value="${o}" ${f[k] === o ? 'checked' : ''}><span>${o}</span></label>`)}</div></div>`;

  const profile = f => { const v = DISC.map(([k, l]) => ({ k, l, v: Math.max(0, Math.min(100, +f['disc' + k] || 0)) })); const top = [...v].sort((a, b) => b.v - a.v)[0]; return { v, top: top.v ? top : null }; };
  const summary = f => {
    const ns = [1, 2, 3, 4, 5].map(i => +f['p' + i]).filter(Boolean);
    const avg = ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : 0, p = profile(f);
    return html`<div class="score">${avg ? avg.toFixed(1) : '—'}</div><p class="muted small" style="margin:6px 0 14px">NOTA MÉDIA · ${ns.length}/5 PILARES</p>
      <div class="stack-sm">${p.v.map(d => html`<div class="discbar"><span>${d.k}</span><div><i style="width:${d.v}%"></i></div><em>${d.v}%</em></div>`)}</div>
      ${p.top ? html`<p class="small" style="margin-top:10px"><b>PERFIL EM DESTAQUE:</b> ${p.top.l}</p>` : ''}`;
  };
  const elapsed = c => { const m = Math.max(0, Math.floor((Date.now() - (c.interviewStart || Date.now())) / 60000)); return m < 60 ? `${m} MIN` : `${Math.floor(m / 60)} H ${m % 60} MIN`; };

  G.views.entrevista = {
    render(r) {
      const c = G.byId(r.id);
      curId = r.id;
      if (!c) return html`<a class="back" href="#entrevistas">${ico('back')} Agenda</a><div class="card"><div class="empty"><h2>Candidato não encontrado</h2></div></div>`;
      const f = { nome: c.name, telefone: G.fmtPhone(c.phone), email: c.email, cidade: c.city, cpf: G.fmtCpf(c.cpf), ...(c.ficha || {}) };
      const step = G.st.step && STEPS.some(s => s[0] === G.st.step) ? G.st.step : 'notas';
      const dec = f.decisao || '';
      const hide = k => (step !== k ? 'hidden' : '');
      const doneOf = { dados: !!(f.bairro || f.nascimento || f.civil), notas: !!f.notas, aval: [1, 2, 3, 4, 5].some(n => f['p' + n]), comp: !!(f.discD || f.discI || f.discS || f.discC), relato: !!f.relato, dec: !!f.decisao };
      const stepBtn = ([k, l], i) => html`<button type="button" data-act="step" data-k="${k}" class="${doneOf[k] ? 'done' : ''}" ${k === step ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${l}</span></button>`;
      return html`<div class="ficha-bar"><a class="back" href="#entrevistas" style="margin:0">${ico('back')} Agenda</a><span class="muted small" id="iv-timer">${c.interviewStart ? 'EM ANDAMENTO · ' + elapsed(c) : ''}</span><span class="savestate right" id="savestate" data-s="ok">SALVO</span></div>
        <div class="iv-hero">${G.av(f.nome || c.name)}<div><div class="iv-name">${f.nome || c.name}</div><div class="iv-sub">${G.chip(c)}<span>${c.vacancy || 'SEM VAGA'}</span>${c.schedule ? html`<span>· ${G.fmtDate(c.schedule.date)} ${c.schedule.time}</span>` : ''}${c.phone ? html`<span>· ${G.fmtPhone(c.phone)}</span>` : ''}</div></div></div>
        <nav class="iv-steps" aria-label="Fases da entrevista"><div class="iv-mini" aria-hidden="true">${G.av(f.nome || c.name)}<div><b>${f.nome || c.name}</b><small>${c.vacancy || 'SEM VAGA'}</small></div></div>${STEPS.map(stepBtn)}</nav>
        <div class="step-now m-only" id="step-now">ETAPA ${Math.max(1, STEPS.findIndex(s => s[0] === step) + 1)} DE ${STEPS.length} · ${(STEPS.find(s => s[0] === step) || STEPS[0])[1]}</div>
        <div class="iv-grid">
        <div class="sheet card"><div class="body">
          <section data-sec="dados" ${hide('dados')}>
            <div class="sec-h"><div><h2>Dados pessoais</h2><p class="muted">Já vêm do cadastro. Confirme com o candidato e complete o que faltar.</p></div></div>
            <div class="form iv-form">
              <div class="grid2">${txt(f, 'nome', 'Nome completo')}${txt(f, 'telefone', 'Telefone', { mode: 'tel' })}</div>
              <div class="grid3">${txt(f, 'cpf', 'CPF', { mode: 'numeric' })}${txt(f, 'nascimento', 'Nascimento', { type: 'date' })}${txt(f, 'idade', 'Idade', { mode: 'numeric' })}</div>
              <div class="grid2">${txt(f, 'email', 'E-mail', { type: 'email' })}${txt(f, 'cidade', 'Cidade')}</div>
              <div class="grid2">${txt(f, 'bairro', 'Bairro')}${sel(f, 'civil', 'Estado civil', ['SOLTEIRO(A)', 'CASADO(A)', 'UNIÃO ESTÁVEL', 'DIVORCIADO(A)', 'VIÚVO(A)'])}</div>
              <div class="grid2">${yn(f, 'filhos', 'Tem filhos?')}${txt(f, 'quantidade', 'Quantos?', { mode: 'numeric' })}</div>
              <div class="grid2">${sel(f, 'escolaridade', 'Escolaridade', ['FUNDAMENTAL INCOMPLETO', 'FUNDAMENTAL COMPLETO', 'MÉDIO INCOMPLETO', 'MÉDIO COMPLETO', 'SUPERIOR INCOMPLETO', 'SUPERIOR COMPLETO'])}${sel(f, 'situacao', 'Situação atual', ['DESEMPREGADO(A)', 'EMPREGADO(A)', 'AUTÔNOMO(A)', 'ESTUDANTE'])}</div>
              <div class="grid2">${sel(f, 'transporte', 'Transporte', ['CARRO', 'MOTO', 'BICICLETA', 'ÔNIBUS', 'A PÉ', 'OUTRO'])}${txt(f, 'inicio', 'Disponibilidade para início')}</div>
              <div class="grid3">${yn(f, 'deficiencia', 'Pessoa com deficiência?')}${yn(f, 'bebe', 'Consome bebida alcoólica?')}${yn(f, 'fuma', 'Fuma?')}</div></div>
          </section>
          <section data-sec="notas" ${hide('notas')}>
            <div class="sec-h"><div><h2>Anotações da entrevista</h2><p class="muted">Digite livremente enquanto conversa. Não precisa organizar nem corrigir: o sistema faz isso no final.</p></div><button class="x-btn primary" type="button" data-act="endNotes">Encerrar e organizar</button></div>
            <details class="guide-m"><summary>GUIA DA ENTREVISTA</summary>${guideHtml(f)}</details>
            <textarea class="input iv-notes" data-k="notas" id="iv-notes" placeholder="COMECE A DIGITAR O QUE O CANDIDATO ESTÁ CONTANDO…">${G.ivNotes(f)}</textarea>
            <p class="muted small" style="margin-top:10px">As anotações são salvas automaticamente. Você pode voltar e continuar digitando.</p>
          </section>
          <section data-sec="aval" ${hide('aval')}><div class="sec-h"><div><h2>Avaliação</h2><p class="muted">Dê uma nota de 1 a 5 para cada pilar e registre o que observou.</p></div></div>
            <div class="pillars">${PILLARS.map(([t, ask], i) => html`<div class="pillar"><h3>${t}</h3><p class="ask">${ask}</p>
              <div class="rating radios" role="radiogroup" aria-label="Nota de ${t}">${[1, 2, 3, 4, 5].map(n => html`<label><input type="radio" name="p${i + 1}" data-k="p${i + 1}" value="${n}" ${String(f['p' + (i + 1)]) === String(n) ? 'checked' : ''}><span>${n}</span></label>`)}</div>
              <textarea class="input" data-k="p${i + 1}n" rows="3" placeholder="O QUE VOCÊ OBSERVOU?">${f['p' + (i + 1) + 'n'] ?? ''}</textarea></div>`)}</div>
          </section>
          <section data-sec="comp" ${hide('comp')}><div class="sec-h"><div><h2>Análise comportamental</h2><p class="muted">Informe o resultado do teste DISC (percentuais de 0 a 100).</p></div></div>
            <div class="grid2 iv-form" style="margin:12px 0">${DISC.map(([k, l]) => txt(f, 'disc' + k, `${k} · ${l}`, { type: 'number', mode: 'numeric' }))}</div>
            <div id="disc-live" class="stack-sm">${profile(f).v.map(d => html`<div class="discbar"><span>${d.k}</span><div><i style="width:${d.v}%"></i></div><em>${d.v}%</em></div>`)}</div>
            <label class="lb" style="margin-top:20px"><span>Observações comportamentais</span><textarea class="input" data-k="discObs" rows="6" placeholder="COMO ELA SE COMPORTOU, PONTOS FORTES, PONTOS DE ATENÇÃO…">${f.discObs ?? ''}</textarea></label>
          </section>
          <section data-sec="relato" ${hide('relato')}><div class="sec-h"><div><h2>Relato do candidato</h2><p class="muted">O sistema corrige as anotações e reescreve tudo em primeira pessoa, como se o candidato estivesse contando a própria história. Revise e ajuste se precisar.</p></div><span class="row"><span class="muted small" id="relato-st"></span><button class="x-btn primary" type="button" id="btn-relato" data-act="makeRelato">Organizar relato</button></span></div>
            <textarea class="input iv-relato" data-k="relato" id="iv-relato" placeholder="O RELATO ORGANIZADO APARECE AQUI.">${f.relato ?? ''}</textarea>
          </section>
          <section data-sec="dec" ${hide('dec')}><div class="sec-h"><div><h2>Decisão</h2><p class="muted">Escolha o próximo passo para este candidato.</p></div></div>
            <div class="decide">${[['teste', 'Iniciar teste prático', 'Informe a data de início'], ['descl', 'Desclassificar', 'Exige motivo e descrição', 'bad'], ['contratar', 'Contratação direta', 'Sem teste prático']].map(([v, t, s, bad]) =>
              html`<label class="opt ${bad || ''}"><input type="radio" name="decisao" data-k="decisao" value="${v}" ${dec === v ? 'checked' : ''}><span class="box"><b>${t}</b>${s}</span></label>`)}</div>
            <div class="form iv-form" id="dec-extra" style="margin-top:18px">
              <div data-for="teste" ${dec !== 'teste' ? 'hidden' : ''}>${txt({ testeData: f.testeData || G.today() }, 'testeData', 'Data de início do teste prático', { type: 'date' })}</div>
              <div data-for="contratar" ${dec !== 'contratar' ? 'hidden' : ''}>${txt({ admData: f.admData || G.today() }, 'admData', 'Data de início', { type: 'date' })}${sel({ admModelo: f.admModelo || G.modelSug(c) }, 'admModelo', 'Modelo de contratação', G.MODELS)}</div>
              <div data-for="descl" ${dec !== 'descl' ? 'hidden' : ''}>${sel(f, 'desclCategoria', 'Motivo', G.CATEGORIES)}<label class="lb"><span>Descrição</span><textarea class="input" data-k="desclMotivo" rows="4" placeholder="REGISTRE O QUE LEVOU À DECISÃO">${f.desclMotivo ?? ''}</textarea></label></div>
              <p class="errtxt" id="dec-err" role="alert" hidden></p></div>
            <div class="row" style="margin-top:20px"><button class="x-btn primary" type="button" data-act="finishInterview" data-id="${c.id}">Confirmar decisão</button><button class="x-btn" type="button" data-act="decideLater" data-id="${c.id}">Salvar e decidir depois</button></div>
          </section>
          <div class="row iv-nav" style="margin-top:24px"><button class="x-btn" type="button" data-act="stepGo" data-d="-1">Anterior</button><button class="x-btn" type="button" data-act="stepGo" data-d="1">Próximo</button></div>
        </div></div>
        <aside class="iv-aside"><div class="card"><div class="body">${guideHtml(f)}</div></div><div class="card summary"><div class="body"><div id="ficha-sum">${summary(f)}</div></div></div></aside></div>
        <div class="iv-pager"><button class="x-btn" type="button" data-act="stepGo" data-d="-1">Anterior</button><span class="dots">${STEPS.map(([k]) => html`<i data-dot="${k}" class="${k === step ? 'on' : ''}"></i>`)}</span><button class="x-btn primary" type="button" data-act="stepGo" data-d="1">Próximo</button></div>`;
    },
    after(r) {
      G.hold = true;
      const c = G.byId(r.id);
      if (c && !c.interviewStart) G.patch(r.id, x => { x.interviewStart = Date.now(); G.log(x, 'Entrevista iniciada'); }).catch(() => {});
      clearInterval(tick);
      tick = setInterval(() => { const cc = G.byId(curId), el = document.getElementById('iv-timer'); if (cc && el && cc.interviewStart) el.textContent = 'EM ANDAMENTO · ' + elapsed(cc); }, 30000);
    },
    leave() { flush(); G.hold = false; clearInterval(tick); },
  };

  const onEdit = e => {
    if (G.cur?.name !== 'entrevista') return;
    const t = e.target.closest('[data-k]'); if (!t) return;
    if (t.type === 'radio' && !t.checked) return;
    const k = t.dataset.k, v = t.type === 'checkbox' ? (t.checked ? '1' : '') : t.value;
    if (t.type === 'checkbox') { document.querySelectorAll(`input[data-k="${k}"]`).forEach(x => { x.checked = t.checked; });
      const seen = new Set(); let d = 0; document.querySelectorAll('.guide input[data-k]').forEach(x => { if (!seen.has(x.dataset.k)) { seen.add(x.dataset.k); if (x.checked) d++; } });
      document.querySelectorAll('[data-gn]').forEach(x => { x.textContent = `${d}/${seen.size}`; }); document.querySelectorAll('[data-gb]').forEach(x => { x.style.width = Math.round(d / (seen.size || 1) * 100) + '%'; });
      document.querySelectorAll('.guide .gsec').forEach(s => { const b = s.querySelector('summary b'), ins = s.querySelectorAll('input'); if (b) b.textContent = `${[...ins].filter(i => i.checked).length}/${ins.length}`; }); }
    queue(k, v);
    if (k === 'decisao') document.querySelectorAll('#dec-extra [data-for]').forEach(d => { d.hidden = d.dataset.for !== v; });
    const c = G.byId(curId), f = { ...(c?.ficha || {}), ...pending };
    const sm = document.getElementById('ficha-sum'); if (sm) sm.innerHTML = summary(f).s;
    const dl = document.getElementById('disc-live'); if (dl && /^disc[DISC]$/.test(k)) dl.innerHTML = html`${profile(f).v.map(d => html`<div class="discbar"><span>${d.k}</span><div><i style="width:${d.v}%"></i></div><em>${d.v}%</em></div>`)}`.s;
  };
  document.addEventListener('input', onEdit); document.addEventListener('change', onEdit);
  window.addEventListener('pagehide', () => flush());
  G.setStep = s => {
    G.st.step = s;
    document.querySelectorAll('[data-sec]').forEach(x => { x.hidden = x.dataset.sec !== s; });
    { const sn = document.getElementById('step-now'), i = STEPS.findIndex(x => x[0] === s); if (sn && i >= 0) sn.textContent = `ETAPA ${i + 1} DE ${STEPS.length} · ${STEPS[i][1]}`; } document.querySelectorAll('[data-dot]').forEach(i => i.classList.toggle('on', i.dataset.dot === s)); document.querySelectorAll('.iv-steps button').forEach(b => { if (b.dataset.k === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    window.scrollTo({ top: 0 });
  };
  G.act.step = btn => G.setStep(btn.dataset.k);
  G.act.stepGo = btn => { const i = STEPS.findIndex(s => s[0] === (G.st.step || 'notas')) + +btn.dataset.d; if (STEPS[i]) G.setStep(STEPS[i][0]); };
  G.act.endNotes = async btn => {
    if (btn) btn.disabled = true;
    await flush(); G.setStep('relato');
    const st = document.getElementById('relato-st'); if (st) st.textContent = 'ORGANIZANDO…';
    await autoRelato(curId);
    const f = (await G.store.get('candidates', curId))?.ficha || {}, box = document.getElementById('iv-relato');
    if (box && f.relato) box.value = f.relato; if (st) st.textContent = '';
    if (btn) btn.disabled = false;
  };


  /* ---- relato em 1ª pessoa (pede ao Claude; se indisponível, usa as próprias anotações) ---- */
  const localClean = t => String(t || '').split(/\n+/).map(l => l.trim()).filter(Boolean).map(l => l.replace(/^[-•*]\s*/, '')).map(l => /[.!?]$/.test(l) ? l : l + '.').join('\n').toUpperCase();
  const notesOf = f => (f.ejInfo ? f.notas : G.splitEj(f.notas).rest) || '';
  const sig = t => { let h = 0; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) | 0; return String(h); };
  const buildPrompt = (c, f) => {
    const dados = [['NOME', f.nome || c.name], ['IDADE', f.idade], ['NASCIMENTO', f.nascimento], ['CIDADE', f.cidade || c.city], ['BAIRRO', f.bairro], ['ESTADO CIVIL', f.civil], ['FILHOS', f.filhos && (f.filhos + (f.quantidade ? ' (' + f.quantidade + ')' : ''))], ['ESCOLARIDADE', f.escolaridade], ['SITUAÇÃO ATUAL', f.situacao], ['TRANSPORTE', f.transporte], ['DISPONIBILIDADE PARA INÍCIO', f.inicio], ['VAGA', c.vacancy]].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
    const aval = [1, 2, 3, 4, 5].map(n => f['p' + n] ? `PILAR ${n}: NOTA ${f['p' + n]}` : '').filter(Boolean).join('\n');
    const disc = ['D', 'I', 'S', 'C'].map(k => f['disc' + k] ? `${k} ${f['disc' + k]}%` : '').filter(Boolean).join(' · ');
    return `Você é um assistente de RH. Abaixo estão TODOS os registros de uma entrevista de emprego: dados do cadastro, anotações digitadas às pressas pelo entrevistador, avaliação e perfil comportamental. Transforme tudo em um RELATO EM PRIMEIRA PESSOA, como se o(a) próprio(a) candidato(a) estivesse contando a sua história, com narrativa e contexto, SEM PERDER NENHUM DADO (empresas, cidades, tempos, funções, horários, valores, motivos de saída, família, transporte, disponibilidade).

Regras:
- Linguagem simples. Corrija digitação, ortografia e gramática.
- Use subtítulos curtos, em linhas próprias, só para temas com conteúdo (ex.: QUEM SOU, DE ONDE VIM, EXPERIÊNCIA, ROTINA E DISPONIBILIDADE, POR QUE QUERO A VAGA).
- NÃO invente fatos, datas, empresas, cargos ou qualidades. Se algo estiver confuso, registre de forma neutra.
- Opiniões, impressões e avaliações do entrevistador NÃO entram na fala do candidato: coloque-as ao final, em terceira pessoa, sob o subtítulo OBSERVAÇÕES DO ENTREVISTADOR (inclua notas e DISC, se houver).
- Escreva tudo em LETRAS MAIÚSCULAS, em português do Brasil. Responda somente com o relato.

DADOS DO CADASTRO:
${dados || '—'}
${aval ? '\nAVALIAÇÃO:\n' + aval : ''}${disc ? '\nDISC: ' + disc : ''}${f.discObs ? '\nOBS. COMPORTAMENTAIS: ' + f.discObs : ''}

ANOTAÇÕES DO ENTREVISTADOR:
${notesOf(f)}`;
  };
  // gera o relato; devolve o texto (ou null se não houver anotações)
  G.genRelato = async (c, f) => {
    const notas = notesOf(f).trim(); if (!notas) return null;
    const sample = await window.claude?.use?.('sample').catch(() => null);
    if (!sample) throw Object.assign(new Error('indisponível'), { code: 'unavailable' });
    const out = await sample(buildPrompt(c, f), { cache: false });
    return String(out.text || '').trim().toUpperCase();
  };
  G.act.makeRelato = async btn => {
    await flush();
    const c = (await G.store.get('candidates', curId)) || G.byId(curId), f = { ...(c?.ficha || {}) }, st = document.getElementById('relato-st'), box = document.getElementById('iv-relato');
    if (!notesOf(f).trim()) { st.textContent = 'ESCREVA AS ANOTAÇÕES ANTES.'; return; }
    if ((box.value || '').trim() && !confirm('Substituir o relato atual por uma nova versão?')) return;
    btn.disabled = true; st.textContent = 'ORGANIZANDO…';
    const set = text => { box.value = text; queue('relato', text); queue('relatoSig', sig(notesOf(f))); st.textContent = ''; };
    try { set(await G.genRelato(c, f)); G.toast('Relato organizado. Revise antes de decidir.'); }
    catch (e) { set(localClean(notesOf(f))); G.toast(e?.code === 'not_granted' ? 'Permissão negada. As anotações foram copiadas para edição.' : 'Organização automática indisponível. As anotações foram copiadas para edição.', true); }
    btn.disabled = false;
  };
  // resumo da experiência a partir do relato (automático, uma vez por candidato)
  const expTried = new Set();
  G.autoExp = async id => {
    if (expTried.has(id)) return; expTried.add(id);
    const c = await G.store.get('candidates', id); const f = c?.ficha || {};
    if (f.experiencia || !f.relato) return;
    const el = () => document.getElementById('cd-exp-txt');
    const sample = await window.claude?.use?.('sample').catch(() => null);
    if (!sample) { if (el()) el().textContent = 'Resumo automático indisponível neste acesso.'; return; }
    try {
      const out = await sample(`Leia o relato de entrevista abaixo e escreva um RESUMO DA EXPERIÊNCIA PROFISSIONAL em até 3 frases curtas, em terceira pessoa: empresas, funções, tempo e o que fazia. Não inclua família, opiniões do entrevistador nem decisões. Não invente. Se não houver experiência profissional, responda exatamente: SEM EXPERIÊNCIA PROFISSIONAL RELATADA. Escreva em LETRAS MAIÚSCULAS e responda só com o resumo.\n\nRELATO:\n${f.relato}`, { cache: false });
      const t = String(out.text || '').trim().toUpperCase(); if (!t) return;
      await G.patch(id, x => { x.ficha = { ...(x.ficha || {}), experiencia: t, expFonte: 'RESUMO DO RELATO DA ENTREVISTA' }; });
      G.render?.();
    } catch (e) { if (el()) el().textContent = e?.code === 'not_granted' ? 'Permita o uso do Claude para gerar o resumo.' : 'Não foi possível gerar o resumo agora.'; expTried.delete(id); }
  };

  // ao encerrar: reorganiza sozinho se as anotações mudaram desde o último relato
  const autoRelato = async id => {
    const c = await G.store.get('candidates', id); const f = { ...(c?.ficha || {}) }, n = notesOf(f).trim();
    if (!n || (f.relato && f.relatoSig === sig(n))) return;
    G.toast('Organizando o relato da entrevista…');
    let text; try { text = await G.genRelato(c, f); } catch { text = f.relato || localClean(n); }
    if (!text) return;
    await G.patch(id, x => { x.ficha = { ...(x.ficha || {}), relato: text, relatoSig: sig(n) }; });
    if (!f.experiencia || f.expFonte) { await G.patch(id, x => { if (x.ficha) { delete x.ficha.experiencia; delete x.ficha.expFonte; } }).catch(() => {}); expTried.delete(id); G.autoExp(id); }
  };

  /* ---- decisão ---- */
  async function finish(id, later) {
    const err = document.getElementById('dec-err'); err.hidden = true;
    await flush();
    const f = { ...((await G.store.get('candidates', id))?.ficha || {}) }, dec = later ? 'depois' : f.decisao;
    const bad = m => { err.textContent = m; err.hidden = false; return null; };
    if (!dec) return bad('Escolha uma decisão.');
    if (dec === 'teste' && !(f.testeData || G.today())) return bad('Informe a data de início do teste prático.');
    if (dec === 'descl' && (!f.desclCategoria || !String(f.desclMotivo || '').trim())) return bad('Para desclassificar, informe o motivo e a descrição.');
    await autoRelato(id);
    return G.run(() => G.patch(id, c => {
      const g = c.ficha || {}, now = Date.now();
      c.interviewedAt ||= now;
      if (c.interviewStart) c.interviewMinutes = Math.max(1, Math.round((now - c.interviewStart) / 60000));
      if (dec === 'teste') { const d = g.testeData || G.today(); c.stage = 'teste'; c.trialStart = d; c.decision = { type: 'teste', at: now }; G.log(c, `Teste prático iniciado em ${G.fmtDateFull(d)}`); }
      else if (dec === 'contratar') { const d = g.admData || G.today(), m = g.admModelo || G.modelSug(c); c.stage = 'contratado'; c.hiredAt = d; c.hireModel = m; c.decision = { type: 'contratar', model: m, at: now }; G.log(c, `Contratação direta · ${m} · início ${G.fmtDateFull(d)}`); }
      else if (dec === 'descl') { c.stage = 'descl'; c.decision = { type: 'descl', category: g.desclCategoria, reason: String(g.desclMotivo).trim(), at: now }; G.log(c, `Desclassificado: ${g.desclCategoria}`); }
      else { c.stage = 'entrevistada'; c.decision = null; G.log(c, 'Entrevista concluída, aguardando decisão'); }
    }), later ? 'Entrevista salva. Falta decidir.' : 'Decisão registrada.');
  }
  G.act.finishInterview = async btn => { btn.disabled = true; const ok = await finish(btn.dataset.id, false); btn.disabled = false; if (ok) { G.hold = false; G.go('candidato-' + btn.dataset.id); } };
  G.act.decideLater = async btn => { btn.disabled = true; const ok = await finish(btn.dataset.id, true); btn.disabled = false; if (ok) { G.hold = false; G.go('entrevistas'); } };
})();
// entrevista: nome do candidato fixo no topo ao rolar (sem ocupar espaço extra)
(() => {
  if (window.__ivMini) return; window.__ivMini = 1;
  const tick = () => { const on = document.body.classList.contains('in-iv'); const h = on && document.querySelector('.iv-hero'); document.body.classList.toggle('iv-scrolled', !!h && h.getBoundingClientRect().bottom < 70); };
  addEventListener('scroll', tick, { passive: true }); addEventListener('hashchange', () => setTimeout(tick, 60));
})();
