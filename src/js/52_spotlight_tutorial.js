/* ================= Spotlight-Tutorial v7.24 =================
   Dennis' Freigabe: 23 Schritte, pro Schritt leuchtet nur EIN Punkt,
   kleine Beschreibung unten, Weiter/Zurück/Überspringen, Fortschritt.
   Einstellungen -> untere Leiste -> wichtigste Apps -> Stadtfunktionen.
   Im Stadt-Teil ist nur die Stadt offen: Handy/Ich/Mitteilungen/+1 Jahr
   sind funktional gesperrt (Klicks und goto-Aktionen werden geblockt),
   nicht nur optisch abgedunkelt. Ehrliche Aktionen-Erklärung. */
const SPOT_STEPS=[
 {phase:'Anfangseinstellungen',t:'⚡ Aktionen pro Jahr',x:'Das hast du vor Spielstart gewählt, hier siehst du es nur noch. Jede wichtige Sache kostet 1 Aktion, zum Beispiel Training, Date oder Schicht. Mehr Aktionen heißt mehr Leben pro Jahr. Ehrlich: Reich wirst du durch Ausbildung und Job, nicht durch Aktionen. Umstellen geht nur bei einem neuen Leben.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotAfterLabel('Aktionen pro Jahr')},
 {phase:'Anfangseinstellungen',t:'🕐 Tagesuhr',x:'Auch das gilt fest für dieses Leben: Jede Aktion kostet Stunden, zum Beispiel Training 2 Stunden. Um 3 Uhr nachts ist Schluss, dann startet der nächste Tag um 7 Uhr.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotAfterLabel('Aktionen pro Jahr')},
 {phase:'Anfangseinstellungen',t:'🎲 Ereignisse',x:'So viel Zufall hast du gewählt: Krankheiten, Glücksfälle, Streit oder Überraschungen kommen oft, normal, selten oder gar nicht. Im laufenden Leben bleibt das so.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotAfterLabel('Aktionen pro Jahr')},
 {phase:'Anfangseinstellungen',t:'🏠 Herkunft',x:'Arm, normal oder reich entscheidet Startgeld und erste Chancen. Das gilt für dieses ganze Leben. In den Einstellungen änderst du später nur Ton, Tasten, Anzeige und Tutorial — nichts am Spiel selbst.',go:()=>{einTab='spiel';tab='einst';render()},find:()=>spotByText('.note','Anfangseinstellungen')||spotAfterLabel('Aktionen pro Jahr')},
 {phase:'Neues Handy',t:'📱 Homescreen',x:'Das ist dein Startbildschirm wie bei einem echten Handy: Uhrzeit, Suchleiste, Apps und Dock. Die Zahl am Icon heißt: Da wartet etwas, zum Beispiel neue Nachrichten. Neu installierte Apps erscheinen vorne mit Neu-Schild. Seitlich Wischen zeigt weitere Apps, alle Apps und Ordner; die Punkte unten springen direkt zur Seite.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-clock')||document.querySelector('.phone')},
 {phase:'Neues Handy',t:'⌄ Panel runterziehen',x:'Zieh mit dem Finger von oben nach unten oder tippe auf „Runterziehen“. Dann klappt ein Panel auf mit Schnell-Aktionen und den wichtigsten Sachen von heute.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-pull')},
 {phase:'Neues Handy',t:'⚡ Schnell-Aktionen im Panel',x:'Das sind deine Schnell-Aktionen: Job suchen, Training, Liebe und Suchen. Ein Tipp reicht, du musst nicht erst die passende App suchen. Hochziehen schließt das Panel.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=true;tab='home';render()},find:()=>document.querySelector('.hi-quick')},
 {phase:'Neues Handy',t:'📌 Dock',x:'Im Dock unten sind deine wichtigsten Apps immer griffbereit: Kontakte für deine Leute, Chats für Nachrichten, Stadt für Gebäude und Post für Briefe und Rechnungen.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-dock')},
 {phase:'Untere Leiste',t:'📱 Handy',x:'Hier unten geht es zu deinem Handy mit allen Apps. Als Kind ist das noch Spielzeugkiste, Schulranzen oder Kinderhandy — die Funktionen wachsen mit deinem Alter.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('home')},
 {phase:'Untere Leiste',t:'🏙️ Stadt',x:'Hier siehst du deine Stadt. Tippe auf ein Gebäude mit Namensschild, zum Beispiel Jobcenter oder Hansebank, dann siehst du, was du dort machen kannst.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('stadt')},
 {phase:'Untere Leiste',t:'+1 Jahr',x:'Das ist der wichtigste Knopf im Spiel: Ein ganzes Jahr vergeht. Schule, Gehalt und Beförderung laufen dabei weitgehend automatisch, deine Aktionen füllen das Jahr mit Leben.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>document.getElementById('up')},
 {phase:'Untere Leiste',t:'🙂 Ich',x:'Hier bist du selbst: Fähigkeiten wie Intelligenz und Charme, Gesundheit, Glück, Alter und deine Geschichte. Wenn ein Wert sinkt, siehst du hier warum.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('leben')},
 {phase:'Untere Leiste',t:'🔔 Mitteilungen',x:'Hier landen Mitteilungen: Nachrichten, Rechnungen, Einladungen und Warnungen. Die Zahl zeigt, wie viel ungelesen wartet. Rechnungen nicht liegen lassen, sonst wird es teuer.',go:()=>{homeF=null;tab='stadt';cityMode='3d';sel=null;render()},find:()=>spotNav('inbox')},
 {phase:'Wichtigste Apps',t:'🎓 Ausbildung',x:'Diese App zeigt deinen Bildungsweg: Schulabschluss, Ausbildung oder Studium, Fortschritt und nächster Schritt. Beispiel: Mit Abitur kannst du Medizin studieren und später Ärztin oder Arzt werden.',go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='home';render()},find:()=>document.querySelector('.hi-app-bildung')||spotApp('bildung')||spotApp('bildung')},
 {phase:'Wichtigste Apps',t:'💼 Jobs',x:'Hier findest du Jobs und siehst Gehalt und Voraussetzungen. Beispiel: Ohne Ausbildung gibt es kleine Jobs, mit Ausbildung oder Studium deutlich bessere. Gehalt kommt jedes Jahr automatisch aufs Konto.',go:()=>spotFolder('karriere'),find:()=>spotApp('jobs')},
 {phase:'Wichtigste Apps',t:'📸 Klick',x:'Klick ist dein Social-Media wie Instagram und TikTok: Posts ansehen, selbst posten, Follower sammeln und als Influencer Geld verdienen. Aber Vorsicht: Shitstorms kosten Follower und Deals.',go:()=>spotFolder('social'),find:()=>spotApp('klick')},
 {phase:'Wichtigste Apps',t:'💬 Chats',x:'Hier schreibst du mit Familie und Freunden. Antworten stärkt Beziehungen, Ignorieren merken sie sich. Geburtstage und wichtige Momente kommen hier auch an.',go:()=>spotFolder('social'),find:()=>spotApp('chats')},
 {phase:'Wichtigste Apps',t:'👥 Kontakte & Familie',x:'Hier stehen deine Menschen: Familie, Freunde und Partner. Du siehst Beziehung, Erinnerungen und was sie sich merken. Zeit und Hilfe zahlen sich später aus, Groll auch.',go:()=>spotFolder('leben'),find:()=>spotApp('familie')},
 {phase:'Wichtigste Apps',t:'🏦 Geld',x:'Hier siehst du Konto, Sparkonto und Schulden. Beispiel: Geld aufs Sparkonto legen bringt Zinsen, Schulden kosten Zinsen und können deine Bonität drücken.',go:()=>spotFolder('geld'),find:()=>spotApp('bank')},
 {phase:'Stadtfunktionen',city:1,t:'🏠 Zuhause',x:'Zuhause ist dein Rückzugsort: schlafen, entspannen, später eigene Wohnung oder Haus. In diesem Tutorial-Teil ist nur die Stadt offen, Handy und +1 Jahr sind gesperrt, damit du dich hier in Ruhe umsehen kannst.',go:()=>spotCity('home'),find:()=>spotPin('home')},
 {phase:'Stadtfunktionen',city:1,t:'💼 Jobcenter',x:'Im Jobcenter findest du Arbeit und siehst, welche Qualifikation dir fehlt. Beispiel: Für einen Fachkraft-Job brauchst du erst eine Ausbildung, das steht hier klar dran.',go:()=>spotCity('jobcenter'),find:()=>spotPin('jobcenter')},
 {phase:'Stadtfunktionen',city:1,t:'🏦 Hansebank',x:'Bei der Hansebank verwaltest du Konto, Sparen und Kredit. Beispiel: Für ein Haus nimmst du hier einen Kredit und zahlst ihn über Jahre ab.',go:()=>spotCity('bank'),find:()=>spotPin('bank')},
 {phase:'Stadtfunktionen',city:1,t:'🏋️ Fitness',x:'Im Fitnessstudio trainierst du Form und Gesundheit. Beispiel: Regelmäßiges Training hält dich fit, öffnet Vereine und hilft später bei Sport-Karrieren.',go:()=>spotCity('fitness'),find:()=>spotPin('fitness')}];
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
  tab='home';sel=null;render();try{save()}catch(e){errLog(e)}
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
function ls2ReplayTutorial(){if(!p||!p.alive)return false;stEnsure();
  p.start.tutPending=true;p.start.tutCity=null;ls2TutActive=true;ls2TutStep=0;
  try{save()}catch(e){errLog(e)}return ls2TutorialShow()}
try{if(typeof window!=='undefined')window.__spotTutorial={steps:SPOT_STEPS,replay:ls2ReplayTutorial,
  show:i=>{ls2TutActive=true;ls2TutStep=i||0;return ls2TutorialShow()}}}catch(e){errLog(e)}
/* Gesamt-Block wird am Ende von 53_handy_interface.js geschlossen. */
