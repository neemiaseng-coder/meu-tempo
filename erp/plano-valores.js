/* Plano Original: olhinho para esconder valores (salários, benefícios, custos) ao apresentar o plano ao colaborador.
   Só aparência: troca o texto dos valores por "R$ •••••" na tela; os dados do plano não mudam. */
(function () {
  const KEY = 'lx-plano-ocultar';
  const RX = /R\$\s?\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\b\d{1,3}(?:\.\d{3})+(?:,\d{2})?\b|\b\d+,\d{2}\b/g;
  const MASK = 'R$ •••••';
  let hidden = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
  const SKIP = new Set(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','INPUT','SELECT','OPTION','BUTTON','svg','text']);

  function wrap(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        const p = n.parentElement;
        if (!p || p.closest('.lx-money,.lx-eye,.lx-side,.lx-top,.lx-mtop,.lx-tabs') || SKIP.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        RX.lastIndex = 0; return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) {
      const s = n.nodeValue, frag = document.createDocumentFragment(); let last = 0; RX.lastIndex = 0; let m;
      while ((m = RX.exec(s))) {
        if (m.index > last) frag.append(s.slice(last, m.index));
        const sp = document.createElement('span'); sp.className = 'lx-money'; sp.dataset.v = m[0]; sp.textContent = hidden ? MASK : m[0];
        frag.append(sp); last = m.index + m[0].length;
      }
      if (last < s.length) frag.append(s.slice(last));
      n.replaceWith(frag);
    }
  }
  function apply() {
    document.querySelectorAll('.lx-money').forEach(e => { e.textContent = hidden ? MASK : e.dataset.v; });
    document.body.classList.toggle('lx-valores-ocultos', hidden);
    document.querySelectorAll('.lx-eye').forEach(b => {
      b.setAttribute('aria-pressed', hidden); b.title = hidden ? 'Mostrar valores' : 'Ocultar valores';
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${hidden
        ? 'M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.8 11.8 0 001 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z'
        : 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z'}"/></svg><span>${hidden ? 'Mostrar valores' : 'Ocultar valores'}</span>`;
    });
  }
  function button(cls) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lx-eye ' + cls; b.onclick = () => { hidden = !hidden; try { localStorage.setItem(KEY, hidden ? '1' : '0'); } catch {} apply(); }; return b; }
  function init() {
    const act = document.querySelector('.lx-top .lx-actions');
    if (act && !act.querySelector('.lx-eye')) act.prepend(button('top'));
    if (!document.querySelector('.lx-eye.float')) document.body.append(button('float'));
    wrap(document.body); apply();
    let busy = false;
    new MutationObserver(ms => {
      if (busy) return;
      const real = ms.some(m => { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return !(t && t.closest('.lx-money,.lx-eye')) && [...m.addedNodes].some(n => !(n.nodeType === 1 && n.classList.contains('lx-money'))); });
      if (real) { busy = true; wrap(document.body); apply(); setTimeout(() => busy = false, 0); }
    }).observe(document.body, { childList: true, subtree: true });
  }
  const css = document.createElement('style');
  css.textContent = `.lx-money{transition:color .15s}
  body.lx-valores-ocultos .lx-money{letter-spacing:.06em;color:inherit;opacity:.75;white-space:nowrap}
  .lx-eye{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px;border-radius:9999px;border:1px solid var(--x-line,#DCE1EB);background:var(--x-surface,#fff);color:var(--x-ink,#0B0D14);font:600 12.5px var(--font-ui,inherit);cursor:pointer;white-space:nowrap;text-transform:none;letter-spacing:0}
  .lx-eye svg{width:18px;height:18px;fill:currentColor}
  .lx-eye[aria-pressed="true"]{background:#0B0D14;color:#fff;border-color:#0B0D14}
  .lx-eye.float{position:fixed;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:60;box-shadow:0 12px 26px -12px rgba(16,24,40,.45);display:none}
  @media (max-width:820px){.lx-eye.top{display:none}.lx-eye.float{display:inline-flex}}
  @media print{.lx-eye{display:none!important}}`;
  document.head.append(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0)); else setTimeout(init, 0);
})();
