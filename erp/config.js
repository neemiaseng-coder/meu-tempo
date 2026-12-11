/* Configurações: empresas, unidades, setores (com quantidade de colaboradores por dia), funções e vagas. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S;
  const DAYS = [[1, 'SEG'], [2, 'TER'], [3, 'QUA'], [4, 'QUI'], [5, 'SEX'], [6, 'SÁB'], [0, 'DOM']];
  const nameOf = (list, id, key = 'nome') => list.find(x => x.id === id)?.[key] || '';
  const sorted = (l, k = 'nome') => [...l].sort((a, b) => String(a[k]).localeCompare(String(b[k]), 'pt-BR'));
  G.dayNames = DAYS;
  const DEF = {
    empresas: { title: 'EMPRESAS', one: 'EMPRESA', col: 'empresas', fields: [{ k: 'nome', l: 'NOME DA EMPRESA', req: 1 }, { k: 'cnpj', l: 'CNPJ' }],
      cols: [['EMPRESA', o => o.nome], ['CNPJ', o => o.cnpj || '—']] },
    unidades: { title: 'UNIDADES', one: 'UNIDADE', col: 'unidades', fields: [{ k: 'nome', l: 'NOME DA UNIDADE', req: 1 }, { k: 'empresa', l: 'EMPRESA', sel: () => S.empresas.map(e => [e.id, e.nome]) }, { k: 'cidade', l: 'CIDADE' }],
      cols: [['UNIDADE', o => o.nome], ['EMPRESA', o => nameOf(S.empresas, o.empresa) || '—'], ['CIDADE', o => o.cidade || '—']] },
    setores: { title: 'SETORES E COLABORADORES POR DIA', one: 'SETOR', col: 'setores', fields: [{ k: 'nome', l: 'NOME DO SETOR', req: 1 }, { k: 'unidade', l: 'UNIDADE', sel: () => S.unidades.map(e => [e.id, e.nome]), req: 1 }, { k: 'need', l: 'QUANTOS COLABORADORES POR DIA', week: 1 }],
      cols: [['SETOR', o => o.nome], ['UNIDADE', o => nameOf(S.unidades, o.unidade) || '—'], ['POR DIA', o => DAYS.map(([d, l]) => `${l} ${(o.need || {})[d] ?? 0}`).join(' · ')]] },
    funcoes: { title: 'FUNÇÕES', one: 'FUNÇÃO', col: 'funcoes', fields: [{ k: 'nome', l: 'NOME DA FUNÇÃO', req: 1 }], cols: [['FUNÇÃO', o => o.nome]] },
    vagas: { title: 'VAGAS', one: 'VAGA', col: 'vacancies', nk: 'title', fields: [{ k: 'title', l: 'TÍTULO DA VAGA', req: 1 }, { k: 'funcao', l: 'FUNÇÃO', sel: () => S.funcoes.map(e => [e.id, e.nome]) }, { k: 'unidade', l: 'UNIDADE', sel: () => S.unidades.map(e => [e.id, e.nome]) },
      { k: 'empresa', l: 'EMPRESA', sel: () => S.empresas.map(e => [e.id, e.nome]) }, { k: 'kind', l: 'TIPO', sel: () => [['CLT', 'CLT'], ['FREE', 'FREE']] }, { k: 'active', l: 'SITUAÇÃO', sel: () => [['1', 'ABERTA'], ['0', 'PAUSADA']], bool: 1 }],
      cols: [['VAGA', o => o.title], ['FUNÇÃO', o => nameOf(S.funcoes, o.funcao) || '—'], ['UNIDADE', o => nameOf(S.unidades, o.unidade) || '—'], ['TIPO', o => String(o.kind || '').toUpperCase() || '—'], ['SITUAÇÃO', o => o.active === false ? 'PAUSADA' : 'ABERTA']] },
  };
  const ORDER = ['empresas', 'unidades', 'setores', 'funcoes', 'vagas'];
  G.st.cfg = G.keep('cfg') && DEF[G.keep('cfg')] ? G.keep('cfg') : 'empresas';
  const listOf = k => S[DEF[k].col] || [];

  G.views.config = {
    render() {
      const k = G.st.cfg, d = DEF[k], list = sorted(listOf(k), d.nk || 'nome');
      const hint = { empresas: 'Cadastre as empresas para as quais você recruta.', unidades: 'Cada unidade pertence a uma empresa. É onde as entrevistas e a equipe acontecem.', setores: 'Defina os setores de cada unidade e quantos colaboradores são necessários em cada dia da semana. O menu Equipe usa isso para mostrar o que falta.', funcoes: 'Cargos e funções usados nas vagas e na equipe.', vagas: 'As vagas aparecem para escolha ao cadastrar candidatos.' }[k];
      const need = k === 'unidades' && !S.empresas.length ? 'Cadastre uma empresa primeiro para vincular às unidades.' : k === 'setores' && !S.unidades.length ? 'Cadastre uma unidade primeiro.' : '';
      return html`<div class="head"><div><h1>Configurações</h1><p>Cadastros do sistema</p></div><div class="actions"><button class="x-btn primary" type="button" data-act="cfgNew">${ico('plus')} Nova ${d.one.toLowerCase()}</button></div></div>
        <div class="seg" style="margin-bottom:14px;flex-wrap:wrap">${ORDER.map(o => html`<button type="button" data-act="cfgTab" data-k="${o}" aria-pressed="${o === k}">${DEF[o].title} <em>${listOf(o).length}</em></button>`)}</div>
        <section class="card"><header><div><h2>${d.title}</h2><p class="how">${hint}</p></div></header>
          ${need ? html`<div class="notice warn" style="margin:14px 18px 0">${need}</div>` : ''}
          <div class="list">${list.length ? html`<div class="item header cfg">${d.cols.map(c => html`<div class="cell">${c[0]}</div>`)}<div class="cell"></div></div>
            ${list.map(o => html`<div class="item cfg">${d.cols.map(c => html`<div class="cell">${c[1](o)}</div>`)}<div class="cell right"><button class="x-btn ghost sm" type="button" data-act="cfgEdit" data-id="${o.id}">Editar</button><button class="x-btn ghost sm" type="button" data-act="cfgDel" data-id="${o.id}">Excluir</button></div></div>`)}`
            : html`<div class="empty"><h2>Nenhum cadastro ainda</h2><p>Use o botão acima para criar o primeiro.</p></div>`}</div></section>`;
    },
  };
  G.act.cfgTab = btn => { G.st.cfg = btn.dataset.k; G.keep('cfg', G.st.cfg); G.render(); };
  G.act.cfgNew = () => openForm(G.st.cfg);
  G.act.cfgEdit = btn => openForm(G.st.cfg, listOf(G.st.cfg).find(x => x.id === btn.dataset.id));
  G.act.cfgDel = btn => {
    const k = G.st.cfg, o = listOf(k).find(x => x.id === btn.dataset.id); if (!o) return;
    G.modal(html`<div class="dh"><h2>Excluir ${DEF[k].one.toLowerCase()}?</h2></div><div class="db"><p><b>${o[DEF[k].nk || 'nome']}</b> será removido. Cadastros que usam este item ficam sem vínculo.</p></div>
      <div class="df"><button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn danger solid" data-act="cfgDoDel" data-id="${o.id}" type="button">Excluir</button></div>`);
  };
  G.act.cfgDoDel = async btn => { btn.disabled = true; await G.run(() => G.store.del(DEF[G.st.cfg].col, btn.dataset.id), 'Excluído.'); G.close(); };

  function openForm(k, o) {
    const d = DEF[k];
    G.modal(html`<div class="dh"><h2>${o ? 'Editar' : 'Nova'} ${d.one.toLowerCase()}</h2></div><div class="db form" data-k="${k}">
      ${d.fields.map(f => f.week ? html`<div class="lb"><span>${f.l}</span><div class="weekin">${DAYS.map(([n, l]) => html`<label><span>${l}</span><input class="input" type="number" min="0" max="99" inputmode="numeric" data-w="${n}" value="${(o?.need || {})[n] ?? 0}"></label>`)}</div></div>`
        : f.sel ? html`<label class="lb"><span class="${f.req ? 'req' : ''}">${f.l}</span><select class="input" data-f="${f.k}">${f.bool ? '' : html`<option value="">${f.req ? 'SELECIONE' : '—'}</option>`}${f.sel().map(([v, t]) => html`<option value="${v}" ${(f.bool ? String(o?.[f.k] === false ? 0 : 1) : String(o?.[f.k] ?? '')) === String(v) || (f.k === 'kind' && String(o?.kind || '').toUpperCase() === v) ? 'selected' : ''}>${t}</option>`)}</select></label>`
        : html`<label class="lb"><span class="${f.req ? 'req' : ''}">${f.l}</span><input class="input" data-f="${f.k}" value="${o?.[f.k] ?? ''}" autocomplete="off"></label>`)}
      <p class="errtxt" id="cf-err" role="alert" hidden>Preencha os campos obrigatórios.</p></div>
      <div class="df"><button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn primary" data-act="cfgSave" data-id="${o?.id || ''}" type="button">Salvar</button></div>`, dlg => dlg.querySelector('[data-f]')?.focus());
  }
  G.act.cfgSave = async btn => {
    const k = G.st.cfg, d = DEF[k], dlg = btn.closest('dialog');
    const o = btn.dataset.id ? { ...listOf(k).find(x => x.id === btn.dataset.id) } : { id: G.uid() };
    let ok = true;
    for (const f of d.fields) {
      if (f.week) { o.need = {}; dlg.querySelectorAll('[data-w]').forEach(i => { o.need[i.dataset.w] = Math.max(0, Math.min(99, parseInt(i.value, 10) || 0)); }); continue; }
      const el = dlg.querySelector(`[data-f="${f.k}"]`); let v = el.value.trim();
      if (f.req && !v) { ok = false; el.setAttribute('aria-invalid', 'true'); }
      o[f.k] = f.bool ? v !== '0' : v;
    }
    dlg.querySelector('#cf-err').hidden = ok;
    if (!ok) return;
    if (k === 'vagas') { o.kind = o.kind || 'CLT'; if (o.active === undefined) o.active = true; }
    btn.disabled = true;
    const done = await G.run(() => G.store.set(d.col, o), 'Salvo.');
    if (done) dlg.close(); else btn.disabled = false;
  };
})();
