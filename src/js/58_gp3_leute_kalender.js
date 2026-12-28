/* ================= Großes Paket Scheibe 3: Leute + Chats + Kalender ========
   Der Kalender zeigt jetzt auch eure Geschichte: Jahrestage starker
   Erinnerungen (5/10/15/20 Jahre), lange nicht gesehene Leute
   (Wiedersehen) und offene Wunden mit direktem Reparatur-Knopf — jeweils
   mit Chat-Knopf zur Person. Alles vorhandene Systeme (bzPeople/
   Erinnerungen, lsGrudge/lsRepair, msg/contacts). Harte Caps, damit es
   nicht farmbar wird: max. 1 Jahrestag-Chat, 1 Wiedersehen (1 Aktion)
   und 1 Reparatur-Versuch pro Jahr über diese Karte; max. 3 Einträge.
   Zustand additiv in p.gp3, alte Saves laden. */
function gp3Ensure(){if(!p)return null;
  if(!p.gp3||typeof p.gp3!=='object')p.gp3={};
  const S=p.gp3;
  ['chatY','meetY','repairY'].forEach(k=>{if(S[k]==null)S[k]=-99});
  return S}
function gp3Anniversaries(){const L=[];if(!p||p.age<8)return L;
  try{bzPeople().forEach(x=>{
    const mem=(typeof lsMemories==='function'?lsMemories(x.id):[])
      .filter(m=>Math.abs(m.v)>=2&&[5,10,15,20,25,30].includes(p.age-m.a))
      .sort((a,b)=>(p.age-a.a)-(p.age-b.a)||Math.abs(b.v)-Math.abs(a.v))[0];
    if(mem)L.push({x,mem,years:p.age-mem.a})})}catch(e){errLog(e,'gp3-anniv')}
  return L.sort((a,b)=>Math.abs(b.mem.v)-Math.abs(a.mem.v)).slice(0,2)}
function gp3Reunion(){if(!p||p.age<16)return null;
  try{const B=p.bz;if(!B||!B.people)return null;
    const cand=bzPeople().filter(x=>{const o=B.people[x.id];
      return o&&p.age-(o.seen||p.age)>=6&&!['mama','papa','partner'].includes(x.id)});
    return cand.length?cand[0]:null}catch(e){errLog(e,'gp3-reunion');return null}}
function gp3Wound(){if(!p||p.age<12||typeof lsGrudge!=='function')return null;
  try{const cand=bzPeople().map(x=>({x,g:lsGrudge(x.id)}))
    .filter(y=>y.g>=14).sort((a,b)=>b.g-a.g)[0];
    return cand||null}catch(e){errLog(e,'gp3-wound');return null}}
function gp3Chat(id){const S=gp3Ensure();if(!S)return{ok:false};
  if(S.chatY===p.age)return{ok:false,txt:'Dieses Jahr hast du schon einen Jahrestag gefeiert. Nächstes Jahr wieder.'};
  const a=gp3Anniversaries().find(y=>y.x.id===id);
  if(!a)return{ok:false,txt:'Kein Jahrestag mit dieser Person in diesem Jahr.'};
  S.chatY=p.age;
  try{bzRel(id,3);const m=bzRemember(id,'Ihr habt den Jahrestag gefeiert: '+a.mem.t,1);
    if(m)m.done=1}catch(e){errLog(e,'gp3-chat-mem')}
  add('gl',3);
  let chat=false;
  if(typeof contacts==='function'&&contacts().some(c=>c.id===id)){chat=true;
    msg(id,'Weißt du noch? Vor '+a.years+' Jahren: '+a.mem.t+'. Ich denke gern daran. 💛',true);
    msg(id,'Natürlich weiß ich das noch. Danke, dass du dich meldest. 💛')}
  save();render();
  return{ok:true,chat,txt:'Jahrestag mit '+a.x.n+' gefeiert ('+a.years+' Jahre).'}}
function gp3Meet(id){const S=gp3Ensure();if(!S)return{ok:false};
  if(S.meetY===p.age)return{ok:false,txt:'Dieses Jahr gab es schon ein Wiedersehen über den Kalender.'};
  const x=gp3Reunion();if(!x||x.id!==id)return{ok:false,txt:'Gerade steht kein Wiedersehen an.'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
  CUR='familie';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.meetY=p.age;
  try{bzRel(id,6);bzRemember(id,'Das Wiedersehen nach all den Jahren — ihr habt euch gesucht und gefunden',2)}catch(e){errLog(e,'gp3-meet-mem')}
  add('gl',5);save();
  const txt='Wiedersehen mit '+x.n+': erst fremd, dann wie früher. Ihr tauscht Nummern und Geschichten.';
  done(txt);return{ok:true,txt}}
function gp3Repair(id){const S=gp3Ensure();if(!S)return{ok:false};
  if(S.repairY===p.age)return{ok:false,txt:'Dieses Jahr hast du schon eine Reparatur versucht. Gib der Sache Zeit.'};
  if(typeof lsRepair!=='function')return{ok:false,txt:'Reparatur ist gerade nicht möglich.'};
  S.repairY=p.age;
  const r=lsRepair(id);save();render();
  return r}
function gp3Card(){if(!p||!p.alive||p.age<8)return '';
  const S=gp3Ensure(),ann=gp3Anniversaries(),reu=gp3Reunion(),w=gp3Wound();
  if(!ann.length&&!reu&&!w)return '';
  let h='<p class="note">Eure Geschichte im Kalender — harte Caps: je höchstens einmal pro Jahr.</p>';
  ann.forEach(a=>{h+='<div class="row"><div class="t"><b>💛 '+a.years+' Jahre: '+esc(a.x.n)+'</b>'+
    '<small>Mit '+a.mem.a+': '+esc(a.mem.t)+'</small></div>'+
    btn('gp3_chat',a.x.id,S.chatY===p.age?'Gefeiert ✓':'Im Chat feiern','o',S.chatY===p.age)+'</div>'});
  if(reu)h+='<div class="row"><div class="t"><b>👋 Wiedersehen: '+esc(reu.n)+'</b>'+
    '<small>Lange nicht gesehen. Ein Treffen kostet 1 Aktion.</small></div>'+
    btn('gp3_meet',reu.id,S.meetY===p.age?'Gesehen ✓':'Treffen','o',S.meetY===p.age||p.act<=0||!!p.prison)+'</div>';
  if(w)h+='<div class="row"><div class="t"><b>💔 Offene Wunde: '+esc(w.x.n)+'</b>'+
    '<small>Groll '+Math.round(w.g)+' — ehrlich reparieren senkt ihn, löscht aber nichts.</small></div>'+
    btn('gp3_repair',w.x.id,S.repairY===p.age?'Versucht ✓':'Reparieren','o',S.repairY===p.age||p.act<=0||!!p.prison)+'</div>';
  return card('👨‍👩‍👧 Leute, Chats & Kalender',h)}
HOOK.on('act',(id,arg)=>{
  if(!['gp3_chat','gp3_meet','gp3_repair'].includes(id))return undefined;
  try{const r=id==='gp3_chat'?gp3Chat(arg):id==='gp3_meet'?gp3Meet(arg):gp3Repair(arg);
    if(r&&r.txt)toast(r.txt);render()}catch(e){errLog(e,'gp3-act')}
  return 1},25,'gp3-leute');
HOOK.on('view:app',(h,id)=>{if(!['kalender','familie'].includes(id))return undefined;
  try{const c=gp3Card();return c?c+h:undefined}catch(e){errLog(e,'gp3-view');return undefined}},44,'gp3-leute');
try{if(typeof window!=='undefined')window.__gp3={anniversaries:gp3Anniversaries,reunion:gp3Reunion,wound:gp3Wound,chat:gp3Chat,meet:gp3Meet,repair:gp3Repair,card:gp3Card,ensure:gp3Ensure}}catch(e){errLog(e)}
