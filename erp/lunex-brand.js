/* LUNEX ERP · marca do cliente (cartão no topo, cores da identidade) e painel "Minha conta"
   (plano, cobranças, upgrade e produtos LUNEX). Só camada visual e de conta: não mexe na lógica do RH. */
const L = () => window.__lx;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, bad) => { if (window.G?.toast) return window.G.toast(m, bad); const t = document.createElement('div'); t.className = 'lx-mini-toast' + (bad ? ' bad' : ''); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); };
const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dt = d => d ? new Date(String(d).length === 10 ? d + 'T12:00:00' : d).toLocaleDateString('pt-BR') : '—';
const DEF1 = '#5548E5', DEF2 = '#8B5CF6';

const ICON = {
  account: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm0 14c-2.03 0-4.43-.82-6.14-2.88C7.55 15.8 9.68 15 12 15s4.45.8 6.14 2.12C16.43 19.18 14.03 20 12 20z',
  brush: 'M7 14c-1.66 0-3 1.34-3 3 0 1.31-1.16 2-2 2 .92 1.22 2.49 2 4 2 2.21 0 4-1.79 4-4 0-1.66-1.34-3-3-3zm13.71-9.37l-1.34-1.34a.996.996 0 00-1.41 0L9 12.25 11.75 15l8.96-8.96a.996.996 0 000-1.41z',
  star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  card: 'M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  up: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  apps: 'M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z',
  plan: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  image: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  wand: 'M7.5 5.6L10 7 8.6 4.5 10 2 7.5 3.4 5 2l1.4 2.5L5 7zm12 9.8L17 14l1.4 2.5L17 19l2.5-1.4L22 19l-1.4-2.5L22 14zM22 2l-2.5 1.4L17 2l1.4 2.5L17 7l2.5-1.4L22 7l-1.4-2.5zm-7.63 5.29a.996.996 0 00-1.41 0L1.29 18.96a.996.996 0 000 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05a.996.996 0 000-1.41l-2.33-2.35z',
  wallet: 'M21 18v1c0 1.1-.9 2-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14c1.1 0 2 .9 2 2v1h-9a2 2 0 00-2 2v8a2 2 0 002 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  users: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  tooth: 'M12 2C9 2 7.5 3 6 3S3 2 3 6c0 3 1.5 5 2 8s1 8 3 8 2-5 4-5 2 5 4 5 2.5-5 3-8 2-5 2-8c0-4-1.5-3-3-3s-3-1-6-1z',
  exit: 'M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5a2 2 0 00-2 2v4h2V5h14v14H5v-4H3v4a2 2 0 002 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  open: 'M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
};
const ic = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k] || ICON.apps}"/></svg>`;

/* ---------- cores ---------- */
const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lum = h => { const [r, g, b] = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const rgb2hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
const hsl2hex = (h, s, l) => { h = (h % 360 + 360) % 360; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255); };
const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(...x.map((v, i) => v + (y[i] - v) * t)); };
function pair(w) {
  const c1 = /^#[0-9A-F]{6}$/i.test(w?.brand1 || '') ? w.brand1 : DEF1;
  let c2 = /^#[0-9A-F]{6}$/i.test(w?.brand2 || '') ? w.brand2 : null;
  if (!c2) { const [h, s, l] = rgb2hsl(...hex2rgb(c1)); c2 = c1 === DEF1 ? DEF2 : hsl2hex(h + 28, Math.min(1, s * 1.05), Math.max(.22, Math.min(.62, l - .06))); }
  return [c1.toUpperCase(), c2.toUpperCase()];
}
/* cores do logo: as mais presentes entre as saturadas (ignora fundo branco, preto e transparente) */
async function colorsFromImage(src) {
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = src; await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, 64, 64); const d = x.getImageData(0, 0, 64, 64).data; const B = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 160) continue; const [h, s, l] = rgb2hsl(d[i], d[i + 1], d[i + 2]);
    if (s < .28 || l < .12 || l > .9) continue;
    const k = Math.round(h / 12) + ':' + Math.round(l * 5); const b = B.get(k) || { n: 0, r: 0, g: 0, b: 0, h, s };
    b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2]; B.set(k, b);
  }
  const list = [...B.values()].map(b => ({ hex: rgb2hex(b.r / b.n, b.g / b.n, b.b / b.n), h: b.h, w: b.n * (0.5 + b.s) })).sort((a, b) => b.w - a.w);
  if (!list.length) return null;
  const a = list[0], b = list.find(o => Math.min(Math.abs(o.h - a.h), 360 - Math.abs(o.h - a.h)) > 24 && o.w > a.w * .08);
  return [a.hex, b ? b.hex : null];
}
function applyBrand(w) {
  const [c1, c2] = pair(w); const solid = (w?.style || 'gradient') === 'solid'; const s = document.body.style;
  s.setProperty('--b1', c1); s.setProperty('--b2', solid ? c1 : c2);
  s.setProperty('--b-bg', solid ? c1 : `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`);
  s.setProperty('--b-ink', (solid ? lum(c1) : (lum(c1) + lum(c2)) / 2) > .45 ? '#0B0D14' : '#FFFFFF');
  s.setProperty('--b-soft', mix(c1, '#FFFFFF', .88)); s.setProperty('--b-deep', mix(c1, '#000000', .25));
  document.body.classList.add('lx-branded'); document.body.classList.toggle('lx-ink-dark', s.getPropertyValue('--b-ink') === '#0B0D14');
}

/* ---------- marca da empresa no alto do menu ---------- */
let account = null;
const initials = n => String(n || '?').trim().split(/\s+/).filter(x => x.length > 2 || /^[A-Z]/.test(x)).slice(0, 2).map(x => x[0]).join('').toUpperCase() || '?';
function planLabel() {
  if (!account) return '';
  const sub = account.subscriptions?.find(s => ['active', 'past_due', 'pending'].includes(s.status));
  if (sub) return sub.plan + (sub.status === 'past_due' ? ' · pagamento pendente' : '');
  const acc = account.products?.find(p => p.slug === 'rh')?.access?.[0];
  return acc ? (acc.source === 'cortesia' ? 'Cortesia LUNEX' : acc.source === 'trial' ? 'Período de teste' : 'Plano ativo') : '';
}
/* logo limpo: tira quadrados/molduras de fundo (cor uniforme encostada na borda) e recorta só o desenho e o nome */
const CLEAN_V = 'v2';
async function cleanLogo(src) {
  const key = 'lx-logo:' + CLEAN_V + ':' + src;
  try { const c = localStorage.getItem(key); if (c) return c; } catch {}
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = src; await img.decode();
  const k = Math.min(1, 512 / Math.max(img.width, img.height)), W = Math.round(img.width * k), H = Math.round(img.height * k);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, W, H); const id = x.getImageData(0, 0, W, H), d = id.data;
  const op = i => d[i * 4 + 3] > 24;
  const bbox = () => { let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) if (op(y * W + X)) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0, y0, x1, y1]; };
  const count = () => { let n = 0; for (let i = 0; i < W * H; i++) if (op(i)) n++; return n; };
  const total0 = count(); if (!total0) return src;
  const dist = (i, c) => Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]);
  for (let pass = 0; pass < 5; pass++) {
    const bb = bbox(); if (!bb) break; const [x0, y0, x1, y1] = bb; const edge = [];
    for (let X = x0; X <= x1; X++) edge.push(y0 * W + X, y1 * W + X);
    for (let y = y0; y <= y1; y++) edge.push(y * W + x0, y * W + x1);
    const opq = edge.filter(op); if (opq.length < edge.length * .7) break;
    const med = [0, 1, 2].map(c => { const v = opq.map(i => d[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; });
    const TOL = 70; if (opq.filter(i => dist(i, med) < TOL).length < opq.length * .85) break;
    const backup = d.slice(); const seen = new Uint8Array(W * H); const q = [];
    for (const i of opq) if (dist(i, med) < TOL && !seen[i]) { seen[i] = 1; q.push(i); }
    const nb = i => { const X = i % W, y = (i / W) | 0; return [X > 0 ? i - 1 : -1, X < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]; };
    while (q.length) { const i = q.pop(); d[i * 4 + 3] = 0;
      for (const j of nb(i)) if (j >= 0 && !seen[j] && op(j) && dist(j, med) < TOL) { seen[j] = 1; q.push(j); } }
    /* borda suavizada (mistura de cores) encostada no que saiu também sai */
    for (let it = 0; it < 3; it++) { const rm = [];
      for (let i = 0; i < W * H; i++) if (op(i) && dist(i, med) < 165 && nb(i).some(j => j >= 0 && seen[j])) rm.push(i);
      for (const i of rm) { d[i * 4 + 3] = 0; seen[i] = 1; } if (!rm.length) break; }
    if (count() < total0 * .03) { d.set(backup); break; }
  }
  const bb = bbox(); if (!bb) return src; x.putImageData(id, 0, 0);
  const pad = 4, [x0, y0, x1, y1] = bb, out = document.createElement('canvas'); out.width = x1 - x0 + 1 + pad * 2; out.height = y1 - y0 + 1 + pad * 2;
  out.getContext('2d').drawImage(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, pad, pad, x1 - x0 + 1, y1 - y0 + 1);
  const url = out.toDataURL('image/png'); try { localStorage.setItem(key, url); } catch {}
  return url;
}
window.__lxClean = src => cleanLogo(src);
function hydrateLogos(root = document) {
  root.querySelectorAll('img[data-clean]').forEach(async im => {
    const src = im.dataset.clean; im.removeAttribute('data-clean');
    try { im.src = await cleanLogo(src); } catch { im.src = src; } im.classList.add('ready');
  });
}
const logoHtml = (w, cls = '') => w.photo
  ? (w.clean === false ? `<img class="lxc-img ready ${cls}" src="${esc(w.photo)}" alt="Logo ${esc(w.name)}">` : `<img class="lxc-img ${cls}" data-clean="${esc(w.photo)}" alt="Logo ${esc(w.name)}">`)
  : `<span class="lxc-ini ${cls}">${esc(initials(w.name))}</span>`;
function renderSide() {
  const lx = L(); if (!lx?.ws) return;
  const w = lx.wsList.find(x => x.id === lx.ws); if (!w) return;
  applyBrand(w);
  const side = document.querySelector('.lx-side');
  if (side) {
    let box = $('lx-cbrand');
    if (!box) { box = document.createElement('div'); box.id = 'lx-cbrand'; box.className = 'lxc'; side.prepend(box);
      const ver = document.createElement('button'); ver.type = 'button'; ver.id = 'lx-ver'; ver.className = 'lxc-ver'; side.append(ver); }
    box.innerHTML = `<div class="lxc-duo"><img class="lxc-lx" src="./brand/lunex-mark-128.png" alt="LUNEX" title="LUNEX"><i class="lxc-sep" aria-hidden="true"></i>${logoHtml(w)}</div>
      <div class="lxc-txt"><b>${esc(w.name)}</b>${w.tagline ? `<small>${esc(w.tagline)}</small>` : ''}</div>
      <div class="lxc-btns"><button type="button" data-lxb="account">${ic('account')}<span>Minha conta</span></button>
        <button type="button" data-lx="logout">${ic('exit')}<span>Sair</span></button></div>
      ${w.can_manage ? `<button type="button" class="lxc-edit" data-lxb="brand" title="Personalizar marca" aria-label="Personalizar marca">${ic('brush')}</button>` : ''}`;
  }
  const mt = document.querySelector('.lx-mtop .lx-mtitle');
  if (mt) { let m = $('lx-mlogo'); if (!m) { m = document.createElement('span'); m.id = 'lx-mlogo'; mt.before(m); } m.innerHTML = logoHtml(w, 'sm'); }
  const act = document.querySelector('.lx-top .lx-actions');
  if (act && !act.querySelector('.lxu')) { const u = document.createElement('button'); u.type = 'button'; u.className = 'lxu ok'; act.prepend(u); }
  const mact = document.querySelector('.lx-mtop .lx-mtitle');
  if (mact && !document.querySelector('.lx-mtop .lxu')) { const u = document.createElement('button'); u.type = 'button'; u.className = 'lxu ok'; mact.after(u); }
  hydrateLogos(); paintUpd();
}
function sideItem() {
  if ($('lx-acc-item')) return; const me = document.querySelector('.lx-side .lx-me'); if (!me) return;
  const sec = document.createElement('section'); sec.className = 'lx-grp lx-flat lx-acc-grp';
  sec.innerHTML = `<div class="lx-gl">Conta</div><div class="lx-sub"><div>
    <a class="lx-item" id="lx-acc-item" href="javascript:void 0" data-lxb="account">${ic('account')}<span>Minha conta</span></a>
    <a class="lx-item" href="javascript:void 0" data-lxb="account:produtos">${ic('apps')}<span>Produtos LUNEX</span></a></div></div>`;
  (document.querySelector('.lx-side .lx-nav') || me).append(sec);
}
async function loadAccount() {
  const lx = L(); if (!lx?.ws) return null;
  if (lx.mock) account = lx.mock.account || { customer: { name: lx.wsList[0].name }, subscriptions: [], payments: [], requests: [], products: [] };
  else { const { data, error } = await lx.sb.rpc('lunex_my_account', { p_customer: lx.ws }); if (error) { console.warn(error); return null; } account = data; }
  return account;
}

/* ---------- painel Minha conta ---------- */
function dlg(id, cls) {
  let d = $(id); if (d) return d;
  d = document.createElement('dialog'); d.id = id; d.className = 'lxa ' + (cls || ''); document.body.append(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-lxa="close"]')) d.close(); });
  return d;
}
const TABS = [['plano', 'Meu plano', 'plan'], ['cobrancas', 'Cobranças', 'card'], ['upgrade', 'Upgrade', 'up'], ['produtos', 'Produtos LUNEX', 'apps']];
async function openAccount(tab = 'plano') {
  const d = dlg('lx-acc'); const lx = L(); const w = lx.wsList.find(x => x.id === lx.ws);
  if (!account) await loadAccount();
  const pl = planLabel();
  d.innerHTML = `<header class="lxa-head">${logoHtml(w, 'md')}
      <div><small>Minha conta LUNEX${pl ? ' · ' + esc(pl) : ''}</small><h2>${esc(w.name)}</h2></div>
      ${w.can_manage ? `<button type="button" class="lxa-pers" data-lxb="brand">${ic('brush')}<span>Personalizar marca</span></button>` : ''}
      <button type="button" class="lxa-x" data-lxa="close" aria-label="Fechar">${ic('close')}</button></header>
    <nav class="lxa-tabs" role="tablist">${TABS.map(([k, t, i]) => `<button type="button" role="tab" data-lxa-tab="${k}" aria-selected="${k === tab}">${ic(i)}<span>${t}</span></button>`).join('')}</nav>
    <div class="lxa-body" id="lxa-body"><div class="lxa-load">Carregando…</div></div>`;
  if (!d.open) d.showModal();
  hydrateLogos(d);
  if (!account) await loadAccount();
  paintTab(tab);
}
function paintTab(tab) {
  const d = $('lx-acc'); if (!d) return;
  d.querySelectorAll('[data-lxa-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.lxaTab === tab));
  const body = $('lxa-body'); const a = account;
  if (!a) { body.innerHTML = `<div class="lxa-empty">Não foi possível carregar sua conta agora. Tente de novo em instantes.</div>`; return; }
  const prods = a.products || [];
  if (tab === 'plano') {
    const subs = (a.subscriptions || []).filter(s => s.status !== 'canceled' && s.status !== 'expired');
    const mine = prods.filter(p => p.access?.length);
    const ST = { active: ['Ativo', 'ok'], past_due: ['Pagamento pendente', 'warn'], pending: ['Aguardando pagamento', 'warn'] };
    body.innerHTML = (subs.length ? subs.map(s => `<article class="lxa-plan"><div><small>Plano contratado</small><h3>${esc(s.plan)}</h3>
        <p>${brl(s.amount_cents)} / ${s.interval_months > 1 ? s.interval_months + ' meses' : 'mês'} · renova em ${dt(s.period_end)}</p></div>
        <span class="lxa-st ${ST[s.status]?.[1] || ''}">${ST[s.status]?.[0] || esc(s.status)}</span></article>`).join('')
      : `<article class="lxa-plan"><div><small>Seu acesso</small><h3>${esc(planLabel() || 'Sem plano ativo')}</h3>
        <p>${mine.some(p => p.access.some(x => x.source === 'cortesia')) ? 'Acesso liberado pela LUNEX, sem cobrança.' : 'Fale com a LUNEX para ativar um plano.'} Cliente desde ${dt(a.customer?.since)}.</p></div>
        <span class="lxa-st ok">Ativo</span></article>`)
      + `<h4 class="lxa-h">Sistemas liberados</h4><div class="lxa-grid">${mine.map(p => {
          const full = p.access.some(x => !x.module); const mods = full ? p.modules : p.access.map(x => x.module).filter(Boolean);
          const until = p.access.map(x => x.ends_at).filter(Boolean).sort()[0];
          return `<article class="lxa-prod" style="--pc:${esc(p.color || DEF1)}"><span class="lxa-pi">${ic(p.icon)}</span><div><b>${esc(p.name)}</b>
            <small>${full ? 'Sistema completo' : 'Módulos liberados'}${until ? ' · até ' + dt(until) : ' · sem validade'}</small>
            ${mods?.length ? `<ul>${mods.map(m => `<li>${ic('check')}${esc(m)}</li>`).join('')}</ul>` : ''}</div></article>`;
        }).join('') || '<div class="lxa-empty">Nenhum sistema liberado.</div>'}</div>`;
  } else if (tab === 'cobrancas') {
    const pays = a.payments || []; const PS = { paid: ['Pago', 'ok'], pending: ['Pendente', 'warn'], overdue: ['Atrasado', 'bad'], failed: ['Falhou', 'bad'], refunded: ['Estornado', ''], canceled: ['Cancelado', ''] };
    const open = pays.filter(p => p.status !== 'paid' && p.status !== 'canceled' && p.status !== 'refunded');
    body.innerHTML = `<div class="lxa-kpis"><div><small>Em aberto</small><b>${brl(open.reduce((s, p) => s + p.amount_cents, 0))}</b></div>
        <div><small>Próximo vencimento</small><b>${dt(open.map(p => p.due_date).filter(Boolean).sort()[0])}</b></div>
        <div><small>Pagas</small><b>${pays.filter(p => p.status === 'paid').length}</b></div></div>`
      + (pays.length ? `<div class="lxa-list">${pays.map(p => `<div class="lxa-row"><div><b>${esc(p.plan)}</b><small>Vencimento ${dt(p.due_date)}${p.paid_at ? ' · pago em ' + dt(p.paid_at) : ''}</small></div>
          <span class="num">${brl(p.amount_cents)}</span><span class="lxa-st ${PS[p.status]?.[1] || ''}">${PS[p.status]?.[0] || esc(p.status)}</span></div>`).join('')}</div>`
        : `<div class="lxa-empty">${ic('card')}<b>Nenhuma cobrança</b><span>${(a.subscriptions || []).length ? 'As cobranças do seu plano aparecem aqui.' : 'Seu acesso atual não gera cobrança.'}</span></div>`)
      + `<button type="button" class="lxa-link" data-lxa-req="cobranca">Tenho uma dúvida sobre cobrança</button>`;
  } else if (tab === 'upgrade') {
    const rh = prods.find(p => p.slug === 'rh'); const full = rh?.access?.some(x => !x.module); const have = new Set((rh?.access || []).map(x => x.module));
    body.innerHTML = `<p class="lxa-lead">Leve mais recursos para a sua empresa. Escolha o que deseja e a equipe LUNEX entra em contato.</p>
      <div class="lxa-grid">${(rh?.modules || []).map(m => { const ok = full || have.has(m); return `<label class="lxa-opt${ok ? ' on' : ''}"><input type="checkbox" value="${esc(m)}" ${ok ? 'checked disabled' : ''}>
        <span><b>${esc(m)}</b><small>${ok ? 'Já incluso no seu acesso' : 'Disponível para contratar'}</small></span>${ok ? ic('check', 'ok') : ''}</label>`; }).join('')}
        <label class="lxa-opt"><input type="checkbox" value="Mais usuários"><span><b>Mais usuários</b><small>Acesso para outras pessoas da equipe</small></span></label>
        <label class="lxa-opt"><input type="checkbox" value="Implantação assistida"><span><b>Implantação assistida</b><small>Ajuda para cadastrar e treinar a equipe</small></span></label></div>
      <label class="lxa-field"><span>Conte o que você precisa (opcional)</span><textarea data-keep id="lxa-msg" rows="3" placeholder="Ex.: quero liberar a folha de pagamento para 2 unidades"></textarea></label>
      <button type="button" class="lxa-cta" data-lxa-req="upgrade">${ic('up')}Solicitar upgrade</button>
      ${(a.requests || []).length ? `<h4 class="lxa-h">Seus pedidos</h4><div class="lxa-list">${a.requests.map(r => `<div class="lxa-row"><div><b>${esc(r.subject)}</b><small>${dt(r.at)}</small></div>
        <span class="lxa-st ${r.status === 'resolved' || r.status === 'closed' ? 'ok' : 'warn'}">${{ open: 'Recebido', in_progress: 'Em andamento', resolved: 'Concluído', closed: 'Encerrado' }[r.status] || esc(r.status)}</span></div>`).join('')}</div>` : ''}`;
  } else {
    body.innerHTML = `<p class="lxa-lead">Um ecossistema de sistemas que conversam entre si, com um único login.</p><div class="lxa-cat">${prods.map(p => {
      const mine = p.access?.length, soon = p.release === 'coming_soon';
      return `<article class="lxa-pc" style="--pc:${esc(p.color || DEF1)}"><div class="lxa-pc-top"><span class="lxa-pi lg">${ic(p.icon)}</span>
          ${mine ? '<span class="lxa-st ok">Você já usa</span>' : soon ? '<span class="lxa-st">Em breve</span>' : p.release === 'beta' ? '<span class="lxa-st info">Novo</span>' : ''}</div>
        <b>${esc(p.name)}</b><p>${esc(p.description || '')}</p>
        ${p.modules?.length ? `<small>${p.modules.map(esc).join(' · ')}</small>` : ''}
        ${mine && p.url ? `<a class="lxa-cta sm" href="${esc(p.url)}" target="_blank" rel="noopener">${ic('open')}Abrir</a>`
          : `<button type="button" class="lxa-cta sm ${soon ? 'ghost' : ''}" data-lxa-req="produto" data-prod="${esc(p.slug)}">${soon ? 'Quero ser avisado' : 'Quero conhecer'}</button>`}</article>`;
    }).join('')}</div>`;
  }
}
async function request(kind, prod, btn) {
  const lx = L(); let msg = '';
  if (kind === 'upgrade') {
    const pick = [...document.querySelectorAll('#lxa-body .lxa-opt input:checked:not(:disabled)')].map(i => i.value);
    const note = $('lxa-msg')?.value.trim() || '';
    if (!pick.length && !note) return toast('Marque um item ou escreva o que precisa.', true);
    msg = (pick.length ? 'Quero adicionar: ' + pick.join(', ') + '.' : '') + (note ? '\n' + note : '');
  } else if (kind === 'cobranca') { msg = prompt('Qual é a sua dúvida sobre cobrança?') || ''; if (!msg.trim()) return; }
  btn.disabled = true;
  try {
    if (!lx.mock) { const { error } = await lx.sb.rpc('lunex_account_request', { p_customer: lx.ws, p_kind: kind, p_product: prod || (kind === 'upgrade' ? 'rh' : null), p_message: msg }); if (error) throw error; }
    toast(kind === 'produto' ? 'Pedido enviado. A equipe LUNEX vai falar com você.' : 'Pedido enviado para a equipe LUNEX.');
    account = null; await loadAccount(); paintTab(kind === 'produto' ? 'produtos' : kind === 'cobranca' ? 'cobrancas' : 'upgrade');
  } catch (e) { toast('Não foi possível enviar: ' + (e.message || e), true); btn.disabled = false; }
}

/* ---------- personalizar marca ---------- */
let draft = null;
function openBrand() {
  const lx = L(); const w = lx.wsList.find(x => x.id === lx.ws); if (!w?.can_manage) return;
  $('lx-acc')?.open && $('lx-acc').close();
  const [c1, c2] = pair(w); draft = { name: w.name, tagline: w.tagline || '', c1, c2, style: w.style || 'gradient', photo: w.photo, blob: null, clean: w.clean !== false };
  const d = dlg('lx-brand-dlg', 'brand');
  d.innerHTML = `<header class="lxa-plain"><div><small>Identidade visual</small><h2>Personalizar marca</h2></div><button type="button" class="lxa-x dark" data-lxa="close" aria-label="Fechar">${ic('close')}</button></header>
    <div class="lxa-body lxp-wrap"><div class="lxp-prev" id="lxp-prev"></div>
      <div class="lxp-form">
        <div class="lxp-logo"><button type="button" class="lxa-cta sm ghost" id="lxp-up">${ic('image')}Enviar logo</button><small>PNG, JPG ou WebP até 3 MB.</small></div>
        <label class="lxp-chk"><input type="checkbox" id="lxp-clean" ${draft.clean ? 'checked' : ''}><span><b>Usar só o desenho e o nome do logo</b><small>Tira o quadrado ou a moldura de fundo automaticamente.</small></span></label>
        <label class="lxa-field"><span>Nome da empresa</span><input data-keep id="lxp-name" maxlength="120" value="${esc(draft.name)}"></label>
        <label class="lxa-field"><span>Frase da marca (opcional)</span><input data-keep id="lxp-tag" maxlength="140" placeholder="Ex.: A pizza que reúne a família" value="${esc(draft.tagline)}"></label>
        <div class="lxa-field"><span>Fundo do menu</span><div class="lxp-seg" role="radiogroup">
          <button type="button" role="radio" data-style="gradient" aria-checked="${draft.style === 'gradient'}"><i class="sw g"></i>Degradê</button>
          <button type="button" role="radio" data-style="solid" aria-checked="${draft.style === 'solid'}"><i class="sw s"></i>Cor sólida</button></div></div>
        <div class="lxp-colors"><label><span>Cor principal</span><input type="color" id="lxp-c1" value="${c1}"><code id="lxp-c1t">${c1}</code></label>
          <label id="lxp-c2w"><span>Segunda cor do degradê</span><input type="color" id="lxp-c2" value="${c2}"><code id="lxp-c2t">${c2}</code></label></div>
        <button type="button" class="lxa-link" id="lxp-auto" ${draft.photo ? '' : 'disabled'}>${ic('wand')}Usar cores do logo</button>
      </div></div>
    <footer class="lxa-foot"><button type="button" class="lxa-link" id="lxp-reset">Voltar ao padrão LUNEX</button><button type="button" class="lxa-cta" id="lxp-save">Salvar marca</button></footer>`;
  d.showModal(); prev();
  const sync = () => { draft.name = $('lxp-name').value; draft.tagline = $('lxp-tag').value; draft.c1 = $('lxp-c1').value.toUpperCase(); draft.c2 = $('lxp-c2').value.toUpperCase(); $('lxp-c1t').textContent = draft.c1; $('lxp-c2t').textContent = draft.c2; prev(); };
  d.querySelectorAll('input').forEach(i => i.addEventListener('input', sync));
  $('lxp-clean').onchange = e => { draft.clean = e.target.checked; prev(); };
  d.querySelectorAll('[data-style]').forEach(b => b.onclick = () => { draft.style = b.dataset.style; d.querySelectorAll('[data-style]').forEach(x => x.setAttribute('aria-checked', x === b)); prev(); });
  $('lxp-auto').onclick = async () => { const r = await colorsFromImage(draft.photo).catch(() => null); if (!r) return toast('Não encontrei cores marcantes no logo.', true); setColors(r[0], r[1] || pair({ brand1: r[0] })[1]); };
  $('lxp-reset').onclick = () => { draft.style = 'gradient'; d.querySelectorAll('[data-style]').forEach(x => x.setAttribute('aria-checked', x.dataset.style === 'gradient')); setColors(DEF1, DEF2); };
  $('lxp-up').onclick = pickLogo; $('lxp-save').onclick = saveBrand;
}
function setColors(a, b) { $('lxp-c1').value = a.toLowerCase(); $('lxp-c2').value = b.toLowerCase(); $('lxp-c1').dispatchEvent(new Event('input')); }
function prev() {
  const p = $('lxp-prev'); if (!p) return; const solid = draft.style === 'solid';
  const ink = (solid ? lum(draft.c1) : (lum(draft.c1) + lum(draft.c2)) / 2) > .45 ? '#0B0D14' : '#FFFFFF';
  $('lxp-c2w').hidden = solid; p.classList.toggle('lx-ink-dark', ink === '#0B0D14');
  p.style.cssText = `--b1:${draft.c1};--b2:${solid ? draft.c1 : draft.c2};--b-ink:${ink};--b-bg:${solid ? draft.c1 : `linear-gradient(135deg, ${draft.c1} 0%, ${draft.c2} 100%)`}`;
  const w = { name: draft.name || 'Sua empresa', photo: draft.photo, clean: draft.clean };
  p.innerHTML = `<small class="lxp-cap">Prévia do menu</small><div class="lxp-side"><div class="lxc"><div class="lxc-duo"><img class="lxc-lx" src="./brand/lunex-mark-128.png" alt=""><i class="lxc-sep"></i>${logoHtml(w)}</div><div class="lxc-txt"><b>${esc(w.name)}</b>${draft.tagline ? `<small>${esc(draft.tagline)}</small>` : ''}</div>
    <div class="lxc-btns"><button type="button" tabindex="-1">${ic('account')}<span>Minha conta</span></button><button type="button" tabindex="-1">${ic('exit')}<span>Sair</span></button></div></div>
    <div class="lxp-items"><span class="on">${ic('apps')}Dashboard</span><span>${ic('users')}Candidatos</span><span>${ic('clock')}Agenda</span></div></div>`;
  hydrateLogos(p);
}
async function logoBlob(file) {
  const img = await createImageBitmap(file); const size = 512, k = Math.min(size / img.width, size / img.height) * .92;
  const c = document.createElement('canvas'); c.width = c.height = size; const w = img.width * k, h = img.height * k;
  c.getContext('2d').drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  return await new Promise(r => c.toBlob(r, 'image/webp', 0.92));
}
function pickLogo() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp';
  inp.onchange = async () => {
    const f = inp.files?.[0]; if (!f) return; if (f.size > 3 * 1024 * 1024) return toast('Escolha uma imagem de até 3 MB.', true);
    draft.blob = await logoBlob(f); draft.photo = URL.createObjectURL(draft.blob); $('lxp-auto').disabled = false; prev();
    const r = await colorsFromImage(draft.photo).catch(() => null); if (r) { setColors(r[0], r[1] || pair({ brand1: r[0] })[1]); toast('Cores puxadas do logo. Ajuste se quiser.'); }
  };
  inp.click();
}
async function saveBrand() {
  const lx = L(); const w = lx.wsList.find(x => x.id === lx.ws); const btn = $('lxp-save');
  if ((draft.name || '').trim().length < 2) return toast('Informe o nome da empresa.', true);
  btn.disabled = true; btn.textContent = 'Salvando…';
  try {
    let url = w.photo;
    if (draft.blob) {
      url = draft.photo;
      if (!lx.mock) {
        const path = `${lx.ws}/logo-${Date.now()}.webp`;
        const up = await lx.sb.storage.from('lunex-photos').upload(path, draft.blob, { contentType: 'image/webp', upsert: true }); if (up.error) throw up.error;
        url = lx.sb.storage.from('lunex-photos').getPublicUrl(path).data.publicUrl;
        const r = await lx.sb.rpc('lunex_customer_photo_set', { p_customer: lx.ws, p_url: url }); if (r.error) throw r.error;
      }
    }
    if (!lx.mock) {
      const base = { p_customer: lx.ws, p_name: draft.name.trim(), p_tagline: draft.tagline, p_primary: draft.c1, p_secondary: draft.c2, p_style: draft.style };
      let r = await lx.sb.rpc('lunex_customer_brand_set', { ...base, p_logo_clean: draft.clean });
      if (r.error && /function|schema cache|p_logo_clean/i.test(r.error.message || '')) r = await lx.sb.rpc('lunex_customer_brand_set', base);
      if (r.error) throw r.error;
    }
    Object.assign(w, { name: draft.name.trim(), tagline: draft.tagline.trim() || null, brand1: draft.c1, brand2: draft.c2, style: draft.style, clean: draft.clean, photo: url });
    lx.paint(); $('lx-brand-dlg').close(); toast('Marca atualizada.');
  } catch (e) { toast('Não foi possível salvar: ' + (e.message || e), true); btn.disabled = false; btn.textContent = 'Salvar marca'; }
}


/* ---------- status de atualização: atualizado · em atualização · nova versão ---------- */
const UPD = { loaded: null, latest: null, working: null, last: null };
const verUrl = () => new URL('./version.json?t=' + Date.now(), location.href).href;
async function readVersion() { try { const r = await fetch(verUrl(), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } }
async function checkUpdate() {
  const lx = L(); const v = await readVersion();
  if (v) { if (!UPD.loaded) UPD.loaded = v; UPD.latest = v; }
  if (lx?.mock) { UPD.working = lx.mock.updWorking || null; }
  else if (lx?.sb && lx.user) { const { data } = await lx.sb.rpc('lunex_update_status', { p_product: 'rh' }); if (data) { UPD.working = data.working; UPD.last = data.last; } }
  paintUpd();
}
function updState() {
  const { loaded, latest, working } = UPD;
  if (loaded && latest && loaded.version !== latest.version) return 'new';
  if (working && (!latest?.at || new Date(working.at) > new Date(latest.at))) return 'working';
  return 'ok';
}
function paintUpd() {
  const st = updState(); const el = document.querySelectorAll('.lxu');
  const T = { ok: ['Sistema atualizado', 'check'], working: ['Em atualização', 'up'], new: ['Nova versão · atualizar', 'up'] };
  const tip = st === 'working' ? 'Estamos melhorando o sistema: ' + (UPD.working?.title || '') + '. Você pode continuar usando normalmente.'
    : st === 'new' ? 'Uma nova versão foi publicada' + (UPD.latest?.message ? ': ' + UPD.latest.message : '') + '. Clique para atualizar.'
    : 'Você está na versão mais recente' + (UPD.loaded?.at ? ' (publicada em ' + new Date(UPD.loaded.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + ')' : '') + '.';
  el.forEach(b => { b.className = 'lxu ' + st; b.title = tip; b.setAttribute('aria-label', tip); b.innerHTML = `${ic(T[st][1])}<span>${T[st][0]}</span>`; });
  const vb = $('lx-ver');
  if (vb) { const v = UPD.loaded; const when = v?.at ? new Date(v.at).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
    vb.className = 'lxc-ver ' + st; vb.title = tip;
    vb.innerHTML = `<i class="dot"></i><span><b>LUNEX ERP</b> · ${st === 'new' ? 'nova versão disponível · atualizar' : st === 'working' ? 'em atualização' : 'versão ' + esc(v?.version || '—') + (when ? ' · ' + when : '')}</span>`; }
  if (st === 'new' && !UPD.told) { UPD.told = true; toast('Nova versão do sistema disponível. Toque em "Nova versão" no topo para atualizar.'); }
}
async function applyUpdate() {
  const b = document.querySelectorAll('.lxu'); b.forEach(x => { x.className = 'lxu working'; x.innerHTML = `${ic('up')}<span>Atualizando…</span>`; });
  try { const regs = await navigator.serviceWorker?.getRegistrations?.() || []; await Promise.all(regs.map(r => r.update().catch(() => {}))); } catch {}
  try { const ks = await caches?.keys?.() || []; await Promise.all(ks.map(k => caches.delete(k))); } catch {}
  const u = new URL(location.href); u.searchParams.set('v', UPD.latest?.version || Date.now()); location.replace(u.href);
}
document.addEventListener('click', e => {
  const b = e.target.closest('.lxu, #lx-ver'); if (!b) return; e.preventDefault();
  const st = updState(); if (st === 'new') applyUpdate(); else toast(b.title);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
setInterval(checkUpdate, 90000);

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-lxb]');
  if (t) { e.preventDefault(); document.body.classList.remove('lx-drawer-open'); const [k, tab] = t.dataset.lxb.split(':'); if (k === 'account') openAccount(tab || 'plano'); else if (k === 'brand') openBrand(); return; }
  const tb = e.target.closest('[data-lxa-tab]'); if (tb) return paintTab(tb.dataset.lxaTab);
  const rq = e.target.closest('[data-lxa-req]'); if (rq) return request(rq.dataset.lxaReq, rq.dataset.prod, rq);
});
let first = true;
document.addEventListener('lx:paint', () => { renderSide(); if (first) { first = false; loadAccount(); checkUpdate(); } });
if (L()?.ws) document.dispatchEvent(new CustomEvent('lx:paint'));
