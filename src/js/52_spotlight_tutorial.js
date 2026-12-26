/* ================= Spotlight-Tutorial v7.24 =================
   Dennis' Freigabe: 23 Schritte, pro Schritt leuchtet nur EIN Punkt,
   kleine Beschreibung unten, Weiter/Zurück/Überspringen, Fortschritt.
   Einstellungen -> untere Leiste -> wichtigste Apps -> Stadtfunktionen.
   Im Stadt-Teil ist nur die Stadt offen: Handy/Ich/Mitteilungen/+1 Jahr
   sind funktional gesperrt (Klicks und goto-Aktionen werden geblockt),
   nicht nur optisch abgedunkelt. Ehrliche Aktionen-Erklärung. */
const SPOT_STEPS=[
 {phase:'Einstellungen',t:'⚡ Aktionen pro Jahr',x:'Jede wichtige Sache kostet 1 Aktion. Mehr Aktionen = mehr Leben pro Jahr — Leute, Liebe, Gesundheit, Klick. Ehrlich: Reich wirst du durch Ausbildung und Job, nicht durch Aktionen.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotAfterLabel('Aktionen pro Jahr')},
 {phase:'Einstellungen',t:'🕐 Tagesuhr',x:'Jede Aktion kostet Zeit. Um 3 Uhr nachts ist Schluss — dann geht es am nächsten Tag weiter.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>document.querySelector('[data-a="cfgclock"]')},
 {phase:'Einstellungen',t:'🎲 Ereignisse',x:'Wie viel Zufall dein Leben bekommt: oft, normal, selten oder aus.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotAfterLabel('Zufallsereignisse')},
 {phase:'Einstellungen',t:'🏠 Herkunft',x:'Arm, normal oder reich — Startgeld und Chancen ändern sich. Herkunft gilt für ein neues Leben, alles andere hier kannst du später jederzeit ändern.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotByText('.note','Herkunft')},
 {phase:'Neues Handy',t:'📱 Homescreen',x:'Dein Handy wie ein echtes: große Uhrzeit, Suchleiste, Apps mit Badges und Dock unten. Wischen bringt dich zu allen Apps und Ordnern.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-clock')||document.querySelector('.phone')},
 {phase:'Neues Handy',t:'⌄ Panel runterziehen',x:'Zieh von oben runter — oder tippe auf „Runterziehen“. Dahinter liegen Schnell-Aktionen und Heute wichtig.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-pull')},
 {phase:'Neues Handy',t:'⚡ Schnell-Aktionen im Panel',x:'Hier stehen Job suchen, Training, Liebe und Suchen als runde Kacheln. Hochziehen schließt das Panel wieder.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=true;tab='home';render()},find:()=>document.querySelector('.hi-quick')},
 {phase:'Neues Handy',t:'📌 Dock',x:'Unten im Dock: Kontakte, Chats, Stadt und Post — immer griffbereit.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-dock')},
 {phase:'Untere Leiste',t:'📱 Handy',x:'Deine Apps: Ausbildung, Jobs, Klick, Chats und Geld. Als Kind ist das noch Schulranzen oder Kinderhandy.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('home')},
 {phase:'Untere Leiste',t:'🏙️ Stadt',x:'Hier passiert dein Leben: Gebäude antippen und los.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('stadt')},
 {phase:'Untere Leiste',t:'+1 Jahr',x:'Der wichtigste Knopf: Ein Jahr vergeht. Schule, Gehalt und Beförderung laufen dabei weitgehend automatisch.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>document.getElementById('up')},
 {phase:'Untere Leiste',t:'🙂 Ich',x:'Du selbst: Fähigkeiten, Gesundheit, Glück und deine Geschichte.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('leben')},
 {phase:'Untere Leiste',t:'🔔 Mitteilungen',x:'Nachrichten, Rechnungen und alles, was deine Aufmerksamkeit braucht.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('inbox')},
 {phase:'Wichtigste Apps',t:'🎓 Ausbildung',x:'Dein Weg zu gutem Geld: Ausbildung oder Studium für bessere Jobs.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-app-bildung')||spotApp('bildung')||spotApp('bildung')},
 {phase:'Wichtigste Apps',t:'💼 Jobs',x:'Arbeit finden, Gehalt und Karriere. Gehalt kommt jedes Jahr automatisch.',go:()=>spotFolder('karriere'),find:()=>spotApp('jobs')},
 {phase:'Wichtigste Apps',t:'📸 Klick',x:'Dein Social-Media: posten, Follower sammeln, als Influencer Geld verdienen — mit Risiko.',go:()=>spotFolder('social'),find:()=>spotApp('klick')},
 {phase:'Wichtigste Apps',t:'💬 Chats',x:'Nachrichten von deinen Leuten — antworte, sonst merken sie sich das.',go:()=>spotFolder('social'),find:()=>spotApp('chats')},
 {phase:'Wichtigste Apps',t:'👥 Kontakte & Familie',x:'Freunde und Familie pflegen. Sie vergessen nichts — Gutes wie Schlechtes.',go:()=>spotFolder('leben'),find:()=>spotApp('familie')},
 {phase:'Wichtigste Apps',t:'🏦 Geld',x:'Konto, Sparen und Schulden auf einen Blick.',go:()=>spotFolder('geld'),find:()=>spotApp('bank')},
 {phase:'Stadtfunktionen',city:1,t:'🏠 Zuhause',x:'Wohnen und Rückzug. Hier startest du jeden Tag. In diesem Teil ist nur die Stadt offen — Handy, Ich, Mitteilungen und +1 Jahr sind gesperrt.',go:()=>spotCity('home'),find:()=>spotPin('home')},
 {phase:'Stadtfunktionen',city:1,t:'💼 Jobcenter',x:'Jobs und Ausbildung findest du hier — der Anfang deiner Karriere.',go:()=>spotCity('jobcenter'),find:()=>spotPin('jobcenter')},
 {phase:'Stadtfunktionen',city:1,t:'🏦 Hansebank',x:'Konto, Sparen und Kredit.',go:()=>spotCity('bank'),find:()=>spotPin('bank')},
 {phase:'Stadtfunktionen',city:1,t:'🏋️ Fitness',x:'Form und Gesundheit trainieren.',go:()=>spotCity('fitness'),find:()=>spotPin('fitness')}];
function spotAfterLabel(txt){const els=[...document.querySelectorAll('.sl')];
  const l=els.find(e=>e.textContent.trim()===txt);return l?l.nextElementSibling||l:null}
function spotByText(sel,txt){return [...document.querySelectorAll(sel)].find(e=>e.textContent.includes(txt))||null}
function spotNav(g){return document.querySelector('.tbar .tbb[data-g="'+g+'"]')}
function spotApp(id){return document.querySelector('.app[data-a="goto"][data-g="'+id+'"]')}
function spotFolder(f){homeF=f;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()}
function spotCity(id){homeF=null;tab='stadt';cityMode='3d';
  if(typeof selectPlace==='function')selectPlace(id);else{sel=id;render()}}
function spotPin(id){return document.querySelector('.pinm[data-g="'+id+'"]')||
  document.querySelector('#view2 .pcard')||document.getElementById('city')}
function spotCleanup(){document.querySelectorAll('.spot-on').forEach(e=>e.classList.remove('spot-on'));
  document.querySelectorAll('.spot-lock').forEach(e=>{e.classList.remove('spot-lock');
    if(e.removeAttribute)e.removeAttribute('aria-disabled')});
  const o=document.getElementById('spotOverlay');if(o&&o.remove)o.remove();
  const c=document.getElementById('ls2Tut');if(c&&c.remove)c.remove();
  if(document.body&&document.body.classList)document.body.classList.remove('spot-citylock')}
function spotLockNav(on){document.querySelectorAll('.tbar .tbb,#up').forEach(e=>{
  const g=e.dataset?e.dataset.g:null,locked=on&&g!=='stadt';
  e.classList.toggle('spot-lock',!!locked);
  if(locked)e.setAttribute('aria-disabled','true');else e.removeAttribute('aria-disabled')});
  if(document.body&&document.body.classList)
    document.body.classList.toggle('spot-citylock',!!on)}
/* Funktionale Sperre: goto aus der Stadt heraus und +1 Jahr blocken. */
{const _act=act;act=function(id,arg){
  if(ls2TutActive&&SPOT_STEPS[ls2TutStep]&&SPOT_STEPS[ls2TutStep].city){
    if(id==='goto'&&arg!=='stadt'){try{toast('Nur die Stadt ist offen — erst das Stadt-Tutorial fertig machen.')}catch(e){}return}
    if(id==='age'||id==='ageup'||id==='up'){try{toast('Erst das Stadt-Tutorial fertig machen.')}catch(e){}return}}
  return _act.apply(this,arguments)}}
try{document.addEventListener('click',e=>{
  if(!ls2TutActive||!SPOT_STEPS[ls2TutStep]||!SPOT_STEPS[ls2TutStep].city)return;
  const t=e.target&&e.target.closest?e.target.closest('.tbar .tbb,#up'):null;
  if(t&&(!t.dataset||t.dataset.g!=='stadt')){e.preventDefault();e.stopPropagation();
    try{toast('Nur die Stadt ist offen — erst das Stadt-Tutorial fertig machen.')}catch(err){}}
},true)}catch(e){errLog(e,'spot-lock')}
ls2TutorialDone=function(){if(!p)return;stEnsure();
  p.start.tutCity='done';p.start.tutPending=false;ls2TutActive=false;
  spotCleanup();homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;
  try{save()}catch(e){errLog(e)}
  if(p.age===18&&typeof stFirstDecision==='function'&&stFirstDecision())return;
  tab='home';sel=null;render()};
ls2TutorialShow=function(){if(!p||!p.alive)return false;
  const s=SPOT_STEPS[ls2TutStep];
  if(!s){ls2TutorialDone();return false}
  spotCleanup();
  try{s.go()}catch(e){errLog(e,'spot-go')}
  /* Sperre + Abdunkelung sofort, nicht erst nach der Render-Verzögerung */
  try{const ov0=document.createElement('div');ov0.id='spotOverlay';ov0.className='spot-overlay';
    document.body.appendChild(ov0);spotLockNav(!!s.city)}catch(e){errLog(e,'spot-early')}
  setTimeout(()=>{try{
    spotCleanup();
    const ov=document.createElement('div');ov.id='spotOverlay';ov.className='spot-overlay';
    document.body.appendChild(ov);
    let el=null;try{el=s.find()}catch(e){errLog(e,'spot-find')}
    if(el){el.classList.add('spot-on');
      if(el.scrollIntoView)el.scrollIntoView({block:'center',behavior:'auto'})}
    spotLockNav(!!s.city);
    const d=document.createElement('div');d.id='ls2Tut';d.className='ls2-tut spot-tut';
    d.innerHTML='<div class="ls2-tut-card spot-card" role="dialog" aria-label="Tutorial">'+
      '<small>'+esc(s.phase)+' · Schritt '+(ls2TutStep+1)+' von '+SPOT_STEPS.length+'</small>'+
      '<h2>'+esc(s.t)+'</h2><p>'+esc(s.x)+'</p>'+
      '<div class="spot-bar"><i style="width:'+Math.round((ls2TutStep+1)/SPOT_STEPS.length*100)+'%"></i></div>'+
      '<div class="ls2-tut-btns"><button class="btn g" id="spotBack"'+(ls2TutStep===0?' disabled':'')+'>Zurück</button>'+
      '<button class="btn g" id="spotSkip">Überspringen</button>'+
      '<button class="btn o" id="spotNext">'+(ls2TutStep===SPOT_STEPS.length-1?'Los ins Leben':'Weiter')+'</button></div></div>';
    document.body.appendChild(d);
    document.getElementById('spotSkip').onclick=()=>ls2TutorialDone();
    document.getElementById('spotBack').onclick=()=>{if(ls2TutStep>0){ls2TutStep--;ls2TutorialShow()}};
    document.getElementById('spotNext').onclick=()=>{ls2TutStep++;
      if(ls2TutStep>=SPOT_STEPS.length)ls2TutorialDone();else ls2TutorialShow()};
  }catch(e){errLog(e,'spot-show')}},380);
  return true};
try{if(typeof window!=='undefined')window.__spotTutorial={steps:SPOT_STEPS,
  show:i=>{ls2TutActive=true;ls2TutStep=i||0;return ls2TutorialShow()}}}catch(e){errLog(e)}
/* Gesamt-Block wird am Ende von 53_handy_interface.js geschlossen. */
