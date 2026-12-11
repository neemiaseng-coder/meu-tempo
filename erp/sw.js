/* LUNEX ERP: registro mínimo para o celular reconhecer o app como instalável. Não guarda cópia de nada (sempre busca a versão atual). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.mode === 'navigate') e.respondWith(fetch(e.request)); });
