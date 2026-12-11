const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http');const fs=require('fs');const path=require('path');const assert=require('assert/strict');
const root=path.resolve(__dirname,'..','central-lunex'),out=process.env.SHOTS||'/tmp';
const mod=role=>`
const isAdmin=${role==='admin'};window.calls=[];
const products=[{id:'p1',slug:'meu-financeiro',name:'Meu Financeiro',description:'Contas, parcelas, metas e sonhos da família em um só lugar.',icon:'wallet',color:'#0b7a64',release_status:'available',active:true,position:1,url:'https://x/fin'},{id:'p2',slug:'meu-tempo',name:'Meu Tempo',description:'Tarefas, rotinas, reuniões e lembretes do seu dia.',icon:'clock',color:'#5b6cff',release_status:'available',active:true,position:2,url:'https://x/tempo'},{id:'p3',slug:'rh',name:'LUNEX RH',description:'Recrutamento, equipe, folha e ponto.',icon:'users',color:'#7a4658',release_status:'coming_soon',active:true,position:3,url:null},{id:'p4',slug:'odonto',name:'LUNEX Odonto',description:'Agenda, pacientes, prontuário e financeiro.',icon:'tooth',color:'#0e8bbd',release_status:'coming_soon',active:true,position:4,url:null}];
const modules=[{id:'m1',product_id:'p3',slug:'recrutamento',name:'Recrutamento e Seleção',active:true,position:1},{id:'m2',product_id:'p3',slug:'folha',name:'Folha de Pagamento',active:true,position:2}];
let entitlements=[{id:'e1',customer_id:'c1',product_id:'p1',module_id:null,source:'cortesia',status:'active',ends_at:null,created_at:'2026-12-10'}];
const db={products,modules,customers:[{id:'c1',email:'anelisa@exemplo.com',full_name:'Anelisa (cliente de teste)',status:'active',created_at:'2026-12-10'}],members:[{customer_id:'c1',user_id:'u2',email:'anelisa@exemplo.com',role:'owner',last_sign_in_at:'2026-12-10'}],entitlements,notes:[]};
const apps=()=>products.map(p=>({slug:p.slug,name:p.name,description:p.description,icon:p.icon,color:p.color,position:p.position,release_status:p.release_status,url:p.url,unlocked:isAdmin||entitlements.some(e=>e.product_id===p.id&&e.status==='active'),source:isAdmin?null:(entitlements.find(e=>e.product_id===p.id&&e.status==='active')||{}).source,ends_at:null,modules:modules.filter(m=>m.product_id===p.id).map(m=>({slug:m.slug,name:m.name,unlocked:isAdmin}))}));
const ok=d=>Promise.resolve({data:d,error:null});
export function createClient(){return {auth:{getSession:async()=>({data:{session:{user:{id:'u1',email:isAdmin?'neemias@exemplo.com':'anelisa@exemplo.com',user_metadata:{full_name:isAdmin?'Neemias Henrique':'Anelisa'}}}}}),onAuthStateChange(){},signOut:async()=>({}),resetPasswordForEmail:async()=>({error:null}),verifyOtp:async()=>({data:{user:{email:'novo@exemplo.com'}},error:null}),updateUser:async()=>({data:{user:{id:'u1',email:'novo@exemplo.com',user_metadata:{}}},error:null})},
 functions:{invoke:async(n,o)=>{window.calls.push('fn:'+n+':'+o.body.channel);return o.body.channel==='email'?{data:{kind:'recovery',sent:true},error:null}:{data:{kind:'invite',link:'https://x/central-lunex/?acesso=invite#t=abc'},error:null}}},
 rpc(fn,a){window.calls.push(fn+':'+(a&&a.action||''));if(fn==='lunex_my_access')return ok({is_admin:isAdmin,customers:[],apps:apps()});
  if(fn==='lunex_log_access')return ok(null);
  if(fn==='lunex_manage')return ok({products,plans:[{id:'pl1',code:'combo-mensal',name:'Combo mensal',amount_cents:1490,currency:'BRL',interval_months:1,active:true}],customers:db.customers,subscriptions:[{id:'s1',customer_id:'c1',plan_id:'pl1',status:'active',current_period_end:'2027-01-10'}],releases:[{id:'r1',product_id:'p1',version:'19.2.0',title:'Nova abertura LUNEX',description:'',status:'draft',created_at:'2026-12-10'}],payments:[{id:'pay1',subscription_id:'s1',provider:'manual',amount_cents:1490,status:'pending',due_date:'2026-12-01',created_at:'2026-11-01'},{id:'pay2',subscription_id:'s1',provider:'manual',amount_cents:1490,status:'paid',due_date:'2026-11-01',paid_at:'2026-11-02',created_at:'2026-10-01'}],price_history:[]});
  if(fn==='lunex_workflow')return ok({items:[{id:'it1',release_id:'r1',title:'Abertura nova',status:'done'}],tickets:[{id:'t1',customer_id:'c1',product_id:'p2',subject:'Não encontro meus lembretes',status:'open',created_at:'2026-12-10'}],messages:[]});
  if(fn==='lunex_reports')return ok({since:'2026-11-10',kpis:{clientes_ativos:1,liberacoes_ativas:4,liberacoes_vencendo:0,usuarios:2,usuarios_ativos_periodo:2,acessos_periodo:9,mrr_cents:1490,recebido_periodo_cents:1490,a_receber_cents:0,vencido_cents:1490,chamados_abertos:1},por_app:[{app:'meu-financeiro',acessos:5,usuarios:2,ultimo:'2026-12-10T22:00:00Z'},{app:null,acessos:4,usuarios:2,ultimo:'2026-12-10T22:10:00Z'}],por_usuario:[{user_id:'u1',email:'neemias@exemplo.com',nome:'Neemias',cliente:null,acessos:6,ultimo:'2026-12-10T22:10:00Z'},{user_id:'u2',email:'anelisa@exemplo.com',nome:'Anelisa',cliente:'Anelisa (cliente de teste)',acessos:3,ultimo:'2026-12-10T21:00:00Z'}],por_dia:[{dia:'2026-12-08',acessos:2,usuarios:1},{dia:'2026-12-09',acessos:3,usuarios:2},{dia:'2026-12-10',acessos:4,usuarios:2}],acessos:[{at:'2026-12-10T22:10:00Z',email:'neemias@exemplo.com',event:'central_login',product_slug:null,user_agent:'Mozilla (Windows)'},{at:'2026-12-10T22:00:00Z',email:'anelisa@exemplo.com',event:'open_app',product_slug:'meu-financeiro',user_agent:'Mozilla (iPhone)'}],sessoes:[{created_at:'2026-12-10T21:00:00Z',updated_at:'2026-12-10T22:00:00Z',email:'neemias@exemplo.com',user_agent:'Mozilla (Android)',ip:'177.0.0.1'}],auditoria:[{id:1,at:'2026-12-10T22:05:00Z',actor_email:'neemias@exemplo.com',table_name:'central.entitlements',record_id:'e1',action:'UPDATE',old_data:{status:'active',source:'manual'},new_data:{status:'suspended',source:'manual'}},{id:2,at:'2026-12-10T21:05:00Z',actor_email:'neemias@exemplo.com',table_name:'central.customers',record_id:'c1',action:'INSERT',old_data:null,new_data:{full_name:'Anelisa (cliente de teste)',email:'anelisa@exemplo.com'}}]});
  if(fn==='lunex_access_manage'){if(a.action==='grant'){entitlements.push({id:'e'+(entitlements.length+1),customer_id:a.payload.customer_id,product_id:a.payload.product_id,module_id:a.payload.module_id||null,source:a.payload.source,status:'active',ends_at:a.payload.ends_at||null});return ok({ok:true})}
   if(a.action==='set_status'){const e=entitlements.find(x=>x.id===a.payload.id);e.status=a.payload.status;return ok({ok:true})}
   return ok(a.action==='list'?db:{ok:true,id:'c1'})}
  return ok(null)}}}`;
(async()=>{
 const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname;const f=path.join(root,p==='/'?'index.html':p.split('?')[0]);try{res.setHeader('Content-Type',f.endsWith('.woff2')?'font/woff2':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':f.endsWith('.webmanifest')?'application/manifest+json':'text/html');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});
 await new Promise(r=>server.listen(8791,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 async function open(role,vw,theme){const c=await b.newContext({viewport:vw});if(theme)await c.addInitScript(t=>{try{localStorage.setItem('lunex-ds-v1','1');localStorage.setItem('lunex-theme',t)}catch(e){}},theme);const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:mod(role)}));await p.goto('http://127.0.0.1:8791/');await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:8000});return {p,errors}}
 // cliente: não vê o painel, vai direto para o app liberado
 {const c=await b.newContext({viewport:{width:420,height:900}});const q=await c.newPage();const errs=[];q.on('pageerror',e=>errs.push(e.message));
  await q.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:mod('client')}));await q.route(/^https:\/\/x\//,r=>r.fulfill({contentType:'text/html',body:'<title>app</title>ok'}));
  await q.goto('http://127.0.0.1:8791/');await q.waitForURL(/^https:\/\/x\/fin/,{timeout:10000});assert.deepEqual(errs,[]);await c.close()}
 let p,errors;
 // admin desktop
 ({p,errors}=await open('admin',{width:1440,height:900},'light'));
 await p.locator('.kpis .kpi').first().waitFor();assert.equal(await p.locator('.kpis .kpi').count(),4);assert.ok(await p.locator('.chart').count());assert.match(await p.locator('#crumbs').innerText(),/Dashboard/);
 assert.equal(await p.locator('#sideNav .nav-label').count(),5);await p.waitForTimeout(300);await p.screenshot({path:out+'/ds-dashboard-desktop.png'});
 await p.click('[data-dfilter="paid"]');await p.click('[data-dgran="q"]');await p.click('[data-dmonths="12"]');
 await p.keyboard.press('Control+k');await p.locator('#cmdkInput').waitFor();await p.keyboard.type('cli');await p.waitForTimeout(150);await p.screenshot({path:out+'/ds-cmdk.png'});await p.keyboard.press('Escape');
 await p.click('#newBtn');await p.locator('#newPop:not([hidden]) [data-new="pay"]').waitFor();await p.screenshot({path:out+'/ds-novo.png'});await p.click('#newBtn');await p.locator('.chart-box').hover({position:{x:200,y:120}});await p.locator('.chart-tip').waitFor();await p.screenshot({path:out+'/ds-tooltip.png'});await p.locator('[data-paydetail]').first().click();await p.locator('.sheet').waitFor();await p.waitForTimeout(300);await p.screenshot({path:out+'/ds-detalhe.png'});await p.locator('.sheet [data-close]').click();
 await p.click('#notifBtn');await p.locator('#notifPop:not([hidden])').waitFor();await p.screenshot({path:out+'/ds-notif.png'});await p.click('#notifBtn');
 await p.click('#sideNav [data-view="apps"]');
 await p.locator('.app-card').first().waitFor();assert.equal(await p.locator('.app-card:not(.locked)').count(),2);
 await p.screenshot({path:out+'/central-admin-apps.png'});
 assert.equal(await p.locator('[data-install]').count(),2);assert.match(await p.locator('[data-install]').first().getAttribute('href'),/instalar=1/);
 await p.locator('[data-install-link]').first().click();await p.locator('.dlg input').waitFor();assert.match(await p.locator('.dlg input').inputValue(),/instalar=1/);assert.match(await p.locator('.dlg .wa').getAttribute('href'),/wa\.me/);
 await p.waitForTimeout(400);await p.screenshot({path:out+'/central-link-baixar.png'});await p.locator('.dlg [data-close]').click();assert.equal(await p.locator('.dlg').count(),0);
 await p.locator('[data-install-link="central"]').click();await p.locator('.dlg input').waitFor();assert.match(await p.locator('.dlg input').inputValue(),/instalar=1/);await p.waitForTimeout(400);await p.screenshot({path:out+'/central-painel-link.png'});await p.locator('.dlg [data-close]').click();
 await p.click('#sideNav [data-view="clients"]');await p.locator('[data-client="c1"]').waitFor();
 await p.click('[data-client="c1"]');await p.locator('.sheet [data-full="p2"]').waitFor({state:'attached'});
 await p.locator('.sheet .ent[data-product="p2"] .switch').click();await p.waitForTimeout(300);
 assert.ok(await p.locator('.sheet [data-full="p2"]').isChecked(),'liberou Meu Tempo');
 await p.locator('.sheet label.mod:has([data-mod="m1"])').click();await p.waitForTimeout(300);
 assert.ok(await p.locator('.sheet [data-mod="m1"]').isChecked(),'liberou módulo recrutamento');
 await p.screenshot({path:out+'/central-admin-cliente.png'});
 // primeiro acesso / redefinir senha
 await p.locator('.sheet [data-access="anelisa@exemplo.com"]').first().click();await p.locator('#aLink').click();await p.locator('#aOut input').waitFor();
 assert.ok((await p.locator('#aOut input').inputValue()).includes('acesso=invite'),'gerou link de primeiro acesso');
 assert.ok(await p.locator('#aOut a.wa').count(),'botão WhatsApp');await p.screenshot({path:out+'/central-acesso-link.png'});
 await p.locator('#aMail').click();await p.locator('#aOut .msg.ok').waitFor();await p.locator('.dlg-bg [data-close]').click();
 await p.locator('.sheet [data-close]').click();
 await p.click('#sideNav [data-view="systems"]');await p.locator('[data-system="p3"]').waitFor();await p.screenshot({path:out+'/central-admin-sistemas.png'});
 await p.click('#sideNav [data-view="finance:receivables"]');await p.locator('[data-pay="pay1"]').waitFor();await p.screenshot({path:out+'/central-financeiro.png'});
 await p.click('[data-tab="finance:subscriptions"]');await p.locator('text=Combo mensal').first().waitFor();await p.click('[data-tab="finance:plans"]');await p.locator('[data-price="pl1"]').waitFor();
 await p.click('#sideNav [data-view="updates"]');await p.locator('[data-release="r1"]').click();await p.locator('#rPub').waitFor();await p.locator('.sheet [data-close]').click();
 await p.click('#sideNav [data-view="support"]');await p.locator('[data-ticket="t1"]').click();await p.locator('#tSend').waitFor();await p.locator('.sheet [data-close]').click();
 await p.click('#sideNav [data-view="reports"]');await p.locator('.bars .bar').first().waitFor();await p.screenshot({path:out+'/central-relatorios.png',fullPage:true});
 await p.click('#sideNav [data-view="audit"]');await p.locator('.tl').first().waitFor();await p.locator('.tl details summary').first().click();await p.screenshot({path:out+'/central-auditoria.png'});
 await p.click('[data-tab="audit:access"]');await p.locator('text=Abriu aplicativo').waitFor();await p.click('[data-tab="audit:sessions"]');await p.locator('text=177.0.0.1').waitFor();
 await p.screenshot({path:out+'/ds-auditoria.png'});await p.click('#sideNav [data-view="dashboard"]');await p.locator('.topbar [data-theme-toggle]').click();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');await p.waitForTimeout(400);await p.screenshot({path:out+'/ds-dashboard-escuro.png'});
 await p.click('#sideNav [data-view="apps"]');await p.waitForTimeout(600);await p.screenshot({path:out+'/central-admin-claro.png'});
 assert.deepEqual(errors,[]);
 // admin celular
 ({p,errors}=await open('admin',{width:390,height:844},'light'));
 await p.locator('.kpis .kpi').first().waitFor();await p.waitForTimeout(300);await p.screenshot({path:out+'/ds-dashboard-mobile.png',fullPage:true});
 assert.equal(await p.locator('#bottomNav .nav').count(),5);assert.ok(await p.locator('.m-list').isVisible());
 await p.click('[data-drawer-open]');await p.waitForTimeout(300);await p.screenshot({path:out+'/ds-drawer-mobile.png'});await p.click('.side [data-view="finance:receivables"]');await p.locator('[data-pay="pay1"]').first().waitFor();await p.waitForTimeout(400);assert.ok(!(await p.locator('#appView.drawer-open').count()),'gaveta fecha ao navegar');
 await p.screenshot({path:out+'/ds-financeiro-mobile.png',fullPage:true});
 await p.click('#bottomNav [data-view="dashboard"]');await p.locator('#dashNew').click();await p.locator('.sheet').waitFor();await p.waitForTimeout(350);await p.screenshot({path:out+'/ds-sheet-mobile.png'});
 assert.deepEqual(errors,[]);
 // link de primeiro acesso: tela para criar a senha
 {const c=await b.newContext({viewport:{width:390,height:844}});const q=await c.newPage();await q.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:mod('admin')}));
  await q.goto('http://127.0.0.1:8791/?acesso=invite#t=abc');await q.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:8000});
  assert.ok(await q.locator('#pwBox').isVisible(),'tela criar senha');assert.equal(await q.locator('#pwEmail').inputValue(),'novo@exemplo.com');
  await q.fill('#pwNew','senhaTeste1');await q.fill('#pwNew2','senhaTeste2');await q.click('#pwBtn');assert.ok((await q.locator('#authMsg').textContent()).includes('não são iguais'));
  await q.screenshot({path:out+'/central-criar-senha.png'});
  await q.fill('#pwNew2','senhaTeste1');await q.click('#pwBtn');await q.locator('#appView').waitFor();assert.ok(!q.url().includes('acesso='),'limpou o link');}
 await b.close();server.close();console.log('central.browser: ok');
})().catch(e=>{console.error(e);process.exit(1)});
