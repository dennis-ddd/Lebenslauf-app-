/* ================= UX-Paket: weniger Tippen, weniger Frust =================
   Schnell-Aktionen auf der Startansicht (passend zur Lebensphase),
   „Weiter wie letztes Jahr“ für Routine, Offen-Liste vor dem
   Jahreswechsel, Rückgängig für die letzte umkehrbare Aktion,
   Vorschau vor großen Entscheidungen und eine erweiterte globale
   Suche (Sparplan, Anwalt, Stiftung, Casino …). Alles Handling,
   keine Balance-Änderung. Zustand additiv in p.ux, alte Saves
   laden unverändert. Altersstufen bleiben: Kiste/Ranzen/Kinderhandy
   bekommen eigene Schnell-Aktionen, Kinder finden keine Unterwelt. */
function uxEnsure(){if(!p)return null;
  if(!p.ux||typeof p.ux!=='object')p.ux={};
  const U=p.ux;
  if(!Array.isArray(U.cur))U.cur=[];
  if(!Array.isArray(U.last))U.last=[];
  if(U.openOkAge==null)U.openOkAge=-1;
  return U}
const uxKid=()=>typeof kidMode==='function'?kidMode():null;
/* ---------- Schnell-Aktionen ---------- */
function uxQuick(){
  const m=uxKid();
  if(p.prison)return [['📚','Lesen','act','lesen'],['🏋️','Training','act','sport'],['💬','Chats','goto','chats'],['🔍','Suchen','srch',null]];
  if(m==='kiste')return [['🧸','Spielen','goto','freizeit'],['👨‍👩‍👧','Familie','goto','familie'],['🙂','Ich','goto','leben'],['🔍','Suchen','srch',null]];
  if(m==='ranzen')return [['📚','Lernen','act','lernen'],['⚽','Spielen','act','sport'],['👋','Freunde','goto','chats'],['🔍','Suchen','srch',null]];
  if(p.age<14)return [['📚','Lernen','act','lernen'],['🏋️','Training','act','sport'],['👋','Freunde','goto','chats'],['🔍','Suchen','srch',null]];
  if(p.age<18)return [['📚','Lernen','act','lernen'],['🏋️','Training','act','sport'],['💬','Chats','goto','chats'],['🔍','Suchen','srch',null]];
  if(p.age>=67)return [['🩺','Arzt','act','arzt'],['🏋️','Training','act','sport'],['👨‍👩‍👧','Familie','goto','familie'],['🔍','Suchen','srch',null]];
  return [p.job?['💼','Arbeiten','goto','jobs']:['💼','Job suchen','goto','jobs'],
    ['🏋️','Training','act','sport'],
    p.partner?['❤️',esc(p.partner.name),'act','time']:['❤️','Liebe','goto','liebe'],
    ['🔍','Suchen','srch',null]]}
function uxQuickHtml(){
  const Q=uxQuick();
  let h='<div class="uxquick" aria-label="Schnell-Aktionen"><div class="uxqh"><b>Schnell-Aktionen</b><span>'+akt(p.act)+' übrig</span></div><div class="uxqgrid">'+
    Q.map(([ico,lbl,kind,g],i)=>'<button class="uxq" data-a="ux_quick" data-g="'+i+'"><span aria-hidden="true">'+ico+'</span>'+lbl+'</button>').join('')+'</div>';
  const U=uxEnsure(),open=uxOpen();
  h+='<div class="uxrow"><button class="btn g sm" data-a="ux_undo"'+(UX_UNDO?'':' disabled')+'>↩︎ Rückgängig</button>'+
    '<button class="btn o sm" data-a="ux_routine"'+(U.last.length&&p.act>0?'':' disabled')+'>Weiter wie letztes Jahr</button></div>';
  if(open.length)h+='<div class="uxopen" role="note"><b>⚠️ Offen:</b> '+open.slice(0,3).map(o=>esc(o.t)).join(' · ')+
    (open.length>3?' · +'+(open.length-3)+' weitere':'')+'</div>';
  return h+'</div>'}
/* ---------- Offen-Liste ---------- */
function uxOpen(){const L=[];if(!p||!p.alive)return L;
  try{
    const leg=p.leg;
    if(leg&&leg.found&&leg.decideY!==p.age)L.push({t:'Stiftungs-Entscheidung wartet',app:'vermaechtnis',pr:3});
    if((p.wanted||0)>=3)L.push({t:'Fahndung Stufe '+p.wanted+' — ruhig bleiben senkt sie',app:'unterwelt',pr:3});
    const kid=(p.kids||[]).find(k=>k.alive!==false&&(k.rel!=null&&k.rel<40));
    if(kid)L.push({t:kid.n+' braucht Aufmerksamkeit',app:'familie',pr:2});
    const rate=(p.loans||[]).reduce((t,l)=>t+(l.pay||0),0)+((p.props||[]).reduce((t,pr)=>t+(pr.loan?pr.loan.pay:0),0));
    if(rate&&p.money<rate)L.push({t:'Kreditrate '+eur(rate)+' fällig, Konto reicht nicht',app:'bank',pr:3});
    if(p.money<0&&p.age>=16)L.push({t:'Konto im Minus ('+eur(p.money)+')',app:'bank',pr:2});
    if(p.st&&p.st.ge<30)L.push({t:'Gesundheit kritisch ('+p.st.ge+' %)',app:'freizeit',pr:3});
    else if(p.st&&p.st.gl<20&&p.age>=10)L.push({t:'Glück sehr niedrig ('+p.st.gl+' %)',app:'freizeit',pr:1});
    if(p.q&&p.q.length)L.push({t:p.q.length+' unerledigte'+(p.q.length>1?' Ereignisse':'s Ereignis'),app:'leben',pr:2});
    if(p.partner&&p.partner.rel<30)L.push({t:'Beziehung zu '+p.partner.name+' kriselt',app:'liebe',pr:2});
  }catch(e){errLog(e,'ux-open')}
  return L.sort((a,b)=>b.pr-a.pr)}
/* ---------- Routine: „Weiter wie letztes Jahr“ ---------- */
const UX_REPEATABLE=id=>!!(ACTS[id]&&!ACTS[id].crime&&!['lotto','op','date','urlaub'].includes(id))||['time','meet','call'].includes(id);
const uxLabel=(id,arg)=>ACTS[id]?ACTS[id].n:({time:'Zeit mit Partner/in',meet:'Freunde treffen',call:'Anrufen'}[id]||id);
function uxRecord(id,arg){if(!UX_REPEATABLE(id))return;const U=uxEnsure();if(!U)return;
  U.cur.push({id,arg:arg==null?null:String(arg)});if(U.cur.length>12)U.cur.shift()}
function uxRoutine(){const U=uxEnsure();if(!U||!U.last.length){toast('Letztes Jahr gab es keine Routine zum Wiederholen.');return}
  const doneL=[],skipL=[];
  U.last.slice().forEach(r=>{
    if(p.act<=0){skipL.push(uxLabel(r.id)+' (keine Aktionen mehr)');return}
    if(ACTS[r.id]&&!can(r.id)){skipL.push(uxLabel(r.id)+' (geht gerade nicht)');return}
    if(r.id==='time'&&!p.partner){skipL.push('Zeit mit Partner/in (kein/e Partner/in)');return}
    const before=p.act;act(r.id,r.arg);
    if(p.act<before)doneL.push(uxLabel(r.id));else skipL.push(uxLabel(r.id)+' (ging nicht)')});
  const msg=(doneL.length?'Wiederholt: '+doneL.join(', ')+'.':'Nichts wiederholt.')+
    (skipL.length?' Nicht möglich: '+skipL.join(', ')+'.':'');
  save();render();dialog('Weiter wie letztes Jahr',msg,[['OK',null]])}
/* ---------- Rückgängig (nur umkehrbare, deterministische Aktionen) ----------
   Bewusst NICHT für Jahreswechsel, Casino, Kriminalität, Käufe mit
   Zufall oder Ereignisse: Sonst ließe sich jedes Ergebnis neu würfeln.
   Der Snapshot liegt nur im Speicher, nicht im Save — nach Neuladen
   ist Rückgängig weg, genau gegen Reroll-Missbrauch. */
let UX_UNDO=null;
const UX_UNDOABLE=['dep','wd','repay','spset','spstop','sgoal','quit','sellhome','sellcar'];
function uxSnapshot(id,arg){
  if(!UX_UNDOABLE.includes(id)||!p||!p.alive)return null;
  try{return{snap:structuredClone(p),label:uxUndoLabel(id,arg),age:p.age}}catch(e){try{return{snap:JSON.parse(JSON.stringify(p)),label:uxUndoLabel(id,arg),age:p.age}}catch(e2){return null}}}
function uxUndoLabel(id,arg){return{dep:'Einzahlung',wd:'Abhebung',repay:'Kredit-Tilgung',spset:'Sparplan',spstop:'Sparplan-Stopp',
  sgoal:'Sparziel',quit:'Kündigung',home:'Umzug',sellhome:'Hausverkauf',sellcar:'Autoverkauf',svc:'Einstellung'}[id]||'Aktion'}
function uxUndo(){if(!UX_UNDO){toast('Nichts zum Rückgängig machen.');return}
  const u=UX_UNDO;UX_UNDO=null;p=u.snap;tab='home';save();render();
  toast('Rückgängig: '+u.label+' wurde zurückgenommen.')}
/* ---------- Vorschau vor großen Entscheidungen ---------- */
function uxPreview(id,arg){
  try{
  if(id==='quit'&&p.job)return{t:'Wirklich kündigen?',rows:[
    ['Job',esc(p.job.t)+' · '+eur(p.job.pay)+' / Jahr'],
    ['Danach','Kein Gehalt, bis du etwas Neues hast'],
    ['Risiko',p.money<5000?'hoch — wenig Puffer auf dem Konto':'mittel']],ok:'Kündigen'};
  if(id==='propose'&&p.partner)return{t:'Heiratsantrag an '+esc(p.partner.name)+'?',rows:[
    ['Verbindung',clamp(p.partner.rel,0,100)+' %'],
    ['Bei Ja','Hochzeit kostet 8.000 €, Glück steigt'],
    ['Bei Nein','Verbindung und Glück sinken']],ok:'Antrag machen'};
  if(id==='home'&&HOMES[arg]&&HOMES[arg].buy&&!p.owned.includes(arg)){const h=HOMES[arg],pr=px$(h.buy);
    return{t:esc(h.n)+' kaufen für '+eur(pr)+'?',rows:[
      ['Konto danach',eur(p.money-pr)],
      ['Unterhalt',eur(px$(h.c))+' / Jahr'],
      ['Wohnglück','+'+h.gl+' (dauerhaft, solange du dort wohnst)'],
      ['Risiko',p.money-pr<0?'Konto geht ins Minus':p.money-pr<10000?'wenig Puffer danach':'niedrig']],ok:'Kaufen'}}
  if(id==='loan'&&p.age>=18)return{t:'Kredit über 10.000 € aufnehmen?',rows:[
    ['Konto danach',eur(p.money+10000)],
    ['Zinsen','8 % pro Jahr, Rate wird jährlich fällig'],
    ['Schulden gesamt',eur(loanSum()+10000)]],ok:'Kredit aufnehmen'};
  if(id==='kropen'&&typeof maxLoan==='function'){const ml=maxLoan(),a=Math.min(bankUI.krA==='max'?ml:bankUI.krA,ml);
    if(a<1000)return null;const l=mkLoan(a,loanRate(),bankUI.krT);
    return{t:'Kredit über '+eur(a)+' aufnehmen?',rows:[
      ['Konto danach',eur(p.money+a)],
      ['Rate',eur(l.pay)+' / Jahr über '+bankUI.krT+' Jahre'],
      ['Zins',String(loanRate()).replace('.',',')+' % · Bonität '+bonTxt(bonitaet())],
      ['Schulden gesamt',eur(loanSum()+a)]],ok:'Kredit aufnehmen'}}
  if(id==='buyprop'&&typeof listings==='function'){const L=listings().find(x=>x.id===arg);if(!L)return null;
    const q=finQuote(L.price,immoEq,rentEstOf(L.t,L.val,L.cond));
    return{t:'Immobilie kaufen für '+eur(L.price)+'?',rows:[
      ['Eigenkapital',eur(q.eq)+' · Konto danach '+eur(p.money-q.eq)],
      q.amt?['Kredit',eur(q.amt)+' zu '+pc1(q.rate)+' · Rate '+eur(q.pay)+' / Jahr über '+FIN_YEARS+' Jahre']:['Bezahlung','Bar, ohne Kredit'],
      ['Miete (geschätzt)',eur(rentEstOf(L.t,L.val,L.cond))+' / Jahr bei Vermietung'],
      ['Risiko',q.ok?(q.amt?'Rate muss jedes Jahr gedeckt sein, sonst Warnung und Zwangsverkauf':'niedrig'):'Bank lehnt ab — '+q.why]],ok:'Kaufen'}}
  if(id==='vm_proj'&&typeof vmProj==='function'){const x=vmProj(arg);if(!x)return null;
    const rate=Math.round(px$(x.cost)/x.years);
    return{t:'Baubeginn: '+esc(x.n)+'?',rows:[
      ['Gesamtkosten',eur(px$(x.cost))+(x.years>1?' in '+x.years+' Raten à '+eur(rate):'')],
      ['Erste Rate jetzt',eur(rate)+' · Konto danach '+eur(p.money-rate)],
      ['Unterhalt danach',eur(px$(x.upkeep))+' / Jahr'],
      ['Wirkung',esc(x.eff)+' · +'+x.pts+' Legacy']],ok:'Baubeginn'}}
  if(id==='vm_found_new'){const cap=px$(+arg||500000);
    return{t:'Stiftung gründen mit '+eur(cap)+'?',rows:[
      ['Konto danach',eur(p.money-cap)],
      ['Ausschüttung','5 % des Kapitals pro Jahr, du entscheidest wofür'],
      ['Kapital','wächst mit 4 % pro Jahr, Aufstocken geht jederzeit']],ok:'Stiftung gründen'}}
  }catch(e){errLog(e,'ux-preview')}
  return null}
function uxPreviewShow(pv,then){
  const d=document.getElementById('dlg'),m=document.getElementById('modal');
  d.className='dlg uxprev';
  d.innerHTML='<h2>'+pv.t+'</h2><div class="uxprows">'+pv.rows.map(([k,v])=>
    '<div class="uxprow"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>'+
    '<div class="ch"><button class="btn g" data-ux="no">Abbrechen</button>'+
    '<button class="btn o" data-ux="yes">'+esc(pv.ok)+'</button></div>';
  m.classList.add('on');
  d.querySelectorAll('[data-ux]').forEach(b=>b.onclick=()=>{m.classList.remove('on');d.className='dlg';
    if(b.dataset.ux==='yes')then()});
  const y=d.querySelector('[data-ux="yes"]');if(y)y.focus()}
/* ---------- Globale Suche erweitern ---------- */
{const _si=srchIndex;srchIndex=function(){const R=_si();
  const add=(t,sub,ty,a,g,b,g2,kw)=>R.push({t,sub,ty,a,g,b,g2,k:norm(t+' '+(sub||'')+' '+(kw||''))});
  const adult=p.age>=18&&!uxKid();
  if(adult)add('Sparplan','Aktien-Sparplan einrichten oder stoppen','Bereich','goto','boerse',null,null,'aktien sparen etf depot');
  if(adult)add('Kredit','Kredit aufnehmen oder tilgen','Bereich','goto','bank',null,null,'schulden leihen rate');
  if(p.age>=18&&!uxKid())add('Casino','Automat, Roulette, Blackjack','App','goto','casino',null,null,'spielen glücksspiel roulette blackjack automat');
  if(typeof vmVisible==='function'&&vmVisible()){
    add('Stiftung','Eigene Stiftung führen','Bereich','goto','vermaechtnis','vm_tab','stiftung','spenden stiftungsrat');
    add('Großprojekte','Stadion, Klinik, Theater bauen','Bereich','goto','vermaechtnis','vm_tab','projekte','stadion klinik bauen legacy');
    add('Lebensstil','Yacht, Privatjet, Insel','Bereich','goto','vermaechtnis','vm_tab','leben','yacht jet insel kunst rennstall')}
  if(p.crime&&p.crime.in&&appVisible('unterwelt')){
    add('Anwalt','Dein Anwalt in der Unterwelt','Bereich','goto','unterwelt','uw_tab','anwalt','verteidigung gericht');
    add('Crew','Deine Crew und Gebiete','Bereich','goto','unterwelt','uw_tab','crew','bande gebiete schutzgeld')}
  if(appVisible('zeitung'))add('Zeitung','Schlagzeilen über dich','App','goto','zeitung',null,null,'nachrichten ansehen ehrung buergermeister');
  if(appVisible('familie'))add('Menschen & Erinnerungen','Wer sich was über dich merkt','Bereich','goto','familie',null,null,'beziehungen vertrauen erinnerungen');
  return R}}
/* ---------- Einbindung ---------- */
{const _vh=viewHome;viewHome=function(){let h=_vh();
  try{const q=uxQuickHtml(),i=h.indexOf('<div class="rings">');
    h=i>=0?h.slice(0,i)+q+h.slice(i):q+h}catch(e){errLog(e,'ux-home')}
  return h}}
{const _au=ageUp;ageUp=function(){
  if(!p||!p.alive)return _au();
  const U=uxEnsure(),open=uxOpen();
  if(open.length&&U.openOkAge!==p.age&&!(typeof FAST!=='undefined'&&FAST>0)&&!noDom()&&
     !document.getElementById('modal').classList.contains('on')){
    dialog('Noch etwas offen',open.map(o=>'• '+o.t).join('\n')+'\n\nTrotzdem ein Jahr älter werden?',
      [['Trotzdem +1 Jahr',()=>{U.openOkAge=p.age;uxAgeUpReal(_au)}],
       ['Erst erledigen',()=>{tab=open[0].app&&APP[open[0].app]?open[0].app:'home';render()}]]);
    return}
  uxAgeUpReal(_au)}}
function uxAgeUpReal(_au){const U=uxEnsure();const before=p.age;
  _au();
  if(p&&p.age>before&&U){U.last=U.cur;U.cur=[];UX_UNDO=null}}
let UX_BUSY=false;
{const f=act;act=function(id,arg){
  if(id==='ux_quick'){const q=uxQuick()[+arg];if(!q)return;
    if(q[2]==='srch')return act('srch');
    if(q[2]==='goto')return act('goto',q[3]);
    return act(q[3])}
  if(id==='ux_undo'){uxUndo();return}
  if(id==='ux_routine'){uxRoutine();return}
  if(!p||!p.alive||UX_BUSY)return f(id,arg);
  const pv=uxPreview(id,arg);
  if(pv&&!noDom()&&!document.getElementById('modal').classList.contains('on')){
    uxPreviewShow(pv,()=>{UX_BUSY=true;try{act(id,arg)}finally{UX_BUSY=false}});return}
  const snap=uxSnapshot(id,arg),actBefore=p.act;
  const r=f(id,arg);
  try{
    if(snap&&p&&p.alive&&p.age===snap.age)UX_UNDO=snap;
    else if(!['goto','ux_quick'].includes(id)&&p&&p.act<actBefore)UX_UNDO=null;
    if(p&&p.alive&&p.act<actBefore)uxRecord(id,arg);
  }catch(e){errLog(e,'ux-act')}
  return r}}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 40_geschichten.js. */
