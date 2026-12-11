/* Equipe: colaboradores por unidade e setor, com a cobertura de cada dia da semana frente ao necessário. */
(() => {
  'use strict';
  const { G } = window, { html, ico } = G, S = G.S;
  G.st.eqU = ''; G.st.eqS = '';
  const nameOf = (list, id) => list.find(x => x.id === id)?.nome || '';

  G.views.equipe = {
    render() {
      const units = [...S.unidades].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      const head = actions => html`<div class="head"><div><h1>Equipe</h1><p>Colaboradores por setor e cobertura da semana</p></div><div class="actions">${actions || ''}</div></div>`;
      const mapa = html`<a class="x-btn" href="mapa-de-equipe.html">${ico('team')} Mapa 5x2</a>`;
      if (!units.length) return html`${head(mapa)}<div class="card"><div class="empty"><h2>Cadastre unidades e setores</h2><p>Em Configurações, cadastre a unidade, os setores e quantos colaboradores precisa por dia. A equipe aparece aqui.</p><a class="x-btn primary" href="#config">${ico('cog')} Ir para Configurações</a></div></div>`;
      const unit = units.find(u => u.id === G.st.eqU) || units[0];
      const sets = S.setores.filter(s => s.unidade === unit.id).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      const sec = sets.find(s => s.id === G.st.eqS) || sets[0];
      const staff = sec ? S.staff.filter(p => p.setor === sec.id).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')) : [];
      const act = html`${mapa}${sec ? html`<button class="x-btn primary" type="button" data-act="staffNew">${ico('plus')} Novo colaborador</button>` : ''}`;
      const cover = sec ? html`<div class="cover">${G.dayNames.map(([d, l]) => { const have = staff.filter(p => (p.days || []).includes(d) && p.status !== 'AFASTADO').length, need = (sec.need || {})[d] ?? 0;
        const st = !need && !have ? 'none' : have < need ? 'low' : have > need ? 'over' : 'ok';
        return html`<div class="cv ${st}"><span>${l}</span><b>${have}<small>/${need}</small></b><em>${st === 'low' ? `FALTAM ${need - have}` : st === 'over' ? `SOBRAM ${have - need}` : st === 'ok' ? 'COMPLETO' : '—'}</em></div>`; })}</div>` : '';
      return html`${head(act)}
        <div class="toolbar"><select class="input inline" id="eq-u" aria-label="Unidade">${units.map(u => html`<option value="${u.id}" ${u.id === unit.id ? 'selected' : ''}>${u.nome}${nameOf(S.empresas, u.empresa) ? ' · ' + nameOf(S.empresas, u.empresa) : ''}</option>`)}</select>
          <div class="seg">${sets.map(s => html`<button type="button" data-act="eqSet" data-id="${s.id}" aria-pressed="${s.id === sec?.id}">${s.nome} <em>${S.staff.filter(p => p.setor === s.id).length}</em></button>`)}</div></div>
        ${!sets.length ? html`<div class="card"><div class="empty"><h2>Esta unidade ainda não tem setores</h2><p>Cadastre os setores e a quantidade por dia em Configurações.</p><a class="x-btn primary" href="#config">${ico('cog')} Configurações</a></div></div>` : html`
        <section class="card"><header><div><h2>Cobertura da semana · ${sec.nome}</h2><p class="how">Escalados no dia / necessários. Vermelho: faltam colaboradores. Azul: acima do necessário.</p></div></header><div class="body">${cover}</div></section>
        <section class="card" style="margin-top:16px"><header><h2>Colaboradores</h2><span class="chip">${staff.length}</span></header><div class="list">
          ${staff.length ? staff.map(p => html`<div class="item staff"><div class="cell"><strong>${p.name}</strong><div class="muted small">${nameOf(S.funcoes, p.funcao) || 'SEM FUNÇÃO'}${p.phone ? ' · ' + G.fmtPhone(p.phone) : ''}</div></div>
            <div class="cell days">${G.dayNames.map(([d, l]) => html`<i class="${(p.days || []).includes(d) ? 'on' : ''}">${l[0]}</i>`)}</div><div class="cell"><span class="chip ${p.status === 'ATIVO' ? 'accent' : p.status === 'EM TESTE' ? 'warn' : ''}">${p.status || 'ATIVO'}</span></div>
            <div class="cell right"><button class="x-btn ghost sm" type="button" data-act="staffEdit" data-id="${p.id}">Editar</button></div></div>`) : html`<div class="empty"><h2>Nenhum colaborador neste setor</h2><p>Adicione o primeiro ou use "Adicionar à equipe" em um candidato contratado.</p></div>`}</div></section>`}`;
    },
    after() { document.getElementById('eq-u')?.addEventListener('change', e => { G.st.eqU = e.target.value; G.st.eqS = ''; G.render(); }); },
  };
  G.act.eqSet = btn => { G.st.eqS = btn.dataset.id; G.render(); };
  G.act.staffNew = () => G.openStaff();
  G.act.staffEdit = btn => G.openStaff(S.staff.find(p => p.id === btn.dataset.id));
  G.openStaff = (p, seed) => {
    const o = p || { days: [1, 2, 3, 4, 5], status: 'ATIVO', unidade: G.st.eqU || S.unidades[0]?.id || '', setor: G.st.eqS || '', ...(seed || {}) };
    const setOpts = u => S.setores.filter(s => s.unidade === u).map(s => html`<option value="${s.id}" ${s.id === o.setor ? 'selected' : ''}>${s.nome}</option>`);
    G.modal(html`<div class="dh"><h2>${p ? 'Editar colaborador' : 'Novo colaborador'}</h2></div><div class="db form">
      <label class="lb"><span class="req">Nome</span><input class="input" id="st-n" value="${o.name || ''}" autocomplete="off"></label>
      <div class="grid2"><label class="lb"><span>Telefone</span><input class="input" id="st-p" inputmode="tel" value="${G.fmtPhone(o.phone || '')}"></label>
        <label class="lb"><span>Função</span><select class="input" id="st-f">${G.raw(`<option value="">—</option>`)}${S.funcoes.map(f => html`<option value="${f.id}" ${f.id === o.funcao ? 'selected' : ''}>${f.nome}</option>`)}</select></label></div>
      <div class="grid2"><label class="lb"><span class="req">Unidade</span><select class="input" id="st-u">${S.unidades.map(u => html`<option value="${u.id}" ${u.id === o.unidade ? 'selected' : ''}>${u.nome}</option>`)}</select></label>
        <label class="lb"><span class="req">Setor</span><select class="input" id="st-s">${setOpts(o.unidade)}</select></label></div>
      <div class="lb"><span>Dias de trabalho</span><div class="radios" id="st-d">${G.dayNames.map(([d, l]) => html`<label><input type="checkbox" value="${d}" ${(o.days || []).includes(d) ? 'checked' : ''}><span>${l}</span></label>`)}</div></div>
      <label class="lb"><span>Situação</span><select class="input" id="st-t">${G.options(['ATIVO', 'EM TESTE', 'AFASTADO'], o.status || 'ATIVO')}</select></label>
      <p class="errtxt" id="st-err" role="alert" hidden>Informe nome, unidade e setor.</p></div>
      <div class="df">${p ? html`<button class="x-btn danger" data-act="staffDel" data-id="${p.id}" type="button" style="margin-right:auto">Excluir</button>` : ''}<button class="x-btn ghost" data-act="close" type="button">Cancelar</button><button class="x-btn primary" data-act="staffSave" data-id="${p?.id || ''}" data-cand="${o.cand || ''}" type="button">Salvar</button></div>`, d => {
      d.querySelector('#st-u').addEventListener('change', e => { d.querySelector('#st-s').innerHTML = setOpts(e.target.value).map(x => x.s).join('') || ''; });
    });
  };
  G.act.staffSave = async btn => {
    const d = btn.closest('dialog'), name = d.querySelector('#st-n').value.trim(), unidade = d.querySelector('#st-u').value, setor = d.querySelector('#st-s').value;
    if (!name || !unidade || !setor) { d.querySelector('#st-err').hidden = false; return; }
    const old = btn.dataset.id ? S.staff.find(p => p.id === btn.dataset.id) : null;
    const o = { ...(old || { id: G.uid() }), name, phone: G.digits(d.querySelector('#st-p').value), funcao: d.querySelector('#st-f').value, unidade, setor, status: d.querySelector('#st-t').value,
      days: [...d.querySelectorAll('#st-d input:checked')].map(i => +i.value) };
    if (btn.dataset.cand) o.cand = btn.dataset.cand;
    btn.disabled = true;
    const ok = await G.run(() => G.store.set('staff', o), 'Colaborador salvo.');
    if (ok) { G.st.eqU = unidade; G.st.eqS = setor; d.close(); if (btn.dataset.cand) G.go('equipe'); } else btn.disabled = false;
  };
  G.act.staffDel = async btn => { btn.disabled = true; await G.run(() => G.store.del('staff', btn.dataset.id), 'Colaborador excluído.'); G.close(); };
})();
