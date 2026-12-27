/* ================= Start auf 1 Bildschirm · Tutorial-Einstieg · Ausbildung =================
   Optimierung Runde 2: Start-Formular ohne Scrollen (48), danach das
   kurze Spotlight-Tutorial (52: Erwachsene 8, Kindheit 6 Schritte).
   Auf dem Handy Ausbildung sichtbar:
   aktuelle Qualifikation, Fortschritt, nächster Schritt, bessere Jobs.
   Alles an vorhandene Systeme angebunden (24 Orte, Bildung/Jobs, Stadt-
   Design diagonal/ruhig, erste Entscheidung v7.19). Zustand additiv in
   p.start.tutCity, alte Spielstände bekommen kein Tutorial rückwärts. */
let ls2TutStep=0,ls2TutActive=false;
/* A4: Keine Fortschrittsleiste mehr („4 von 4 gewählt“ vor jeder
   Eingabe war unehrlich, Defaults zählen) — ehrlich: alles vorbelegt.
   Die Pill sitzt im Kopf der kompakten Start-Form (48); diese
   Funktion bleibt als Auskunft für Tests/Alt-Code erhalten. */
function ls2StartProgressHtml(){
  return '<div class="st1-ready" role="status">✓ Bereit<small>alles vorbelegt</small></div>'}
/* Start-Formular auf einen Bildschirm bringen (48: stMountForm).
   Der Spielstand-Startbildschirm bleibt unverändert; nur das
   Formular für ein neues Leben wird kompakt ersetzt. Kein Sprung
   zum Seitenanfang nach einer Auswahl: Die Form passt ohne
   Scrollen, bei geöffneter Tastatur scrollt sie in sich und
   „Leben starten“ klebt unten (CSS .st1-bottom). */
{const _renderStart=renderStart;renderStart=function(){
  const r=_renderStart.apply(this,arguments);
  try{if(typeof stMountForm==='function')stMountForm()}
  catch(e){errLog(e,'ls2-start-form')}
  return r}}
/* Erst-Render kann vor dieser Hülle laufen: Formular nachträglich mounten. */
try{setTimeout(()=>{try{if(typeof stMountForm==='function')stMountForm()}catch(e){errLog(e,'ls2-start-mount')}},0)}catch(e){}
/* ---------- Tutorial-Einstieg (Schritte in 52) ---------- */
/* Die Schritte selbst stehen in 52 (Erwachsene 8, Kindheit 6
   objektneutral). Diese Auskunft bleibt für Tests/Alt-Code. */
function ls2TutorialSteps(){
  if(typeof spotSteps==='function')return spotSteps().map(s=>({id:null,ico:'',t:s.t,x:s.x}));
  return []}
function ls2TutorialDone(){if(!p)return;stEnsure();
  p.start.tutCity='done';p.start.tutPending=false;ls2TutActive=false;
  const old=document.getElementById('ls2Tut');if(old&&old.remove)old.remove();
  try{save()}catch(e){errLog(e)}
  if(p.age===18&&typeof stFirstDecision==='function'&&stFirstDecision())return;
  tab='home';sel=null;render()}
function ls2TutorialShow(){if(!p||!p.alive)return false;
  const steps=ls2TutorialSteps(),s=steps[ls2TutStep];
  if(!s){ls2TutorialDone();return false}
  tab='stadt';cityMode='3d';
  if(s.id&&typeof selectPlace==='function')selectPlace(s.id);
  else{sel=null;render();try{if(typeof sdCam==='function')sdCam('over')}catch(e){errLog(e)}}
  setTimeout(()=>{try{
    const old=document.getElementById('ls2Tut');if(old&&old.remove)old.remove();
    const d=document.createElement('div');d.id='ls2Tut';d.className='ls2-tut';
    d.innerHTML='<div class="ls2-tut-card" role="dialog" aria-label="Mini-Tutorial Stadt">'+
      '<small>Mini-Tutorial · '+(ls2TutStep+1)+' von '+steps.length+'</small>'+
      '<h2>'+s.ico+' '+esc(s.t)+'</h2><p>'+esc(s.x)+'</p>'+
      '<div class="ls2-dots">'+steps.map((_,i)=>'<i class="'+(i===ls2TutStep?'on':'')+'"></i>').join('')+'</div>'+
      '<div class="ls2-tut-btns"><button class="btn g" id="ls2Skip">Überspringen</button>'+
      '<button class="btn o" id="ls2Next">'+(ls2TutStep===steps.length-1?'Los ins Leben':'Weiter')+'</button></div></div>';
    document.body.appendChild(d);
    document.getElementById('ls2Skip').onclick=()=>ls2TutorialDone();
    document.getElementById('ls2Next').onclick=()=>{ls2TutStep++;
      if(ls2TutStep>=steps.length)ls2TutorialDone();else ls2TutorialShow()};
  }catch(e){errLog(e,'ls2-tut-show')}},350);
  return true}
function ls2StartTutorial(){if(!p||!p.alive||p.prison)return false;
  if(typeof document==='undefined'||!document.querySelector||!document.querySelector('#app'))return false;
  stEnsure();if(p.start.tutCity==='done'||ls2TutActive)return false;
  if(!p.start.tutPending)return false;
  ls2TutActive=true;ls2TutStep=0;
  return ls2TutorialShow()}
/* Neues Leben: Tutorial vormerken, altes Tutorial nicht als Wand davor.
   18er-Start: erst Rückblende, dann Stadt-Tutorial, dann erste Entscheidung. */
{const _newLife=newLife;newLife=function(){const r=_newLife.apply(this,arguments);
  try{if(p){stEnsure();
    if((!form||form.tut!==false)&&!(typeof O!=='undefined'&&O.spotTut===false)){p.start.tutPending=true;p.start.tutCity=null;
      if(p.age!==18)setTimeout(()=>ls2StartTutorial(),650)}
    else{p.start.tutPending=false;p.start.tutCity='done'}
    save()}}catch(e){errLog(e,'ls2-newlife')}
  return r}}
{const _showTut=showTut;showTut=function(i){
  /* B5: Das alte Dialog-Tutorial (TUT, „in den Einstellungen
     anpassen“) wird nirgends mehr gebraucht — showTut zeigt immer
     das Spotlight-Tutorial (52) mit denselben Texten wie die Hilfe.
     Beim 18er-Start erst die Rückblende, dann das Tutorial. */
  if(p&&p.start&&p.start.tutPending){if(p.age!==18)ls2StartTutorial();return}
  if(p&&p.alive&&typeof ls2ReplayTutorial==='function')return ls2ReplayTutorial();
  return _showTut.apply(this,arguments)}}
/* ---------- Ausbildung auf dem Handy ---------- */
function ls2AusbildungInfo(){if(!p)return null;
  let current='Noch keine Ausbildung',progress=0,next='Schule abschließen',place='schule';
  if(p.age<6){current='Spielzeugkiste';next='Mit 6 geht es in die Schule';progress=Math.round(p.age/6*100)}
  else if(p.school){current=p.school;place='schule';
    const end=p.school==='Grundschule'?10:p.school==='Gymnasium'?18:15;
    progress=clamp(Math.round((p.age-6)/Math.max(1,end-6)*100),5,95);
    next=p.school==='Gymnasium'?'Abitur schaffen, dann Studium oder Ausbildung':
      'Schulabschluss schaffen, dann Ausbildung starten'}
  else if(p.study){current='Studium '+p.study.f;place='uni';
    const total=(typeof STUDY!=='undefined'&&STUDY[p.study.f])||4;
    progress=clamp(Math.round((total-p.study.left)/total*100),5,95);
    next='Noch '+p.study.left+' Jahr(e) bis zum Abschluss '+p.study.f}
  else if(p.azubi){current='Ausbildung läuft';place='bschule';
    progress=clamp(Math.round((3-p.azubi.left)/3*100),5,95);
    next='Noch '+p.azubi.left+' Jahr(e), dann Fachkraft-Jobs offen'}
  else if(p.deg){current='Studium '+p.deg+' abgeschlossen';progress=100;place='buero';
    next='Bessere Jobs in der Jobs-App ansehen'}
  else if(p.aus){current='Ausbildung abgeschlossen';progress=100;place='jobcenter';
    next='Fachkraft-Jobs in der Jobs-App ansehen'}
  else if(p.edu&&p.edu!=='keine'){current=p.edu;progress=p.edu==='Abitur'?55:40;
    place=p.edu==='Abitur'?'uni':'bschule';
    next=p.edu==='Abitur'?'Studium wählen oder Ausbildung starten':'Ausbildung starten (3 Jahre, 12.000 €/Jahr)'}
  else{current='Kein Abschluss';progress=10;place='bschule';
    next='Schulabschluss nachholen bzw. Ausbildung prüfen'}
  const jobs=(typeof JOBS!=='undefined'?JOBS:[]).filter(j=>{
    if(p.job&&p.job.id===j.id)return false;
    if(!p.aus&&j.aus)return true;
    if(!p.deg&&j.deg&&(p.study?p.study.f===j.deg:p.edu==='Abitur'))return true;
    if((RANK[p.edu]||0)<(j.edu||0))return true;
    return false}).sort((a,b)=>b.pay-a.pay).slice(0,3)
    .map(j=>({t:j.t,pay:j.pay,need:j.aus&&!p.aus?'braucht Ausbildung':
      j.deg&&!p.deg?'braucht Studium '+j.deg:'braucht besseren Abschluss'}));
  const open=(typeof JOBS!=='undefined'?JOBS:[]).filter(j=>typeof canJob==='function'&&!canJob(j))
    .sort((a,b)=>b.pay-a.pay).slice(0,2).map(j=>j.t);
  return{current,progress:clamp(Math.round(progress),0,100),next,place,jobs,open}}
function ls2AusbildungCard(){if(!p||p.prison)return '';
  const info=ls2AusbildungInfo();if(!info)return '';
  const kid=typeof kidMode==='function'?kidMode():null;
  const title=kid==='ranzen'?'🎒 Schule & Ausbildung':kid==='kiste'?'🧸 Später: Schule':'🎓 Ausbildung';
  return '<section class="ls2-ausbildung" aria-label="Ausbildung">'+
    '<div class="ls2-aus-head"><b>'+title+'</b><span>'+esc(info.current)+'</span></div>'+
    '<div class="ls2-bar"><i style="width:'+info.progress+'%"></i></div>'+
    '<p><b>Nächster Schritt:</b> '+esc(info.next)+'</p>'+
    (info.open.length?'<p class="ls2-open">Jetzt offen: '+esc(info.open.join(' · '))+'</p>':'')+
    (info.jobs.length?'<p class="ls2-jobs">Bessere Jobs dadurch: '+
      info.jobs.map(j=>esc(j.t)+' ('+eur(j.pay)+', '+esc(j.need)+')').join(' · ')+'</p>':'')+
    '<div class="btns">'+btn('goto','bildung','Ausbildung öffnen','o')+
    (p.age>=6?btn('ls2_place',info.place,'In der Stadt zeigen','g'):'')+
    (p.age>=13?btn('goto','jobs','Jobs ansehen','g'):'')+'</div></section>'}
HOOK.on('act',(id,arg)=>{if(id!=='ls2_place')return undefined;
  try{tab='stadt';cityMode='3d';if(typeof selectPlace==='function')selectPlace(arg);else render()}
  catch(e){errLog(e,'ls2-place')}
  return 1},43,'start-tutorial');
/* Auf dem Handy/Ersatzobjekt sichtbar, ohne Design abzuflachen */
{const _viewHome=viewHome;viewHome=function(){let h=_viewHome.apply(this,arguments);
  try{if(!p||p.prison||h.includes('ls2-ausbildung'))return h;
    const card=ls2AusbildungCard();if(!card)return h;
    const markers=['<div class="widgets','<label class="appsearch','<div class="apps','<div class="kwgrid'];
    for(const m of markers){const i=h.indexOf(m);
      if(i>=0)return h.slice(0,i)+card+h.slice(i)}
    return h.replace('</section>',card+'</section>')}
  catch(e){errLog(e,'ls2-home')}
  return h}}
/* Bildung-App heißt jetzt klar Ausbildung und zeigt dieselbe Übersicht oben */
try{if(APP.bildung)APP.bildung[1]='Ausbildung';
  const a=APPS.find(x=>x[0]==='bildung');if(a)a[1]='Ausbildung';
  if(typeof APPTIP!=='undefined')APPTIP.bildung='Schule, Ausbildung und Studium: aktueller Stand, Fortschritt, nächster Schritt und welche besseren Jobs dadurch offen werden.'}catch(e){errLog(e,'ls2-appname')}
HOOK.on('view:app',(h,id)=>{if(id!=='bildung')return undefined;
  try{const card=ls2AusbildungCard();if(!card||h.includes('ls2-ausbildung'))return undefined;
    const i=h.indexOf('<section');return i>=0?h.slice(0,i)+card+h.slice(i):card+h}
  catch(e){errLog(e,'ls2-bildung-view')}},43,'start-tutorial');
try{if(typeof window!=='undefined')window.__startTutorial={
  steps:ls2TutorialSteps,start:ls2StartTutorial,ausbildung:ls2AusbildungInfo,
  progress:ls2StartProgressHtml}}catch(e){errLog(e)}
/* Gesamt-Block wird am Ende von 52_spotlight_tutorial.js geschlossen. */
