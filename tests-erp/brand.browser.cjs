const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert'),zlib=require('zlib');
const root=path.join(__dirname,'..'),out=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml'};
let ver={version:'aaa1111',at:new Date(Date.now()-3600e3).toISOString(),message:'Versão anterior'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');if(u.endsWith('/erp/version.json')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify(ver))}let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
// logo PNG de teste (vermelho e amarelo, fundo transparente)
function png(w,h,px){const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;for(let x=0;x<w;x++){const c=px(x,y),o=y*(w*4+1)+1+x*4;raw[o]=c[0];raw[o+1]=c[1];raw[o+2]=c[2];raw[o+3]=c[3]}}const crc=b=>{let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}let x=0xffffffff;for(const v of b)x=t[(x^v)&255]^(x>>>8);return (x^0xffffffff)>>>0};const ch=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))])}
const logo=png(200,200,(x,y)=>{if(x<10||y<10||x>189||y>189)return [0,0,0,0];if(x<16||y<16||x>183||y>183)return [235,215,215,255];if((x>50&&x<150&&y>80&&y<100)||Math.hypot(x-100,y-55)<14)return [255,255,255,255];return [147,33,24,255]});
const C=(id,name,stage)=>({id,name,stage,phone:'18999990000',city:'BIRIGUI',vacancy:'AUXILIAR',createdAt:Date.now()-864e5,updatedAt:Date.now(),log:[]});
const account={customer:{name:'Pizzaria Dom Belloni',since:'2026-12-11T10:00:00Z'},subscriptions:[],payments:[],requests:[{id:'r1',subject:'Upgrade de plano',status:'open',at:new Date().toISOString()}],
 products:[{slug:'meu-financeiro',name:'LUNEX Meu Financeiro',description:'Contas, parcelas, metas e sonhos da família em um só lugar.',color:'#8b5cf6',icon:'wallet',release:'available',modules:[],access:null,url:'https://x/fin'},
 {slug:'meu-tempo',name:'LUNEX Meu Tempo',description:'Tarefas, rotinas, reuniões e lembretes do seu dia.',color:'#6c83eb',icon:'clock',release:'available',modules:[],access:null},
 {slug:'rh',name:'LUNEX ERP Gestão Empresarial',description:'Recrutamento, equipe, folha e ponto.',color:'#4385f6',icon:'users',release:'beta',modules:['Recrutamento e Seleção','Equipe','Folha de Pagamento','Ponto'],access:[{source:'cortesia',status:'active',ends_at:null,module:null}],url:'https://x/erp'},
 {slug:'odonto',name:'LUNEX ERP Gestão Clínica',description:'Agenda, pacientes, prontuário e financeiro da clínica.',color:'#2fb3e8',icon:'tooth',release:'coming_soon',modules:['Agenda','Pacientes'],access:null}]};
const mock={user:{email:'neemias@exemplo.com',user_metadata:{full_name:'Neemias Henrique'}},workspaces:[{id:'w1',name:'Pizzaria Dom Belloni',can_manage:true,tagline:'A pizza que reúne a família'}],data:{vacancies:[],candidates:[C('c1','ANA','novo'),C('c2','BRUNO','agendada')]},account};
server.listen(8795,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 async function open(vw,theme='light',extra={},url='/meu-tempo/erp/'){const c=await b.newContext({viewport:vw});await c.addInitScript(([m,t])=>{window.__lxMock=m;try{localStorage.setItem('gdb-theme',t)}catch(e){}},[{...mock,...extra},theme]);const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
  await p.goto('http://127.0.0.1:8795'+url);await p.waitForFunction(()=>!document.getElementById('lunex-intro'),null,{timeout:8000});await p.waitForTimeout(700);return {p,errors}}
 let {p,errors}=await open({width:1440,height:900});
 assert.ok(await p.isVisible('#lx-cbrand b'),'marca no menu');assert.equal(await p.textContent('#lx-cbrand b'),'Pizzaria Dom Belloni');assert.ok(await p.isVisible('#lx-cbrand .lxc-lx'),'LUNEX / cliente');assert.ok(await p.isVisible('#lx-cbrand [data-lx="logout"]'),'Sair no bloco');assert.ok(await p.isHidden('.lx-side .lx-me'),'sem rodapé antigo');assert.match(await p.textContent('#lx-ver'),/versão aaa1111/);assert.equal(await p.$('#lx-brand'),null,'sem cartão no topo');
 assert.match(await p.textContent('.lx-top .lxu'),/Sistema atualizado/);
 await p.screenshot({path:out+'/brand-dashboard.png'});
 await p.click('.lx-side [data-r="candidatos"]');await p.waitForTimeout(400);await p.screenshot({path:out+'/brand-compact.png'});
 // minha conta
 await p.click('#lx-cbrand [data-lxb="account"]');await p.waitForSelector('#lx-acc[open] .lxa-plan');await p.screenshot({path:out+'/acc-plano.png'});
 await p.click('[data-lxa-tab="cobrancas"]');await p.waitForTimeout(200);assert.match(await p.textContent('#lxa-body'),/Nenhuma cobrança/);await p.screenshot({path:out+'/acc-cobrancas.png'});
 await p.click('[data-lxa-tab="upgrade"]');await p.waitForTimeout(200);assert.equal(await p.$$eval('.lxa-opt input:disabled',x=>x.length),4);await p.screenshot({path:out+'/acc-upgrade.png'});
 await p.click('.lxa-opt:not(.on)');await p.click('[data-lxa-req="upgrade"]');await p.waitForTimeout(400);
 await p.click('[data-lxa-tab="produtos"]');await p.waitForTimeout(200);assert.equal(await p.$$eval('.lxa-pc',x=>x.length),4);await p.screenshot({path:out+'/acc-produtos.png'});
 await p.keyboard.press('Escape');await p.goto('http://127.0.0.1:8795/meu-tempo/erp/#dashboard');await p.waitForTimeout(400);
 // personalizar marca com logo
 await p.click('[data-lxb="brand"]');await p.waitForSelector('#lx-brand-dlg[open]');
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#lxp-up')]);await fc.setFiles({name:'logo.png',mimeType:'image/png',buffer:logo});await p.waitForTimeout(800);
 const c1=await p.inputValue('#lxp-c1');console.log('cor do logo',c1,await p.inputValue('#lxp-c2'));assert.ok(/^#[89]/i.test(c1),'puxou o vermelho do logo');
 const cl=await p.evaluate(async b64=>{const u=await window.__lxClean('data:image/png;base64,'+b64);const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
   const a=(X,Y)=>x.getImageData(X,Y,1,1).data;return {w:im.width,h:im.height,corner:a(2,2)[3],text:a(Math.round(im.width/2),Math.round(im.height*0.8))}},logo.toString('base64'));
 console.log('logo limpo',JSON.stringify(cl));assert.equal(cl.corner,0,'fundo vermelho removido');assert.ok(cl.w<130,'recortou só desenho e nome');
 await p.fill('#lxp-tag','Sabor que reúne a família');await p.screenshot({path:out+'/brand-edit.png'});
 await p.click('[data-style="solid"]');await p.waitForTimeout(150);assert.ok(await p.isHidden('#lxp-c2w'),'cor sólida esconde 2ª cor');await p.screenshot({path:out+'/brand-edit-solid.png'});
 await p.click('#lxp-save');await p.waitForTimeout(500);assert.match(await p.textContent('#lx-cbrand small'),/Sabor que reúne/);assert.ok(await p.$('#lx-cbrand img'));
 const bg=await p.evaluate(()=>getComputedStyle(document.getElementById('lx-cbrand')).backgroundImage);assert.equal(bg,'none','sólido sem degradê');fs.writeFileSync(out+'/clean.png',Buffer.from((await p.$eval('#lx-cbrand .lxc-img',e=>e.src)).split(',')[1],'base64'));await p.screenshot({path:out+'/brand-custom.png'});
 await p.click('#lx-cbrand .lxc-edit');await p.click('[data-style="gradient"]');await p.click('#lxp-save');await p.waitForTimeout(400);
 assert.match(await p.evaluate(()=>getComputedStyle(document.getElementById('lx-cbrand')).backgroundImage),/gradient/);await p.screenshot({path:out+'/brand-custom-grad.png'});
 // nova versão publicada
 ver={version:'bbb2222',at:new Date().toISOString(),message:'Marca da empresa'};await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(500);
 assert.match(await p.textContent('.lx-top .lxu'),/Nova versão/);await p.screenshot({path:out+'/brand-newver.png',clip:{x:600,y:0,width:840,height:70}});
 console.log('desktop errors',errors);
 ver={version:'bbb2222',at:new Date(Date.now()-3600e3).toISOString(),message:''};
 ({p,errors}=await open({width:1440,height:900},'light',{updWorking:{title:'Marca da sua empresa',at:new Date().toISOString()}}));assert.match(await p.textContent('.lx-top .lxu'),/Em atualização/);await p.screenshot({path:out+'/brand-working.png',clip:{x:600,y:0,width:840,height:70}});
 ({p,errors}=await open({width:390,height:844}));await p.screenshot({path:out+'/brand-mobile.png'});
 await p.click('.lx-tabs [data-r="candidatos"]');await p.waitForTimeout(400);await p.screenshot({path:out+'/brand-mobile-compact.png'});
 await p.click('[data-lx="drawer"]');await p.waitForTimeout(300);await p.click('#lx-cbrand [data-lxb="account"]');await p.waitForTimeout(400);await p.screenshot({path:out+'/acc-mobile.png'});
 console.log('mobile errors',errors);
 ({p,errors}=await open({width:1440,height:900},'dark'));await p.screenshot({path:out+'/brand-dark.png'});console.log('dark errors',errors);
 ({p,errors}=await open({width:1440,height:900},'light',{},'/meu-tempo/erp/mapa-de-equipe.html'));await p.waitForTimeout(800);await p.screenshot({path:out+'/brand-mapa.png'});console.log('mapa errors',errors);
 await b.close();server.close();console.log('brand.browser: ok')});
