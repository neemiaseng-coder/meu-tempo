const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const base=require('./_mock.cjs');
s.listen(8805,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
 const open=async(mock,hash)=>{const c=await b.newContext({viewport:{width:1280,height:900}});await c.addInitScript(m=>{window.__lxMock=m;try{sessionStorage.setItem('lx-intro','1')}catch(e){}},mock);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));await p.goto('http://127.0.0.1:8805/meu-tempo/erp/#'+hash);await p.waitForTimeout(1800);return [c,p]};
 // com o modo simples
 let [c,p]=await open(base,'dashboard');
 assert.ok(await p.evaluate(()=>document.body.classList.contains('lx-simple')));assert.ok(await p.isVisible('.ls-todo'));assert.match(await p.textContent('.ls-todo'),/pessoas novas para avaliar/);
 await p.click('.ls-seg button:has-text("Semana")');await p.waitForTimeout(300);assert.match(await p.textContent('.ls-frase'),/nesta semana/i);
 await p.evaluate(()=>{location.hash='#candidatos'});await p.waitForTimeout(600);assert.ok(await p.isVisible('.ls-chips'));const n0=await p.$$eval('.ls-row',x=>x.length);
 await p.fill('#ls-q','maria');await p.waitForTimeout(600);assert.equal(await p.$$eval('.ls-row',x=>x.length),1,'busca');
 await p.evaluate(()=>{location.hash='#etapa-novo'});await p.waitForTimeout(600);assert.match(await p.textContent('.ls-hello h1'),/Novos/);
 // ação continua funcionando: marcar entrevista abre o diálogo original
 await p.fill('#ls-q','');await p.waitForTimeout(500);await p.click('.ls-row [data-act="schedule"]');await p.waitForTimeout(400);assert.ok(await p.$('dialog[open]'),'abre agendar');await p.keyboard.press('Escape');
 // troca para o modo completo e volta
 await p.click('[data-act="uiMode"][data-k="completo"]');await p.waitForTimeout(500);assert.ok(!(await p.evaluate(()=>document.body.classList.contains('lx-simple'))));assert.ok(await p.isVisible('#ls-back'));
 await p.click('#ls-back');await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>document.body.classList.contains('lx-simple')));await c.close();
 // sem a marca: modo completo, sem botão
 const other=JSON.parse(JSON.stringify(base));other.user={email:'cliente@x.com',app_metadata:{}};[c,p]=await open(other,'dashboard');
 assert.ok(!(await p.evaluate(()=>document.body.classList.contains('lx-simple'))));assert.ok(!(await p.$('.ls')));assert.ok(!(await p.isVisible('#ls-back').catch(()=>false)));await c.close();
 console.log('erros',errs);assert.equal(errs.length,0);await b.close();s.close();console.log('simples.browser: ok')});
