const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),out=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const P=(id,city,sector,position,name,role,extra={})=>({id,city,sector,position,name,role,contact:'',createdAt:1796837400000,free_status:'',in_trial:0,inactive_reason:'',removed:0,revision:3,staffing_status:name?'active':null,vinculo:'',week_a:'-------',week_b:'-------',...extra});
const positions=[P('birigui-cozinha-0-1','birigui','cozinha','Supervisão','Anderson','supervisao',{vinculo:'registered',week_a:'FFTTT--'}),P('birigui-cozinha-1-1','birigui','cozinha','CLT 1','Josivane','clt',{vinculo:'registered'}),P('birigui-cozinha-1-3','birigui','cozinha','CLT 3','Kleber','clt',{in_trial:1,staffing_status:'trial',vinculo:'fixed_extra'}),P('birigui-cozinha-2-1','birigui','cozinha','Free 1','Buiu','freelancer',{free_status:'vip'}),P('birigui-cozinha-2-4','birigui','cozinha','Free 4','','freelancer'),P('aracatuba-caixa-0-1','aracatuba','caixa','Supervisão','Kaua','supervisao')];
const mock={user:{email:'neemias@exemplo.com',user_metadata:{full_name:'Neemias Henrique'}},workspaces:[{id:'w1',name:'Pizzaria Dom Belloni',can_manage:true}],data:{positions,candidates:[],vacancies:[]}};
server.listen(8794,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 async function open(vw,theme='light',hash=''){const c=await b.newContext({viewport:vw});await c.addInitScript(([m,t])=>{window.__lxMock=m;try{localStorage.setItem('gdb-theme',t)}catch(e){}},[mock,theme]);const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
  await p.goto('http://127.0.0.1:8794/meu-tempo/erp/mapa-de-equipe.html'+hash);await p.waitForSelector('#dashboard:not([hidden])',{timeout:8000});await p.waitForTimeout(500);return {p,errors,c}}
 let {p,errors}=await open({width:1440,height:900});
 assert.ok(await p.locator('.person').count()>=4,'mostra as posições');
 await p.screenshot({path:out+'/mapa-equipe.png'});
 // edição: nome salvo no banco (mock)
 const inp=p.locator('.person input').first();await inp.fill('Anderson Silva');await inp.press('Tab');await p.waitForTimeout(900);
 await p.click('#schedule-link');await p.waitForTimeout(500);await p.screenshot({path:out+'/mapa-escala.png'});
 await p.click('#total-link');await p.waitForTimeout(500);await p.screenshot({path:out+'/mapa-total.png'});
 await p.click('#unit-nav a >> nth=1').catch(()=>{});
 await p.goto('http://127.0.0.1:8794/meu-tempo/erp/mapa-de-equipe.html#aracatuba/caixa');await p.waitForSelector('#dashboard:not([hidden])');await p.waitForTimeout(400);await p.screenshot({path:out+'/mapa-aracatuba.png'});
 // foto do cliente
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGMI9XiKFTEMLQkAkPNgge3MaHsAAAAASUVORK5CYII=','base64');
 p.on('dialog',d=>{console.log('dialog:',d.message());d.dismiss()});await p.click('#lx-cbrand .lxc-edit');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#lxp-up')]);await fc.setFiles({name:'logo.png',mimeType:'image/png',buffer:png});await p.waitForTimeout(600);await p.click('#lxp-save');await p.waitForTimeout(600);
 assert.ok(await p.locator('#lx-cbrand .lxc-img').count(),'logo aplicado');await p.screenshot({path:out+'/mapa-foto.png',clip:{x:0,y:0,width:260,height:220}});
 console.log('desktop errors',errors);
 // menu do ERP leva ao mapa
 await p.goto('http://127.0.0.1:8794/meu-tempo/erp/');await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:8000});
 assert.equal(await p.locator('.lx-side a[href="./mapa-de-equipe.html"]').count(),1,'item no menu');
 ({p,errors}=await open({width:390,height:844}));await p.screenshot({path:out+'/mapa-mobile.png'});
 await p.click('[data-lx="drawer"]');await p.waitForTimeout(400);await p.screenshot({path:out+'/mapa-mobile-drawer.png'});
 console.log('mobile errors',errors);
 ({p,errors}=await open({width:1440,height:900},'dark'));await p.screenshot({path:out+'/mapa-dark.png'});console.log('dark errors',errors);
 await b.close();server.close();console.log('mapa.browser: ok')});
