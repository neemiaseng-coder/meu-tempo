const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=require('path').join(__dirname,'..');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8797,async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 for(const vw of [{width:1440,height:900},{width:390,height:844}]){
 const c=await b.newContext({viewport:vw});const p=await c.newPage();await p.addInitScript(()=>{window.__lxMock={user:{email:'n@x.com'},workspaces:[{id:'w1',name:'Empresa',can_manage:true}],data:{positions:[]}}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
 await p.goto('http://127.0.0.1:8797/meu-tempo/erp/plano-original.html');await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(1500);
 const txt=await p.evaluate(()=>document.body.innerText);console.log((txt.match(/.{0,40}R\$ \d.{0,20}/g)||[]).slice(0,8));const n=await p.$$eval('.lx-money',x=>x.length);
 console.log(vw.width,'valores',n,'R$ visível?',/R\$ \d/.test(txt),'erros',errs);
 assert.ok(n>10);assert.ok(!/R\$ \d/.test(txt),'escondido por padrão');
 await p.screenshot({path:`/tmp/pv-${vw.width}-oculto.png`});
 await p.click(vw.width>800?'.lx-eye.top':'.lx-eye.float');await p.waitForTimeout(300);
 assert.ok(/R\$ 3\.475/.test(await p.evaluate(()=>document.body.innerText)),'mostra');await p.screenshot({path:`/tmp/pv-${vw.width}-visivel.png`});
 await p.reload();await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(1500);assert.ok(/R\$ 3\.475/.test(await p.evaluate(()=>document.body.innerText)),'lembra escolha');}
 await b.close();s.close();console.log('ok')});
