/* LUNEX ERP · ponte entre o sistema de RH e o LUNEX Core (Supabase).
   Implementa a mesma interface que o sistema usava (window.claude.use: db, assets, downloads, sample),
   então toda a lógica original continua igual; só muda onde os dados ficam. */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

const URL_ = 'https://yzlvpbaobgermogwuypx.supabase.co';
const KEY = 'sb_publishable_g9qdkBJEazsQDLGJ_SZQ1g_s14H6yNI';
const $ = id => document.getElementById(id);
const mock = window.__lxMock || null; // usado só nos testes automáticos
const sb = mock ? null : createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const rh = () => sb.schema('rh').from('docs');

let user = null, ws = null, wsList = [];
const cache = {};        // coleção -> Map(id -> objeto)
const listeners = {};    // coleção -> [callback]
let loaded = null;

const snap = col => ({ docs: [...(cache[col] || new Map()).entries()].map(([id, d]) => ({ id, data: () => d })) });
const emit = col => (listeners[col] || []).forEach(cb => { try { cb(snap(col)); } catch (e) { console.error(e); } });
const put = (col, id, data) => (cache[col] ||= new Map()).set(id, data);

async function loadAll() {
  if (mock) { for (const [col, list] of Object.entries(mock.data || {})) for (const d of list) put(col, d.id, d); return; }
  let from = 0;
  for (;;) {
    const { data, error } = await rh().select('collection,id,data').eq('customer_id', ws).range(from, from + 999);
    if (error) throw error;
    for (const r of data) put(r.collection, r.id, r.data);
    if (data.length < 1000) break;
    from += 1000;
  }
  sb.channel('rh-docs-' + ws)
    .on('postgres_changes', { event: '*', schema: 'rh', table: 'docs', filter: 'customer_id=eq.' + ws }, p => {
      const r = p.new && Object.keys(p.new).length ? p.new : p.old;
      if (!r?.collection) return;
      if (p.eventType === 'DELETE') cache[r.collection]?.delete(r.id); else put(r.collection, r.id, r.data);
      emit(r.collection);
    }).subscribe();
}

const err = (e, fallback) => { const x = new Error(e?.message || fallback || 'Não foi possível salvar.'); x.code = e?.code === '42501' ? 'denied' : e?.code; return x; };

const db = {
  doc(path) {
    const i = path.indexOf('/'), col = path.slice(0, i), id = path.slice(i + 1);
    return {
      async set(obj) {
        if (!mock) { const { error } = await rh().upsert({ customer_id: ws, collection: col, id, data: obj }); if (error) throw err(error); }
        put(col, id, obj); emit(col);
      },
      async get() {
        if (mock) { const d = cache[col]?.get(id); return { exists: !!d, data: () => d && structuredClone(d) }; }
        const { data, error } = await rh().select('data').eq('customer_id', ws).eq('collection', col).eq('id', id).maybeSingle();
        if (error) throw err(error, 'Não foi possível ler.');
        if (data) put(col, id, data.data);
        return { exists: !!data, data: () => data?.data };
      },
      async delete() {
        if (!mock) { const { error } = await rh().delete().eq('customer_id', ws).eq('collection', col).eq('id', id); if (error) throw err(error); }
        cache[col]?.delete(id); emit(col);
      },
    };
  },
  collection(col) {
    const api = {
      onSnapshot(cb, onErr) { (listeners[col] ||= []).push(cb); loaded.then(() => cb(snap(col)), e => onErr?.(e)); return () => { listeners[col] = (listeners[col] || []).filter(x => x !== cb); }; },
      where(field, op, value) { return { get: async () => { await loaded; const docs = [...(cache[col] || new Map()).values()].filter(d => op === '==' ? d[field] === value : true); return { docs: docs.map(d => ({ id: d.id, data: () => d })) }; } }; },
      async get() { await loaded; return snap(col); },
    };
    return api;
  },
};

/* anexos: bucket privado; o link guarda só o caminho e abre com URL temporária */
const assets = {
  async upload(file) {
    const safe = file.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(-80);
    const path = `${ws}/${crypto.randomUUID()}-${safe}`;
    if (!mock) { const { error } = await sb.storage.from('rh-docs').upload(path, file, { contentType: file.type || 'application/octet-stream' }); if (error) throw err(error, 'Falha ao enviar o arquivo.'); }
    return { id: path, url: '#arquivo=' + encodeURIComponent(path) };
  },
};
document.addEventListener('click', async e => {
  const a = e.target.closest('a[href^="#arquivo="]'); if (!a) return;
  e.preventDefault(); e.stopPropagation();
  const path = decodeURIComponent(a.getAttribute('href').slice(9));
  const w = window.open('', '_blank');
  const { data, error } = await sb.storage.from('rh-docs').createSignedUrl(path, 300);
  if (error || !data?.signedUrl) { w?.close(); window.G?.toast?.('Não foi possível abrir o arquivo.', true); return; }
  if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
}, true);

const downloads = {
  async save({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: /\.json$/i.test(filename) ? 'application/json' : /\.csv$/i.test(filename) ? 'text/csv;charset=utf-8' : 'application/octet-stream' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  },
};

/* IA (relato e resumo): função do servidor; sem chave configurada, o sistema copia as anotações */
async function sample(prompt) {
  if (mock) throw Object.assign(new Error('indisponível'), { code: 'unavailable' });
  const { data, error } = await sb.functions.invoke('lunex-ai', { body: { prompt } });
  if (error || !data?.text) throw Object.assign(new Error(data?.error || 'indisponível'), { code: 'unavailable' });
  return { text: data.text };
}

/* ------------------------------------------------------------- acesso e tela */
try { const box = $('lx-auth-login'); window.LunexAccess && LunexAccess.mount({ root: $('lx-auth'), box, form: $('lx-login'), app: 'ERP Gestão Empresarial', tagline: 'Use o mesmo login da Central LUNEX.', url: URL_, key: KEY, sb: () => sb, redirect: location.origin + location.pathname, footIn: document.querySelector('#lx-auth .lx-auth-card'), extras: [document.querySelector('#lx-auth .lx-auth-foot')], hide: [document.querySelector('#lx-auth .lx-auth-logo'), box.querySelector('h1'), box.querySelector('p.muted')] }); } catch (e) { console.warn('acesso', e); }
const showAuth = (msg = '', ok = false) => { $('lx-auth').hidden = false; document.body.classList.add('lx-locked'); $('lx-auth-msg').textContent = msg; $('lx-auth-msg').className = 'lx-auth-msg' + (msg ? (ok ? ' ok' : ' err') : ''); };
const hideAuth = () => { $('lx-auth').hidden = true; document.body.classList.remove('lx-locked'); };

function paintUser() {
  const name = user.user_metadata?.full_name || user.email.split('@')[0];
  const w = wsList.find(x => x.id === ws);
  $('lx-name').textContent = name;
  const av = $('lx-av');
  if (w?.photo) { av.textContent = ''; av.style.backgroundImage = `url("${w.photo.replace(/"/g, '')}")`; av.classList.add('has-photo'); }
  else { av.style.backgroundImage = ''; av.classList.remove('has-photo'); av.textContent = (w?.name || name).charAt(0).toUpperCase(); }
  av.title = w?.can_manage ? 'Trocar foto da empresa' : (w?.name || '');
  av.classList.toggle('can-edit', !!w?.can_manage);
  $('lx-wsname').textContent = w?.name || '';
  const sel = $('lx-ws'); sel.innerHTML = wsList.map(x => `<option value="${x.id}"${x.id === ws ? ' selected' : ''}>${x.name.replace(/[<>&]/g, '')}</option>`).join('');
  $('lx-ws-wrap').hidden = wsList.length < 2;
  document.dispatchEvent(new CustomEvent('lx:paint'));
}
/* usado pela marca do cliente e pelo painel Minha conta (lunex-brand.js) */
window.__lx = { sb, mock, get ws() { return ws; }, get wsList() { return wsList; }, get user() { return user; }, paint: () => paintUser(), squareImage: f => squareImage(f) };

/* foto do cliente: cada empresa personaliza o sistema com a própria foto ou logo */
async function changePhoto() {
  const w = wsList.find(x => x.id === ws); if (!w?.can_manage) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp';
  inp.onchange = async () => {
    const f = inp.files?.[0]; if (!f) return;
    const toast = (m, bad) => { if (window.G?.toast) return window.G.toast(m, bad); const t = document.createElement('div'); t.className = 'lx-mini-toast' + (bad ? ' bad' : ''); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); };
    if (f.size > 3 * 1024 * 1024) return toast('Escolha uma imagem de até 3 MB.', true);
    try {
      const blob = await squareImage(f);
      let url = URL.createObjectURL(blob);
      if (!mock) {
        const path = `${ws}/foto-${Date.now()}.webp`;
        const up = await sb.storage.from('lunex-photos').upload(path, blob, { contentType: 'image/webp', upsert: true });
        if (up.error) throw up.error;
        url = sb.storage.from('lunex-photos').getPublicUrl(path).data.publicUrl;
        const { error } = await sb.rpc('lunex_customer_photo_set', { p_customer: ws, p_url: url });
        if (error) throw error;
      }
      w.photo = url; paintUser(); toast('Foto atualizada.');
    } catch (e) { toast('Não foi possível salvar a foto: ' + (e.message || e), true); }
  };
  inp.click();
}
async function squareImage(file) {
  const img = await createImageBitmap(file); const s = Math.min(img.width, img.height), size = Math.min(512, s);
  const c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
  return await new Promise(r => c.toBlob(r, 'image/webp', 0.9));
}
document.addEventListener('click', e => { if (e.target.closest('#lx-av.can-edit')) { e.preventDefault(); changePhoto(); } });
$('lx-ws')?.addEventListener('change', e => { try { localStorage.setItem('lx-erp-ws', e.target.value); } catch {} location.reload(); });

async function start() {
  if (mock) { user = mock.user; wsList = mock.workspaces; ws = wsList[0].id; paintUser(); loaded = loadAll(); window.__lxResolve(api); return; }
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { showAuth(); return; }
  user = session.user;
  if (user.app_metadata?.lunex_role === 'admin') document.querySelectorAll('[data-admin-only]').forEach(el => { el.hidden = false; });
  const { data: list, error } = await sb.rpc('rh_workspaces');
  if (error) { showAuth('Não foi possível verificar o acesso: ' + error.message); return; }
  wsList = list || [];
  if (!wsList.length) { showAuth('Sua conta ainda não tem o ERP Gestão Empresarial liberado. Fale com o responsável pela sua empresa ou pela LUNEX.'); $('lx-auth-login').hidden = true; return; }
  let saved = null; try { saved = localStorage.getItem('lx-erp-ws'); } catch {}
  ws = (wsList.find(x => x.id === saved) || wsList[wsList.length - 1]).id;
  hideAuth(); paintUser();
  loaded = loadAll();
  window.__lxResolve(api);
  sb.rpc('lunex_log_access', { p_event: 'app_visit', p_product: 'rh', p_user_agent: navigator.userAgent }).then(() => {}, () => {});
}

$('lx-forgot')?.addEventListener('click', async () => {
  const em = $('lx-email').value.trim();
  if (!em) return showAuth('Digite seu e-mail no campo acima e toque de novo em "Esqueci minha senha".');
  $('lx-forgot').disabled = true;
  const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: new URL('../central-lunex/?acesso=recovery', location.href).href });
  $('lx-forgot').disabled = false;
  showAuth(error ? (/rate|limit|seconds/i.test(error.message) ? 'Aguarde alguns minutos e tente de novo.' : 'Não foi possível enviar: ' + error.message) : 'Se este e-mail tiver conta, enviamos um link para criar uma nova senha (veja também o spam).', !error);
});
$('lx-login')?.addEventListener('submit', async e => {
  e.preventDefault(); $('lx-login-btn').disabled = true; showAuth('Entrando…', true);
  const { error } = await sb.auth.signInWithPassword({ email: $('lx-email').value.trim(), password: $('lx-pass').value });
  $('lx-login-btn').disabled = false;
  if (error) return showAuth(error.code === 'email_not_confirmed' ? 'Confirme seu e-mail antes de entrar.' : 'E-mail ou senha incorretos.');
  sb.rpc('lunex_log_access', { p_event: 'app_login', p_product: 'rh', p_user_agent: navigator.userAgent }).then(() => {}, () => {});
  location.reload();
});
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-lx]'); if (!t) return;
  const k = t.dataset.lx;
  if (k === 'drawer') document.body.classList.add('lx-drawer-open');
  else if (k === 'drawer-close') document.body.classList.remove('lx-drawer-open');
  else if (k === 'logout') { if (!mock) await sb.auth.signOut(); location.reload(); }
});
document.addEventListener('click', e => { if (e.target.closest('.lx-side .lx-item')) document.body.classList.remove('lx-drawer-open'); });

/* ação pedida em outra página do ERP (ex.: buscar ou novo candidato a partir do Mapa de Equipe) */
function pending() {
  let p = null; try { p = JSON.parse(sessionStorage.getItem('lx-pending') || 'null'); sessionStorage.removeItem('lx-pending'); } catch {}
  if (!p || !document.getElementById('view') || document.body.classList.contains('lx-mapa')) return;
  setTimeout(() => {
    if (p[0] === 'new') document.getElementById('sx-new')?.click();
    else if (p[0] === 'search' && p[1]) { const q = document.getElementById('sx-q'); if (q) { q.value = p[1]; q.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); } }
    else if (p[0] === 'search') document.querySelector('.lx-mtop [data-act="mSearch"]')?.click();
  }, 400);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pending); else pending();

const api = { use: async name => ({ db, assets, downloads, sample }[name] ?? null) };
start().catch(e => { console.error(e); showAuth('Não foi possível iniciar: ' + (e.message || e)); });
