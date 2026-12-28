/* ================= Großes Paket Scheibe 2: Stadtfest-Erlebnisse =================
   Verbindet Saisonfest (p.fest, lebFestDo-Stände) mit Leute-Gedächtnis
   (bzRemember/bzRel), Chats (msg) und Klick (klPostEvent 'fest', klfollow).
   Neu ist nur die Wahl „Wen nimmst du mit?" in der Stadt-App: Wer mitkommt,
   erinnert sich daran, schreibt danach im Chat und postet frisch auf Klick —
   sichtbar aber nur, wenn du der Person folgst (bestehende Feed-Regel).
   Dein eigener Post bleibt freiwillig (bestehender klpost-Knopf), kein
   Auto-Post, keine Gesamt-Likes. Caps: 1 Fest-Erinnerung + 1 Chat pro Jahr.
   Zustand additiv in p.gp2, alte Saves laden. */
function gp2Ensure(){if(!p)return null;
  if(!p.gp2||typeof p.gp2!=='object')p.gp2={};
  const S=p.gp2;
  if(S.doneY==null)S.doneY=-99;
  if(S.chatY==null)S.chatY=-99;
  return S}
function gp2FestOpen(){try{return typeof lebFestOpen==='function'&&lebFestOpen()}catch(e){return false}}
function gp2FestName(){return (p.fest&&p.fest.titel)||
  (typeof lebFestDef==='function'?lebFestDef().titel:'Stadtfest')}
function gp2Candidates(){try{return bzPeople()
  .filter(x=>!['rival','mentor'].includes(x.id)&&!String(x.id).startsWith('ex')&&
    !String(x.id).startsWith('nb:')).slice(0,5)}catch(e){return[]}}
function gp2Companion(){const S=gp2Ensure();if(!S||!S.with||S.with.a!==p.age)return null;
  return gp2Candidates().find(x=>x.id===S.with.id)||null}
function gp2Choose(id){const S=gp2Ensure();if(!S)return{ok:false};
  if(!gp2FestOpen())return{ok:false,txt:'Gerade läuft kein Fest.'};
  const x=gp2Candidates().find(y=>y.id===id);
  if(!x)return{ok:false,txt:'Diese Person kannst du gerade nicht mitnehmen.'};
  S.with={id:x.id,n:x.n,a:p.age};save();render();
  return{ok:true,txt:x.n+' kommt mit zum '+gp2FestName()+'.'}}
/* Nach dem Fest (Stand besucht oder Fest-Ereignis erledigt): Erinnerung,
   Beziehung, Chat danach — höchstens einmal pro Jahr. */
function gp2AfterFest(){const S=gp2Ensure();if(!S||S.doneY===p.age)return null;
  const x=gp2Companion();if(!x)return null;
  const fest=gp2FestName();S.doneY=p.age;
  try{bzRemember(x.id,'Ihr wart zusammen auf dem '+fest+' — Musik, Lichter, ein richtig guter Tag',2,
    '„Das machen wir nächstes Jahr wieder.“')}catch(e){errLog(e,'gp2-mem')}
  try{bzRel(x.id,4)}catch(e){errLog(e,'gp2-rel')}
  add('gl',3);
  log(fest+' mit '+x.n+': ein Tag, an den ihr euch beide erinnert.');
  let chat=false;
  if(S.chatY!==p.age&&typeof contacts==='function'&&contacts().some(c=>c.id===x.id)){
    S.chatY=p.age;chat=true;
    msg(x.id,'Das '+fest+' war richtig schön mit dir. Nächstes Jahr wieder? 🎪')}
  save();
  return{ok:true,person:x,fest,chat}}
function gp2Check(){const S=gp2Ensure();if(!S||S.doneY===p.age||!gp2Companion())return null;
  const festDone=(p.fest&&p.fest.a===p.age&&p.fest.done)||
    (p.stadtL&&p.stadtL.festLog&&p.stadtL.festLog[p.age]);
  return festDone?gp2AfterFest():null}
HOOK.on('acted',(id)=>{if(id!=='leb_fest')return;
  try{gp2AfterFest()}catch(e){errLog(e,'gp2-acted')}},40,'gp2-fest');
HOOK.on('year',()=>{try{gp2Check()}catch(e){errLog(e,'gp2-year')}},71,'gp2-fest');
function gp2Card(){if(!p||!p.alive||p.prison||p.age<3)return '';
  const S=gp2Ensure(),open=gp2FestOpen(),x=gp2Companion();
  if(S.doneY===p.age&&x){
    let h=card('🎪 Nach dem '+esc(gp2FestName()),
      '<p class="note">'+esc(x.n)+' erinnert sich an den Tag mit dir'+
      (S.chatY===p.age?' und hat dir im Chat geschrieben':'')+'.</p>');
    /* Ihr Post: nur sichtbar, wenn du folgst (bestehende Regel) */
    try{if(p.sm&&typeof klFollowed==='function'){
      if(klFollowed(x))h+=card('📸 Auf Klick','<p class="note">'+esc(String(x.n).split(' ')[0])+
        ' hat frisch vom Fest gepostet — du folgst, also siehst du es im Feed.</p>'+
        '<div class="btns">'+btn('goto','klick','Zum Klick-Feed','o')+'</div>');
      else h+=card('📸 Auf Klick','<p class="note">'+esc(String(x.n).split(' ')[0])+
        ' hat vom Fest gepostet. Sehen kannst du es nur, wenn du folgst.</p>'+
        '<div class="btns">'+btn('klfollow',x.id,'Folgen','o')+'</div>')}}catch(e){errLog(e,'gp2-klick')}
    /* Dein Post: freiwillig, vorhandener Mechanismus */
    try{if(p.sm&&typeof klConnects==='function'){
      const c=klConnects().find(y=>y.key==='fest'&&!y.posted);
      if(c)h+=card('📸 Dein Post?','<p class="note">Freiwillig: Teile das Fest als eigenen Post '+
        '(ca. '+kfmt(c.likes)+' Likes). Kein Zwang, kein Auto-Post.</p>'+
        '<div class="btns">'+btn('klpost','fest','Posten','o')+'</div>')}}catch(e){errLog(e,'gp2-post')}
    return h}
  if(!open)return '';
  const cand=gp2Candidates();if(!cand.length)return '';
  return card('🎪 Wen nimmst du mit zum '+esc(gp2FestName())+'?',
    (x?'<p class="note"><b>'+esc(x.n)+'</b> kommt mit. Besuche einen Stand am Fest — '+
       'danach erinnert sich '+esc(String(x.n).split(' ')[0])+' daran und schreibt dir.</p>'
      :'<p class="note">Nimm eine Person mit: Sie erinnert sich an den Tag, '+
       'schreibt dir danach im Chat und postet frisch auf Klick (nur sichtbar, wenn du folgst).</p>')+
    '<div class="btns">'+cand.map(y=>btn('gp2_with',y.id,
      (x&&x.id===y.id?'✓ ':'')+esc(String(y.n).split(' ')[0]),x&&x.id===y.id?'o':'g')).join('')+'</div>')}
HOOK.on('act',(id,arg)=>{if(id!=='gp2_with')return undefined;
  try{const r=gp2Choose(arg);if(r.ok)toast(r.txt);else if(r.txt)toast(r.txt)}catch(e){errLog(e,'gp2-act')}
  return 1},25,'gp2-fest');
HOOK.on('view:app',(h,id)=>{if(id!=='stadt')return undefined;
  try{gp2Check();const c=gp2Card();return c?c+h:undefined}catch(e){errLog(e,'gp2-view');return undefined}},44,'gp2-fest');
try{if(typeof window!=='undefined')window.__gp2={choose:gp2Choose,after:gp2AfterFest,check:gp2Check,card:gp2Card,ensure:gp2Ensure}}catch(e){errLog(e)}
