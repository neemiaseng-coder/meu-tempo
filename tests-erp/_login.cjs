const {chromium}=require('/home/claude/teste-tarefas1/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out='/tmp/shots';fs.mkdirSync(out,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.json':'application/json','.webmanifest':'application/json'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/meu-tempo/,'');let f=path.join(root,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});
const stub=`const q=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?(r=>r({data:null,error:null})):q(),apply:()=>q()});export const createClient=()=>({auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({}),signInWithPassword:async()=>({error:{message:'x'}}),signInWithOAuth:async()=>({})},rpc:async()=>({data:null}),from:()=>q(),channel:()=>q(),storage:{from:()=>q()}});`;
const google=process.env.GOOGLE==='1';
s.listen(8806,async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const errs=[];
 for(const [app,url] of [['central','/meu-tempo/central-lunex/'],['erp','/meu-tempo/erp/']])for(const [w,h,tag] of [[1280,820,'d'],[390,844,'m']]){
  const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(()=>{try{sessionStorage.setItem('lx-intro','1');localStorage.setItem('lunex-last-login','email')}catch(e){}});const p=await c.newPage();p.on('pageerror',e=>errs.push(app+': '+e.message));
  await p.route(/esm\.sh/,r=>r.fulfill({contentType:'application/javascript',body:stub}));
  await p.route(/supabase\.co\/auth\/v1\/settings/,r=>r.fulfill({contentType:'application/json',body:JSON.stringify({external:{google,apple:google,email:true}})}));
  await p.goto('http://127.0.0.1:8806'+url);await p.waitForTimeout(4300);await p.evaluate(()=>document.getElementById('lunex-intro')?.remove());
  await p.screenshot({path:`${out}/login-${app}-${tag}${google?'-g':''}.png`});
  if(tag==='m'){await p.click('.lxa-mail').catch(e=>errs.push('click '+e.message));await p.waitForTimeout(300);await p.screenshot({path:`${out}/login-${app}-${tag}-email.png`});}
  await c.close()}
 console.log('erros',errs);await b.close();s.close()});
