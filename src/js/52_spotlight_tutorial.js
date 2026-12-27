/* ================= Spotlight-Tutorial: 8 Schritte (Optimierung Runde 2, B1–B5) =================
   Erwachsene: 8 Schritte statt 23. Erklärt wird dort, wo man es
   benutzt — keine Einstellungen-Schritte (Aktionen/Ereignisse/
   Herkunft stehen für dieses Leben fest), kein Ordner-Umweg (Apps
   dort, wo sie wirklich liegen: Seite 1 mit 3 Reihen, Familie/
   Chats/Stadt in der unteren Leiste), kein Teleport in
   die Stadt für die untere Leiste, Stadt 1 Schritt ohne Sperre
   („Liste“ als sicherer Weg). Die ehrliche Aktionen-Erklärung steht
   im Panel an der Aktionen-Kachel und setzt Aktionszahl/Tagesuhr
   dynamisch ein. Kindheit (Baby/Kind/Teenager): 6 Schritte,
   objektneutral (Kiste/Ranzen/Kinderhandy wächst mit), Panel/
   Klick erst ab Smartphone. Rest als App-Tipp beim ersten Öffnen
   (APPTIP: Klick neu, Bank/Liebe/Sport bleiben) und Gebäude-Tipp
   beim ersten Antippen (ORT_TIP). Überspringen/Zurück/Weiter und
   Fortschrittsbalken bleiben; nach Überspringen/Ende Homescreen +
   erste Entscheidung wie bisher. */
function spotActText(beispiele,schluss){
  const c=p&&typeof cfg==='function'?cfg():{act:6,clock:true};
  const kopf=+c.act===0?'Unbegrenzt Aktionen – nur die Tagesuhr bremst dich.':
    c.act+' Aktionen pro Jahr: '+beispiele+'.';
  const uhr=c.clock?(+c.act===0?'':' Jede kostet auch Stunden, um 3 Uhr nachts ist Schluss.'):'';
  return kopf+uhr+' '+schluss}
function spotHome(panel){homeF=null;
  if(typeof hiPanel!=='undefined')hiPanel=!!panel;
  tab='home';sel=null;render()}
function spotCity(){homeF=null;tab='stadt';cityMode='3d';sel=null;render()}
function spotAppBtn(id){
  const els=[...document.querySelectorAll(
    '.hi-grid .app[data-g="'+id+'"],'+
    '.kwgrid [data-g="'+id+'"],.apps .app[data-g="'+id+'"]')]
    .filter(e=>!(e.closest&&e.closest('.srchres')));
  if(!els.length)return null;
  /* Seite 1 bevorzugen: Element im sichtbaren Bereich */
  const vis=els.find(e=>{try{const r=e.getBoundingClientRect();
    return r.width>0&&r.left>=-4&&r.left<window.innerWidth&&r.top>=-4&&r.top<window.innerHeight}catch(err){return false}});
  return vis||els[0]}
function spotPin(id){return document.querySelector('.pinm[data-g="'+id+'"]')}
function spotListe(){return document.querySelector('#cseg button[data-g="list"]')}
function spotAdultSteps(){return[
 {phase:'Los geht’s',t:'📱 Dein Homescreen',
  x:'Das ist dein Handy: Apps antippen, rote Zahl heißt, da wartet was. Drei Reihen mit dem Wichtigsten, unten die Leiste mit Kontakte, Chats und Stadt. Wischen oder Punkte: Start, Alle Apps, Ziele.',
  top:1,go:()=>spotHome(false),
  find:()=>[document.querySelector('.hi-grid')||document.querySelector('.apps'),
            document.querySelector('.tbar')]},
 {phase:'Los geht’s',t:'⌄ Panel runterziehen',
  x:'Zieh von oben runter oder tippe auf „Runterziehen“: Job suchen, Training, Liebe und Suchen gehen dann in einem Tipp. Hochziehen schließt das Panel wieder.',
  go:()=>spotHome(true),
  find:()=>document.querySelector('.hi-quick')||document.querySelector('.hi-pull')||document.querySelector('.apps')},
 {phase:'Los geht’s',t:'⚡ Deine Aktionen',
  x:spotActText('Training, Date, Schicht',
    'Ehrlich: Reich wirst du durch Ausbildung und Job, nicht durch Aktionen.'),
  go:()=>spotHome(true),
  find:()=>[...document.querySelectorAll('.hi-tile')].find(e=>e.textContent.includes('Aktionen'))||
    document.querySelector('.vfchips span')||document.querySelector('.hi-panel')},
 {phase:'Los geht’s',t:'+1 Jahr halten',
  x:'Halte „+1 Jahr“ gedrückt, dann vergeht ein Jahr. Schule, Gehalt und Beförderung laufen weitgehend automatisch – deine Aktionen füllen das Jahr mit Leben.',
  top:1,go:()=>spotHome(false),
  find:()=>document.getElementById('up')},
 {phase:'Los geht’s',t:'🎓💼 Ausbildung & Jobs',
  x:'Ausbildung ist deine Qualifikation, Jobs bringen Geld. Beispiel: Erst Ausbildung, dann Fachkraft-Job mit deutlich mehr Gehalt. Gehalt kommt jedes Jahr automatisch aufs Konto.',
  go:()=>spotHome(false),
  find:()=>[spotAppBtn('bildung'),spotAppBtn('jobs')]},
 {phase:'Los geht’s',t:'💬 Deine Leute',
  x:'In der unteren Leiste: Chats für Nachrichten, Kontakte für Familie und Freunde. Antworten stärkt Beziehungen – Ignorieren merken sie sich auch. Geburtstage kommen hier an.',
  top:1,go:()=>spotHome(false),
  find:()=>[spotNav('chats')||spotAppBtn('chats'),spotNav('familie')||spotAppBtn('familie')]},
 {phase:'Los geht’s',t:'🏙️ Deine Stadt',
  x:'Tippe auf ein Gebäude mit Namensschild, zum Beispiel Jobcenter oder Hansebank. Findest du was nicht, nimm oben „Liste“ – da steht jeder Ort.',
  go:()=>spotCity(),
  find:()=>[spotPin('jobcenter')||document.getElementById('city'),spotListe()]},
 {phase:'Los geht’s',t:'🏁 Du bist dran',
  x:'Bei „Mitteilungen“ landen Rechnungen, Einladungen und Warnungen – Rechnungen nicht liegen lassen, sonst wird es teuer. „Leben“ zeigt Werte und Geschichte. Jetzt deine erste Entscheidung.',
  go:()=>spotHome(false),
  find:()=>spotAppBtn('inbox')||spotNav('inbox')}]}
function spotKindSteps(){
  const stage=typeof vfStage==='function'?vfStage():'kinder';
  const objekt={kiste:['🧸 Deine Spielzeugkiste','Das ist deine Spielzeugkiste: Tippe auf etwas, um damit zu spielen. Sie wächst mit dir – Schulranzen, Kinderhandy, später dein Smartphone.'],
    ranzen:['🎒 Dein Schulranzen','Das ist dein Schulranzen: Alles, was später das Handy kann, steckt hier drin. Er wächst mit dir – Kinderhandy, später dein Smartphone.'],
    kinder:['📱 Dein Kinderhandy','Das ist dein Kinderhandy: Klobig, Speicher fast voll, manches noch gesperrt. Es wächst mit dir – später kommt dein Smartphone.'],
    phone:['📱 Dein Handy','Das ist dein Handy: Apps antippen, rote Zahl heißt, da wartet was. Seitlich wischen zeigt mehr Apps.'],
    future:['📱 Dein Handy','Das ist dein Handy: Apps antippen, rote Zahl heißt, da wartet was. Seitlich wischen zeigt mehr Apps.']}[stage]||
    ['🧸 Dein Objekt','Das wächst mit dir: Spielzeugkiste, Schulranzen, Kinderhandy, später dein Smartphone.'];
  const schule=p&&p.age<6?['🎒 Später: Schule','Mit 6 geht es in die Schule. Gute Noten öffnen später Ausbildung, Studium und bessere Jobs – das siehst du hier in der Ausbildung.']
    :p&&p.age<13?['🎒 Schule & Ausbildung','Hier siehst du Schule und deinen Bildungsweg: Abschluss schaffen, dann Ausbildung. Ausbildung ist deine Qualifikation für bessere Jobs.']
    :['🎓 Ausbildung & Jobs','Ausbildung ist deine Qualifikation, Jobs bringen Geld. Beispiel: Erst Ausbildung, dann Fachkraft-Job mit deutlich mehr Gehalt.'];
  return[
  {phase:'Los geht’s',t:objekt[0],x:objekt[1],
   go:()=>spotHome(false),
   find:()=>document.querySelector('.phone')},
  {phase:'Los geht’s',t:'⚡ Deine Aktionen',
   x:spotActText('Spielen, Lernen, Freunde treffen',
     'Ehrlich: Schule und später Ausbildung bringen dich weiter, nicht die Aktionen allein.'),
   go:()=>spotHome(false),
   find:()=>document.querySelector('.vfchips span')||document.querySelector('.phone')},
  {phase:'Los geht’s',t:'+1 Jahr halten',
   x:'Halte „+1 Jahr“ gedrückt, dann vergeht ein Jahr. Du wirst älter, Schule und Geburtstage laufen weitgehend automatisch – deine Aktionen füllen das Jahr mit Leben.',
   top:1,go:()=>spotHome(false),
   find:()=>document.getElementById('up')},
  {phase:'Los geht’s',t:schule[0],x:schule[1],
   go:()=>{homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;tab='bildung';sel=null;render()},
   find:()=>document.querySelector('.ls2-ausbildung')||document.querySelector('.appbar')},
  {phase:'Los geht’s',t:'💬 Deine Leute',
   x:'Familie und Freunde schreiben dir hier. Antworten stärkt Beziehungen – Ignorieren merken sie sich auch. Geburtstage kommen hier an.',
   go:()=>spotHome(false),
   find:()=>[spotAppBtn('chats'),spotAppBtn('familie')]},
  {phase:'Los geht’s',t:'🏙️ Deine Stadt',
   x:'Tippe auf ein Gebäude mit Namensschild, zum Beispiel Zuhause oder Schule. Findest du was nicht, nimm oben „Liste“ – da steht jeder Ort.',
   go:()=>spotCity(),
   find:()=>[spotPin('home')||spotPin('schule')||document.getElementById('city'),spotListe()]}]}
function spotSteps(){return p&&p.age<18?spotKindSteps():spotAdultSteps()}
/* Erwachsenen-Schritte als feste Auskunft (Texte mit Standardwerten) */
const SPOT_STEPS=spotAdultSteps();
function spotNav(g){return document.querySelector('.tbar .tbb[data-g="'+g+'"]')}
function spotCleanup(){document.querySelectorAll('.spot-on').forEach(e=>e.classList.remove('spot-on'));
  const o=document.getElementById('spotOverlay');if(o&&o.remove)o.remove();
  const c=document.getElementById('ls2Tut');if(c&&c.remove)c.remove()}
/* Keine Sperre mehr (B2): Die Abdunkelung lässt Tipps durch, Gebäude
   und Apps sind während des Tutorials antippbar. Nur „+1 Jahr“
   wird während der Erklärung nicht ausgelöst, damit kein Jahr
   versehentlich vergeht — Überspringen beendet das Tutorial. */
try{document.addEventListener('pointerdown',e=>{
  if(!ls2TutActive)return;
  const t=e.target&&e.target.closest?e.target.closest('#up'):null;
  if(t){e.preventDefault();e.stopPropagation();
    try{toast('Erst das Tutorial fertig machen oder überspringen — dann vergeht das Jahr.')}catch(err){}}
},true)}catch(e){errLog(e,'spot-up-guard')}
ls2TutorialDone=function(){if(!p)return;stEnsure();
  p.start.tutCity='done';p.start.tutPending=false;ls2TutActive=false;
  spotCleanup();homeF=null;if(typeof hiPanel!=='undefined')hiPanel=false;
  tab='home';sel=null;render();try{save()}catch(e){errLog(e)}
  if(p.age===18&&typeof stFirstDecision==='function'&&stFirstDecision())return;
  tab='home';sel=null;render()};
ls2TutorialShow=function(){if(!p||!p.alive)return false;
  const steps=spotSteps(),s=steps[ls2TutStep];
  if(!s){ls2TutorialDone();return false}
  spotCleanup();
  try{s.go()}catch(e){errLog(e,'spot-go')}
  setTimeout(()=>{try{
    spotCleanup();
    const ov=document.createElement('div');ov.id='spotOverlay';ov.className='spot-overlay';
    document.body.appendChild(ov);
    let els=[];try{const f=s.find();els=(Array.isArray(f)?f:[f]).filter(Boolean)}catch(e){errLog(e,'spot-find')}
    els.forEach(el=>el.classList.add('spot-on'));
    const d=document.createElement('div');d.id='ls2Tut';
    d.className='ls2-tut spot-tut'+(s.top?' spot-top':'');
    d.innerHTML='<div class="ls2-tut-card spot-card" role="dialog" aria-label="Tutorial">'+
      '<small>'+esc(s.phase)+' · Schritt '+(ls2TutStep+1)+' von '+steps.length+'</small>'+
      '<h2>'+esc(s.t)+'</h2><p>'+esc(s.x)+'</p>'+
      '<div class="spot-bar"><i style="width:'+Math.round((ls2TutStep+1)/steps.length*100)+'%"></i></div>'+
      '<div class="ls2-tut-btns"><button class="btn g" id="spotBack"'+(ls2TutStep===0?' disabled':'')+'>Zurück</button>'+
      '<button class="btn g" id="spotSkip">Überspringen</button>'+
      '<button class="btn o" id="spotNext">'+(ls2TutStep===steps.length-1?'Los ins Leben':'Weiter')+'</button></div></div>';
    document.body.appendChild(d);
    document.getElementById('spotSkip').onclick=()=>ls2TutorialDone();
    document.getElementById('spotBack').onclick=()=>{if(ls2TutStep>0){ls2TutStep--;ls2TutorialShow()}};
    document.getElementById('spotNext').onclick=()=>{ls2TutStep++;
      if(ls2TutStep>=steps.length)ls2TutorialDone();else ls2TutorialShow()};
  }catch(e){errLog(e,'spot-show')}},380);
  return true};
function ls2ReplayTutorial(){if(!p||!p.alive)return false;stEnsure();
  p.start.tutPending=true;p.start.tutCity=null;ls2TutActive=true;ls2TutStep=0;
  try{save()}catch(e){errLog(e)}return ls2TutorialShow()}
/* ---------- B3: App-Tipps statt Tutorial-Schritte ---------- */
try{if(typeof APPTIP!=='undefined'){
  APPTIP.klick='Posts ansehen, selbst posten, Follower sammeln, als Influencer Geld verdienen. Vorsicht: Shitstorms kosten Follower und Deals.';
  APPTIP.einst='Hier änderst du nur Ton, Tasten, Anzeige und Tutorial. Aktionen, Ereignisse und Herkunft hast du beim Start gewählt – die gelten fest für dieses Leben.';
  /* Bank/Geld, Liebe, Sport: vorhandene Tipps bleiben unverändert */
}}catch(e){errLog(e,'spot-apptip')}
/* Gebäude-Tipp beim ersten Antippen statt vier Pflichtschritte mit
   Sperre. Läuft über APPTIP/tipCard (einzeln schließbar, abschaltbar,
   „Alle Tipps erneut zeigen“ setzt auch diese zurück). */
const ORT_TIP={
 home:'Zuhause ist dein Rückzugsort: schlafen, entspannen, später eigene Wohnung oder Haus.',
 schule:'Hier lernst du. Gute Noten öffnen später Ausbildung, Studium und bessere Jobs.',
 uni:'Universität: Mit Abitur kannst du hier studieren – das öffnet die bestbezahlten Jobs.',
 bschule:'Berufsschule und Ausbildung: Hier wird aus Schulabschluss ein Beruf.',
 jobcenter:'Im Jobcenter findest du Arbeit und siehst, welche Qualifikation dir fehlt. Für einen Fachkraft-Job brauchst du erst eine Ausbildung.',
 buero:'Büropark: Arbeiten, Leistung zeigen, befördert werden – dein Gehalt kommt von hier.',
 klinik:'Klinikum: Arzt, Vorsorge und Behandlung, wenn du krank bist.',
 fitness:'Im Fitnessstudio trainierst du Form und Gesundheit. Sport hält dich fit und öffnet Vereine und Turniere.',
 park:'Stadtpark: Treffen, Joggen, Stadtfest. Hier triffst du deine Leute.',
 club:'Club Nachtfalter: Feiern und Leute kennenlernen – abends ist hier was los.',
 bank:'Bei der Hansebank verwaltest du Konto, Sparen und Kredit. Für ein Haus nimmst du hier einen Kredit und zahlst ihn über Jahre ab.',
 boerse:'Börse: Aktien kaufen und verkaufen. Kurse schwanken jedes Jahr, Nachrichten helfen beim Einschätzen.',
 mall:'Einkaufszentrum: Handy, Kleidung und Dinge, die neue Möglichkeiten freischalten.',
 tierheim:'Tierheim: Hier findest du ein Haustier – es kostet Zeit und Geld, gibt aber Glück.',
 autohaus:'Autohaus: Autos kaufen und pflegen. Ein Fahrer bringt dir später mehr Aktionen.',
 hafen:'Hafen: Arbeiten, Schiffe und Rennen – hier geht es aufs Wasser.',
 makler:'Immobilienbüro: Wohnungen und Häuser kaufen, vermieten und renovieren.',
 reise:'Reisebüro: Urlaub buchen und die Welt sehen – gut fürs Glück.',
 kiosk:'Kiosk: Kleinigkeiten und Lotto. Nett, aber kein Plan fürs Leben.',
 villa:'Villenviertel: Reiche Häuser, teure Gegend – Einbrüche hier sind riskant.',
 netcafe:'Internetcafé: Surfen und Hacken – Vorsicht, die Polizei schaut mit.',
 polizei:'Polizei & Gericht: Hier steht deine Akte. Fahndung und Vorstrafen siehst du hier.',
 casino:'Casino Goldküste: Automat, Roulette und Blackjack ab 18. Setz nur, was du verlieren kannst.',
 jva:'Gefängnis: Wer erwischt wird, sitzt hier seine Strafe ab.'};
try{if(typeof APPTIP!=='undefined')Object.keys(ORT_TIP).forEach(id=>{
  APPTIP['ort_'+id]=ORT_TIP[id]})}catch(e){errLog(e,'spot-orttip')}
{const _placeCard=placeCard;placeCard=function(id){
  const h=_placeCard.apply(this,arguments);
  try{if(!p||typeof tipCard!=='function')return h;
    const tip=tipCard('ort_'+id);if(!tip||h.includes('data-g="ort_'+id+'"'))return h;
    const i=h.indexOf('</div>')+6;
    return i>5?h.slice(0,i)+tip+h.slice(i):h+tip}
  catch(e){errLog(e,'spot-place-tip');return h}}}
/* ---------- B5: Hilfe-Beschreibung angleichen ---------- */
{const _viewEinst=viewEinst;viewEinst=function(){
  const h=_viewEinst.apply(this,arguments);
  try{const n=p&&p.age<18?'6':'8';
    return h.replace('Spotlight-Einführung durch Einstellungen, Handy, Apps und Stadt — bei neuem Spiel standardmäßig an',
      'Kurze Einführung in '+n+' Schritten: Handy, Aktionen, Stadt. Bei neuem Spiel standardmäßig an')}
  catch(e){errLog(e,'spot-hilfe');return h}}}
try{if(typeof window!=='undefined')window.__spotTutorial={steps:SPOT_STEPS,spotSteps,
  kindSteps:spotKindSteps,replay:ls2ReplayTutorial,
  show:i=>{ls2TutActive=true;ls2TutStep=i||0;return ls2TutorialShow()}}}catch(e){errLog(e)}
/* Gesamt-Block wird am Ende von 53_handy_interface.js geschlossen. */
