const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=require('path').join(__dirname,'..');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))}).listen(8801,async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 async function run(mode){const c=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(m=>{window.__lxMock={user:{email:'n@x.com'},workspaces:[{id:'w1',name:'Empresa'}],data:{}};try{sessionStorage.setItem('lx-intro','1')}catch(e){}
    if(m==='installed')navigator.getInstalledRelatedApps=()=>Promise.resolve([{platform:'webapp'}]);else navigator.getInstalledRelatedApps=()=>Promise.resolve([]);
    if(m==='prompt')setTimeout(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{};e.userChoice=Promise.resolve({outcome:'accepted'});window.dispatchEvent(e)},800);},mode);
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
  await p.goto('http://127.0.0.1:8801/meu-tempo/erp/?instalar=1');await p.waitForTimeout(6000);
  const t=await p.textContent('#lxi');await p.screenshot({path:(process.env.SHOTS||'/tmp')+'/inst-'+mode+'.png'});console.log(mode,'|',t.replace(/\s+/g,' ').slice(0,220),errs);await c.close();return t}
 assert.match(await run('installed'),/já está instalado/);assert.match(await run('prompt'),/Instalar agora/);assert.match(await run('none'),/Instalar app/);
 await b.close();s.close();console.log('ok')});
