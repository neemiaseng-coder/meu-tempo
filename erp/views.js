/* Telas: Hoje, Triagem, Candidatos, Candidato, Entrevistas, Vagas, Importar. */
(() => {
  'use strict';
  const { G } = window, { html, ico, esc } = G, S = G.S, V = G.views;
  const cands = () => S.candidates;
  const sortBy = (a, f) => [...a].sort((x, y) => f(x) < f(y) ? -1 : f(x) > f(y) ? 1 : 0);
  const schedKey = c => (c.schedule?.date || '9') + (c.schedule?.time || '');
  const head = (title, sub, actions) => html`<div class="head"><div><h1>${title}</h1>${sub ? html`<p>${sub}</p>` : ''}</div><div class="actions">${actions || ''}</div></div>`;
  const newBtn = html`<button class="x-btn primary" type="button" data-act="newCandidate">${ico('plus')} Novo candidato</button>`;
  const who = c => html`<div class="who">${G.av(c.name)}<a class="name" href="#candidato-${c.id}"><strong>${c.name}</strong></a></div>`;

  /* -------------------------------------------------------------- TRIAGEM */
  G.st.skipped = [];
  V.triagem = {
    render() {
      const q = sortBy(cands().filter(c => c.stage === 'novo'), c => c.createdAt);
      const live = q.filter(c => !G.st.skipped.includes(c.id));
      const c = live[0] || q[0];
      const back = html`<a class="back" href="#candidatos">${ico('back')} Candidatos</a>`;
      if (!c) return html`${back}${head('Triagem')}<div class="card"><div class="empty"><h2>Triagem vazia</h2><p>Nenhum candidato esperando. Adicione novos ou volte para o início.</p><button class="x-btn primary" data-act="newCandidate" type="button">${ico('plus')} Novo candidato</button></div></div>`;
      const pos = q.indexOf(c) + 1;
      return html`${back}${head('Triagem', `${q.length} aguardando · decida um por vez`)}
        <div class="card"><div class="body triage"><div class="stack">
          <p class="muted small">Candidato ${pos} de ${q.length}</p>
          <div class="big-name">${c.name}</div>
          <dl class="kv"><dt>Vaga</dt><dd>${c.vacancy || '—'}</dd><dt>Telefone</dt><dd>${G.fmtPhone(c.phone) || '—'}</dd><dt>Cidade</dt><dd>${c.city || '—'}</dd><dt>Origem</dt><dd>${c.source || '—'}</dd><dt>Chegou</dt><dd>${G.ago(c.createdAt)}</dd></dl></div>
          <div class="triage-actions">
            <button class="x-btn primary" type="button" data-act="schedule" data-id="${c.id}">${ico('calendar')} Chamar para entrevista</button>
            <button class="x-btn danger" type="button" data-act="discard" data-id="${c.id}">Desclassificar</button>
            <button class="x-btn ghost" type="button" data-act="skip" data-id="${c.id}">Pular</button>
          </div></div></div>`;
    },
  };
  G.act.skip = btn => { G.st.skipped.push(btn.dataset.id); G.render(); };

  /* ----------------------------------------------------------- CANDIDATOS */
  G.st.stage = 'todos'; G.st.q = ''; G.st.vac = '';
  V.candidatos = {
    render() {
      const all = cands();
      const q = G.norm(G.st.q);
      let list = all.filter(c => (G.st.stage === 'todos' || c.stage === G.st.stage) && (!G.st.vac || c.vacancy === G.st.vac) && (!q || G.norm(`${c.name} ${c.vacancy} ${c.city}`).includes(q) || G.digits(c.phone).includes(G.digits(q)) && G.digits(q).length > 2));
      list = sortBy(list, c => -c.updatedAt);
      const vacs = [...new Set(all.map(c => c.vacancy).filter(Boolean))].sort();
      const n = k => k === 'todos' ? all.length : all.filter(c => c.stage === k).length;
      return html`${head('Candidatos', `${all.length} no total`, html`<a class="x-btn" href="#importar">${ico('upload')} Importar</a>${all.some(c => c.stage === 'novo') ? html`<a class="x-btn" href="#triagem">${ico('inbox')} Triagem</a>` : ''}${newBtn}`)}
        <div class="toolbar">
          <div class="seg">${[{ k: 'todos', label: 'Todos' }, ...G.STAGES].map(s => html`<button type="button" data-act="setStage" data-k="${s.k}" aria-pressed="${G.st.stage === s.k}">${s.label} <em>${n(s.k)}</em></button>`)}</div>
          <input class="input inline" id="cand-q" type="search" placeholder="Buscar nome, telefone, vaga" value="${G.st.q}">
          <select class="input inline" id="cand-vac" aria-label="Filtrar por vaga">${G.options(vacs, G.st.vac, 'Todas as vagas')}</select>
        </div>
        <div class="card"><div class="list">
          ${list.length ? html`<div class="item header"><div class="cell">Candidato</div><div class="cell">Vaga</div><div class="cell">Etapa</div><div class="cell">Próximo passo</div><div class="cell"></div></div>
            ${list.slice(0, 200).map(c => html`<div class="item"><div class="cell">${who(c)}<div class="muted small">${G.fmtPhone(c.phone)}</div></div><div class="cell">${c.vacancy || '—'}</div><div class="cell">${G.chip(c)}</div><div class="cell muted small">${G.nextStep(c)}</div><div class="cell right">${G.primaryBtn(c)}</div></div>`)}`
            : html`<div class="empty"><h2>${all.length ? 'Nenhum candidato neste filtro' : 'Nenhum candidato ainda'}</h2><p>${all.length ? 'Mude o filtro ou a busca.' : 'Adicione o primeiro ou importe uma lista.'}</p></div>`}
        </div></div>`;
    },
    after() {
      const q = document.getElementById('cand-q'), v = document.getElementById('cand-vac');
      q?.addEventListener('input', () => { G.st.q = q.value; G.render(); });
      v?.addEventListener('change', () => { G.st.vac = v.value; G.render(); });
    },
  };
  G.act.staffFrom = btn => { const c = G.byId(btn.dataset.id); if (c) G.openStaff(null, { name: c.name, phone: c.phone, cand: c.id, funcao: '' }); };
  G.act.setStage = btn => { G.st.stage = btn.dataset.k; G.render(); };

  /* ------------------------------------------------------------ CANDIDATO */
  const DISC = ['D', 'I', 'S', 'C'];
  V.candidato = {
    render(r) {
      const c = G.byId(r.id);
      const back = html`<a class="back" href="#candidatos">${ico('back')} Candidatos</a>`;
      if (!c) return html`${back}<div class="card"><div class="empty"><h2>Candidato não encontrado</h2><p>Ele pode ter sido excluído.</p></div></div>`;
      const f = c.ficha || {};
      const ns = [1, 2, 3, 4, 5].map(i => +f['p' + i]).filter(Boolean);
      const avg = ns.length ? (ns.reduce((a, b) => a + b, 0) / ns.length).toFixed(1) : '';
      const hasFicha = !!(f.relato || ns.length || f.discD);
      const exp = G.expOf ? G.expOf(c) : 'ni', EXPL = { sim: ['COM EXPERIÊNCIA', 'v'], nao: ['SEM EXPERIÊNCIA', 'm'], ni: ['EXPERIÊNCIA NÃO INFORMADA', 'n'] }[exp];
      const age = G.ageOf ? G.ageOf(c) : null, ejSt = (/STATUS NO EQUIPE JÁ:\s*([^\n]*)/.exec(f.ejInfo || f.notas || '') || [])[1] || '';
      const extras = (f.ejInfo || G.splitEj?.(f.notas).ej || '').split('\n').filter(l => l && !/^EXPERIÊNCIA:|^STATUS NO EQUIPE JÁ:/.test(l));
      const docs = c.docs || [];
      const row = (...b) => html`<div class="row" style="margin-top:10px">${b}</div>`;
      return html`${back}
        <div class="cd-bar">${G.av(c.name)}<div class="cd-who"><b>${c.name}</b><span>${G.chip(c)}<small>${c.vacancy || 'SEM VAGA'}${c.city ? ' · ' + c.city : ''}</small></span></div>
          <div class="cd-acts">
            ${c.phone ? html`<a class="x-btn icon" title="WhatsApp" aria-label="WhatsApp" target="_blank" rel="noopener" href="${G.waLink(c.phone)}">${ico('phone')}</a>` : ''}
            <button class="x-btn" type="button" data-act="editCandidate" data-id="${c.id}">Editar</button>
            ${G.primary(c).href && !['teste', 'contratado', 'descl'].includes(c.stage) ? G.primaryBtn(c) : ''}
            ${c.stage !== 'descl' ? html`<button class="x-btn danger" type="button" data-act="discard" data-id="${c.id}">Desclassificar</button>` : ''}
            ${!['contratado', 'descl'].includes(c.stage) ? html`<button class="x-btn primary" type="button" data-act="hire" data-id="${c.id}">Contratar</button>` : ''}
          </div></div>
        <div class="cols">
          <div class="stack">
            ${c.stage === 'novo' ? html`<div class="notice"><strong>Na triagem.</strong> <span>Agende a entrevista, ou desclassifique e contrate direto pelos botões do topo.</span>${row(html`<button class="x-btn sm" data-act="schedule" data-id="${c.id}" type="button">Agendar entrevista</button>`)}</div>` : ''}
            ${c.stage === 'agendada' && c.schedule ? html`<section class="card"><header><h2>Entrevista marcada</h2></header><div class="body">
              <p><strong>${G.dayLabel(c.schedule.date)} às ${c.schedule.time}</strong>${c.schedule.place ? ' · ' + c.schedule.place : ''}${c.schedule.by ? ' · com ' + c.schedule.by : ''}</p>
              ${row(html`<a class="x-btn primary sm" href="#entrevista-${c.id}">Iniciar entrevista</a>`, html`<button class="x-btn sm" data-act="schedule" data-id="${c.id}" type="button">Reagendar</button>`,
                c.phone ? html`<a class="x-btn sm" target="_blank" rel="noopener" href="${G.waLink(c.phone, G.waText(c, c.schedule))}">Lembrar no WhatsApp</a>` : '', html`<button class="x-btn ghost sm" data-act="cancelSchedule" data-id="${c.id}" type="button">Cancelar</button>`)}</div></section>` : ''}
            ${c.stage === 'teste' ? html`<section class="card"><header><h2>Teste prático</h2></header><div class="body"><p><strong>${G.nextStep(c)}</strong></p></div></section>` : ''}
            ${c.stage === 'entrevistada' ? html`<div class="notice"><strong>Entrevista feita.</strong> Falta decidir.${row(html`<a class="x-btn primary sm" href="#entrevista-${c.id}">Decidir</a>`)}</div>` : ''}
            ${c.stage === 'contratado' ? html`<div class="notice"><strong>Contratado${c.hireModel ? ' · ' + c.hireModel : ''}</strong>${c.hiredAt ? ' · início ' + G.fmtDateFull(c.hiredAt) : ''}${c.hireObs ? html`<p class="muted">${c.hireObs}</p>` : ''}${row(html`<button class="x-btn primary sm" data-act="staffFrom" data-id="${c.id}" type="button">Adicionar à equipe</button>`, html`<button class="x-btn sm" data-act="hire" data-id="${c.id}" type="button">Corrigir data ou modelo</button>`)}</div>` : ''}
            ${c.stage === 'descl' ? html`<div class="notice ${G.pendOf?.(c) ? 'warn' : ''}"><strong>Desclassificado</strong>${G.pendOf?.(c) ? ' · MOTIVO PENDENTE' : ' · ' + (G.catOf?.(c) || c.decision?.category)}${c.decision?.reason ? html`<p class="muted">${c.decision.reason}</p>` : ''}
              ${row(html`<button class="x-btn ${c.decision?.category ? '' : 'primary'} sm" data-act="discard" data-id="${c.id}" type="button">${c.decision?.category ? 'Corrigir motivo' : 'Informar motivo'}</button>`, html`<button class="x-btn sm" data-act="reopen" data-id="${c.id}" type="button">Reabrir na triagem</button>`)}</div>` : ''}
            ${c.stage === 'free' ? html`<div class="notice"><strong>Banco de Free</strong>${row(html`<button class="x-btn sm" data-act="reopen" data-id="${c.id}" type="button">Reabrir na triagem</button>`)}</div>` : ''}
            <section class="card cd-exp"><header><h2>Experiência</h2><span class="right"><b class="cd-tag" data-k="${EXPL[1]}">${EXPL[0]}</b></span></header><div class="body">
              ${(() => { const parts = (f.experiencia || '').split(' || ENTREVISTA: ').filter(Boolean);
                const fonte = f.expFonte || (parts.length ? 'TRIAGEM (GESTÃO DOM)' : '');
                return parts.length ? html`<div class="cd-relato">${parts.map((t, i) => html`<div class="cd-xp"><small>${i ? 'RELATO NA ENTREVISTA' : fonte}</small><p>${t}</p></div>`)}</div>`
                  : f.relato ? html`<p class="muted small" id="cd-exp-txt">Gerando o resumo a partir do relato da entrevista…</p>`
                  : html`<p class="muted small" id="cd-exp-txt">Sem descrição registrada. A classificação acima vem das respostas do cadastro no Equipe Já; o resumo aparece aqui assim que a entrevista for encerrada.</p>`; })()}
              <p class="cd-src">CLASSIFICAÇÃO: ${f.ejInfo || /STATUS NO EQUIPE JÁ|^EXPERIÊNCIA:/m.test(f.notas || '') ? 'CADASTRO DO EQUIPE JÁ' : f.relato ? 'ENTREVISTA' : 'NÃO INFORMADA'}</p>
              ${!f.experiencia && f.relato ? (setTimeout(() => G.autoExp?.(c.id), 50), '') : ''}
            </div></section>
            <section class="card"><header><h2>Entrevista</h2><span class="right"><a class="x-btn sm" href="#entrevista-${c.id}">${hasFicha ? 'Abrir' : 'Iniciar'}</a></span></header><div class="body stack">
              ${hasFicha ? html`<dl class="kv"><dt>Nota média</dt><dd>${avg ? avg + ' / 5' : '—'}</dd>${DISC.map(k => html`<dt>DISC ${k}</dt><dd>${f['disc' + k] !== undefined && f['disc' + k] !== '' ? f['disc' + k] + '%' : '—'}</dd>`)}</dl>
                ${f.relato ? html`<div><p class="hint">Relato do candidato</p><div class="relato">${f.relato}</div></div>` : f.notas ? html`<div><p class="hint">Anotações</p><div class="relato">${f.notas}</div></div>` : ''}` : html`<p class="muted">Ainda não há entrevista registrada.</p>`}</div></section>
            <section class="card"><header><h2>Histórico</h2></header><div class="body">${(c.log || []).length ? html`<ul class="timeline">${c.log.map(l => html`<li><div><strong>${l.text}</strong><span class="muted small"> · ${G.ago(l.at)}</span></div></li>`)}</ul>` : html`<p class="muted">Sem registros.</p>`}</div></section>
          </div>
          <div class="stack">
            ${G.appsOf(c).length > 1 ? html`<section class="card"><header><h2>Candidaturas</h2><span class="right">${G.appsBadge(c)}</span></header><div class="body"><ol class="apps-mini">${G.appsOf(c).map((a, i) => html`<li class="${a.id === c.id ? 'on' : ''}"><span class="apps-n">${i + 1}ª</span><a href="#candidato-${a.id}">${a.vacancy || 'Sem vaga'}</a>${G.chip(a)}</li>`)}</ol></div></section>` : ''}
            <section class="card"><header><h2>Dados</h2></header><div class="body"><dl class="kv">
              <dt>Vaga</dt><dd>${c.vacancy || '—'}</dd><dt>Nascimento</dt><dd>${f.nascimento ? G.fmtDateFull(f.nascimento) : '—'}${age != null ? html` · <strong${age < 18 ? ' class="cd-minor"' : ''}>${age} anos${age < 18 ? ' · MENOR' : ''}</strong>` : ''}</dd>
              ${ejSt ? html`<dt>Equipe Já</dt><dd>${ejSt}</dd>` : ''}
              <dt>Telefone</dt><dd>${G.fmtPhone(c.phone) || '—'}</dd><dt>CPF</dt><dd>${G.fmtCpf(c.cpf) || '—'}</dd><dt>E-mail</dt><dd class="nouc">${c.email || '—'}</dd><dt>Cidade</dt><dd>${c.city || '—'}</dd><dt>Origem</dt><dd>${c.source || '—'}</dd><dt>Candidatura</dt><dd>${c.createdAt ? G.fmtDateFull(new Date(c.createdAt).toISOString().slice(0, 10)) : 'NÃO INFORMADA'}</dd></dl>${extras.length ? html`<p class="muted small" style="margin-top:10px">${extras.join(' · ')}</p>` : ''}</div></section>
            <section class="card"><header><h2>Documentos</h2><span class="right"><label class="x-btn sm" style="cursor:pointer">${ico('upload')} Anexar<input type="file" id="doc-up" data-id="${c.id}" hidden multiple></label></span></header><div class="body">
              ${docs.length ? html`<div class="docs">${docs.map(d => html`<div class="doc">${ico('file')}<a href="${d.url}" target="_blank" rel="noopener">${d.name}</a><button class="x-btn ghost sm" type="button" data-act="delDoc" data-id="${c.id}" data-doc="${d.id}">Remover</button></div>`)}</div>` : html`<p class="muted small">Currículo, documentos e testes.</p>`}</div></section>
          </div>
        </div>`;
    },
    after() {
      const up = document.getElementById('doc-up');
      up?.addEventListener('change', async () => {
        const id = up.dataset.id, files = [...up.files];
        const assets = await window.claude?.use?.('assets').catch(() => null);
        if (!assets) { G.toast('Anexos exigem permissão de edição neste sistema.', true); return; }
        for (const file of files) {
          if (file.size > 15e6) { G.toast(`${file.name} passa de 15 MB.`, true); continue; }
          const a = await G.run(() => assets.upload(file));
          if (a) await G.run(() => G.patch(id, c => { (c.docs ||= []).push({ id: a.id, url: a.url, name: file.name }); G.log(c, `Documento anexado: ${file.name}`); }), `${file.name} anexado.`);
        }
      });
    },
  };
  G.act.delDoc = btn => G.run(() => G.patch(btn.dataset.id, c => { c.docs = (c.docs || []).filter(d => d.id !== btn.dataset.doc); }), 'Documento removido.');

  /* --------------------------------------------------------------- IMPORTAR */
  const pick = (o, ...keys) => { for (const k of keys) if (o[k] != null && String(o[k]).trim() !== '') return String(o[k]).trim(); return ''; };
  G.saveFile = async (filename, data) => {
    const dl = await window.claude?.use?.('downloads').catch(() => null);
    if (!dl) { G.toast('Download indisponível neste ambiente.', true); return; }
    try { await dl.save({ filename, data }); } catch (e) { if (e?.code !== 'cancelled') G.toast('Download não concluído.', true); }
  };
  V.importar = {
    render() {
      return html`${head('Importar e exportar', 'Traga listas de candidatos e guarde um backup')}
        <div class="cols even"><section class="card"><header><h2>Importar candidatos</h2></header><div class="body stack">
          <p class="muted">Aceita arquivo JSON (lista de candidatos, ou backup deste sistema) ou CSV com cabeçalho: nome, telefone, cpf, vaga, cidade, e-mail. Duplicados (mesmo CPF ou telefone) são ignorados.</p>
          <input class="input" type="file" id="imp-file" accept=".json,.csv,.txt,text/csv,application/json,text/plain">
          <div id="imp-prev" class="muted small"></div>
          <div><button class="x-btn primary" type="button" id="imp-go" data-act="doImport" disabled>Importar</button></div></div></section>
        <section class="card"><header><h2>Exportar</h2></header><div class="body stack">
          <p class="muted">${S.candidates.length} candidatos e ${S.vacancies.length} vagas.</p>
          <div class="row"><button class="x-btn" type="button" data-act="expJson">Backup completo (JSON)</button><button class="x-btn" type="button" data-act="expCsv">Candidatos (CSV)</button></div></div></section></div>`;
    },
    after() {
      const inp = document.getElementById('imp-file');
      inp?.addEventListener('change', async () => {
        G.hold = true; G.st.imp = null;
        const f = inp.files[0]; if (!f) return;
        const text = await f.text();
        try { G.st.imp = G.parseImport(text, f.name); } catch (e) { document.getElementById('imp-prev').textContent = 'Arquivo não reconhecido: ' + e.message; return; }
        const known = new Set(S.candidates.flatMap(c => [G.digits(c.cpf), G.digits(c.phone)].filter(Boolean)));
        const fresh = G.st.imp.candidates.filter(c => ![G.digits(c.cpf), G.digits(c.phone)].filter(Boolean).some(k => known.has(k)));
        G.st.imp.fresh = fresh;
        document.getElementById('imp-prev').textContent = `${G.st.imp.candidates.length} lidos · ${fresh.length} novos · ${G.st.imp.candidates.length - fresh.length} já existentes${G.st.imp.vacancies.length ? ` · ${G.st.imp.vacancies.length} vagas` : ''}`;
        document.getElementById('imp-go').disabled = !fresh.length && !G.st.imp.vacancies.length;
      });
    },
    leave() { G.hold = false; G.st.imp = null; },
  };
  const csvRows = t => { const rows = []; let row = [], cur = '', q = false; const sep = t.split('\n')[0].includes(';') ? ';' : ',';
    for (let i = 0; i < t.length; i++) { const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { row.push(cur); cur = ''; } else if (ch === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; } else cur += ch; }
    if (cur || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row); } return rows.filter(r => r.some(x => x.trim())); };
  G.parseImport = (text, name) => {
    let list, vacancies = [], full = false;
    if (/\.csv$/i.test(name)) { const [h, ...rest] = csvRows(text); const keys = h.map(G.norm); list = rest.map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]]))); }
    else { const clean = text.replace(/```(?:json)?/gi, '').trim(); const i0 = clean.search(/[\[{]/), i1 = Math.max(clean.lastIndexOf(']'), clean.lastIndexOf('}')); const j = JSON.parse(i0 >= 0 ? clean.slice(i0, i1 + 1) : clean); if (!Array.isArray(j) && Array.isArray(j.candidatos)) j.candidates = j.candidatos; if (Array.isArray(j)) list = j; else if (Array.isArray(j.candidates)) { list = j.candidates; full = true; vacancies = j.vacancies || []; } else throw new Error('esperava uma lista'); }
    const UP = s => String(s ?? '').trim().toUpperCase();
    const nk = s => G.norm(String(s)).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const isoD = s => { s = String(s || '').trim(); let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return `${m[1]}-${m[2]}-${m[3]}`; m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(s); if (m) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return ''; };
    const hhmm = s => { const m = /(\d{1,2})[:h](\d{2})/.exec(String(s || '')); return m ? `${m[1].padStart(2, '0')}:${m[2]}` : ''; };
    const stageOf = s => { const n = G.norm(s || ''); if (/reprov|desclass|elimin|recus/.test(n)) return 'descl'; if (/contrat|admit|aprovad/.test(n)) return 'contratado'; if (/teste|experien|trial/.test(n)) return 'teste'; if (/free|banco/.test(n)) return 'free'; if (/entrevistad|realizad/.test(n)) return 'entrevistada'; if (/agend|marcad/.test(n)) return 'agendada'; return 'novo'; };
    const catOf = s => { const n = G.norm(s || ''); if (!n) return ''; return G.CATEGORIES.find(c => G.norm(c) === n) || G.CATEGORIES.find(c => n.includes(G.norm(c)) || G.norm(c).includes(n)) || (/trabalhist/.test(n) ? G.CATEGORIES[0] : /crimin|antecedent/.test(n) ? G.CATEGORIES[1] : /experien/.test(n) ? G.CATEGORIES[2] : /desist/.test(n) ? G.CATEGORIES[3] : /perfil/.test(n) ? G.CATEGORIES[4] : /compare|faltou/.test(n) ? G.CATEGORIES[5] : /horario|disponib/.test(n) ? G.CATEGORIES[6] : /salar|pretens/.test(n) ? G.CATEGORIES[7] : /document/.test(n) ? G.CATEGORIES[8] : 'OUTROS'); };
    const candidates = list.map(o0 => {
      if (full && o0.stage && o0.id) return o0;
      const o = Object.fromEntries(Object.entries(o0).map(([k, v]) => [nk(k), v]));
      const g = (...ks) => { for (const k of ks) if (o[k] != null && String(o[k]).trim() !== '') return String(o[k]).trim(); return ''; };
      const c = G.newCandidate({ name: UP(g('name', 'nome', 'candidato', 'nome_completo')), phone: g('phone', 'telefone', 'celular', 'whatsapp', 'fone'), cpf: g('cpf'), email: g('email', 'e_mail').toLowerCase(),
        city: UP(g('city', 'cidade')), vacancy: UP(g('vacancy', 'vaga', 'cargo', 'funcao')), source: UP(g('source', 'origem', 'fonte')) || 'IMPORTAÇÃO' });
      const cad = isoD(g('data_cadastro', 'cadastro', 'data_inscricao', 'data', 'created_at'));
      if (cad) c.createdAt = c.updatedAt = new Date(cad + 'T12:00:00').getTime();
      const f = c.ficha;
      const set = (k, ...ks) => { const v = g(...ks); if (v) f[k] = k === 'nascimento' ? (isoD(v) || v) : UP(v); };
      set('bairro', 'bairro'); set('nascimento', 'nascimento', 'data_nascimento'); set('idade', 'idade'); set('inicio', 'inicio', 'disponibilidade', 'disponibilidade_inicio');
      const extra = []; for (const [k, lb] of [['estado_civil', 'ESTADO CIVIL'], ['escolaridade', 'ESCOLARIDADE'], ['experiencia', 'EXPERIÊNCIA'], ['pretensao_salarial', 'PRETENSÃO SALARIAL'], ['endereco', 'ENDEREÇO'], ['cnh', 'CNH'], ['filhos', 'FILHOS']]) { const v = g(k); if (v) extra.push(`${lb}: ${v}`); }
      const obs = g('observacoes', 'observacao', 'obs', 'anotacoes', 'notas', 'comentarios', 'historico');
      const notas = [...extra, obs].filter(Boolean).join('\n'); if (notas) f.notas = UP(notas);
      const rel = g('relato', 'resumo'); if (rel) f.relato = UP(rel);
      for (const k of ['d', 'i', 's', 'c']) { const v = g('disc_' + k); if (v !== '' && !isNaN(+String(v).replace('%', ''))) f['disc' + k.toUpperCase()] = String(v).replace('%', '').trim(); }
      const st = stageOf(g('status', 'etapa', 'situacao', 'fase'));
      const ed = isoD(g('entrevista_data', 'data_entrevista')), eh = hhmm(g('entrevista_hora', 'hora_entrevista', 'horario_entrevista'));
      const now = c.createdAt;
      if (st === 'agendada' && ed) { c.stage = 'agendada'; c.schedule = { date: ed, time: eh || '09:00', place: UP(g('local_entrevista', 'local')), by: UP(g('entrevistador', 'responsavel')) }; c.scheduledAt = now; }
      else if (st === 'entrevistada') { c.stage = 'entrevistada'; c.interviewedAt = ed ? new Date(ed + 'T12:00:00').getTime() : now; if (ed) c.schedule = { date: ed, time: eh || '09:00', place: '', by: UP(g('entrevistador')) }; }
      else if (st === 'teste') { c.stage = 'teste'; c.interviewedAt = now; c.trialStart = isoD(g('data_teste', 'inicio_teste')) || G.today(); c.decision = { type: 'teste', at: now }; }
      else if (st === 'contratado') { c.stage = 'contratado'; c.interviewedAt = now; c.hiredAt = isoD(g('data_contratacao', 'data_admissao', 'admissao')) || G.today(); c.decision = { type: 'contratar', at: now }; }
      else if (st === 'free') { c.stage = 'free'; c.decision = { type: 'free', at: now }; }
      else if (st === 'descl') { const mot = g('motivo_desclassificacao', 'motivo', 'motivo_reprovacao'); const desc = g('descricao_desclassificacao', 'descricao_motivo', 'detalhe_motivo'); c.stage = 'descl'; c.decision = { type: 'descl', category: catOf(mot) || 'OUTROS', reason: UP(desc || (catOf(mot) && G.norm(catOf(mot)) === G.norm(mot) ? '' : mot) || 'MOTIVO NÃO INFORMADO NO SISTEMA ANTIGO') || 'IMPORTADO DO SISTEMA ANTIGO', at: now }; }
      G.log(c, `Importado (${st === 'novo' ? 'triagem' : G.stage(c.stage).label})`);
      return c;
    }).filter(c => c.name);
    if (!candidates.length) throw new Error('nenhum candidato com nome');
    return { candidates, vacancies };
  };
  G.act.doImport = async btn => {
    const imp = G.st.imp; if (!imp) return;
    btn.disabled = true;
    let n = 0;
    await G.run(async () => {
      for (const v of imp.vacancies) await G.store.set('vacancies', v);
      for (const c of imp.fresh) { await G.store.set('candidates', c); n++; }
    });
    G.hold = false; G.st.imp = null;
    G.toast(`${n} candidatos importados.`);
    G.go('candidatos');
  };
  G.act.expJson = () => G.saveFile(`gestao-backup-${G.today()}.json`, JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), candidates: S.candidates, vacancies: S.vacancies }, null, 1));
  G.act.expCsv = () => {
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['nome', 'telefone', 'cpf', 'email', 'cidade', 'vaga', 'etapa', 'origem', 'entrevista']].concat(S.candidates.map(c => [c.name, G.fmtPhone(c.phone), G.fmtCpf(c.cpf), c.email, c.city, c.vacancy, G.stage(c.stage).label, c.source, c.schedule ? `${G.fmtDateFull(c.schedule.date)} ${c.schedule.time}` : '']));
    G.saveFile(`candidatos-${G.today()}.csv`, '﻿' + rows.map(r => r.map(q).join(',')).join('\n'));
  };
})();
