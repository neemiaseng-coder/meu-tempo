import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.49.8';
const sb=createClient('https://yzlvpbaobgermogwuypx.supabase.co','sb_publishable_g9qdkBJEazsQDLGJ_SZQ1g_s14H6yNI',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={link:'<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 11.5a3 3 0 1 0 0-6M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18M7 6V4h10v2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 tooth:'<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4 2 7 .4 2.6 1 6.5 2.5 6.5s1.5-4 2.5-5.5c.6-.9 1.4-.9 2 0 1 1.5 1 5.5 2.5 5.5s2.1-3.9 2.5-6.5c.5-3 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3Z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 open:'<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',app:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6M12 9v6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',logout:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
 money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',rocket:'<path d="M5 15c-1 1-2 4-2 4s3-1 4-2M9 13l2 2M14 4c3 0 6 3 6 6l-7 7-5-5 6-8Z"/><circle cx="15" cy="9" r="1.5"/>',
 chat:'<path d="M4 5h16v11H9l-5 4V5Z"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
 more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',download:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',check:'<path d="m5 12 5 5 9-10"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
 alert:'<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',login:'<path d="M14 4h5v16h-5M10 8l4 4-4 4M14 12H3"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const icon=(n,c='i')=>'<svg class="'+c+'" viewBox="0 0 24 24">'+(ICON[n]||ICON.app)+'</svg>';
const SRC={cortesia:'Cortesia',manual:'Pago',subscription:'Assinatura',trial:'Teste'};
const fmt=d=>d?new Date(d).toLocaleDateString('pt-BR'):'';
const fmtDT=d=>d?new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
const brl=c=>((c||0)/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const toCents=v=>Math.round(parseFloat(String(v).replace(/\./g,'').replace(',','.'))*100);
const slugify=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let me=null,access=null,admin=null,biz=null,rep=null,view='apps',filter='',sub={finance:'receivables',audit:'changes'},repDays=30;
const toast=t=>{const el=document.createElement('div');el.className='toast';el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),2600)};
const log=(event,product)=>sb.rpc('lunex_log_access',{p_event:event,p_product:product||null,p_user_agent:navigator.userAgent}).then(()=>{},()=>{});

// ---------- autenticação ----------
function showAuth(msg='',ok=false){$('appView').hidden=true;$('authView').hidden=false;$('authMsg').textContent=msg;$('authMsg').className='msg'+(msg?(ok?' ok':' err'):'');paintTheme()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;$('loginBox').hidden=b.dataset.mode!=='login';$('signupBox').hidden=b.dataset.mode!=='signup';$('authMsg').textContent=''});
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('loginBtn').disabled=true;$('authMsg').textContent='Entrando…';$('authMsg').className='msg';
 const {data,error}=await sb.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});$('loginBtn').disabled=false;
 if(error)return showAuth(error.code==='email_not_confirmed'?'Confirme seu e-mail antes de entrar (veja também o spam).':'E-mail ou senha incorretos.');
 try{sessionStorage.setItem('lx-logged','1')}catch(err){}log('central_login');start(data.user)});
$('signupForm').addEventListener('submit',async e=>{e.preventDefault();const pass=$('suPassword').value;if(pass.length<8)return showAuth('A senha precisa ter pelo menos 8 caracteres.');$('signupBtn').disabled=true;
 const {data,error}=await sb.auth.signUp({email:$('suEmail').value.trim().toLowerCase(),password:pass,options:{data:{full_name:$('suName').value.trim()},emailRedirectTo:location.origin+location.pathname}});$('signupBtn').disabled=false;
 if(error)return showAuth(/already|registered/i.test(error.message)?'Este e-mail já tem conta. Use Entrar.':error.message);
 if(data.session)return start(data.user);showAuth('Conta criada! Enviamos um e-mail de confirmação para '+$('suEmail').value.trim()+'. Confirme e entre.',true)});
document.addEventListener('click',async e=>{if(!e.target.closest('[data-logout]'))return;await sb.auth.signOut();me=null;admin=null;biz=null;rep=null;try{sessionStorage.removeItem('lx-logged')}catch(err){}showAuth('')});

async function start(user){
 me=user;const r=await sb.rpc('lunex_my_access');if(r.error)return showAuth('Não foi possível carregar: '+r.error.message);access=r.data;
 $('authView').hidden=true;$('appView').hidden=false;
 const name=user.user_metadata?.full_name||user.email.split('@')[0];$('meName').textContent=name;$('meAvatar').textContent=name.charAt(0).toUpperCase();$('meRole').textContent=access.is_admin?'Administrador LUNEX':'Cliente';
 document.querySelector('.me [data-logout]').innerHTML=icon('logout');
 let first=false;try{first=!sessionStorage.getItem('lx-logged');sessionStorage.setItem('lx-logged','1')}catch(err){}log(first?'central_login':'central_visit');
 if(access.is_admin)await loadAdmin();buildNav();render();
}
async function loadAdmin(){const r=await sb.rpc('lunex_access_manage',{action:'list',payload:{}});if(r.error)throw r.error;admin=r.data}
async function loadBiz(){const [a,b]=await Promise.all([sb.rpc('lunex_manage',{action:'list',payload:{}}),sb.rpc('lunex_workflow',{action:'list',payload:{}})]);if(a.error)throw a.error;if(b.error)throw b.error;biz={...a.data,...b.data}}
async function loadRep(){const r=await sb.rpc('lunex_reports',{p_days:repDays});if(r.error)throw r.error;rep=r.data}
async function act(action,payload){const r=await sb.rpc('lunex_access_manage',{action,payload});if(r.error){toast(r.error.message);throw r.error}await loadAdmin();return r.data}
async function manage(action,payload){const r=await sb.rpc('lunex_manage',{action,payload});if(r.error){toast(r.error.message);throw r.error}await loadBiz();return r.data}
async function flow(action,payload){const r=await sb.rpc('lunex_workflow',{action,payload});if(r.error){toast(r.error.message);throw r.error}await loadBiz();return r.data}

// ---------- tema e navegação ----------
function paintTheme(){const t=document.documentElement.dataset.theme;document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.innerHTML=icon(t==='dark'?'sun':'moon');b.title=t==='dark'?'Usar tema claro':'Usar tema escuro'})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-theme-toggle]'))return;const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('lunex-theme',t)}catch(err){}paintTheme()});
const NAV=[['apps','grid','Meus apps'],['clients','users','Clientes'],['finance','money','Financeiro'],['reports','chart','Relatórios'],['systems','layers','Sistemas'],['updates','rocket','Atualizações'],['support','chat','Suporte'],['audit','shield','Auditoria']];
function navItems(){return access.is_admin?NAV:NAV.slice(0,1)}
function buildNav(){
 const items=navItems(),btn=([k,ic,t])=>'<button class="nav'+(view===k?' active':'')+'" data-view="'+k+'">'+icon(ic)+'<span>'+t+'</span></button>';
 $('sideNav').innerHTML=items.map(btn).join('');
 const bottom=items.length>5?items.slice(0,4).map(btn).join('')+'<button class="nav'+(items.slice(4).some(i=>i[0]===view)?' active':'')+'" data-more>'+icon('more')+'<span>Mais</span></button>':items.map(btn).join('');
 $('bottomNav').innerHTML=bottom;$('bottomNav').style.setProperty('--n',Math.min(items.length,5));$('bottomNav').hidden=items.length<2;
}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-view]');if(!b)return;closeSheet();view=b.dataset.view;buildNav();await render();scrollTo(0,0)});
document.addEventListener('click',e=>{if(!e.target.closest('[data-more]'))return;sheet('Mais opções','<div class="more-grid">'+navItems().slice(4).map(([k,ic,t])=>'<button class="nav" data-view="'+k+'">'+icon(ic)+'<span>'+t+'</span></button>').join('')+'</div>')});
const mobileHead=()=>'<header class="mobile-head"><div class="brand brand-logo"><img class="mark" src="./brand/lunex-mark-128.png" alt=""><div><img class="word only-light" src="./brand/lunex-word-light.png" alt="LUNEX"><img class="word only-dark" src="./brand/lunex-word-dark.png" alt="LUNEX"></div></div><div class="actions"><button class="ghost" data-theme-toggle aria-label="Alternar tema"></button><button class="ghost" data-logout aria-label="Sair">'+icon('logout')+'</button></div></header>';
const loading=()=>{$('main').innerHTML=mobileHead()+'<p class="muted">Carregando…</p>';paintTheme()};
async function render(){
 try{
  if(['finance','updates','support'].includes(view)&&!biz){loading();await loadBiz()}
  if(['reports','audit'].includes(view)&&!rep){loading();await loadRep()}
  ({apps:renderApps,clients:renderClients,systems:renderSystems,finance:renderFinance,updates:renderUpdates,support:renderSupport,reports:renderReports,audit:renderAudit})[view]();
 }catch(err){$('main').innerHTML='<div class="empty">Não foi possível carregar: '+esc(err.message||err)+'</div>'}
 $('main').insertAdjacentHTML('afterbegin',mobileHead());paintTheme();
}
const top=(title,desc,action='')=>'<div class="top"><div><h1>'+title+'</h1><p class="muted">'+desc+'</p></div>'+action+'</div>';
const kpi=(label,value,ic,cls='')=>'<div class="kpi '+cls+'"><i>'+icon(ic)+'</i><small>'+label+'</small><b>'+value+'</b></div>';
const tabs=(key,list)=>'<div class="tabs" role="tablist">'+list.map(([k,t])=>'<button class="tab'+(sub[key]===k?' active':'')+'" data-tab="'+key+':'+k+'">'+t+'</button>').join('')+'</div>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;const [k,v]=b.dataset.tab.split(':');sub[k]=v;render()});
const custName=id=>{const c=(admin?.customers||biz?.customers||[]).find(x=>x.id===id);return c?(c.full_name||c.email):'—'};
const prodName=id=>{const p=(admin?.products||biz?.products||[]).find(x=>x.id===id);return p?p.name:'—'};

// ---------- meus apps ----------
function appChip(a){
 if(a.release_status==='coming_soon'&&!a.url)return '<span class="chip soon">Em breve</span>';
 if(!a.unlocked)return '<span class="chip off">'+icon('lock')+'Não contratado</span>';
 if(access.is_admin&&!a.source)return '<span class="chip ok">Acesso total (admin)</span>';
 return '<span class="chip ok">'+(SRC[a.source]||'Liberado')+'</span>'+(a.ends_at?'<span class="chip warn">até '+fmt(a.ends_at)+'</span>':'');
}
function renderApps(){
 const apps=access.apps||[],first=(me.user_metadata?.full_name||'').split(' ')[0],mine=apps.filter(a=>a.unlocked);
 $('main').innerHTML='<div class="top"><div><h1>Olá'+(first?', <span class="grad-text">'+esc(first)+'</span>':'')+'</h1><p class="muted">'+(mine.length?'Seus aplicativos LUNEX em um só lugar.':'Nenhum aplicativo liberado ainda. Assim que a contratação for confirmada, ele aparece aqui.')+'</p></div><button class="ghost" data-install-link="central">'+icon('download')+'Baixar painel</button></div>'+
 '<div class="apps">'+apps.map(a=>{const live=a.unlocked&&a.url;return '<article class="app-card'+(live?'':' locked')+'" style="--c:'+esc(a.color||'#4385f6')+'"><div class="app-head"><span class="app-icon">'+icon(a.icon)+'</span><div><h3>'+esc(a.name)+'</h3><div class="chips" style="margin-top:6px">'+appChip(a)+'</div></div></div><p>'+esc(a.description||'')+'</p>'+
  (a.modules?.length?'<div class="chips">'+a.modules.map(m=>'<span class="chip'+(m.unlocked?' ok':'')+'">'+esc(m.name)+'</span>').join('')+'</div>':'')+
  '<a class="open" '+(live?'href="'+esc(a.url)+'" target="_blank" rel="noopener" data-open-app="'+esc(a.slug)+'"':'aria-disabled="true"')+'>'+(live?icon('open')+'Abrir aplicativo':(a.unlocked?'Em desenvolvimento':icon('lock')+'Indisponível'))+'</a>'+
  (live?'<div class="app-install"><a href="'+esc(installUrl(a.url))+'" target="_blank" rel="noopener" data-install="'+esc(a.slug)+'">'+icon('download')+'Baixar app</a><button type="button" data-install-link="'+esc(a.slug)+'">'+icon('link')+'Enviar link</button></div>':'')+'</article>'}).join('')+'</div>';
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-open-app]');if(a)log('open_app',a.dataset.openApp)});
// ---------- baixar / instalar app ----------
function installUrl(u){try{const x=new URL(u,location.href);x.searchParams.set('instalar','1');return x.href}catch{return u}}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch{const i=document.createElement('textarea');i.value=t;i.style.cssText='position:fixed;opacity:0';document.body.append(i);i.select();let ok=false;try{ok=document.execCommand('copy')}catch{}i.remove();return ok}}
const PANEL={slug:'central',name:'Central LUNEX',url:location.origin+location.pathname,icon:'grid',color:'#6c83eb'};
function openInstallLink(slug){
 const a=slug==='central'?PANEL:(access.apps||[]).find(x=>x.slug===slug);if(!a?.url)return;
 const link=installUrl(a.url),msg='Baixe o app '+a.name+': '+link;
 const bg=document.createElement('div');bg.className='dlg-bg';
 bg.innerHTML='<div class="dlg" role="dialog" aria-modal="true" aria-label="Link para baixar"><div class="dlg-head"><span class="app-icon" style="--c:'+esc(a.color||'#4385f6')+'">'+icon(a.icon)+'</span><div><small class="muted">'+(a.slug==='central'?'Link para baixar o painel':'Link para baixar')+'</small><h3>'+esc(a.name)+'</h3></div><button class="ghost icon-only" data-close aria-label="Fechar">'+icon('x')+'</button></div>'+
  '<p class="muted small">Envie este link. Ao abrir no celular ou no computador, a pessoa vê como instalar '+(a.slug==='central'?'o painel. Para entrar, ela usa o próprio login LUNEX.':'o app. Para usar, ela precisa de login com acesso liberado na Central.')+'</p>'+
  '<div class="inline"><input readonly value="'+esc(link)+'" aria-label="Link de instalação"><button id="dCopy">'+icon('copy')+'Copiar</button></div>'+
  '<div class="dlg-actions"><a class="wa" href="https://wa.me/?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">'+icon('chat')+'Enviar no WhatsApp</a>'+(navigator.share?'<button class="ghost" id="dShare">'+icon('share')+'Compartilhar</button>':'')+'</div></div>';
 document.body.append(bg);
 bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-close]'))bg.remove()});
 bg.querySelector('input').onfocus=e=>e.target.select();
 bg.querySelector('#dCopy').onclick=async()=>toast(await copyText(link)?'Link copiado.':'Não foi possível copiar. Selecione e copie o link.');
 const sh=bg.querySelector('#dShare');if(sh)sh.onclick=()=>navigator.share({title:a.name,text:'Baixe o app '+a.name,url:link}).catch(()=>{});
 log('install_link',slug==='central'?null:slug);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-install-link]');if(b){e.preventDefault();openInstallLink(b.dataset.installLink)}const i=e.target.closest('[data-install]');if(i)log('install_app',i.dataset.install)});

// ---------- clientes ----------
const ents=cid=>admin.entitlements.filter(e=>e.customer_id===cid);
const activeFull=(cid,pid)=>ents(cid).find(e=>e.product_id===pid&&!e.module_id&&e.status==='active'&&(!e.ends_at||new Date(e.ends_at)>new Date()));
function renderClients(){
 const cs=admin.customers.filter(c=>!filter||(c.full_name+' '+c.email).toLowerCase().includes(filter.toLowerCase()));
 $('main').innerHTML=top('Clientes','Libere sistemas e módulos, defina validade e vincule os logins de cada cliente.','<button id="newClient">'+icon('plus')+' Novo cliente</button>')+
 '<div class="kpis">'+kpi('Clientes',admin.customers.length,'users')+kpi('Liberações ativas',admin.entitlements.filter(e=>e.status==='active').length,'check')+kpi('Logins vinculados',admin.members.length,'login')+'</div>'+
 '<div class="toolbar"><div class="search">'+icon('search')+'<input id="clientSearch" placeholder="Buscar por nome ou e-mail" value="'+esc(filter)+'"></div></div>'+
 '<div class="list">'+(cs.length?cs.map(c=>'<button class="row" data-client="'+c.id+'"><span class="avatar">'+esc((c.full_name||c.email).charAt(0).toUpperCase())+'</span><span class="grow"><b>'+esc(c.full_name||c.email)+'</b><small>'+esc(c.email)+' · '+(c.status==='active'?'Ativo':'Inativo')+'</small></span><span class="dots" title="Sistemas liberados">'+admin.products.map(p=>'<i class="dot'+(activeFull(c.id,p.id)||ents(c.id).some(e=>e.product_id===p.id&&e.module_id&&e.status==='active')?' on':'')+'" title="'+esc(p.name)+'"></i>').join('')+'</span></button>').join(''):'<div class="empty">Nenhum cliente encontrado.</div>')+'</div>';
 $('clientSearch').oninput=e=>{filter=e.target.value;const pos=e.target.selectionStart;render().then(()=>{$('clientSearch').focus();$('clientSearch').setSelectionRange(pos,pos)})};
 $('newClient').onclick=()=>openClient(null);
}
document.addEventListener('click',e=>{const r=e.target.closest('[data-client]');if(r)openClient(r.dataset.client)});
function closeSheet(){document.querySelector('.sheet-bg')?.remove()}
function sheet(title,html){closeSheet();const bg=document.createElement('div');bg.className='sheet-bg';bg.innerHTML='<div class="sheet" role="dialog" aria-label="'+esc(title)+'"><div class="sheet-head"><h2>'+esc(title)+'</h2><button class="ghost" data-close aria-label="Fechar" style="padding:8px">'+icon('x')+'</button></div>'+html+'</div>';bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-close]'))closeSheet()});document.body.append(bg);return bg}
function openClient(id){
 const c=id?admin.customers.find(x=>x.id===id):{email:'',full_name:'',status:'active'};
 const people=id?admin.members.filter(m=>m.customer_id===id):[],notes=id?admin.notes.filter(n=>n.customer_id===id):[];
 const sysHtml=id?admin.products.map(p=>{
  const full=ents(id).find(e=>e.product_id===p.id&&!e.module_id),on=full&&full.status==='active',mods=admin.modules.filter(m=>m.product_id===p.id&&m.active);
  return '<div class="ent" data-product="'+p.id+'"><div class="ent-top"><span class="app-icon" style="--c:'+esc(p.color||'#4385f6')+'">'+icon(p.icon)+'</span><span class="grow"><b>'+esc(p.name)+'</b><br><small class="muted">'+(on?(SRC[full.source]||'Liberado')+(full.ends_at?' · até '+fmt(full.ends_at):' · sem validade'):'Sistema completo bloqueado')+'</small></span><label class="switch" title="Liberar sistema completo"><input type="checkbox" data-full="'+p.id+'"'+(on?' checked':'')+'><span></span></label></div>'+
  '<div class="ent-opts"><label>Tipo<select data-src="'+p.id+'">'+Object.entries(SRC).map(([k,v])=>'<option value="'+k+'"'+((full?.source||'manual')===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Validade (opcional)<input type="date" data-until="'+p.id+'" value="'+(full?.ends_at?full.ends_at.slice(0,10):'')+'"></label></div>'+
  (mods.length?'<div class="mods">'+mods.map(m=>{const e=ents(id).find(x=>x.module_id===m.id),mon=e&&e.status==='active';return '<label class="mod'+(on?' inc':'')+'"><input type="checkbox" data-mod="'+m.id+'" data-mod-product="'+p.id+'"'+(on||mon?' checked':'')+(on?' disabled':'')+'>'+esc(m.name)+'</label>'}).join('')+'</div><small class="muted">'+(on?'Sistema completo liberado: todos os módulos incluídos.':'Ou libere só os módulos contratados.')+'</small>':'')+'</div>'}).join(''):'';
 const bg=sheet(id?(c.full_name||c.email):'Novo cliente',
  '<div class="box"><h3>Dados do cliente</h3><div class="grid2"><label>Nome<input id="cName" value="'+esc(c.full_name||'')+'" placeholder="Nome ou empresa"></label><label>E-mail principal<input id="cEmail" type="email" value="'+esc(c.email)+'" placeholder="cliente@email.com"></label></div>'+
  (id?'<label style="margin-top:12px">Situação<select id="cStatus"><option value="active"'+(c.status==='active'?' selected':'')+'>Ativo</option><option value="inactive"'+(c.status!=='active'?' selected':'')+'>Inativo (bloqueia tudo)</option></select></label>':'')+
  '<div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end"><button id="cSave">'+(id?'Salvar dados':'Criar cliente')+'</button></div>'+(id?'':'<p class="muted small">Se já existir login com esse e-mail, ele é vinculado na hora. Se não, a pessoa cria a conta na Central e o vínculo acontece no primeiro acesso.</p>')+'</div>'+
  (id?'<div class="box"><h3>'+icon('layers')+'Sistemas e módulos</h3>'+sysHtml+'</div>'+
  '<div class="box"><h3>'+icon('users')+'Logins com acesso</h3>'+(people.length?people.map(m=>'<div class="person"><span class="avatar">'+esc(m.email.charAt(0).toUpperCase())+'</span><span class="grow"><b style="font-size:13.5px">'+esc(m.email)+'</b><br><small class="muted">'+(m.role==='owner'?'Responsável':'Usuário')+(m.last_sign_in_at?' · último login '+fmt(m.last_sign_in_at):' · ainda não entrou')+'</small></span><button class="danger btn-sm" data-unlink="'+m.user_id+'">Remover</button></div>').join(''):'<p class="muted small">Nenhum login vinculado ainda.</p>')+
  '<div class="inline" style="margin-top:12px"><input id="newMember" type="email" placeholder="E-mail do login para vincular"><button id="addMember">Vincular</button></div></div>'+
  '<div class="box"><h3>Anotações</h3>'+notes.map(n=>'<p class="small" style="margin:0 0 8px"><span class="muted">'+fmt(n.created_at)+'</span> · '+esc(n.note)+'</p>').join('')+'<div class="inline"><input id="newNote" placeholder="Escreva uma anotação"><button id="addNote" class="ghost">Salvar</button></div></div>':''));
 bg.querySelector('#cSave').onclick=async()=>{const p={id:id||'',email:bg.querySelector('#cEmail').value,full_name:bg.querySelector('#cName').value};if(id)p.status=bg.querySelector('#cStatus').value;const r=await act('customer_save',p);toast(id?'Dados salvos.':'Cliente criado.');biz=null;render();openClient(r.id)};
 if(!id)return;
 const grant=async(pid,mod)=>{const until=bg.querySelector('[data-until="'+pid+'"]').value;await act('grant',{customer_id:id,product_id:pid,module_id:mod||'',source:bg.querySelector('[data-src="'+pid+'"]').value,ends_at:until?until+'T23:59:59-03:00':''})};
 bg.querySelectorAll('[data-full]').forEach(sw=>sw.onchange=async()=>{const pid=sw.dataset.full;try{if(sw.checked){await grant(pid);toast('Sistema liberado.')}else{const f=ents(id).find(e=>e.product_id===pid&&!e.module_id);if(f)await act('set_status',{id:f.id,status:'suspended'});toast('Sistema suspenso.')}}catch(e){}render();openClient(id)});
 bg.querySelectorAll('[data-src],[data-until]').forEach(inp=>inp.onchange=async()=>{const pid=inp.dataset.src||inp.dataset.until;if(activeFull(id,pid)){await grant(pid);toast('Liberação atualizada.');render();openClient(id)}});
 bg.querySelectorAll('[data-mod]').forEach(cb=>cb.onchange=async()=>{const pid=cb.dataset.modProduct,mid=cb.dataset.mod;try{if(cb.checked){await grant(pid,mid);toast('Módulo liberado.')}else{const m=ents(id).find(e=>e.module_id===mid);if(m)await act('set_status',{id:m.id,status:'suspended'});toast('Módulo suspenso.')}}catch(e){}render();openClient(id)});
 bg.querySelector('#addMember').onclick=async()=>{try{await act('member_add',{customer_id:id,email:bg.querySelector('#newMember').value,role:'member'});toast('Login vinculado.');render();openClient(id)}catch(e){}};
 bg.querySelectorAll('[data-unlink]').forEach(b=>b.onclick=async()=>{if(!confirm('Remover este login do cliente? A pessoa deixa de ver os aplicativos liberados para ele.'))return;await act('member_remove',{customer_id:id,user_id:b.dataset.unlink});toast('Login removido.');render();openClient(id)});
 bg.querySelector('#addNote').onclick=async()=>{const v=bg.querySelector('#newNote').value.trim();if(!v)return;await act('note_add',{customer_id:id,note:v});openClient(id)};
}

// ---------- sistemas ----------
function renderSystems(){
 $('main').innerHTML=top('Sistemas','Aplicativos do ecossistema LUNEX, link de acesso, situação e módulos vendáveis.','<button id="newSystem">'+icon('plus')+' Novo sistema</button>')+
 '<div class="apps">'+admin.products.map(p=>{const mods=admin.modules.filter(m=>m.product_id===p.id);return '<article class="app-card" style="--c:'+esc(p.color||'#4385f6')+'"><div class="app-head"><span class="app-icon">'+icon(p.icon)+'</span><div><h3>'+esc(p.name)+'</h3><div class="chips" style="margin-top:6px"><span class="chip '+(p.release_status==='available'?'ok':p.release_status==='beta'?'warn':'soon')+'">'+({available:'Disponível',beta:'Beta',coming_soon:'Em breve'})[p.release_status]+'</span>'+(p.active?'':'<span class="chip off">Inativo</span>')+'</div></div></div><p>'+esc(p.description||'')+'</p>'+
  (mods.length?'<div class="chips">'+mods.map(m=>'<span class="chip">'+esc(m.name)+'</span>').join('')+'</div>':'<small class="muted">Vendido como sistema completo.</small>')+
  '<button class="ghost" data-system="'+p.id+'">Editar sistema e módulos</button></article>'}).join('')+'</div>';
 $('newSystem').onclick=()=>openSystem(null);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-system]');if(b)openSystem(b.dataset.system)});
function openSystem(id){
 const p=id?admin.products.find(x=>x.id===id):{name:'LUNEX ',slug:'',description:'',url:'',color:'#4385f6',icon:'app',release_status:'coming_soon',active:true,position:admin.products.length+1};
 const mods=id?admin.modules.filter(m=>m.product_id===id):[];
 const bg=sheet(id?p.name:'Novo sistema','<div class="box"><div class="grid2"><label>Nome<input id="sName" value="'+esc(p.name)+'"></label><label>Identificador<input id="sSlug" value="'+esc(p.slug)+'" placeholder="ex.: erp-clinica"'+(id?' readonly':'')+'></label></div><label style="margin-top:12px">Descrição<textarea id="sDesc" rows="2">'+esc(p.description||'')+'</textarea></label><label style="margin-top:12px">Link do aplicativo<input id="sUrl" value="'+esc(p.url||'')+'" placeholder="https://"></label>'+
 '<div class="grid2" style="margin-top:12px"><label>Situação<select id="sStatus"><option value="available">Disponível</option><option value="beta">Beta</option><option value="coming_soon">Em breve</option></select></label><label>Ícone<select id="sIcon">'+['wallet','clock','users','tooth','briefcase','layers','app'].map(k=>'<option'+(p.icon===k?' selected':'')+'>'+k+'</option>').join('')+'</select></label><label>Cor<input id="sColor" type="color" value="'+esc(p.color||'#4385f6')+'" style="height:46px;padding:4px"></label><label>Ativo<select id="sActive"><option value="true">Sim</option><option value="false"'+(p.active?'':' selected')+'>Não</option></select></label></div>'+
 '<div style="margin-top:12px;text-align:right"><button id="sSave">Salvar sistema</button></div></div>'+
 (id?'<div class="box"><h3>Módulos vendáveis</h3>'+mods.map(m=>'<div class="person"><span class="grow"><b style="font-size:13.5px">'+esc(m.name)+'</b><br><small class="muted">'+esc(m.slug)+(m.active?'':' · inativo')+'</small></span><button class="ghost btn-sm" data-mod-toggle="'+m.id+'" data-active="'+m.active+'">'+(m.active?'Desativar':'Ativar')+'</button></div>').join('')+'<div class="inline" style="margin-top:12px"><input id="mName" placeholder="Nome do módulo"><button id="mAdd">Adicionar</button></div></div>':''));
 bg.querySelector('#sStatus').value=p.release_status;
 bg.querySelector('#sSave').onclick=async()=>{const slug=slugify(bg.querySelector('#sSlug').value.trim());if(!slug||!bg.querySelector('#sName').value.trim())return toast('Informe nome e identificador.');
  const r=await act('product_save',{id:id||'',name:bg.querySelector('#sName').value.trim(),slug,description:bg.querySelector('#sDesc').value,url:bg.querySelector('#sUrl').value.trim(),release_status:bg.querySelector('#sStatus').value,icon:bg.querySelector('#sIcon').value,color:bg.querySelector('#sColor').value,active:bg.querySelector('#sActive').value,position:p.position});toast('Sistema salvo.');await refreshAccess();render();openSystem(r.id)};
 if(!id)return;
 bg.querySelector('#mAdd').onclick=async()=>{const n=bg.querySelector('#mName').value.trim();if(!n)return;await act('module_save',{product_id:id,name:n,slug:slugify(n),position:mods.length+1});toast('Módulo criado.');render();openSystem(id)};
 bg.querySelectorAll('[data-mod-toggle]').forEach(b=>b.onclick=async()=>{await act('module_save',{id:b.dataset.modToggle,active:b.dataset.active!=='true'});render();openSystem(id)});
}
async function refreshAccess(){const r=await sb.rpc('lunex_my_access');if(!r.error)access=r.data}

// ---------- financeiro ----------
const subOf=id=>biz.subscriptions.find(s=>s.id===id);
const planOf=id=>biz.plans.find(p=>p.id===id);
const payState=p=>p.status==='paid'?['ok','Pago']:(p.due_date&&p.due_date<new Date().toISOString().slice(0,10)?['off','Vencido']:['warn','A receber']);
function renderFinance(){
 const today=new Date().toISOString().slice(0,10),mStart=today.slice(0,8)+'01';
 const pend=biz.payments.filter(p=>p.status==='pending'),late=pend.filter(p=>p.due_date<today),paidM=biz.payments.filter(p=>p.status==='paid'&&(p.paid_at||'').slice(0,10)>=mStart);
 const mrr=biz.subscriptions.filter(s=>['active','pending'].includes(s.status)).reduce((t,s)=>{const p=planOf(s.plan_id);return t+(p?p.amount_cents/Math.max(p.interval_months||1,1):0)},0);
 let body='';
 if(sub.finance==='receivables'){
  body='<div class="card"><div class="card-h"><h3>Recebíveis</h3><div style="display:flex;gap:8px"><button class="ghost btn-sm" data-csv="payments">'+icon('download')+' CSV</button><button class="btn-sm" id="newPay">'+icon('plus')+' Novo recebível</button></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th class="hide-m">Plano</th><th>Vencimento</th><th class="num">Valor</th><th>Situação</th><th></th></tr></thead><tbody>'+
  (biz.payments.length?biz.payments.slice().sort((a,b)=>(a.due_date||'').localeCompare(b.due_date||'')).map(p=>{const s=subOf(p.subscription_id),[c,l]=payState(p);return '<tr><td>'+esc(s?custName(s.customer_id):'—')+'</td><td class="hide-m">'+esc(s&&planOf(s.plan_id)?planOf(s.plan_id).name:'—')+'</td><td>'+fmt(p.due_date)+'</td><td class="num">'+brl(p.amount_cents)+'</td><td><span class="chip '+c+'">'+l+'</span>'+(p.paid_at?'<br><small class="muted">em '+fmt(p.paid_at)+'</small>':'')+'</td><td class="num">'+(p.status==='pending'&&p.provider==='manual'?'<button class="btn-sm" data-pay="'+p.id+'">Dar baixa</button>':'')+'</td></tr>'}).join(''):'<tr><td colspan="6" class="muted">Nenhum recebível lançado.</td></tr>')+'</tbody></table></div></div>';
 }else if(sub.finance==='subscriptions'){
  body='<div class="card"><div class="card-h"><h3>Assinaturas</h3><div style="display:flex;gap:8px"><button class="ghost btn-sm" data-csv="subscriptions">'+icon('download')+' CSV</button><button class="btn-sm" id="newSub">'+icon('plus')+' Nova assinatura</button></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Plano</th><th class="num">Valor</th><th>Situação</th><th class="hide-m">Período até</th></tr></thead><tbody>'+
  (biz.subscriptions.length?biz.subscriptions.map(s=>{const p=planOf(s.plan_id);return '<tr><td>'+esc(custName(s.customer_id))+'</td><td>'+esc(p?p.name:'—')+'</td><td class="num">'+(p?brl(p.amount_cents):'—')+'</td><td><span class="chip '+({active:'ok',pending:'warn',canceled:'off',past_due:'off'})[s.status]+'">'+({active:'Ativa',pending:'Pendente',canceled:'Cancelada',past_due:'Em atraso'}[s.status]||esc(s.status))+'</span></td><td class="hide-m">'+fmt(s.current_period_end)+'</td></tr>'}).join(''):'<tr><td colspan="5" class="muted">Nenhuma assinatura.</td></tr>')+'</tbody></table></div></div>';
 }else{
  body='<div class="card"><div class="card-h"><h3>Planos e preços</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Plano</th><th>Código</th><th class="num">Valor</th><th class="hide-m">Recorrência</th><th></th></tr></thead><tbody>'+
  biz.plans.map(p=>'<tr><td><b>'+esc(p.name)+'</b>'+(p.active?'':' <span class="chip off">Inativo</span>')+'</td><td class="muted">'+esc(p.code)+'</td><td class="num">'+brl(p.amount_cents)+'</td><td class="hide-m">'+(p.interval_months===1?'Mensal':p.interval_months+' meses')+'</td><td class="num"><button class="ghost btn-sm" data-price="'+p.id+'">'+icon('edit')+' Alterar preço</button></td></tr>').join('')+'</tbody></table></div></div>'+
  '<div class="card"><div class="card-h"><h3>Histórico de preços</h3></div>'+(biz.price_history.length?'<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Data</th><th>Plano</th><th class="num">De</th><th class="num">Para</th></tr></thead><tbody>'+biz.price_history.map(h=>'<tr><td>'+fmtDT(h.changed_at)+'</td><td>'+esc(planOf(h.plan_id)?.name||'—')+'</td><td class="num">'+brl(h.old_amount_cents)+'</td><td class="num">'+brl(h.new_amount_cents)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted small">Nenhuma alteração de preço registrada.</p>')+'</div>';
 }
 $('main').innerHTML=top('Financeiro','Assinaturas, recebíveis e preços dos sistemas LUNEX.')+
  '<div class="kpis">'+kpi('Receita mensal recorrente',brl(mrr),'chart')+kpi('Recebido no mês',brl(paidM.reduce((t,p)=>t+p.amount_cents,0)),'check','ok')+kpi('A receber',brl(pend.filter(p=>p.due_date>=today).reduce((t,p)=>t+p.amount_cents,0)),'money')+kpi('Vencido',brl(late.reduce((t,p)=>t+p.amount_cents,0)),'alert',late.length?'bad':'')+'</div>'+
  tabs('finance',[['receivables','Recebíveis'],['subscriptions','Assinaturas'],['plans','Planos e preços']])+body;
 $('newPay')&&($('newPay').onclick=newPayment);$('newSub')&&($('newSub').onclick=newSubscription);
}
function newSubscription(){
 const bg=sheet('Nova assinatura','<div class="box"><label>Cliente<select id="nsC">'+biz.customers.map(c=>'<option value="'+c.id+'">'+esc(c.full_name||c.email)+'</option>').join('')+'</select></label><label style="margin-top:12px">Plano<select id="nsP">'+biz.plans.filter(p=>p.active).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+brl(p.amount_cents)+'</option>').join('')+'</select></label><label style="margin-top:12px">Período até (opcional)<input id="nsE" type="date"></label><div style="margin-top:14px;text-align:right"><button id="nsSave">Criar assinatura</button></div></div>');
 bg.querySelector('#nsSave').onclick=async()=>{await manage('subscription_create',{customer_id:bg.querySelector('#nsC').value,plan_id:bg.querySelector('#nsP').value,current_period_end:bg.querySelector('#nsE').value});closeSheet();toast('Assinatura criada.');render()};
}
function newPayment(){
 if(!biz.subscriptions.length)return toast('Crie uma assinatura antes de lançar recebíveis.');
 const bg=sheet('Novo recebível','<div class="box"><label>Assinatura<select id="npS">'+biz.subscriptions.map(s=>'<option value="'+s.id+'" data-amount="'+(planOf(s.plan_id)?.amount_cents||'')+'">'+esc(custName(s.customer_id))+' · '+esc(planOf(s.plan_id)?.name||'')+'</option>').join('')+'</select></label><div class="grid2" style="margin-top:12px"><label>Valor (R$)<input id="npV" inputmode="decimal" placeholder="0,00"></label><label>Vencimento<input id="npD" type="date"></label></div><div style="margin-top:14px;text-align:right"><button id="npSave">Lançar recebível</button></div></div>');
 const fill=()=>{const a=bg.querySelector('#npS').selectedOptions[0]?.dataset.amount;if(a)bg.querySelector('#npV').value=(a/100).toFixed(2).replace('.',',')};fill();bg.querySelector('#npS').onchange=fill;
 bg.querySelector('#npSave').onclick=async()=>{const v=toCents(bg.querySelector('#npV').value);if(!v||v<=0)return toast('Informe um valor válido.');await manage('payment_create',{subscription_id:bg.querySelector('#npS').value,amount_cents:v,due_date:bg.querySelector('#npD').value});closeSheet();toast('Recebível lançado.');render()};
}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pay]');if(!b)return;if(!confirm('Confirmar o recebimento deste valor?'))return;await manage('payment_paid',{id:b.dataset.pay});toast('Baixa registrada.');rep=null;render()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-price]');if(!b)return;const p=planOf(b.dataset.price);const bg=sheet('Alterar preço',
 '<div class="box"><p class="muted small" style="margin-top:0">'+esc(p.name)+' · preço atual '+brl(p.amount_cents)+'</p><label>Novo valor (R$)<input id="ppV" inputmode="decimal" value="'+(p.amount_cents/100).toFixed(2).replace('.',',')+'"></label><p class="muted small">A mudança fica registrada no histórico de preços e na auditoria.</p><div style="text-align:right"><button id="ppSave">Salvar preço</button></div></div>');
 bg.querySelector('#ppSave').onclick=async()=>{const v=toCents(bg.querySelector('#ppV').value);if(isNaN(v)||v<0)return toast('Valor inválido.');await manage('price_save',{id:p.id,amount_cents:v});closeSheet();toast('Preço atualizado.');render()}});

// ---------- atualizações ----------
function renderUpdates(){
 const rs=biz.releases.slice().sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''));
 $('main').innerHTML=top('Atualizações','Versões de cada sistema: itens de melhoria e registro de publicação.','<button id="newRel">'+icon('plus')+' Nova versão</button>')+
 (rs.length?'<div class="list">'+rs.map(r=>{const items=biz.items.filter(i=>i.release_id===r.id),done=items.filter(i=>i.status==='done').length;return '<button class="row" data-release="'+r.id+'"><span class="app-icon" style="--c:#2563eb;width:42px;height:42px;border-radius:13px">'+icon('rocket')+'</span><span class="grow"><b>'+esc(prodName(r.product_id))+' · v'+esc(r.version)+'</b><small>'+esc(r.title)+' · '+done+'/'+items.length+' itens concluídos</small></span><span class="chip '+(r.status==='published'?'ok':'warn')+'">'+(r.status==='published'?'Publicada '+fmt(r.published_at):'Rascunho')+'</span></button>'}).join('')+'</div>':'<div class="empty">Nenhuma versão registrada ainda.</div>');
 $('newRel').onclick=()=>openRelease(null);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-release]');if(b)openRelease(b.dataset.release)});
function openRelease(id){
 const r=id?biz.releases.find(x=>x.id===id):{product_id:biz.products[0]?.id,version:'',title:'',description:'',status:'draft'};
 const items=id?biz.items.filter(i=>i.release_id===id):[],draft=r.status==='draft';
 const bg=sheet(id?prodName(r.product_id)+' · v'+r.version:'Nova versão','<div class="box"><div class="grid2"><label>Sistema<select id="rP"'+(id?' disabled':'')+'>'+biz.products.map(p=>'<option value="'+p.id+'"'+(p.id===r.product_id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label><label>Versão<input id="rV" value="'+esc(r.version)+'" placeholder="ex.: 1.2.0"'+(id?' readonly':'')+'></label></div><label style="margin-top:12px">Título<input id="rT" value="'+esc(r.title)+'"'+(draft?'':' readonly')+'></label><label style="margin-top:12px">Descrição<textarea id="rD" rows="3"'+(draft?'':' readonly')+'>'+esc(r.description||'')+'</textarea></label>'+(draft?'<div style="margin-top:12px;text-align:right"><button id="rSave">'+(id?'Salvar rascunho':'Criar versão')+'</button></div>':'')+'</div>'+
 (id?'<div class="box"><h3>Itens da versão</h3>'+(items.length?items.map(i=>'<div class="person"><span class="grow"><b style="font-size:13.5px">'+esc(i.title)+'</b>'+(i.description?'<br><small class="muted">'+esc(i.description)+'</small>':'')+'</span>'+(i.status==='done'?'<span class="chip ok">'+icon('check')+'Concluído</span>':(draft?'<button class="ghost btn-sm" data-item-done="'+i.id+'">Concluir</button>':'<span class="chip">Pendente</span>'))+'</div>').join(''):'<p class="muted small">Nenhum item.</p>')+
 (draft?'<div class="inline" style="margin-top:12px"><input id="iT" placeholder="Novo item de melhoria"><button id="iAdd">Adicionar</button></div>':'')+'</div>'+
 (draft?'<div class="box"><h3>Publicação</h3><p class="muted small" style="margin-top:0">Registra a versão como publicada. Todos os itens precisam estar concluídos. O registro não faz deploy automático.</p><button id="rPub">'+icon('rocket')+' Registrar publicação</button></div>':''):''));
 if(draft)bg.querySelector('#rSave').onclick=async()=>{const p={id:id||'',product_id:bg.querySelector('#rP').value,version:bg.querySelector('#rV').value.trim(),title:bg.querySelector('#rT').value.trim(),description:bg.querySelector('#rD').value};if(!p.version||!p.title)return toast('Informe versão e título.');const res=await manage('release_save',p);toast('Versão salva.');render();openRelease(res.id)};
 if(!id||!draft)return;
 bg.querySelector('#iAdd').onclick=async()=>{const t=bg.querySelector('#iT').value.trim();if(!t)return;await flow('item_create',{release_id:id,title:t});render();openRelease(id)};
 bg.querySelectorAll('[data-item-done]').forEach(b=>b.onclick=async()=>{await flow('item_done',{id:b.dataset.itemDone});render();openRelease(id)});
 bg.querySelector('#rPub').onclick=async()=>{await flow('release_record',{id});toast('Publicação registrada.');render();openRelease(id)};
}

// ---------- suporte ----------
function renderSupport(){
 const ts=biz.tickets.slice().sort((a,b)=>(a.status===b.status?(b.created_at||'').localeCompare(a.created_at||''):a.status==='open'?-1:1));
 $('main').innerHTML=top('Suporte','Chamados dos clientes por sistema, com histórico de respostas.','<button id="newTicket">'+icon('plus')+' Novo chamado</button>')+
 '<div class="kpis">'+kpi('Abertos',ts.filter(t=>t.status==='open').length,'chat')+kpi('Encerrados',ts.filter(t=>t.status!=='open').length,'check')+'</div>'+
 (ts.length?'<div class="list">'+ts.map(t=>'<button class="row" data-ticket="'+t.id+'"><span class="avatar">'+esc(custName(t.customer_id).charAt(0).toUpperCase())+'</span><span class="grow"><b>'+esc(t.subject)+'</b><small>'+esc(custName(t.customer_id))+' · '+esc(prodName(t.product_id))+' · '+fmt(t.created_at)+'</small></span><span class="chip '+(t.status==='open'?'warn':'ok')+'">'+(t.status==='open'?'Aberto':'Encerrado')+'</span></button>').join('')+'</div>':'<div class="empty">Nenhum chamado.</div>');
 $('newTicket').onclick=()=>{const bg=sheet('Novo chamado','<div class="box"><label>Cliente<select id="tC">'+biz.customers.map(c=>'<option value="'+c.id+'">'+esc(c.full_name||c.email)+'</option>').join('')+'</select></label><label style="margin-top:12px">Sistema<select id="tP">'+biz.products.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select></label><label style="margin-top:12px">Assunto<input id="tS" maxlength="160"></label><div style="margin-top:14px;text-align:right"><button id="tSave">Abrir chamado</button></div></div>');
  bg.querySelector('#tSave').onclick=async()=>{const s=bg.querySelector('#tS').value.trim();if(!s)return toast('Informe o assunto.');const r=await flow('ticket_create',{customer_id:bg.querySelector('#tC').value,product_id:bg.querySelector('#tP').value,subject:s});render();openTicket(r.id)}};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ticket]');if(b)openTicket(b.dataset.ticket)});
function openTicket(id){
 const t=biz.tickets.find(x=>x.id===id),msgs=biz.messages.filter(m=>m.ticket_id===id).sort((a,b)=>(a.created_at||'').localeCompare(b.created_at||''));
 const bg=sheet(t.subject,'<p class="muted small" style="margin-top:-8px">'+esc(custName(t.customer_id))+' · '+esc(prodName(t.product_id))+' · aberto em '+fmtDT(t.created_at)+'</p><div class="msgs">'+(msgs.length?msgs.map(m=>'<div class="bubble '+(m.author_type==='admin'?'admin':'')+'">'+esc(m.body)+'<small>'+(m.author_type==='admin'?'LUNEX':'Cliente')+' · '+fmtDT(m.created_at)+'</small></div>').join(''):'<p class="muted small">Sem mensagens ainda.</p>')+'</div>'+
 (t.status==='open'?'<div class="box"><label>Resposta<textarea id="tR" rows="3"></textarea></label><div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end"><button class="ghost" id="tClose">Encerrar chamado</button><button id="tSend">Responder</button></div></div>':'<span class="chip ok">Chamado encerrado</span>'));
 if(t.status!=='open')return;
 bg.querySelector('#tSend').onclick=async()=>{const v=bg.querySelector('#tR').value.trim();if(!v)return;await flow('ticket_reply',{id,body:v});render();openTicket(id)};
 bg.querySelector('#tClose').onclick=async()=>{if(!confirm('Encerrar este chamado?'))return;await flow('ticket_close',{id});toast('Chamado encerrado.');render();openTicket(id)};
}

// ---------- relatórios ----------
const EVENT={central_login:'Entrou na Central',central_visit:'Abriu a Central',open_app:'Abriu aplicativo',install_app:'Baixou app',install_link:'Gerou link para baixar',app_login:'Entrou no aplicativo',app_visit:'Usou o aplicativo'};
const APPN=s=>s==='central'||!s?'Central LUNEX':(admin?.products.find(p=>p.slug===s)?.name||s);
function device(ua){ua=ua||'';return /iphone|ipad/i.test(ua)?'iPhone/iPad':/android/i.test(ua)?'Android':/windows/i.test(ua)?'Windows':/mac os/i.test(ua)?'Mac':/linux/i.test(ua)?'Linux':'—'}
function renderReports(){
 const k=rep.kpis,days=rep.por_dia,max=Math.max(1,...days.map(d=>d.acessos));
 $('main').innerHTML=top('Relatórios','Uso dos sistemas, clientes e financeiro no período.','<div class="tabs" style="margin:0">'+[7,30,90].map(d=>'<button class="tab'+(repDays===d?' active':'')+'" data-days="'+d+'">'+d+' dias</button>').join('')+'</div>')+
 '<div class="kpis">'+kpi('Usuários ativos',k.usuarios_ativos_periodo+' de '+k.usuarios,'users')+kpi('Acessos',k.acessos_periodo,'login')+kpi('Clientes ativos',k.clientes_ativos,'briefcase')+kpi('Liberações ativas',k.liberacoes_ativas,'check')+kpi('Vencem em 7 dias',k.liberacoes_vencendo,'alert',k.liberacoes_vencendo?'bad':'')+kpi('Receita recorrente',brl(k.mrr_cents),'chart')+kpi('Recebido no período',brl(k.recebido_periodo_cents),'money','ok')+kpi('Vencido',brl(k.vencido_cents),'alert',k.vencido_cents?'bad':'')+'</div>'+
 '<div class="card"><div class="card-h"><h3>Acessos por dia</h3></div>'+(days.length?'<div class="bars">'+days.map(d=>'<div class="bar" style="height:'+Math.max(4,Math.round(d.acessos/max*100))+'%"><span>'+fmt(d.dia+'T12:00')+': '+d.acessos+'</span></div>').join('')+'</div><div class="bars-x"><span>'+fmt(days[0].dia+'T12:00')+'</span><span>'+fmt(days[days.length-1].dia+'T12:00')+'</span></div>':'<p class="muted small">Ainda não há acessos registrados no período. O registro começou agora e cresce a cada uso.</p>')+'</div>'+
 '<div class="card"><div class="card-h"><h3>Uso por sistema</h3><button class="ghost btn-sm" data-csv="apps">'+icon('download')+' CSV</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Sistema</th><th class="num">Acessos</th><th class="num">Usuários</th><th class="hide-m">Último acesso</th></tr></thead><tbody>'+(rep.por_app.length?rep.por_app.map(a=>'<tr><td>'+esc(APPN(a.app))+'</td><td class="num">'+a.acessos+'</td><td class="num">'+a.usuarios+'</td><td class="hide-m">'+fmtDT(a.ultimo)+'</td></tr>').join(''):'<tr><td colspan="4" class="muted">Sem dados no período.</td></tr>')+'</tbody></table></div></div>'+
 '<div class="card"><div class="card-h"><h3>Acessos por usuário</h3><button class="ghost btn-sm" data-csv="users">'+icon('download')+' CSV</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Usuário</th><th class="hide-m">Cliente</th><th class="num">Acessos</th><th>Último acesso</th></tr></thead><tbody>'+rep.por_usuario.map(u=>'<tr><td><b>'+esc(u.nome||u.email)+'</b><br><small class="muted">'+esc(u.email)+'</small></td><td class="hide-m">'+esc(u.cliente||'—')+'</td><td class="num">'+u.acessos+'</td><td>'+(u.ultimo?fmtDT(u.ultimo):'<span class="muted">nunca</span>')+'</td></tr>').join('')+'</tbody></table></div></div>';
}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-days]');if(!b)return;repDays=+b.dataset.days;rep=null;await render()});

// ---------- auditoria ----------
const TBL={'central.customers':'Cliente','central.customer_members':'Login do cliente','central.customer_notes':'Anotação','central.entitlements':'Liberação de acesso','central.products':'Sistema','central.modules':'Módulo','central.product_links':'Link do sistema','central.plans':'Plano','central.plan_products':'Sistema do plano','central.subscriptions':'Assinatura','central.payments':'Recebível','central.releases':'Versão','central.release_items':'Item de versão','central.support_tickets':'Chamado','central.support_messages':'Mensagem de suporte','public.finance_members':'Pessoa no Meu Financeiro','public.finance_invites':'Convite do Meu Financeiro','public.finance_households':'Grupo do Meu Financeiro'};
const ACT={INSERT:['ins','Criou','plus'],UPDATE:['upd','Alterou','edit'],DELETE:['del','Excluiu','trash']};
const SKIP=new Set(['updated_at','created_at','id']);
const FIELD={status:'Situação',source:'Tipo',ends_at:'Validade',starts_at:'Início',full_name:'Nome',name:'Nome',email:'E-mail',amount_cents:'Valor',access_level:'Permissão',role:'Papel',title:'Título',description:'Descrição',version:'Versão',subject:'Assunto',note:'Anotação',active:'Ativo',release_status:'Lançamento',due_date:'Vencimento',paid_at:'Pago em',current_period_end:'Período até',app_url:'Link',slug:'Identificador',notes:'Observações',expires_at:'Expira em',revoked_at:'Cancelado em',accepted_at:'Aceito em',body:'Mensagem',plan_id:'Plano',product_id:'Sistema',module_id:'Módulo',customer_id:'Cliente',user_id:'Usuário',color:'Cor',icon:'Ícone',position:'Ordem',interval_months:'Recorrência (meses)'};
const VAL={active:'Ativo',inactive:'Inativo',suspended:'Suspenso',canceled:'Cancelado',pending:'Pendente',paid:'Pago',open:'Aberto',closed:'Encerrado',draft:'Rascunho',published:'Publicada',done:'Concluído',todo:'Pendente',manual:'Pago',cortesia:'Cortesia',subscription:'Assinatura',trial:'Teste',owner:'Responsável',member:'Usuário',master:'Titular',editor:'Pode alterar',viewer:'Somente visualizar',available:'Disponível',beta:'Beta',coming_soon:'Em breve',true:'Sim',false:'Não'};
const fmtVal=(k,x)=>{if(x===null||x===undefined||x==='')return '—';if(k==='amount_cents'||/_cents$/.test(k))return brl(x);if(/(_at|_date|_end)$/.test(k)&&/^\d{4}-\d{2}-\d{2}/.test(String(x)))return fmtDT(x);if(typeof x==='object')return JSON.stringify(x);return VAL[String(x)]||String(x)};
function diff(o,n){o=o||{};n=n||{};const keys=[...new Set([...Object.keys(o),...Object.keys(n)])].filter(k=>!SKIP.has(k)&&JSON.stringify(o[k])!==JSON.stringify(n[k]));
 if(!keys.length)return '<p class="muted small">Sem diferenças relevantes.</p>';
 return '<div class="diff">'+keys.map(k=>'<div><em>'+esc(FIELD[k]||k)+'</em><span>'+(k in o&&Object.keys(o).length?'<s>'+esc(fmtVal(k,o[k]))+'</s>':'')+'<ins>'+esc(fmtVal(k,n[k]))+'</ins></span></div>').join('')+'</div>'}
function summary(a){const d=a.new_data||a.old_data||{};return d.full_name||d.name||d.title||d.subject||d.email||d.note||d.version||(d.status?'situação: '+(VAL[d.status]||d.status):'')||''}
let auditQ='';
function renderAudit(){
 const q=auditQ.toLowerCase(),match=s=>!q||JSON.stringify(s).toLowerCase().includes(q);
 let body='';
 if(sub.audit==='changes'){const rows=rep.auditoria.filter(match);
  body='<div class="timeline">'+(rows.length?rows.map(a=>{const [c,l,ic]=ACT[a.action];return '<div class="tl '+c+'"><span class="dot2">'+icon(ic)+'</span><div><b>'+l+' '+esc(TBL[a.table_name]||a.table_name)+'</b>'+(summary(a)?' <span class="muted">· '+esc(summary(a))+'</span>':'')+'<br><small>'+esc(a.actor_email||'sistema')+'</small><details><summary>Ver detalhes</summary>'+diff(a.old_data,a.new_data)+'</details></div><small>'+fmtDT(a.at)+'</small></div>'}).join(''):'<div class="empty">Nenhuma alteração no período.</div>')+'</div>';
 }else if(sub.audit==='access'){const rows=rep.acessos.filter(match);
  body='<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quando</th><th>Usuário</th><th>Evento</th><th class="hide-m">Sistema</th><th class="hide-m">Dispositivo</th></tr></thead><tbody>'+(rows.length?rows.map(a=>'<tr><td>'+fmtDT(a.at)+'</td><td>'+esc(a.email)+'</td><td>'+esc(EVENT[a.event]||a.event)+'</td><td class="hide-m">'+esc(a.product_slug?APPN(a.product_slug):'Central LUNEX')+'</td><td class="hide-m">'+device(a.user_agent)+'</td></tr>').join(''):'<tr><td colspan="5" class="muted">Nenhum acesso no período.</td></tr>')+'</tbody></table></div></div>';
 }else{const rows=rep.sessoes.filter(match);
  body='<div class="card"><p class="muted small" style="margin-top:0">Sessões de login abertas (cada aparelho conectado). Encerram ao sair do app.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Usuário</th><th>Login em</th><th>Último uso</th><th class="hide-m">Dispositivo</th><th class="hide-m">IP</th></tr></thead><tbody>'+(rows.length?rows.map(s=>'<tr><td>'+esc(s.email)+'</td><td>'+fmtDT(s.created_at)+'</td><td>'+fmtDT(s.updated_at)+'</td><td class="hide-m">'+device(s.user_agent)+'</td><td class="hide-m">'+esc(s.ip||'—')+'</td></tr>').join(''):'<tr><td colspan="5" class="muted">Nenhuma sessão.</td></tr>')+'</tbody></table></div></div>';
 }
 $('main').innerHTML=top('Auditoria','Quem fez o quê e quando: alterações, acessos e sessões de login.','<div style="display:flex;gap:8px"><div class="tabs" style="margin:0">'+[7,30,90].map(d=>'<button class="tab'+(repDays===d?' active':'')+'" data-days="'+d+'">'+d+' dias</button>').join('')+'</div><button class="ghost" data-csv="audit">'+icon('download')+' CSV</button></div>')+
 tabs('audit',[['changes','Alterações ('+rep.auditoria.length+')'],['access','Acessos ('+rep.acessos.length+')'],['sessions','Sessões ('+rep.sessoes.length+')']])+
 '<div class="toolbar"><div class="search">'+icon('search')+'<input id="auditSearch" placeholder="Filtrar por usuário, cliente, sistema…" value="'+esc(auditQ)+'"></div></div>'+body;
 $('auditSearch').oninput=e=>{auditQ=e.target.value;const pos=e.target.selectionStart;render().then(()=>{$('auditSearch').focus();$('auditSearch').setSelectionRange(pos,pos)})};
}

// ---------- exportação CSV ----------
function csv(name,head,rows){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const text='﻿'+[head.map(q).join(';'),...rows.map(r=>r.map(q).join(';'))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download='lunex-'+name+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-csv]');if(!b)return;const k=b.dataset.csv;
 if(k==='payments')csv('recebiveis',['Cliente','Plano','Vencimento','Valor','Situação','Pago em'],biz.payments.map(p=>{const s=subOf(p.subscription_id);return [s?custName(s.customer_id):'',s?planOf(s.plan_id)?.name:'',fmt(p.due_date),(p.amount_cents/100).toFixed(2).replace('.',','),payState(p)[1],fmt(p.paid_at)]}));
 if(k==='subscriptions')csv('assinaturas',['Cliente','Plano','Valor','Situação','Período até'],biz.subscriptions.map(s=>[custName(s.customer_id),planOf(s.plan_id)?.name,((planOf(s.plan_id)?.amount_cents||0)/100).toFixed(2).replace('.',','),s.status,fmt(s.current_period_end)]));
 if(k==='apps')csv('uso-por-sistema',['Sistema','Acessos','Usuários','Último acesso'],rep.por_app.map(a=>[APPN(a.app),a.acessos,a.usuarios,fmtDT(a.ultimo)]));
 if(k==='users')csv('acessos-por-usuario',['Nome','E-mail','Cliente','Acessos','Último acesso'],rep.por_usuario.map(u=>[u.nome,u.email,u.cliente,u.acessos,fmtDT(u.ultimo)]));
 if(k==='audit')csv('auditoria',['Quando','Usuário','Ação','Item','Resumo'],rep.auditoria.map(a=>[fmtDT(a.at),a.actor_email,ACT[a.action][1],TBL[a.table_name]||a.table_name,summary(a)]));
});

// ---------- início ----------
paintTheme();
sb.auth.getSession().then(({data})=>{if(data.session)start(data.session.user).catch(e=>showAuth(e.message));else showAuth('')});
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT')showAuth('')});
