/* Mapa de Equipe dentro do ERP: tema, busca e atalhos que levam à página principal. */
(() => {
  const K = (k, v) => { try { if (v === undefined) return localStorage.getItem('gdb-' + k); localStorage.setItem('gdb-' + k, v); } catch { return null; } };
  const apply = m => { const r = document.documentElement; if (m === 'light' || m === 'dark') r.dataset.theme = m; else delete r.dataset.theme; };
  apply(K('theme'));
  const toMain = (what, value) => { try { sessionStorage.setItem('lx-pending', JSON.stringify([what, value || ''])); } catch {} location.href = './#candidatos'; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'theme') { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); const m = dark ? 'light' : 'dark'; apply(m); K('theme', m); }
    else if (a === 'mSearch') toMain('search');
    else if (a === 'mFab') toMain('new');
  });
  document.getElementById('sx-new')?.addEventListener('click', e => { e.preventDefault(); toMain('new'); });
  document.getElementById('sx-q')?.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) toMain('search', e.target.value.trim()); });
})();
