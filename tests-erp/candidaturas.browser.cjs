const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),out=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const now=Date.now(),day=864e5;
const C=(id,name,stage,cpf,ago,extra={})=>({id,name,stage,cpf,phone:'18991234'+id.slice(-3).padStart(3,'0'),city:'BIRIGUI',vacancy:'AUXILIAR GERAL DE PIZZARIA (BIRIGUI)',source:'EQUIPE JÁ',tenantId:'local',createdAt:now-ago*day,updatedAt:now-ago*day,revision:1,ficha:{},log:[{at:now-ago*day,text:'Candidato adicionado'}],decision:null,schedule:null,...extra});
const mock={user:{email:'n@x.com'},workspaces:[{id:'w1',name:'Pizzaria',can_manage:true}],data:{vacancies:[{id:'v1',title:'AUXILIAR GERAL DE PIZZARIA (BIRIGUI)',status:'aberta'},{id:'v2',title:'ATENDENTE / CAIXA (ARAÇATUBA)',status:'aberta'}],
 candidates:[C('a01','JOÃO PEREIRA','descl','12345678909',40,{decision:{type:'descl',category:'NÃO COMPARECEU',reason:'FALTOU NA ENTREVISTA',at:now-39*day}}),C('a02','JOÃO PEREIRA','agendada','12345678909',3,{vacancy:'ATENDENTE / CAIXA (ARAÇATUBA)'}),
  C('b01','MARIA SOUZA','novo','98765432100',2),C('c01','PEDRO ALVES','teste','',1)]}};
s.listen(8803,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const c=await b.newContext({viewport:{width:1440,height:900}});await c.addInitScript(m=>{window.__lxMock=m;try{sessionStorage.setItem('lx-intro','1')}catch(e){}},mock);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
 await p.goto('http://127.0.0.1:8803/meu-tempo/erp/#candidatos');await p.waitForTimeout(2500);
 // um card só para o João, com o número de candidaturas
 const joao=await p.$$eval('.sx-card',cs=>cs.filter(c=>c.innerText.includes('JOÃO PEREIRA')).length);assert.equal(joao,1,'mesmo CPF = 1 card');
 assert.match(await p.textContent('.sx-card .apps-badge'),/2\s*candidaturas/);await p.screenshot({path:out+'/cand-lista.png'});
 await p.click('.sx-card .apps-badge');await p.waitForSelector('dialog .apps-hist');assert.equal(await p.$$eval('dialog .apps-hist > li',x=>x.length),2);assert.match(await p.textContent('dialog .apps-hist'),/FALTOU NA ENTREVISTA/);
 await p.screenshot({path:out+'/cand-historico.png'});await p.keyboard.press('Escape');
 // novo candidato com CPF em triagem: abre direto
 await p.evaluate(()=>G.openCandidate());await p.fill('#cf-cpf','987.654.321-00');await p.waitForTimeout(500);
 assert.match(await p.evaluate(()=>location.hash),/candidato-b01/,'triagem abre direto');
 // novo candidato com CPF de outro status: pergunta
 await p.evaluate(()=>G.openCandidate());await p.fill('#cf-cpf','123.456.789-09');await p.waitForTimeout(400);
 assert.ok(await p.isVisible('#cf-dup'));assert.match(await p.textContent('#cf-dup'),/Entrevista agendada/);assert.equal(await p.inputValue('#cf-name'),'JOÃO PEREIRA','puxou os dados');
 await p.screenshot({path:out+'/cand-duplicado.png'});
 // salvar sem escolher não cria
 const n0=await p.evaluate(()=>G.S.candidates.length);await p.selectOption('#cf-vac',{index:1});await p.click('[data-act="saveCandidate"]');await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>G.S.candidates.length),n0,'não cria sem escolher');
 await p.click('[data-act="dupNewApp"]');await p.click('[data-act="saveCandidate"]');await p.waitForTimeout(800);
 assert.equal(await p.evaluate(()=>G.S.candidates.filter(x=>x.cpf==='12345678909').length),3,'nova candidatura criada');
 await p.keyboard.press('Escape');await p.evaluate(()=>{location.hash='#candidatos'});await p.waitForTimeout(800);assert.match(await p.textContent('.sx-card .apps-badge'),/3\s*candidaturas/);
 // ficha mostra as candidaturas
 await p.evaluate(()=>{location.hash='#candidato-a02'});await p.waitForTimeout(800);assert.ok(await p.isVisible('.apps-mini'));await p.screenshot({path:out+'/cand-ficha.png'});
 console.log('erros',errs);assert.equal(errs.length,0);await b.close();s.close();console.log('candidaturas.browser: ok')});
