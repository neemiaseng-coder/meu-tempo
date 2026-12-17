const now=Date.now(),day=864e5;const today=new Date().toISOString().slice(0,10);
const N=['JOÃO PEREIRA','MARIA SOUZA','PEDRO ALVES','ANA LIMA','CARLA DIAS','RAFAEL COSTA','BRUNA MELO','LUCAS ROCHA','JÚLIA NUNES','DIEGO SANTOS','FERNANDA REIS','MATEUS GOMES','PAULA MOURA','IGOR LOPES','BEATRIZ CRUZ','VITOR RAMOS','LARISSA PAIVA','GABRIEL TAVARES'];
const V=['AUXILIAR GERAL DE PIZZARIA (BIRIGUI)','ATENDENTE / CAIXA (ARAÇATUBA)','PIZZAIOLO (BIRIGUI)','MOTOBOY (ARAÇATUBA)'];
const ST=['novo','novo','novo','novo','agendada','agendada','entrevistada','entrevistada','teste','contratado','contratado','descl','descl','descl','novo','agendada','free','novo'];
const SRC=['EQUIPE JÁ','INDICAÇÃO','INSTAGRAM','EQUIPE JÁ'];
const C=N.map((n,i)=>{const ago=(i*3)%25;const st=ST[i];const o={id:'c'+i,name:n,stage:st,cpf:String(10000000000+i*7919),phone:'18991234'+String(i).padStart(3,'0'),city:'BIRIGUI',vacancy:V[i%4],source:SRC[i%4],tenantId:'local',createdAt:now-ago*day,updatedAt:now-ago*day,revision:1,ficha:{},log:[{at:now-ago*day,text:'Candidato adicionado'}],decision:null,schedule:null};
 if(st==='agendada')o.schedule={date:i===4?today:new Date(now+(i%3)*day).toISOString().slice(0,10),time:['09:00','14:30','16:00'][i%3]};
 if(st==='entrevistada')o.interviewedAt=now-day;
 if(st==='teste'){o.trialStart=today;o.decision={type:'teste'}}
 if(st==='contratado')o.decision={type:'contratado',at:now-day};
 if(st==='descl')o.decision={type:'descl',category:['NÃO COMPARECEU','SEM EXPERIÊNCIA','DISTÂNCIA'][i%3],reason:'-',at:now-day};
 return o});
module.exports={user:{email:'neemias.eng@gmail.com',app_metadata:{lunex_role:'admin',lunex_ui:'simples'}},workspaces:[{id:'w1',name:'Pizzaria Dom Belloni',can_manage:true}],data:{vacancies:V.map((t,i)=>({id:'v'+i,title:t,status:'aberta'})),candidates:C}};
