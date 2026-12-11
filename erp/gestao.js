/* Camada de dados e navegação do LUNEX RH dentro do Artifact.
   Substitui o Worker (D1, R2 e login do ChatGPT Sites) por: banco do Artifact (db),
   armazenamento de arquivos (assets) e downloads. As telas originais chamam /api/... e
   continuam iguais; este arquivo responde a essas chamadas. */
(function () {
  'use strict';
  if (window.__gestao) return;
  window.__gestao = true;

  /* ---------------------------------------------------------------- navegação */
  const FILES = {
    '/': 'processo-seletivo.html', '/gestao/': 'inicio.html', '/gestao/mais/': 'mais.html',
    '/processo-seletivo/': 'processo-seletivo.html', '/triagem/': 'triagem.html',
    '/banco-de-free/': 'banco-de-free.html', '/desclassificados/': 'desclassificados.html',
    '/mapa-de-equipe/': 'mapa-de-equipe.html', '/plano-original.html': 'plano-original.html',
    '/gestao/importar-equipeja/': 'importar.html', '/gestao/importacao/': 'importar.html',
  };
  const PAGE = document.querySelector('meta[name="gestao-page"]')?.content || '';

  function mapApp(raw) {
    let u;
    try { u = new URL(raw, location.href); } catch { return null; }
    if (u.origin !== location.origin) return null;
    const file = Object.hasOwn(FILES, u.pathname) ? FILES[u.pathname] : null;
    if (!file) return null;
    const p = new URLSearchParams(u.search);
    for (const [k, v] of new URLSearchParams(u.hash.replace(/^#/, ''))) p.set(k, v);
    const s = p.toString();
    return file + (s ? '#' + s : '');
  }
  window.__mapApp = mapApp;

  function go(raw) {
    const target = mapApp(raw) ?? (/^[a-z-]+\.html(#.*)?$/.test(raw) ? raw : null);
    if (target == null) { location.assign(raw); return; }
    const [file, ...rest] = target.split('#');
    const hash = rest.join('#');
    if (PAGE && file === PAGE + '.html') {
      location.hash = hash ? '#' + hash : '';
      location.reload();
    } else location.href = target;
  }
  window.__go = go;

  // Parâmetros da página: antes ficavam na query (?modulo=...&q=...) e agora vão no hash.
  window.__P = () => {
    const p = new URLSearchParams(location.search);
    for (const [k, v] of new URLSearchParams(location.hash.replace(/^#/, ''))) p.set(k, v);
    return p;
  };
  window.__PAGE = PAGE;

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest?.('a[href]');
    if (!a || a.hasAttribute('download') || a.target === '_blank') return;
    const raw = a.getAttribute('href');
    if (raw.startsWith('/api/exportacao')) { event.preventDefault(); exportAll().catch(showError); return; }
    if (raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/_blob/')) {
      if (mapApp(raw) != null) { event.preventDefault(); go(raw); }
      return;
    }
    if (/^[a-z-]+\.html(#.*)?$/.test(raw)) { event.preventDefault(); go(raw); }
  });
  document.addEventListener('submit', event => {
    const form = event.target;
    if (event.defaultPrevented || !(form instanceof HTMLFormElement)) return;
    const action = form.getAttribute('action');
    if (!action || (form.method || 'get').toLowerCase() !== 'get') return;
    if (!/^[a-z-]+\.html$/.test(action) && !(action.startsWith('/') && mapApp(action) != null)) return;
    event.preventDefault();
    go(action + '?' + new URLSearchParams(new FormData(form)));
  });

  /* ------------------------------------------------------------ capacidades */
  function claudeApi() {
    if (window.claude?.use) return window.claude;
    try { return window.parent?.claude?.use ? window.parent.claude : null; } catch { return null; }
  }
  const caps = new Map();
  function use(name) {
    if (caps.has(name)) return caps.get(name);
    const api = claudeApi();
    if (!api) return Promise.resolve(null);
    const promise = api.use(name).catch(() => null);
    caps.set(name, promise);
    return promise;
  }
  async function waitClaude(ms) {
    const end = Date.now() + ms;
    while (!claudeApi() && Date.now() < end) await new Promise(r => setTimeout(r, 100));
    return claudeApi();
  }
  function showError(error) {
    const text = error?.message || 'Não foi possível concluir.';
    let box = document.getElementById('gestao-aviso');
    if (!box) {
      box = document.createElement('div');
      box.id = 'gestao-aviso';
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:520px;margin:auto;padding:12px 14px;border-radius:12px;background:#192822;color:#fff;font:14px system-ui,sans-serif;box-shadow:0 8px 24px #0004';
      document.body.append(box);
      box.onclick = () => box.remove();
    }
    box.textContent = text;
  }
  window.__showError = showError;

  async function save(filename, blob) {
    const downloads = await use('downloads');
    if (!downloads) throw new Error('O download não está disponível nesta visualização.');
    await downloads.save({ filename, data: blob });
  }
  window.__save = save;

  /* ---------------------------------------------------------------- utilidades */
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
  function hashKey(text) {
    // Dois hashes de 53 bits (cyrb53) viram um id curto e seguro para o banco.
    const h = seed => {
      let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
      for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
    };
    return h(1) + h(2);
  }
  const clone = value => JSON.parse(JSON.stringify(value));
  function stable(value) {
    if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
    if (value && typeof value === 'object') {
      return '{' + Object.keys(value).sort().filter(k => value[k] !== undefined).map(k => JSON.stringify(k) + ':' + stable(value[k])).join(',') + '}';
    }
    return JSON.stringify(value);
  }
  const normText = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();

  let dbPromise;
  function getDb() { return dbPromise ||= use('db'); }
  async function needDb() {
    const db = await getDb();
    if (!db) throw new ApiError(401, 'O banco de dados não está disponível. Abra o sistema pelo link do Claude, com a conta autorizada.');
    return db;
  }
  class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
  async function readAll(name) {
    const db = await needDb();
    const snap = await db.collection(name).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  async function readOne(path) {
    const db = await needDb();
    const snap = await db.doc(path).get();
    return snap.exists ? snap.data() : null;
  }
  async function write(path, data) { const db = await needDb(); await db.doc(path).set(clone(data)); }
  async function remove(path) { const db = await needDb(); await db.doc(path).delete(); }
  async function inBatches(items, size, fn) {
    for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
  }

  /* ------------------------------------------------------- vagas (Equipe Já) */
  async function readSnapshot() {
    const chunks = await readAll('equipeja');
    return chunks.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })).flatMap(c => c.rows || []);
  }
  function mergeSnapshot(jobs, rows) {
    const phone = value => String(value ?? '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    for (const row of rows) {
      let job = jobs.find(item => normText(item.title) === normText(row.vacancy));
      if (!job) { job = { title: row.vacancy, people: [] }; jobs.push(job); }
      const matches = job.people.filter(person => person.date === row.date &&
        normText(person.name) === normText(row.name) && phone(person.telefone) === phone(row.telefone));
      const fields = {
        name: row.name, date: row.date, telefone: row.telefone, group: 'unknown',
        sourceStage: 'Informações recebidas', sourcePending: row.status === 'Triagem',
        sourceRejected: row.status === 'Desclassificado', sourceSyncedAt: row.syncedAt,
        ...(row.cpf ? { cpf: row.cpf } : {}),
      };
      if (matches.length === 1) Object.assign(matches[0], fields);
      else if (!matches.length) job.people.push(fields);
    }
    return jobs;
  }
  // Páginas de recrutamento esperam esta promessa antes de usar a lista de vagas.
  window.__dataReady = (async () => {
    if (document.readyState === 'loading') await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve));
    if (typeof vacancies === 'undefined') return;
    try {
      if (!(await waitClaude(4000)) || !(await getDb())) {
        document.addEventListener('DOMContentLoaded', () => showError(new Error('O banco de dados não está disponível nesta visualização. Abra pelo link do Claude, com a conta autorizada.')));
        return;
      }
      mergeSnapshot(vacancies, await readSnapshot());
    } catch { /* a página segue com a lista base */ }
  })();
  window.__afterData = fn => window.__dataReady.then(fn, fn);

  /* -------------------------------------------------------------------- fichas */
  const json = (body, status = 200) => ({ status, body });

  async function listInterviews() {
    const rows = await readAll('interviews');
    rows.sort((a, b) => (b.updatedAt - a.updatedAt) || a.id.localeCompare(b.id));
    return rows.map(row => ({ ...row.doc, revision: row.revision }));
  }

  async function putInterview(id, record) {
    const body = JSON.stringify(record);
    if (body.length > 240000) return json({ error: 'Ficha muito extensa.' }, 413);
    if (!record || record.id !== id || !Number.isSafeInteger(record.revision) || record.revision < 0 ||
        !record.values || Array.isArray(record.values) || typeof record.values !== 'object' ||
        Object.values(record.values).some(value => typeof value !== 'string') ||
        typeof record.notes !== 'string' ||
        (record.finalized !== undefined && typeof record.finalized !== 'boolean') ||
        (record.organized !== undefined && typeof record.organized !== 'string') ||
        (record.finalNotes !== undefined && typeof record.finalNotes !== 'string')) {
      return json({ error: 'Ficha inválida.' }, 400);
    }
    const { revision, ...document } = clone(record);
    const current = await readOne('interviews/' + id);
    const oldValues = current ? current.doc.values : {};
    const decisionChanged = record.values.decisaoEntrevista &&
      (record.values.decisaoEntrevista !== oldValues.decisaoEntrevista ||
       record.values.motivoDecisaoEntrevista !== oldValues.motivoDecisaoEntrevista ||
       record.values.categoriaDesclassificacao !== oldValues.categoriaDesclassificacao);
    let written = false;
    if (revision === 0) {
      if (!current) { await write('interviews/' + id, { doc: document, revision: 1, updatedAt: Date.now() }); written = true; }
    } else if (current && current.revision === revision) {
      await write('interviews/' + id, { doc: document, revision: revision + 1, updatedAt: Date.now() });
      written = true;
    }
    if (written) {
      if (decisionChanged) {
        const at = Date.now();
        const eventId = 'interview:' + id + ':' + (revision + 1);
        if (!(await readOne('events/' + eventId))) {
          await write('events/' + eventId, { createdAt: at, doc: {
            interviewId: id, name: record.values.nome, vacancy: record.values.vaga, cpf: record.values.cpf || '',
            status: record.values.decisaoEntrevista, reason: record.values.motivoDecisaoEntrevista || '',
            category: record.values.categoriaDesclassificacao || '', at, user: 'gestao' } });
        }
      }
      return json({ revision: revision + 1 });
    }
    if (current && stable(current.doc) === stable(document)) return json({ revision: current.revision });
    return json({ error: 'A ficha mudou em outro dispositivo.' }, 409);
  }

  async function deleteInterview(id, revision) {
    if (!Number.isSafeInteger(revision) || revision < 1) return json({ error: 'Versão inválida.' }, 400);
    const current = await readOne('interviews/' + id);
    if (current && current.revision !== revision) {
      return json({ error: 'A ficha mudou em outro dispositivo. Reabra o sistema antes de excluir.' }, 409);
    }
    if (current) await remove('interviews/' + id);
    return json({ deleted: true });
  }

  /* ------------------------------------------------------ triagem e histórico */
  async function triageHistoryGet() {
    const [triage, interviews] = await Promise.all([readAll('triage'), readAll('interviews')]);
    const rows = [...triage.map(r => ({ record: r.doc, updatedAt: r.updatedAt })),
      ...interviews.map(r => ({ record: r.doc, updatedAt: r.updatedAt }))]
      .sort((a, b) => b.updatedAt - a.updatedAt);
    const superseded = new Set(rows.flatMap(({ record }) => [record.previousInterviewId, record.values?.entrevistaAnterior].filter(Boolean)));
    const entries = rows.map(({ record, updatedAt }) => {
      if (record.status) return { ...record, status: record.status === 'Desclassificada' ? 'Reprovado' : record.status };
      if (superseded.has(record.id)) return null;
      const values = record.values;
      if (!values?.nome?.trim()) return null;
      return { name: values.nome, vacancy: values.vaga,
        status: values.decisaoEntrevista === 'Aprovada para teste' ? 'Aprovado' : values.decisaoEntrevista === 'Desclassificada' ? 'Reprovado' : ['Contratação', 'Banco de Free'].includes(values.decisaoEntrevista) ? values.decisaoEntrevista : 'Entrevista',
        reason: values.motivoDecisaoEntrevista, category: values.categoriaDesclassificacao || '', cpf: values.cpf || '',
        at: Number(values.dataDecisaoEntrevista) || record.triageScheduledAt || updatedAt, date: values.data,
        time: values.horarioEntrevista, interviewId: record.id };
    }).filter(Boolean).sort((a, b) => b.at - a.at);
    // Decisões importadas do Equipe Já ajustam a visão atual sem apagar o histórico local.
    const jobs = mergeSnapshot([], await readSnapshot());
    for (const job of jobs) for (const person of job.people) {
      if (!person.sourceRejected || !person.sourceSyncedAt) continue;
      const at = Date.parse(person.sourceSyncedAt);
      const previous = entries.find(entry => entry.name === person.name && entry.vacancy === job.title);
      if (previous && Number(previous.at) > at) continue;
      if (previous) {
        if (previous.status !== 'Reprovado') {
          previous.reason = 'Desclassificado no Equipe Já. Motivo não disponível na consulta.';
          previous.category = '';
        }
        previous.status = 'Reprovado'; previous.source = 'Equipe Já'; previous.cpf = person.cpf || previous.cpf; previous.at = at;
      } else entries.push({ name: person.name, vacancy: job.title, cpf: person.cpf || '', status: 'Reprovado',
        reason: 'Desclassificado no Equipe Já. Motivo não disponível na consulta.', category: '', at, source: 'Equipe Já' });
    }
    entries.sort((a, b) => Number(b.at) - Number(a.at));
    const seen = new Set();
    return json(entries.filter(entry => {
      const key = JSON.stringify([entry.vacancy, normText(entry.name)]);
      if (seen.has(key)) return false; seen.add(key); return true;
    }));
  }

  async function triageHistoryPost(input) {
    const name = input?.name?.trim?.();
    const vacancy = input?.vacancy?.trim?.();
    const reason = input?.reason?.trim?.();
    if (!name || name.length > 200 || !vacancy || vacancy.length > 200 || !reason || reason.length > 500) {
      return json({ error: 'Informe um motivo de até 500 caracteres.' }, 400);
    }
    const at = Date.now();
    const reasons = ['Processo Trabalhista', 'Processos Criminais', 'Sem Experiência', 'Desistência', 'Perfil Desalinhado'];
    const restarting = input.restart === true && input.status === 'Aberto';
    const rejection = !restarting && input.status !== 'Aprovado';
    if (rejection && (!reasons.includes(input.category) || !reason)) return json({ error: 'Selecione o motivo e descreva a decisão.' }, 400);
    const record = { name, vacancy, reason, category: input.category || '', cpf: typeof input.cpf === 'string' ? input.cpf.replace(/\D/g, '') : '', at, user: 'gestao',
      status: restarting ? 'Aberto' : input.status === 'Aprovado' ? 'Aprovado' : 'Reprovado', restart: restarting,
      previousInterviewId: typeof input.previousInterviewId === 'string' ? input.previousInterviewId : '',
      person: restarting ? Object.fromEntries(['name', 'cpf', 'telefone', 'nascimento', 'email', 'cidade', 'experience', 'date', 'group'].filter(key => typeof input.person?.[key] === 'string').map(key => [key, input.person[key].slice(0, 2000)])) : undefined };
    const doc = clone(record);
    await write('events/' + uid(), { createdAt: at, doc });
    await write('triage/' + hashKey(JSON.stringify([vacancy, name])), { updatedAt: at, doc });
    return json({ saved: true });
  }

  /* ------------------------------------------------------------------- anexos */
  const documentTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  async function documents(method, id, documentId, searchParams, req) {
    if (!(await readOne('interviews/' + id))) return json({ error: 'Ficha indisponível.' }, 404);
    const db = await needDb();
    if (method === 'GET' && !documentId) {
      const snap = await db.collection('docs').where('interviewId', '==', id).get();
      return json(snap.docs.map(d => d.data()).map(({ assetId, url, interviewId, ...rest }) => rest)
        .sort((a, b) => new Date(b.uploaded) - new Date(a.uploaded)));
    }
    if (method === 'GET' && documentId) {
      const row = await readOne('docs/' + id + '_' + documentId);
      if (!row) return json({ error: 'Documento indisponível.' }, 404);
      const response = await fetch(row.url);
      if (!response.ok) return json({ error: 'Documento indisponível.' }, 404);
      return { raw: new Response(await response.blob(), { headers: { 'Content-Type': 'application/octet-stream' } }) };
    }
    if (method === 'DELETE' && documentId) {
      const row = await readOne('docs/' + id + '_' + documentId);
      if (row) {
        await remove('docs/' + id + '_' + documentId);
        try { (await use('assets'))?.delete(row.assetId); } catch { /* arquivo órfão não impede a exclusão */ }
      }
      return json({ deleted: true });
    }
    if (method === 'POST' && !documentId) {
      const kind = searchParams.get('tipo');
      const type = req.headers.get('Content-Type');
      if (!['disc', 'cpf', 'geral'].includes(kind) || !documentTypes.includes(type)) return json({ error: 'Formato de arquivo inválido.' }, 415);
      const bytes = await req.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > 8 * 1024 * 1024) return json({ error: 'O arquivo precisa ter até 8 MB.' }, 413);
      const existing = await db.collection('docs').where('interviewId', '==', id).get();
      if (existing.size >= 100) return json({ error: 'Limite de 100 documentos por ficha.' }, 409);
      const assets = await use('assets');
      if (!assets) return json({ error: 'O envio de anexos exige permissão de edição neste sistema.' }, 403);
      const name = (searchParams.get('nome') || 'Documento').slice(0, 180);
      const docId = uid();
      const uploaded = await assets.upload(new Blob([bytes], { type }));
      const uploadedAt = new Date().toISOString();
      await write('docs/' + id + '_' + docId, { interviewId: id, id: docId, name, type, kind, uploaded: uploadedAt, assetId: uploaded.id, url: uploaded.url });
      return json({ id: docId, name, type, kind }, 201);
    }
    return json({ error: 'Use a leitura local no navegador.' }, 404);
  }

  /* --------------------------------------------------------------- exportação */
  async function exportAll() {
    const [interviews, triage, events, positions] = await Promise.all([readAll('interviews'), readAll('triage'), readAll('events'), readAll('positions')]);
    const data = {
      version: 2,
      interviews: interviews.map(r => ({ id: r.id, document: r.doc, revision: r.revision, updatedAt: r.updatedAt })),
      triage: triage.map(r => ({ id: r.id, document: r.doc, updatedAt: r.updatedAt })),
      selectionEvents: events.map(r => ({ id: r.id, document: r.doc, createdAt: r.createdAt })),
      positions: positions.map(({ id, ...rest }) => ({ id, ...rest })),
    };
    await save('gestao-lunex-backup.json', new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  }
  window.__exportAll = exportAll;

  /* ------------------------------------------------------- mapa de equipe 5x2 */
  const baseline = [
    { city: 'birigui', sector: 'preparacao', counts: [1, 2, 2] },
    { city: 'birigui', sector: 'salao', counts: [1, 3, 4] },
    { city: 'birigui', sector: 'caixa', counts: [1, 1, 1] },
    { city: 'birigui', sector: 'cozinha', counts: [1, 6, 4] },
    { city: 'aracatuba', sector: 'cozinha', counts: [1, 6, 4] },
    { city: 'aracatuba', sector: 'caixa', counts: [1, 1, 2] },
    { city: 'birigui', sector: 'motoboy', counts: [0, 0, 18] },
    { city: 'aracatuba', sector: 'motoboy', counts: [0, 0, 15] },
  ];
  const emptyWeek = '-------';
  const roleKeys = ['supervisao', 'clt', 'freelancer'];
  const statusKeys = ['open', 'active', 'trial', 'inactive'];
  const freeStatusKeys = ['vip'];
  const vinculoKeys = ['registered', 'fixed_extra'];
  const initial = new Map();
  const allowed = new Set();
  for (const { city, sector, counts } of baseline) {
    allowed.add(city + '/' + sector);
    const roles = ['Supervisão', 'CLT', 'Free'];
    for (const [role, count] of counts.entries()) {
      for (let slot = 1; slot <= count; slot++) {
        const id = `${city}-${sector}-${role}-${slot}`;
        const position = sector === 'motoboy' ? `Motoboy ${slot}` : role === 0 && count === 1 ? roles[role] : `${roles[role]} ${slot}`;
        initial.set(id, { id, city, sector, position, name: '', contact: '', revision: 0, base: true,
          planned_role: roleKeys[role], role: roleKeys[role], week_a: emptyWeek, week_b: emptyWeek,
          in_trial: 0, staffing_status: 'open', inactive_reason: '' });
      }
    }
  }
  const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const posFields = ['id', 'city', 'sector', 'position', 'name', 'revision', 'role', 'week_a', 'week_b', 'in_trial', 'staffing_status', 'contact', 'free_status', 'inactive_reason', 'vinculo'];
  const pick = row => Object.fromEntries(posFields.map(k => [k, row[k] === undefined ? null : row[k]]));

  function formatName(name) {
    return name.trim().toLocaleLowerCase('pt-BR').replace(/\p{L}[\p{L}\p{M}]*/gu, (word, offset, fullName) => {
      if (offset > 0 && /\s/.test(fullName[offset - 1]) && /^(da|das|de|do|dos|e)$/.test(word)) return word;
      return word.replace(/^\p{L}/u, first => first.toLocaleUpperCase('pt-BR'));
    });
  }
  function normalizePosition({ free_status, ...row }) {
    let role = row.role || initial.get(row.id)?.role || '';
    if (!role && /\b(free|freelancer)\b/i.test(row.position)) role = 'freelancer';
    if (!role && /\bclt\b/i.test(row.position)) role = 'clt';
    if (!role && /^supervis/i.test(row.position)) role = 'supervisao';
    const name = formatName(row.name);
    const legacyStatus = row.staffing_status ?? (row.in_trial ? 'trial' : 'active');
    const staffing_status = name ? ((role === 'freelancer' && free_status) || legacyStatus) : 'open';
    const position = role === 'freelancer' ? row.position.replace(/^Freelancer(?=\s*\d*$)/i, 'Free') : row.position;
    const plannedRole = initial.get(row.id)?.planned_role ?? null;
    return { ...row, position, name, staffing_status, base: plannedRole !== null, planned_role: plannedRole, role };
  }
  const matches = (row, fields) => row && Object.entries(fields).every(([key, value]) => value === null || row[key] === value);
  async function savedPosition(id) {
    const row = await readOne('positions/' + id);
    return row && !row.removed ? pick(row) : null;
  }
  async function loadPositions() {
    const rows = (await readAll('positions')).filter(row => !row.removed).sort((a, b) => (a.createdAt - b.createdAt) || a.id.localeCompare(b.id));
    const positions = new Map(initial);
    for (const row of rows) positions.set(row.id, normalizePosition(pick(row)));
    return [...positions.values()];
  }
  const withMeta = (row, previous) => ({ ...row, removed: 0, createdAt: previous?.createdAt ?? Date.now() });

  async function createPosition(row) {
    const { id, city, sector, position, name, role, week_a, week_b, in_trial, staffing_status, contact, free_status, inactive_reason, vinculo } = row;
    if (!(await readOne('positions/' + id))) {
      await write('positions/' + id, withMeta({ id, city, sector, position, name, revision: 1, role: role ?? '', week_a: week_a ?? emptyWeek,
        week_b: week_b ?? emptyWeek, in_trial: in_trial ?? 0, staffing_status, contact: contact ?? '', free_status: free_status ?? '', inactive_reason: inactive_reason ?? '', vinculo: vinculo ?? '' }));
    }
    const stored = await savedPosition(id);
    if (!matches(stored, row)) return json({ error: 'Esta posição já foi gravada. Recarregue o mapa antes de tentar novamente.' }, 409);
    return json(normalizePosition(stored), 201);
  }

  async function updatePosition(id, revision, fields) {
    const { position, name, role, week_a, week_b, in_trial, staffing_status, contact, free_status, inactive_reason, vinculo } = fields;
    const base = initial.get(id);
    const raw = await readOne('positions/' + id);
    let result = null;
    if (base && revision === 0) {
      if (!raw) {
        result = pick({ id, city: base.city, sector: base.sector, position, name, revision: 1, role: role ?? base.role,
          week_a: week_a ?? emptyWeek, week_b: week_b ?? emptyWeek, in_trial: in_trial ?? 0, staffing_status, contact: contact ?? '',
          free_status: free_status ?? '', inactive_reason: inactive_reason ?? '', vinculo: vinculo ?? '' });
        await write('positions/' + id, withMeta(result));
      }
    } else if (raw && !raw.removed && raw.revision === revision) {
      const old = pick(raw);
      result = { ...old, position, name, role: role ?? old.role, week_a: week_a ?? old.week_a, week_b: week_b ?? old.week_b,
        in_trial: in_trial ?? old.in_trial,
        staffing_status: name === '' ? null : (staffing_status ?? old.staffing_status),
        contact: contact ?? old.contact, free_status: free_status ?? old.free_status,
        inactive_reason: inactive_reason ?? old.inactive_reason, vinculo: vinculo ?? old.vinculo ?? '', revision: revision + 1 };
      await write('positions/' + id, withMeta(result, raw));
    }
    if (result) return json(normalizePosition(result));
    const stored = await savedPosition(id);
    if (matches(stored, fields)) return json(normalizePosition(stored));
    return stored ? json({ error: 'A posição mudou em outra aba. Recarregue o mapa antes de editar.' }, 409) : json({ error: 'Posição não encontrada.' }, 404);
  }

  async function deletePosition(body) {
    const { id, revision } = body ?? {};
    if (initial.has(id)) return json({ error: 'As posições previstas no plano são protegidas.' }, 403);
    if (typeof id !== 'string' || !uuidV4.test(id) || !Number.isSafeInteger(revision) || revision < 1) return json({ error: 'Posição inválida.' }, 400);
    const raw = await readOne('positions/' + id);
    const stored = raw && !raw.removed ? pick(raw) : null;
    if (!stored) return json({ error: 'Posição não encontrada.' }, 404);
    if (stored.revision !== revision) return json({ error: 'A posição mudou em outra aba. Recarregue o mapa antes de excluir.' }, 409);
    const { role, staffing_status } = normalizePosition(stored);
    if (role !== 'clt' && role !== 'supervisao' && staffing_status !== 'trial') {
      return json({ error: 'Fora de CLT e supervisão, só é possível excluir vagas extras em teste ou em andamento.' }, 403);
    }
    await write('positions/' + id, { ...raw, removed: 1, revision: stored.revision + 1, name: '', contact: '', position: 'Excluída',
      in_trial: 0, staffing_status: null, free_status: '', inactive_reason: '', week_a: emptyWeek, week_b: emptyWeek });
    return json({ id });
  }

  async function positionsApi(method, body) {
    if (method === 'GET') return json(await loadPositions());
    if (!['POST', 'PATCH', 'DELETE'].includes(method)) return json({ error: 'Método inválido.' }, 405);
    if (method === 'DELETE') return deletePosition(body);
    const position = typeof body?.position === 'string' ? body.position.trim() : '';
    const name = typeof body?.name === 'string' ? formatName(body.name) : null;
    if (!position || position.length > 80 || name === null || name.length > 120) return json({ error: 'Confira a posição e o nome informados.' }, 400);
    const { id, city, sector, revision } = body;
    const { role = null, week_a = null, week_b = null, in_trial = null, staffing_status = null } = body;
    const contact = typeof body.contact === 'string' ? body.contact.trim() : body.contact ?? null;
    if (contact !== null && (typeof contact !== 'string' || contact.length > 40)) return json({ error: 'Informe um contato com até 40 caracteres.' }, 400);
    if (role !== null && !roleKeys.includes(role)) return json({ error: 'Selecione uma categoria válida.' }, 400);
    const vinculo = typeof body.vinculo === 'string' ? body.vinculo : null;
    if (vinculo && !vinculoKeys.includes(vinculo)) return json({ error: 'Selecione um vínculo válido.' }, 400);
    for (const week of [week_a, week_b]) {
      if (week !== null && (typeof week !== 'string' || !/^[TF-]{7}$/.test(week) || week.replaceAll('T', '').length < 2)) {
        return json({ error: 'Cada semana deve ter sete dias e no máximo cinco dias de trabalho.' }, 400);
      }
    }
    if (in_trial !== null && in_trial !== 0 && in_trial !== 1) return json({ error: 'Selecione uma situação de teste válida.' }, 400);
    const specialStatus = freeStatusKeys.includes(staffing_status);
    if (staffing_status !== null && !statusKeys.includes(staffing_status) && !specialStatus) return json({ error: 'Selecione um status válido.' }, 400);
    const creating = method === 'POST';
    if (creating ? (typeof id !== 'string' || !uuidV4.test(id) || typeof city !== 'string' || typeof sector !== 'string' || !allowed.has(`${city}/${sector}`)) :
      (typeof id !== 'string' || (!initial.has(id) && !uuidV4.test(id)) || !Number.isSafeInteger(revision) || revision < 0)) {
      return json({ error: creating ? 'Selecione um setor da unidade.' : 'Posição inválida.' }, 400);
    }
    if (specialStatus) {
      const previous = role === null && !creating ? await savedPosition(id) : null;
      const effectiveRole = role ?? (previous ? normalizePosition(previous).role : initial.get(id)?.role);
      if (!name || effectiveRole !== 'freelancer') return json({ error: 'Selecione esse status para um Free com nome preenchido.' }, 400);
    }
    const reason = typeof body.inactive_reason === 'string' ? body.inactive_reason.trim() : '';
    if (staffing_status === 'inactive' && (!reason || reason.length > 240)) return json({ error: 'Informe o motivo da inativação em até 240 caracteres.' }, 400);
    const nextStatus = specialStatus ? 'active' : staffing_status;
    const preserveFreeStatus = name && nextStatus === null && in_trial === null && (role === null || role === 'freelancer');
    const fields = { position, name, contact, role, week_a, week_b, vinculo: name ? vinculo : '',
      in_trial: name ? (nextStatus === null ? in_trial : Number(nextStatus === 'trial')) : 0,
      staffing_status: name ? (nextStatus ?? (in_trial === 1 ? 'trial' : in_trial === 0 ? 'active' : null)) : null,
      free_status: preserveFreeStatus ? null : specialStatus ? staffing_status : '',
      inactive_reason: preserveFreeStatus ? null : staffing_status === 'inactive' ? reason : '' };
    return creating ? createPosition({ id, city, sector, ...fields }) : updatePosition(id, revision, fields);
  }

  /* --------------------------------------------------------------- roteamento */
  async function route(req) {
    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;
    if (path === '/api/posicoes') {
      let body;
      if (method !== 'GET') { try { body = JSON.parse(await req.text()); } catch { return json({ error: 'Formato inválido.' }, 400); } }
      return positionsApi(method, body);
    }
    if (path === '/api/interviews' && method === 'GET') return json(await listInterviews());
    if (path === '/api/selection/events' && method === 'GET') {
      const rows = await readAll('events');
      return json(rows.sort((a, b) => b.createdAt - a.createdAt).map(r => r.doc));
    }
    if (path === '/api/triage/history') {
      if (method === 'GET') return triageHistoryGet();
      if (method === 'POST') return triageHistoryPost(await req.json().catch(() => null));
    }
    const attachment = /^\/api\/interviews\/([a-f0-9-]{36})\/documents(?:\/([a-f0-9-]{36}))?$/.exec(path);
    if (attachment) return documents(method, attachment[1], attachment[2], url.searchParams, req);
    const one = /^\/api\/interviews\/([a-f0-9-]{36})$/.exec(path);
    if (one && method === 'PUT') {
      let record;
      try { record = JSON.parse(await req.text()); } catch { return json({ error: 'Ficha inválida.' }, 400); }
      return putInterview(one[1], record);
    }
    if (one && method === 'DELETE') return deleteInterview(one[1], Number(req.headers.get('If-Match')));
    return json({ error: 'Rota inválida.' }, 404);
  }

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    let req;
    try { req = new Request(input, init); } catch { return nativeFetch(input, init); }
    const url = new URL(req.url);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return nativeFetch(input, init);
    try {
      const result = await route(req);
      if (result.raw) return result.raw;
      return new Response(JSON.stringify(result.body), { status: result.status, headers: { 'Content-Type': 'application/json' } });
    } catch (error) {
      if (error instanceof ApiError) return new Response(JSON.stringify({ error: error.message }), { status: error.status, headers: { 'Content-Type': 'application/json' } });
      console.error('gestao:', error);
      const quota = error?.code === 'quota_exceeded';
      return new Response(JSON.stringify({ error: quota ? 'O banco de dados atingiu o limite de armazenamento.' : 'Banco de dados indisponível.' }), { status: quota ? 507 : 503, headers: { 'Content-Type': 'application/json' } });
    }
  };

  /* ----------------------------------------------------------- painel inicial */
  async function fillCounts() {
    const nodes = document.querySelectorAll('[data-count]');
    if (!nodes.length) return;
    try {
      if (!(await waitClaude(4000)) || !(await getDb())) throw new Error('indisponível');
      const [interviews, events, positions] = await Promise.all([readAll('interviews'), readAll('events'), readAll('positions')]);
      const counts = { interviews: interviews.length, events: events.length, positions: initial.size + positions.filter(p => !p.removed && !initial.has(p.id)).length };
      for (const node of nodes) node.textContent = String(counts[node.dataset.count] ?? '—');
    } catch {
      for (const node of nodes) node.textContent = 'Indisponível';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillCounts); else fillCounts();

  /* ------------------------------------------------------------- importações */
  window.__importer = {
    async equipeJa(rows) {
      if (!Array.isArray(rows) || !rows.length || rows.length > 3000 ||
          rows.some(row => !row.name || !row.vacancy || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(row.date) ||
            row.date < '2026-11-01' || !['Triagem', 'Desclassificado'].includes(row.status) || !/^\d{10,13}$/.test(row.telefone))) {
        throw new Error('Lote inválido. Confira nome, vaga, data, situação e telefone de cada candidatura.');
      }
      const now = new Date().toISOString();
      const cleaned = rows.map(({ name, vacancy, date, status, telefone, cpf }) => ({ name, vacancy, date, status, telefone, cpf, syncedAt: now }));
      const chunks = [];
      for (let i = 0; i < cleaned.length; i += 120) chunks.push(cleaned.slice(i, i + 120));
      await inBatches(chunks.map((rows, index) => [index, rows]), 3, ([index, part]) => write('equipeja/c' + String(index).padStart(3, '0'), { rows: part }));
      const old = await readAll('equipeja');
      for (const doc of old) if (Number(doc.id.slice(1)) >= chunks.length) await remove('equipeja/' + doc.id);
      return cleaned.length;
    },
    async backup(data) {
      if (!data || !Array.isArray(data.interviews ?? []) || ![1, 2].includes(data.version)) throw new Error('Formato de backup incompatível.');
      let count = 0;
      const jobs = [];
      for (const row of data.interviews ?? []) {
        if (data.version === 1) {
          const doc = typeof row.document === 'string' ? JSON.parse(row.document) : row.document;
          if (row.triage === true) jobs.push(['triage/' + hashKey(row.id), { updatedAt: row.updated_at, doc }]);
          else jobs.push(['interviews/' + row.id, { doc, revision: row.revision || 1, updatedAt: row.updated_at }]);
        } else jobs.push(['interviews/' + row.id, { doc: row.document, revision: row.revision || 1, updatedAt: row.updatedAt }]);
      }
      for (const row of data.triage ?? []) jobs.push(['triage/' + row.id, { updatedAt: row.updatedAt, doc: row.document }]);
      for (const row of data.selectionEvents ?? []) {
        const doc = typeof row.document === 'string' ? JSON.parse(row.document) : row.document;
        jobs.push(['events/' + row.id, { createdAt: row.createdAt ?? row.created_at, doc }]);
      }
      for (const row of data.positions ?? []) {
        const { id, owner_id, ...rest } = row;
        jobs.push(['positions/' + id, { ...rest, id, removed: rest.removed ? 1 : 0, createdAt: rest.createdAt ?? Date.now() }]);
      }
      await inBatches(jobs, 3, async ([path, doc]) => {
        // Mantém o que já existe: importar o mesmo backup duas vezes não sobrescreve edições novas.
        if (!(await readOne(path))) { await write(path, doc); count++; }
      });
      return { received: jobs.length, inserted: count };
    },
  };
})();
