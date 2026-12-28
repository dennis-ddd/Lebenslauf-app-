/* ================= Großes Paket Scheibe 5: Sport/Gesundheit mit Leuten ====
   Sport ist nicht mehr solo: Trainingspartner/in wählen und zusammen
   trainieren (Form + Beziehung + Erinnerung), Publikum zum Spieltag
   einladen (Chat + Erinnerung danach) und bei Verletzung der Weg ins
   Klinikum mit Sorge-Chat von deinen Leuten. Nur vorhandene Systeme
   (p.spo/Verletzung, p.ill.verletzt, bzPeople/bzRemember, msg/contacts,
   Form/Gesundheit). Caps: Trainingspartner-Training, Publikum und
   Klinikum/Sorge-Chat je höchstens 1× pro Jahr. Zustand additiv p.gp5. */
function gp5Ensure(){if(!p)return null;
  if(!p.gp5||typeof p.gp5!=='object')p.gp5={};
  const S=p.gp5;
  ['trainY','watchY','thankY','klinikY','sorgeY'].forEach(k=>{if(S[k]==null)S[k]=-99});
  return S}
function gp5People(){try{return bzPeople()
  .filter(x=>!['rival','mentor'].includes(x.id)&&!String(x.id).startsWith('ex')&&
    !String(x.id).startsWith('nb:')).slice(0,4)}catch(e){return[]}}
function gp5Partner(){const S=gp5Ensure();if(!S||!S.partnerId)return null;
  return gp5People().find(x=>x.id===S.partnerId)||null}
function gp5Injured(){return !!((p.spo&&p.spo.inj>0)||(p.ill&&p.ill.verletzt))}
function gp5Choose(id){const S=gp5Ensure();if(!S)return{ok:false};
  const x=gp5People().find(y=>y.id===id);
  if(!x)return{ok:false,txt:'Diese Person ist gerade nicht da.'};
  S.partnerId=id;save();render();
  return{ok:true,txt:x.n+' ist jetzt deine Trainingspartnerin/dein Trainingspartner.'}}
function gp5Train(){const S=gp5Ensure(),x=gp5Partner();
  if(!x)return{ok:false,txt:'Wähle erst eine Trainingspartnerin/einen Trainingspartner.'};
  if(S.trainY===p.age)return{ok:false,txt:'Dieses Jahr habt ihr schon zusammen trainiert.'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
  if(gp5Injured())return{ok:false,txt:'Du bist verletzt — erst ins Klinikum, dann wieder Training.'};
  CUR='sport';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.trainY=p.age;p.lastSport=p.age;
  p.sk.form=Math.min(100,(p.sk.form||0)+3);add('ge',2);add('gl',3);
  try{bzRel(x.id,4);bzRemember(x.id,'Ihr habt zusammen trainiert und euch gegenseitig gepusht',1)}catch(e){errLog(e,'gp5-train-mem')}
  const txt='Training mit '+x.n+': schwitzen, lachen, gegenseitig pushen. Form +3, Gesundheit +2.';
  done(txt);return{ok:true,txt}}
function gp5Watch(id){const S=gp5Ensure();if(!S)return{ok:false};
  const x=gp5People().find(y=>y.id===id);
  if(!x)return{ok:false,txt:'Diese Person ist gerade nicht da.'};
  S.watchId=id;S.watchY=p.age;save();render();
  return{ok:true,txt:x.n+' kommt als Publikum zu deinem nächsten Spiel/Wettkampf.'}}
function gp5ThankAudience(){const S=gp5Ensure();
  if(!S||S.watchY!==p.age||S.thankY===p.age||!S.watchId)return null;
  const x=gp5People().find(y=>y.id===S.watchId);if(!x)return null;
  S.thankY=p.age;add('gl',3);
  try{bzRel(x.id,4);bzRemember(x.id,'Du warst als Publikum da und hast angefeuert',1)}catch(e){errLog(e,'gp5-watch-mem')}
  let chat=false;
  if(typeof contacts==='function'&&contacts().some(c=>c.id===x.id)){chat=true;
    msg(x.id,'Ich hab dich angefeuert bis zum Schluss! Stark gespielt. 🏅')}
  log(x.n+' war als Publikum da und hat dich angefeuert.');
  save();return{ok:true,person:x,chat}}
HOOK.on('acted',(id)=>{if(!['sp_game','turnier','nk_sp_cup'].includes(id))return;
  try{gp5ThankAudience()}catch(e){errLog(e,'gp5-acted')}},40,'gp5-sport');
function gp5Klinik(){const S=gp5Ensure();if(!S)return{ok:false};
  if(!gp5Injured())return{ok:false,txt:'Du bist gerade nicht verletzt.'};
  if(S.klinikY===p.age)return{ok:false,txt:'Dieses Jahr warst du schon im Klinikum.'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis entscheidet der Anstaltsarzt.'};
  CUR='freizeit';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.klinikY=p.age;add('ge',4);add('gl',1);
  /* Sorge-Chat: die nächste Person meldet sich (1× pro Jahr) */
  let sorge=null;
  if(S.sorgeY!==p.age){const cand=gp5People()
      .find(x=>typeof contacts==='function'&&contacts().some(c=>c.id===x.id));
    if(cand){S.sorgeY=p.age;sorge=cand;
      msg(cand.id,'Ich hab gehört, du bist verletzt und im Klinikum. Geht es dir gut? Ich komme vorbei. ❤️');
      try{bzRemember(cand.id,'Hat sich Sorgen gemacht und ist im Klinikum vorbeigekommen',2)}catch(e){errLog(e,'gp5-sorge-mem')}
      try{bzRel(cand.id,3)}catch(e){}}}
  const txt='Klinikum: Untersuchung, Reha-Plan, ehrliche Worte. Gesundheit +4.'+
    (sorge?' '+sorge.n+' hat sich im Chat gemeldet und kommt vorbei.':'');
  done(txt);return{ok:true,txt,sorge}}
function gp5Card(){if(!p||!p.alive||p.age<6||p.prison)return '';
  const S=gp5Ensure(),x=gp5Partner(),people=gp5People();
  if(!people.length&&!gp5Injured())return '';
  let h='';
  if(gp5Injured())h+='<div class="row"><div class="t"><b>🏥 Verletzt — ab ins Klinikum</b>'+
    '<small>Untersuchung und Reha-Plan. Deine Leute machen sich Sorgen und melden sich im Chat.</small></div>'+
    btn('gp5_klinik',null,S.klinikY===p.age?'Erledigt ✓':'Ins Klinikum','o',S.klinikY===p.age||p.act<=0)+'</div>';
  if(people.length){
    h+='<p class="note">Trainingspartner/in: '+(x?'<b>'+esc(x.n)+'</b>':'noch keine/r gewählt')+
      ' · Publikum: '+(S.watchY===p.age&&S.watchId?esc((gp5People().find(y=>y.id===S.watchId)||{}).n||'eingeladen'):'niemand eingeladen')+'</p>';
    h+='<div class="btns">'+people.map(y=>btn('gp5_choose',y.id,
      (x&&x.id===y.id?'✓ ':'')+esc(String(y.n).split(' ')[0]),x&&x.id===y.id?'o':'g')).join('')+'</div>';
    h+='<div class="btns">'+
      btn('gp5_train',null,S.trainY===p.age?'Trainiert ✓':'Zusammen trainieren · 1 Aktion','o',
        !x||S.trainY===p.age||p.act<=0||gp5Injured())+
      (x?btn('gp5_watch',x.id,S.watchY===p.age?'Publikum ✓':esc(String(x.n).split(' ')[0])+' als Publikum einladen','g',
        S.watchY===p.age):'')+'</div>';
    h+='<p class="note">Caps: Zusammen-Training, Publikum und Klinikum je höchstens 1× pro Jahr.</p>'}
  return card('🏃 Sport & Gesundheit mit deinen Leuten',h)}
HOOK.on('act',(id,arg)=>{
  if(!['gp5_choose','gp5_train','gp5_watch','gp5_klinik'].includes(id))return undefined;
  try{const r=id==='gp5_choose'?gp5Choose(arg):id==='gp5_train'?gp5Train():
      id==='gp5_watch'?gp5Watch(arg):gp5Klinik();
    if(r&&r.txt&&!['gp5_train','gp5_klinik'].includes(id))toast(r.txt);
    if(r&&!r.ok&&r.txt)toast(r.txt);render()}catch(e){errLog(e,'gp5-act')}
  return 1},25,'gp5-sport');
HOOK.on('view:app',(h,id)=>{if(id!=='sport')return undefined;
  try{const c=gp5Card();return c?c+h:undefined}catch(e){errLog(e,'gp5-view');return undefined}},44,'gp5-sport');
try{if(typeof window!=='undefined')window.__gp5={choose:gp5Choose,train:gp5Train,watch:gp5Watch,thank:gp5ThankAudience,klinik:gp5Klinik,card:gp5Card,ensure:gp5Ensure,injured:gp5Injured}}catch(e){errLog(e)}
