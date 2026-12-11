const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');const out=process.env.SHOTS||'/tmp/pn';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8798,async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 for(const [vw,theme] of [[{width:1440,height:900},'light'],[{width:390,height:844},'light'],[{width:1440,height:900},'dark']]){const c=await b.newContext({viewport:vw});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(t=>{window.__lxMock={user:{email:'n@x.com'},workspaces:[{id:'w1',name:'Pizzaria Dom Belloni',can_manage:true,brand1:'#932118',brand2:'#5E1510'}],data:{positions:[]}};try{localStorage.setItem('lx-plano-ocultar','0');localStorage.setItem('gdb-theme',t)}catch(e){}},theme);
 await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
 await p.goto('http://127.0.0.1:8798/meu-tempo/erp/plano-original.html');await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(1500);
 const tag=vw.width+'-'+theme;
 assert.ok(await p.isVisible('#pl .pl-hero'),'cabeçalho da tela');assert.ok(await p.$('#lx-cbrand'),'menu do sistema (mesma estrutura)');
 assert.equal(await p.$eval('#pl .pl-tabs',e=>getComputedStyle(e).position),'static','abas não ficam presas');
 await p.screenshot({path:`${out}/plano-${tag}-topo.png`});await p.mouse.wheel(0,900);await p.waitForTimeout(400);await p.screenshot({path:`${out}/plano-${tag}-rolado.png`});
 for(const t of ['six','five','compare','action']){await p.click(`#pl .pl-tabs [data-page="${t}"]`);await p.waitForTimeout(500);assert.ok(await p.isVisible('#'+t),'aba '+t);if(vw.width>800&&theme==='light')await p.screenshot({path:`${out}/plano-${tag}-${t}.png`});}
 assert.ok(await p.$eval('.lx-side [data-r="plano"]',e=>e.getAttribute('aria-current')==='page'),'item ativo no menu');
 console.log(tag,'erros',errs);assert.equal(errs.length,0);await c.close()}
 await b.close();s.close();console.log('plano.browser: ok')});
