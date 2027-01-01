/* ================= Großes Paket Scheibe 1: Handy-Apps verbinden =================
   „Heute wichtig" führt nicht mehr nur in die App, sondern direkt ans Ziel:
   ungelesener Chat → genau diese Person, Geburtstag/Termin → Kalender mit
   Hervorhebung, Konto-Minus/Rate → Bank mit Grund, Klick-Deal/Post von
   gefolgten Leuten → Klick-Reiter. Nur vorhandene Systeme (contacts, people,
   p.terms/p.cal, badgeOf-Logik, klPeople/klFollowed), keine neue App, kein
   neuer Spielwert. Zustand additiv in p.gp1 (nur „zuletzt geöffnet" für die
   Hervorhebung), alte Saves laden. Lebensphasen bleiben: Karte nur auf dem
   Handy (nicht Spielzeugkiste/Schulranzen), Ziele nur wenn die App sichtbar
   ist (visA) und im Gefängnis nur erlaubte Apps. */
function gp1Ensure(){if(!p)return null;
  if(!p.gp1||typeof p.gp1!=='object')p.gp1={};
  if(p.gp1.openY==null)p.gp1.openY=-99;
  return p.gp1}
function gp1Visible(id){try{return visA(id)&&(!p.prison||PRISON_APPS.includes(id))}catch(e){return false}}
/* Tiefen-Einträge aus echten Zuständen, wichtigstes zuerst, max. 4. */
function gp1Items(){const L=[];if(!p||!p.alive)return L;
  try{if(gp1Visible('chats'))contacts().filter(c=>c.un>0)
    .sort((a,b)=>b.un-a.un).slice(0,2).forEach(c=>L.push({
      deep:'chat:'+c.id,app:'chats',pr:5,
      t:c.n+': '+c.un+' ungelesene Nachricht'+(c.un>1?'en':''),
      s:'Tippen öffnet genau diesen Chat'}))}catch(e){errLog(e,'gp1-chats')}
  try{if(gp1Visible('bank')&&p.age>=16){
    if(p.money<0)L.push({deep:'bank:minus',app:'bank',pr:5,
      t:'Konto im Minus: '+eur(p.money),s:'Tippen öffnet die Bank mit dem Grund'});
    else{const rate=(p.loans||[]).reduce((t,l)=>t+(l.pay||0),0);
      if(rate&&p.money<rate)L.push({deep:'bank:rate',app:'bank',pr:4,
        t:'Kreditrate '+eur(rate)+' steht an',s:'Kontostand '+eur(p.money)+' — Bank öffnen'})}}}catch(e){errLog(e,'gp1-bank')}
  try{if(gp1Visible('kalender')&&p.age>=10){
    const bd=people().find(([id])=>!(p.grat&&p.grat[id]===p.age));
    if(bd)L.push({deep:'kal:bd:'+bd[0],app:'kalender',pr:4,
      t:'Geburtstag: '+bd[1],s:'Tippen öffnet den Kalender an dieser Stelle'});
    const ti=(p.terms||[]).findIndex(t=>!t.done&&TERM[t.k]);
    if(ti>=0)L.push({deep:'kal:term:'+ti,app:'kalender',pr:3,
      t:'Termin: '+TERM[p.terms[ti].k][0],s:'Tippen öffnet den Kalender an dieser Stelle'});
    const oi=(p.cal||[]).findIndex(e=>(e.rep||e.a===p.age)&&e.done!==p.age);
    if(oi>=0)L.push({deep:'kal:own:'+oi,app:'kalender',pr:3,
      t:'Dein Eintrag: '+p.cal[oi].t,s:'Tippen öffnet den Kalender an dieser Stelle'})}}catch(e){errLog(e,'gp1-kal')}
  try{if(gp1Visible('klick')&&p.sm){
    if((p.sm.deals||[]).length)L.push({deep:'klick:deals',app:'klick',pr:3,
      t:p.sm.deals.length+' Sponsor-Angebot'+(p.sm.deals.length>1?'e':'')+' auf Klick',
      s:'Tippen öffnet Klick → Business'});
    else if(typeof klPeople==='function'&&typeof klPersonPost==='function'){
      const fresh=klPeople().map(x=>klPersonPost(x)).find(x=>x&&x.fresh&&klFollowed(x.x));
      if(fresh)L.push({deep:'klick:feed',app:'klick',pr:2,
        t:String(fresh.x.n).split(' ')[0]+' hat auf Klick gepostet',
        s:'Nur von Leuten, denen du folgst — Tippen öffnet den Feed'})}}}catch(e){errLog(e,'gp1-klick')}
  return L.sort((a,b)=>b.pr-a.pr).slice(0,4)}
function gp1Card(){if(!p||!p.alive)return '';
  if(typeof kidMode==='function'&&kidMode())return ''; /* Kiste/Ranzen bleiben wie sie sind */
  const L=gp1Items();if(!L.length)return '';
  return card('📱 Heute wichtig — direkt öffnen',
    L.map(x=>'<div class="row"><div class="t"><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></div>'+
      btn('gp1_open',x.deep,'Öffnen','o')+'</div>').join('')+
    '<p class="note">Ein Tipp führt ans Ziel, nicht nur in die App. Nichts davon kostet eine Aktion.</p>')}
/* Ziel öffnen: vorhandene Navigation benutzen (act goto/chat, Reiter setzen). */
function gp1Open(deep){const S=gp1Ensure();if(!S)return{ok:false};
  const parts=String(deep||'').split(':'),kind=parts[0];
  S.last=deep;S.openY=p.age;
  if(kind==='chat'){const id=parts.slice(1).join(':');
    if(!contacts().some(c=>c.id===id))return{ok:false,txt:'Dieser Chat ist gerade nicht da.'};
    act('goto','chats');chatSel=id;render();return{ok:true,app:'chats',chat:id}}
  if(kind==='kal'){act('goto','kalender');render();
    return{ok:true,app:'kalender',mark:deep}}
  if(kind==='bank'){act('goto','bank');render();
    return{ok:true,app:'bank',grund:parts[1]||'minus'}}
  if(kind==='klick'){act('goto','klick');smTab=parts[1]==='deals'?'biz':'feed';render();
    return{ok:true,app:'klick',tab:smTab}}
  return{ok:false}}
HOOK.on('act',(id,arg)=>{if(id!=='gp1_open')return undefined;
  try{const r=gp1Open(arg);if(!r.ok&&r.txt)toast(r.txt)}catch(e){errLog(e,'gp1-act')}
  return 1},25,'gp1-handy');
/* Karte auf dem Homescreen (im Handy) und in den Mitteilungen. */
HOOK.on('view:home',h=>{try{const c=gp1Card();if(!c)return undefined;
  return typeof handyInPhone==='function'?handyInPhone(h,c):h+c}catch(e){errLog(e,'gp1-home');return undefined}},45,'gp1-handy');
HOOK.on('view:app',(h,id)=>{if(id!=='inbox')return undefined;
  try{const c=gp1Card();return c?c+h:undefined}catch(e){errLog(e,'gp1-inbox');return undefined}},45,'gp1-handy');
/* Kalender/Bank: geöffnetes Ziel oben erklären (Hervorhebung als Satz). */
HOOK.on('view:app',(h,id)=>{const S=p&&p.gp1;if(!S||S.openY!==p.age||!S.last)return undefined;
  try{
    if(id==='kalender'&&S.last.startsWith('kal:')){
      const what=S.last.startsWith('kal:bd:')?'Geburtstag — gratulieren kostet keine Aktion.':
        S.last.startsWith('kal:term:')?'Dein Termin steht hier in der Liste — „Hingehen" erledigt ihn.':
        'Dein eigener Eintrag steht hier in der Liste.';
      return card('📅 Direkt aus „Heute wichtig"', '<p class="note">'+esc(what)+'</p>')+h}
    if(id==='bank'&&S.last.startsWith('bank:')){
      const why=S.last==='bank:rate'
        ?'Grund: Eine Kreditrate steht an und dein Kontostand ist kleiner als die Rate.'
        :'Grund: Dein Konto ist im Minus ('+eur(p.money)+'). Hier siehst du Konto, Kredite und Raten.';
      return card('🏦 Direkt aus „Heute wichtig"', '<p class="note">'+esc(why)+'</p>')+h}
  }catch(e){errLog(e,'gp1-mark')}
  return undefined},45,'gp1-handy');
try{if(typeof window!=='undefined')window.__gp1={items:gp1Items,card:gp1Card,open:gp1Open,ensure:gp1Ensure}}catch(e){errLog(e)}
