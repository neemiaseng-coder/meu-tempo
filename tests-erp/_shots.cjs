const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=process.env.SHOTS||'/tmp/shots';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const mock=require('./_mock.cjs');const pre=process.env.PRE||'';const routes=(process.env.ROUTES||'dashboard,candidatos,entrevistas').split(',');
s.listen(8804,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
 for(const [w,h,tag] of [[1440,900,'d'],[390,844,'m']]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});
  await c.addInitScript(m=>{window.__lxMock=m;try{sessionStorage.setItem('lx-intro','1')}catch(e){}},mock);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:'export const createClient=()=>null;'}));
  for(const r of routes){await p.goto('http://127.0.0.1:8804/meu-tempo/erp/#'+r);await p.waitForTimeout(1800);await p.screenshot({path:`${out}/${pre}${tag}-${r}.png`,fullPage:true});}
  await c.close()}
 console.log('erros',errs);await b.close();s.close()});
