/* Menu, tema e recolher para páginas fora do app principal (Mapa 5x2). */
(() => {
  const K = k => { try { return localStorage.getItem('gdb-' + k); } catch { return null; } };
  const W = (k, v) => { try { localStorage.setItem('gdb-' + k, v); } catch { /* sem armazenamento */ } };
  const SK = ['lunex', 'nubank', 'inter', 'bradesco', 'pan', 'bb', 'whatsapp', 'instagram', 'linkedin'];
  const mem = () => { try { return JSON.parse(K('menu') || '{}'); } catch { return {}; } };
  const paint = () => { const s = mem(); document.querySelectorAll('.lx-grp').forEach(el => { const o = s[el.dataset.g] ?? !el.classList.contains('soon'); el.classList.toggle('closed', !o); el.querySelector('.lx-gh')?.setAttribute('aria-expanded', String(o)); }); };
  document.addEventListener('DOMContentLoaded', () => {
    if (K('menuopen') !== '1') document.body.classList.add('lx-rail'); paint();
    const t = K('theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    document.getElementById('lx-area')?.replaceChildren('EQUIPE'); document.getElementById('lx-page')?.replaceChildren(document.querySelector('meta[name=gestao-page][content=plano-original]') ? 'PLANO ORIGINAL' : 'MAPA DE EQUIPE 5X2');
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'mGrp') { const el = b.closest('.lx-grp'), s = mem(); s[el.dataset.g] = el.classList.contains('closed'); W('menu', JSON.stringify(s)); paint(); }
    else if (b.dataset.act === 'rail') { const on = !document.body.classList.contains('lx-rail'); document.body.classList.toggle('lx-rail', on); W('menuopen', on ? '' : '1'); }
    else if (b.dataset.act === 'skins') { location.href = './#dashboard'; }
    else if (b.dataset.act === 'mFab' || b.dataset.act === 'mMenu' || b.dataset.act === 'mSearch') { location.href = './#dashboard'; }
  });
})();
