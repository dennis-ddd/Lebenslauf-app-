/* ================= v7.16: Erste Minuten — Start ab 18 =================
   Dennis' Richtung: Das echte Leben geht mit 16–18 los, Kindheit ist
   optional. Neue Leben wählen am Start: „Mit 18 starten“ (empfohlen,
   mit Vergangenheit: Eltern, bester Freund, erste Liebe, Erinnerungen,
   offene Geschichte), „Von Anfang an“ (Kindheit Jahr für Jahr) oder
   „Überrasch mich“. Beim 18er-Start läuft eine Rückblende durch die
   Lebensstufen-Objekte (Spielzeugkiste → Schulranzen → Kinderhandy →
   Smartphone). Sechs Meilensteine werden gefeiert, sobald sie im echten
   Spiel passieren: Smartphone (16), erster Job/Lohn, volljährig (18),
   erste eigene Wohnung, erste Liebe, erster Zeitungsartikel (spätestens
   mit 21). Zustand additiv in p.start, alte Saves laden unverändert und
   bekommen keine Rückwärts-Dialoge (Erreichtes gilt als erledigt).
   Vergangenheit nutzt die vorhandenen Systeme: Beziehungen mit
   Gedächtnis (p.bz), verkettete Geschichten (p.chain), Chats, Zeitung. */
const ST_MS=[
 {id:'smartphone',ico:'📲',n:'Dein erstes Smartphone!',alter:16,
  x:'Vorbei die Kinderhandy-Zeit: Chats, Klick, Bank, Jobs, Stadtzeitung — alles in deiner Hand. Dein bester Freund schreibt sofort: „Endlich erreichbar!“',
  opts:[['💬 Antworten: „Bin da!“',()=>{stMem('freund','Du hast dich sofort gemeldet, als das Smartphone kam',1);add('gl',3);return 'Antwort in Sekunden: „Na endlich. Samstag Stadtfest, du bist dabei.“ Auf dich ist Verlass.'}],
        ['📱 Erst mal alle Apps entdecken',()=>{add('gl',3);return 'Chats, Klick, Bank, Zeitung, Jobs — du richtest dir dein Leben ein wie ein Zuhause.'}]]},
 {id:'job',ico:'💼',n:'Erster Job, erster Lohn!',alter:17,
  x:'Müde Füße, lange Schichten — und dann die Nachricht von der Bank: Dein eigenes Geld ist da, zum ersten Mal richtig.',
  opts:[['🐷 Die Hälfte aufs Sparbuch',()=>{add('gl',3);stMem('papa','Du hast deinen ersten Lohn zur Hälfte gespart',1,'„So fängt es an.“');return 'Papa nickt anerkennend: „So fängt es an.“'}],
        ['🍕 Pizza für euch beide',()=>{if(p.money>=30)p.money-=30;add('gl',5);stMem('freund','Vom ersten Lohn gab es Pizza für euch beide',2);return 'Zwei Pizzen, kalte Cola, Lachen bis Mitternacht. Bestes Geld der Welt.'}]]},
 {id:'achtzehn',ico:'🎂',n:'Volljährig!',alter:18,
  x:'Eigene Verträge, eigener Führerschein, eigene Entscheidungen. Mama drückt dich fest: „Jetzt gehörst du der Welt — aber ruf trotzdem an.“',
  opts:[['🚗 Führerschein als nächstes Ziel',()=>{add('gl',4);return 'Erste Fahrt mit offenem Fenster und lauter Musik — ein Gefühl wie Fliegen. (Den Führerschein machst du in der Garage-App.)'}],
        ['🎉 Große Party mit allen',()=>{add('gl',6);stMem('mama','Dein 18. Geburtstag — alle waren da',2);stMem('freund','Deine 18er-Party bleibt unvergessen',2);return 'Alle sind da: Mama, Papa, dein bester Freund — eine Nacht, die bleibt.'}]]},
 {id:'wohnung',ico:'🔑',n:'Erste eigene Wohnung!',alter:19,
  x:'Ein Zimmer, eine Matratze, ein wackeliger Tisch — und der Schlüssel in deiner Hand. Die Stadt gehört jetzt ein bisschen dir.',
  opts:[['🧑‍🤝‍🧑 Freunde zum Einzug einladen',()=>{add('gl',5);stMem('freund','Beim Einzug in deine erste Wohnung war er/sie dabei',2);return 'Matratze getragen, Tisch aufgebaut, Pizza auf dem Boden. Angekommen.'}],
        ['🛋️ Erst mal allein genießen',()=>{add('gl',4);return 'Stille. Deine Stille. Du stellst eine Pflanze ans Fenster und atmest durch.'}]]},
 {id:'liebe',ico:'💛',n:'Erste große Liebe',alter:20,
  x:'Herzklopfen, lange Gespräche, dieses Gefühl, dass die Stadt plötzlich kleiner und heller ist. Manche Geschichten fangen genau so an.',
  opts:[['☕ „Morgen wieder? Unser Café?“',()=>{add('gl',6);if(p.partner)p.partner.rel=clamp((p.partner.rel||60)+4,0,100);return 'Ein Lächeln, das alles sagt. Manche Leute vergisst man nicht — und sie einen auch nicht.'}],
        ['😳 Erst mal tief durchatmen',()=>{add('gl',4);return 'Du starrst aufs Handy und grinst wie ein Teenager. Dann tippst du: „Ja. Unbedingt.“'}]]},
 {id:'zeitung',ico:'🗞️',n:'Du stehst in der Zeitung!',alter:21,
  x:'Die Stadtzeitung schreibt über dich — mit deinem Namen darunter. Mama schickt dir ein Foto vom Artikel, Papa hat ihn schon an den Kühlschrank gehängt.',
  opts:[['🎤 Interview geben',()=>{add('gl',5);try{if(typeof addRuf==='function')addRuf(2)}catch(e){errLog(e)}return 'Du erzählst von deiner Stadt und deinen Leuten. Am nächsten Tag grüßen dich Fremde.'}],
        ['🙂 Bescheiden bleiben',()=>{add('gl',4);stMem('mama','In der Zeitung — und trotzdem bescheiden geblieben',2);return 'Du winkst ab und hilfst lieber zu Hause. Genau deshalb standest du in der Zeitung.'}]]}];
function stMem(id,t,v,q){try{if(typeof bzRemember==='function')bzRemember(id,t,v,q)}catch(e){errLog(e,'start-mem')}}
function stPastMem(id,alter,t,v,q){try{const o=typeof bzPerson==='function'?bzPerson(id):null;if(!o)return;
  if(o.mem.some(m=>m.t===t))return;const m={a:alter,t,v,open:false};if(q)m.q=q;o.mem.push(m)}catch(e){errLog(e,'start-pastmem')}}
function stMsDone(id){return !!(p&&p.start&&p.start.ms&&p.start.ms[id])}
function stCond(id){if(!p)return false;
  switch(id){
   case 'smartphone':return p.age>=16&&(typeof yearNow!=='function'||yearNow()>=2009)&&(typeof phoneTier!=='function'||phoneTier()===0);
   case 'job':return p.age>=14&&!!(p.job||p.azubi);
   case 'achtzehn':return p.age>=18;
   case 'wohnung':return !!(p.home&&p.home!=='eltern');
   case 'liebe':return !!p.partner;
   case 'zeitung':return !!((p.cityR&&p.cityR.head&&p.cityR.head.length)||p.age>=21);
  }return false}
function stEnsure(){if(!p)return null;
  if(!p.start||typeof p.start!=='object')p.start={weg:p.age>=18?'erwachsen':'kindheit',ms:{},past:false};
  const S=p.start;if(!S.ms||typeof S.ms!=='object')S.ms={};
  /* Altes Save / schon Erreichtes: still als erledigt markieren, kein Dialog rückwärts.
     Ausnahme: Alters-Meilensteine in der Zukunft bleiben aktiv. */
  if(!S.init){S.init=true;
    if(p.age>16&&(typeof phoneTier!=='function'||phoneTier()>0))S.ms.smartphone=S.ms.smartphone||16;
    if(p.age>18)S.ms.achtzehn=S.ms.achtzehn||18;
    if(p.job||p.azubi)S.ms.job=S.ms.job||p.age;
    if(p.home&&p.home!=='eltern')S.ms.wohnung=S.ms.wohnung||p.age;
    if(p.partner)S.ms.liebe=S.ms.liebe||p.age;
    if((p.cityR&&p.cityR.head&&p.cityR.head.length)||p.age>21)S.ms.zeitung=S.ms.zeitung||p.age;
  }
  return S}
/* Vergangenheit für den 18er-Start: Leute, Erinnerungen, offene Geschichte */
function stSeedPast(){const S=stEnsure();if(!S||S.past||p.age!==18)return S;S.past=true;S.weg='erwachsen';
  S.ms.smartphone=16;S.ms.job=17;S.ms.achtzehn=18;
  if(!p.items)p.items=[];if(!p.items.some(i=>i==='handy'||i==='handy2'||i==='handy3'))p.items.push('handy');
  if(!p.rel)p.rel={mama:70,papa:70,freund:65};
  p.rel.mama=Math.max(p.rel.mama||0,78);p.rel.papa=Math.max(p.rel.papa||0,74);p.rel.freund=Math.max(p.rel.freund||0,76);
  /* Ausgleich ohne Geldgeschenk: Abschluss, Ausbildungs-Angebot, 2 Startkontakte */
  if(!p.edu||p.edu==='keine')p.edu=(p.st&&p.st.in>=55)?'Abitur':'Realschule';p.school=null;S.edu=p.edu;S.azubiAngebot=true;
  if(p.st)p.st.in=clamp((p.st.in||50)+6,0,100);p.sk=p.sk||{};p.sk.charme=(p.sk.charme||0)+12;p.sk.form=(p.sk.form||0)+10;
  S.kontakte=[];try{if(typeof fkMake==='function'&&typeof fkAdd==='function'){['Schule','Verein'].forEach((from,i)=>{if((p.fk||[]).length<6){const f=fkMake(from);f.cl=i?58:62;f.since=i?14:12;fkAdd(f);S.kontakte.push(f.n)}})}}catch(e){errLog(e,'start-kontakte')}
  try{if(typeof bzEnsure==='function')bzEnsure()}catch(e){errLog(e,'start-bz')}
  stPastMem('mama',4,'Der Turm aus der Spielzeugkiste stand — du hast nie aufgegeben',2,'„Mein Schatz.“');
  stPastMem('mama',14,'Dein Kinderhandy: klobig, blau leuchtend, Speicher fast voll — aber deins',1);
  stPastMem('papa',8,'Er hat dir beigebracht, nicht aufzugeben',2);
  stPastMem('papa',17,'Erster Lohn: Papa war stolz wie Bolle',2,'„So fängt es an.“');
  const freund=(p.friend||'Jonas').split(' ')[0];
  stPastMem('freund',6,'Erster Schultag, blauer Schulranzen — ihr saßt nebeneinander',2,'„Wir gegen den Rest.“');
  stPastMem('freund',16,'Dein erstes Smartphone: erste Nachricht ging an ihn/sie',1);
  /* Erste große Liebe als Ex-Person mit Erinnerung (Beziehungen-System) */
  const pool=(p.g==='m'?FN:MN).filter(n=>n!==p.first&&n!==freund);
  const liebe=pick(pool.length?pool:FN);S.liebe=liebe;
  (p.fk||[]).forEach(f=>{if(f.n&&f.n.split(' ')[0]===liebe)f.n=pick((f.g==='w'?FN:MN).filter(n=>n!==liebe&&n!==freund))+' '+f.n.split(' ').slice(1).join(' ')});S.kontakte=(p.fk||[]).slice(-2).map(f=>f.n);
  try{const o=typeof bzPerson==='function'?bzPerson('ex1'):null;
    if(o){o.name=liebe+' '+pick(LN.filter(x=>x!==p.last))}}catch(e){errLog(e,'start-ex')}
  stPastMem('ex1',15,'Erste große Liebe: lange Gespräche, Herzklopfen, ein Versprechen',3,'„Vergiss mich nicht.“');
  stPastMem('ex1',17,'Es wurde kompliziert — aber vergessen habt ihr euch nie',1);
  /* Offene Geschichte: Das Versprechen mit dem besten Freund, Rückkehr ~21 */
  try{if(typeof gkEnsure==='function'){const C=gkEnsure();
    if(C&&!C.seen.versprechen){C.seen.versprechen=8;
      C.open.push({uid:++C.n,id:'versprechen',tone:'gut',name:freund,amt:0,
        what:'du hast '+freund+' versprochen, die Zeitkapsel als Erwachsene zusammen auszugraben',
        seedAge:8,retAge:20+R(0,2),extra:null})}}}catch(e){errLog(e,'start-chain')}
  try{if(typeof msg==='function'){msg('freund','18! Na endlich. Samstag Stadtfest, du bist dabei. Keine Widerrede.');
    msg('mama','Alles Gute, mein Schatz! Ruf an, wenn du angekommen bist. 💛')}}catch(e){errLog(e,'start-msg')}
  log('Du bist 18 — mit '+p.edu+', Ausbildungs-Angebot, Eltern, '+freund+', '+(S.kontakte&&S.kontakte.length?S.kontakte.join(' und ')+', ':'')+liebe+' und einem Versprechen, das noch wartet.');
  return S}
/* ---------- Overlay (Rückblende + Meilensteine) ---------- */
let stQueue=[],stShowing=false;
function stConfetti(){try{if(typeof lessMotion==='function'&&lessMotion())return}catch(e){}
  return '<div class="st-conf" aria-hidden="true">'+Array.from({length:36},(_,i)=>'<i style="left:'+((i*37)%100)+'%;background:'+['#F08A4B','#E85D75','#7C5CFF','#FFD27A','#35C48D','#6FB7FF'][i%6]+';animation-delay:'+((i%9)*.09)+'s"></i>').join('')+'</div>'}
function stOverlay(html,buttons){try{
  if(typeof document==='undefined'||!document.body||!document.createElement)return false;
  const old=document.getElementById('stOverlay');if(old&&old.remove)old.remove();
  const d=document.createElement('div');d.id='stOverlay';d.className='st-ov';
  d.innerHTML='<div class="st-card" role="dialog" aria-modal="true">'+html+
    '<div class="st-btns">'+buttons.map((b,i)=>'<button class="st-btn'+(b.haupt?' haupt':'')+'" data-stb="'+i+'">'+b.label+'</button>').join('')+'</div></div>';
  document.body.appendChild(d);
  d.querySelectorAll('[data-stb]').forEach(btn=>btn.onclick=()=>{const b=buttons[+btn.dataset.stb];
    if(d.remove)d.remove();stShowing=false;if(b.fn)b.fn();stNext()});
  const first=d.querySelector('.st-btn');if(first&&first.focus)first.focus();
  return true}catch(e){errLog(e,'start-overlay');return false}}
function stNext(){if(stShowing||!stQueue.length)return;
  const modal=typeof document!=='undefined'&&document.getElementById?document.getElementById('modal'):null;
  if(modal&&modal.classList&&modal.classList.contains('on')){
    /* Geburtstags-/Ereignis-Dialog erst zu Ende lesen lassen */
    if((stNext.n=(stNext.n||0)+1)<40)setTimeout(stNext,700);else stNext.n=0;return}
  stNext.n=0;const job=stQueue.shift();stShowing=true;job()}
function stFlashback(){const freund=esc((p.friend||'Jonas').split(' ')[0]),liebe=esc((p.start&&p.start.liebe)||'Lena');
  const html=stConfetti()+'<div class="st-kick">Deine Vergangenheit</div><h2>18 Jahre —<br>im Schnelldurchlauf</h2>'+
   '<div class="st-rb">'+
   '<div class="st-rbi" style="animation-delay:.1s"><span>🧸</span><div><b>4 Jahre · Spielzeugkiste</b><small>Der Turm, der fast umfiel. Mama hat\'s nicht vergessen.</small></div></div>'+
   '<div class="st-rbi" style="animation-delay:.3s"><span>🎒</span><div><b>6 Jahre · Schulranzen</b><small>Erster Schultag. Neben dir: '+freund+'.</small></div></div>'+
   '<div class="st-rbi" style="animation-delay:.5s"><span>📱</span><div><b>14 Jahre · Kinderhandy</b><small>Klobig, blau leuchtend, Speicher fast voll. Aber deins.</small></div></div>'+
   '<div class="st-rbi st-rbi-neu" style="animation-delay:.75s"><span>📲</span><div><b>18 Jahre · Dein Smartphone</b><small>Alle Apps, deine Stadt, dein Leben.</small></div></div></div>'+
   '<p class="st-people">🎓 '+esc((p.start&&p.start.edu)||p.edu||'Schulabschluss')+' · 🛠️ Ausbildungs-Angebot liegt bereit<br>👩‍👦 Mama &amp; Papa · 🧑‍🤝‍🧑 '+freund+((p.start&&p.start.kontakte&&p.start.kontakte.length)?' · 👥 '+esc(p.start.kontakte.join(' & ')):'')+' · 💛 '+liebe+'</p>'+
   '<p class="st-now"><b>Jetzt beginnt dein Leben.</b></p>';
  stQueue.unshift(()=>{if(!stOverlay(html,[{label:'📲 Handy entsperren',haupt:true,fn:()=>{try{sfx('big');vib([30,50,30])}catch(e){} if(!(typeof ls2StartTutorial==='function'&&ls2StartTutorial()))stFirstDecision()}}]))stShowing=false});
  setTimeout(stNext,60)}
function stFirstDecision(){const S=stEnsure();if(!S||S.firstChoice||p.age!==18)return false;
 const freund=esc((p.friend||'Jonas').split(' ')[0]);
 const opts=[['job','💼 Job suchen','Erstes eigenes Geld. Tipp: Jobs-App öffnen und klein anfangen.'],
 ['leute','🧑‍🤝‍🧑 '+freund+' antworten','Samstag Stadtfest. Beziehungen erinnern sich an dich.'],
 ['stadt','🏙️ Stadt erkunden','Sieh dir an, wo dein Leben passiert: Zuhause, Casino, Immobilien, Rathaus.']];
 const html='<div class="st-kick">Deine erste Entscheidung</div><h2>Was machst du zuerst?</h2><p>Kein Tutorial-Wand. Wähl einen Anfang — den Rest entdeckst du im Spiel.</p><div class="st-first">'+opts.map(o=>'<div><b>'+o[1]+'</b><small>'+o[2]+'</small></div>').join('')+'</div>';
 stQueue.push(()=>{if(!stOverlay(html,opts.map((o,i)=>({label:o[1],haupt:i===0,fn:()=>{S.firstChoice=o[0];add('gl',3);log('Erster Schritt mit 18: '+o[1]+'. '+o[2]);try{save();if(o[0]==='job')tab='jobs';else if(o[0]==='leute')tab='chats';else if(o[0]==='stadt'){tab='stadt';cityMode='3d'}else tab='home';render()}catch(e){errLog(e)}} }))))stShowing=false});
 setTimeout(stNext,80);return true}
function stMilestone(id){const m=ST_MS.find(x=>x.id===id);if(!m||stMsDone(id))return false;
  p.start.ms[id]=p.age;
  if(id==='smartphone'){p.items=p.items||[];if(typeof phoneTier==='function'&&phoneTier()===0){p.items.push('handy');p.phoneY=p.age;p.kph=1}}
  if(id==='zeitung'&&!(p.cityR&&p.cityR.head&&p.cityR.head.length)){
    try{if(typeof srHeadline==='function')srHeadline('Jung, mutig, von hier: '+p.first+' '+p.last+' nimmt sein Leben in die Hand',
      'Die Stadtzeitung stellt einen jungen Menschen vor, den man sich merken sollte.','leute')}catch(e){errLog(e,'start-zeitung')}}
  log('Meilenstein: '+m.n+' ('+p.age+')');
  try{save()}catch(e){errLog(e)}
  stQueue.push(()=>{const html=stConfetti()+'<div class="st-kick">🎉 Meilenstein · '+p.age+' Jahre</div>'+
     '<div class="st-ico">'+m.ico+'</div><h2>'+esc(m.n)+'</h2><p>'+esc(m.x)+'</p>';
    const btns=m.opts.map(([label,fn])=>({label,haupt:label===m.opts[0][0],fn:()=>{
      let r='';try{r=fn()||''}catch(e){errLog(e,'start-ms-opt')}
      if(r)log(r);try{save();render()}catch(e){errLog(e)}
      if(r)stQueue.unshift(()=>{if(!stOverlay('<div class="st-ico">'+m.ico+'</div><p>'+esc(r)+'</p>',
        [{label:'Weiter ins echte Leben →',haupt:true}]))stShowing=false})}}));
    if(!stOverlay(html,btns))stShowing=false;
    try{sfx('big');vib([30,50,30])}catch(e){}});
  setTimeout(stNext,450);return true}
function stCheck(){if(!p||!p.alive||p.prison)return;stEnsure();
  /* Handy schon da (Shop/Kinderhandy): kein zweiter Smartphone-Moment */
  if(!stMsDone('smartphone')&&typeof phoneTier==='function'&&phoneTier()>0)p.start.ms.smartphone=p.age;
  for(const m of ST_MS){if(!stMsDone(m.id)&&stCond(m.id))stMilestone(m.id)}}
/* ---------- Start: ein Bildschirm (Optimierung Runde 2, A1–A4) ----------
   Weg nebeneinander, Alterszeile nur unter „Von Anfang an“ (Baby/Kind/
   Teenager — kein widersprüchliches „Erwachsen“ darunter), Wer kompakt,
   Spielablauf als Wertzeile + Bottom-Sheet mit allen Optionen
   unverändert, „✓ Bereit“ statt Fortschrittsleiste, „Leben starten“
   klebt unten. Alle Defaults unverändert: form wird wie bisher in
   renderStart (33) initialisiert, hier nur Darstellung + Verdrahtung.
   Der Spielstand-Startbildschirm (Weiterspielen/Neues Leben) bleibt,
   wie er ist — stMountForm greift nur beim Formular für ein neues
   Leben (#go). Gibt es noch gar kein Leben, wird aus der Import-Karte
   (44) ein Link in der Zeile unter „Leben starten“. */
function stSyncWeg(){/* form.weg/form.a bleiben immer synchron */
  if(form.weg==='kindheit'){if(![0,6,13].includes(form.a))form.a=[0,6,13].includes(form.aKind)?form.aKind:0}
  else{form.weg='erwachsen';form.a=18}}
function stChoiceHtml(){stSyncWeg();const erw=form.weg==='erwachsen';
  return '<h2 class="st1-sec">Wie willst du starten?</h2><div class="st1-wegs">'+
   '<button class="st1-weg haupt'+(erw?' an':'')+'" data-stweg="erwachsen" aria-pressed="'+erw+'"><span class="st1-chip">Empfohlen</span><b>🚀 Mit 18 starten</b><small>Mit Vergangenheit, Leuten und erster Entscheidung.</small></button>'+
   '<button class="st1-weg'+(!erw?' an':'')+'" data-stweg="kindheit" aria-pressed="'+(!erw)+'"><b>🧸 Von Anfang an</b><small>Kindheit Jahr für Jahr erleben.</small></button></div>'+
   /* Überrasch-Zeile nur bei „Mit 18“ (Mockup): Bei Kindheit steht
      das Würfel-Ergebnis als Satz in der „Ab wann?“-Zeile, damit
      auch diese Ansicht auf einen Bildschirm passt. */
   (erw?'<button class="st1-surprise" data-stweg="zufall">'+(form.surprise?esc(form.surprise):'🎲 Überrasch mich <small>– der Zufall entscheidet</small>')+'</button>'
     :'<h2 class="st1-sec">Ab wann?'+(form.surprise?' <small class="st1-surprise-note">'+esc(form.surprise)+'</small>':'')+'</h2><div class="st1-ages">'+
     [[0,'🧸 Baby','ab Geburt'],[6,'🎒 Kind','ab 6 Jahren'],[13,'📱 Teenager','ab 13 Jahren']]
     .map(([a,n,s])=>'<button class="st1-age'+(form.a===a?' an':'')+'" data-as="'+a+'" aria-pressed="'+(form.a===a)+'"><b>'+n+'</b><small>'+s+'</small></button>').join('')+'</div>')}
function stAblaufSummary(){const ev={oft:'oft',normal:'normal',selten:'selten',aus:'aus'}[form.ev]||form.ev;
  const wh={arm:'arm',normal:'normal',reich:'reich'}[form.wealth]||form.wealth;
  return (+form.act===0?'∞':form.act)+' Aktionen · Tagesuhr '+(form.clock?'an':'aus')+
   ' · Ereignisse '+ev+' · Herkunft '+wh+' · '+(form.tut?'Tutorial kurz':'Tutorial aus')}
function stFormHtml(opts){stSyncWeg();
  const P={g:form.g==='m'?'m':'w',st:{gl:88},skin:form.skin==null?(form.skin=R(0,4)):form.skin,
    hair:form.hair==null?(form.hair=R(0,5)):form.hair,beard:false,bald:false,glasses:false};
  const ag=form.a===0?1:form.a===6?8:form.a===13?15:25;
  const dice='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/></svg>';
  return '<div class="st1-top"><div class="st1-ava">'+avatarSvg(ag,50,P)+'</div>'+
   '<div class="st1-title"><h1>Lebenslauf</h1><p>'+(form.weg==='kindheit'?'Jede Entscheidung zählt.':'Ein ganzes Leben. Jede Entscheidung zählt.')+'</p></div>'+
   '<div class="st1-ready" role="status">✓ Bereit<small>alles vorbelegt</small></div></div>'+
   stChoiceHtml()+
   '<section class="st1-card"><h2>Wer bist du?</h2><div class="st1-names">'+
   '<label class="st1-f">Vorname<input type="text" id="fn" maxlength="20" value="'+esc(form.fn||'')+'"></label>'+
   '<label class="st1-f">Nachname<input type="text" id="ln" maxlength="20" value="'+esc(form.ln||'')+'"></label>'+
   '<button class="st1-dice" id="dice" aria-label="Zufälliger Name">'+dice+'</button></div>'+
   '<div class="st1-seg" role="group" aria-label="Geschlecht">'+
   [['w','Weiblich'],['m','Männlich'],['d','Divers']].map(([k,n])=>
     '<button data-gs="'+k+'" aria-pressed="'+(form.g===k)+'" class="'+(form.g===k?'an':'')+'">'+n+'</button>').join('')+'</div>'+
   '<label class="st1-f st1-city"><span>Deine Stadt<small>leer = Zufallsname</small></span>'+
   '<input type="text" id="cn" maxlength="22" placeholder="z. B. Sonnenhafen" value="'+esc(form.cn||'')+'"></label></section>'+
   '<button class="st1-ablauf" id="stAblauf" aria-haspopup="dialog"><span class="st1-chev" aria-hidden="true">⌄</span><b>⚙️ Spielablauf</b>'+
   '<span class="st1-sum">'+esc(stAblaufSummary())+'</span>'+
   '<span class="st1-fest">Tippen zum Ändern – gilt danach fest für dieses Leben</span></button>'+
   '<div class="st1-spacer"></div>'+
   '<div class="st1-bottom"><button class="st1-go" id="go">Leben starten →</button>'+
   '<div class="st1-under"><button id="rnd">🎲 Zufälliges Leben</button>'+
   (opts&&opts.import?'<button data-a="sl_import">Spielstand importieren</button>'
     :opts&&opts.back?'<button id="back">‹ Zum Spielstand</button>'
     :'<span>Spielstand bleibt auf diesem Gerät</span>')+'</div></div>'}
/* Bottom-Sheet: alle heutigen Spielablauf-Optionen unverändert.
   Ereignisse/Herkunft werden hier beim Wählen in je einem Satz
   erklärt (statt hinterher im Tutorial). Rivale/Minispiele zeigen
   die tatsächlich gespeicherten Werte (form.riv/form.mini aus O). */
function stSheetHtml(){
  const chips=(key,list)=>'<div class="st1-chips">'+list.map(([v,l,s])=>
    '<button data-sk="'+key+'" data-sv="'+v+'" aria-pressed="'+(String(form[key])===String(v))+'" class="'+(String(form[key])===String(v)?'an':'')+'"><b>'+l+'</b>'+(s?'<small>'+s+'</small>':'')+'</button>').join('')+'</div>';
  const tg=(key,l,s)=>'<button class="st1-tog'+(form[key]?' on':'')+'" data-st="'+key+'" aria-pressed="'+!!form[key]+'"><span><b>'+l+'</b><small>'+s+'</small></span><i aria-hidden="true"></i></button>';
  const grp=(t,s)=>'<div class="st1-grp">'+t+(s?'<small>'+s+'</small>':'')+'</div>';
  const actHint=+form.act===0?'Unbegrenzt: Nur die Tagesuhr begrenzt dich.':+form.act<=4?'Herausfordernd: Jede Entscheidung zählt.':+form.act>=12?'Entspannt: Du kannst viel ausprobieren.':'Ausgewogen, wie im Original.';
  return '<div class="st1-sheetwrap" id="stSheetWrap"><button class="st1-dim" id="stSheetDim" aria-label="Spielablauf schließen"></button>'+
   '<section class="st1-sheet" role="dialog" aria-modal="true" aria-label="Spielablauf"><div class="st1-grab" aria-hidden="true"></div>'+
   '<h2>⚙️ Spielablauf</h2><p class="st1-sub">Standard ist schon gut. Was du hier wählst, gilt <b>fest für dieses Leben</b> – außer Rivale und Minispiele, die gehen später noch.</p>'+
   '<div class="st1-scroll" id="stSheetScroll">'+
   grp('Aktionen pro Jahr','Mehr Aktionen = mehr Leben pro Jahr. Reich wirst du durch Ausbildung und Job. '+actHint)+
   chips('act',[[3,'3'],[4,'4'],[6,'6'],[9,'9'],[12,'12'],[18,'18'],[0,'∞']])+
   tg('clock','Tagesuhr','Jede Aktion kostet Zeit. Um 3 Uhr nachts ist der Tag vorbei.')+
   grp('Zufallsereignisse','Krankheiten, Glücksfälle, Streit oder Überraschungen – so viel Zufall kommt ins Leben.')+
   chips('ev',[['oft','Oft'],['normal','Normal'],['selten','Selten'],['aus','Aus']])+
   tg('big','Großereignisse','Seltene Eilmeldungen: Lottogewinn, Quizshow, Hochwasser …')+
   tg('riv','Rivale','Eine Person aus der Schulzeit fordert dich heraus')+
   grp('Herkunft','Startgeld und erste Chancen.')+
   chips('wealth',[['arm','Arm','kein Taschengeld'],['normal','Normal','Durchschnitt'],['reich','Reich','40.000 € mit 18']])+
   grp('Minispiele','Schichten und Co. als Minispiel – später in den Einstellungen änderbar.')+
   chips('mini',[['ask','Fragen'],['play','Immer spielen'],['skip','Überspringen']])+
   tg('sb','Sandbox','1 Million € Startgeld und du stirbst nicht')+
   tg('tut','Tutorial kurz + App-Tipps',(form.weg==='kindheit'?'6':'8')+' Schritte, Rest als Tipp beim ersten Öffnen.')+
   '</div><div class="st1-scrollhint" id="stScrollHint" aria-hidden="true">↓ Weiter runterscrollen für mehr Einstellungen</div>'+
   '<button class="st1-go st1-fertig" id="stSheetDone">Fertig – zurück zum Start</button></section></div>'}
function stKeepNames(){const fn=document.getElementById('fn'),ln=document.getElementById('ln'),cn=document.getElementById('cn');
  if(fn)form.fn=fn.value;if(ln)form.ln=ln.value;if(cn)form.cn=cn.value}
function stOpenSheet(){stKeepNames();
  const old=document.getElementById('stSheetWrap');if(old&&old.remove)old.remove();
  const d=document.createElement('div');d.innerHTML=stSheetHtml();document.body.appendChild(d.firstChild);
  const onKey=e=>{if(e.key==='Escape')close()};
  const close=()=>{document.removeEventListener('keydown',onKey);
    const w=document.getElementById('stSheetWrap');if(w&&w.remove)w.remove();
    renderStart();const b=document.getElementById('stAblauf');if(b&&b.focus)b.focus()};
  const wire=()=>{const wrap=document.getElementById('stSheetWrap');if(!wrap)return;
    const refresh=()=>{const sc=document.getElementById('stSheetScroll'),y=sc?sc.scrollTop:0;
      const nd=document.createElement('div');nd.innerHTML=stSheetHtml();
      wrap.replaceWith(nd.firstChild);wire();
      const nsc=document.getElementById('stSheetScroll');if(nsc)nsc.scrollTop=y};
    wrap.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const v=b.dataset.sv;
      form[b.dataset.sk]=isNaN(+v)?v:+v;refresh()});
    wrap.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{
      form[b.dataset.st]=!form[b.dataset.st];refresh()});
    const done=document.getElementById('stSheetDone'),dim=document.getElementById('stSheetDim');
    if(done)done.onclick=close;if(dim)dim.onclick=close;
    const sc=document.getElementById('stSheetScroll'),hint=document.getElementById('stScrollHint');
    if(sc&&hint){const upd=()=>{hint.style.display=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-24?'none':''};
      sc.addEventListener('scroll',upd,{passive:true});upd()}};
  document.addEventListener('keydown',onKey);wire();
  const done=document.getElementById('stSheetDone');if(done&&done.focus)done.focus()}
function stMountForm(){const app=document.getElementById('app');
  if(!app||!app.querySelector)return false;
  const start=app.querySelector('.start');
  if(!start||!app.querySelector('#go'))return false;
  if(start.querySelector('.st1-top'))return true;
  const opts={back:!!document.getElementById('back'),
    import:!document.getElementById('back')&&!!start.querySelector('[data-a="sl_import"]')};
  start.classList.add('st1');start.classList.remove('marke-start');
  start.innerHTML=stFormHtml(opts);
  const re=()=>{stKeepNames();renderStart()};
  start.querySelectorAll('[data-stweg]').forEach(b=>b.onclick=()=>{stKeepNames();
    const weg=b.dataset.stweg;
    if(weg==='zufall'){const erw=Math.random()<.5;
      form.weg=erw?'erwachsen':'kindheit';form.a=erw?18:0;if(!erw)form.aKind=0;
      form.surprise=erw?'🎲 Überraschung: Du startest mit 18 — direkt ins echte Leben!':'🎲 Überraschung: Du startest von Anfang an — Kindheit erleben!'}
    else{form.weg=weg;form.surprise=null;stSyncWeg()}
    renderStart()});
  start.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>{
    form.a=+b.dataset.as;form.aKind=form.a;re()});
  start.querySelectorAll('[data-gs]').forEach(b=>b.onclick=()=>{form.g=b.dataset.gs;re()});
  const dice=document.getElementById('dice');
  if(dice)dice.onclick=()=>{stKeepNames();
    form.fn=pick(form.g==='m'?MN:form.g==='w'?FN:FN.concat(MN));form.ln=pick(LN);
    form.skin=R(0,4);form.hair=R(0,5);renderStart()};
  const back=document.getElementById('back');
  if(back)back.onclick=()=>{form.neu=false;
    try{if(typeof slWantNew!=='undefined')slWantNew=0}catch(e){}
    renderStart();window.scrollTo(0,0)};
  const ab=document.getElementById('stAblauf');
  if(ab)ab.onclick=()=>stOpenSheet();
  /* Start-Logik unverändert aus renderStart (33) übernommen */
  const startLife=(fn,ln,g,a)=>{form.neu=false;O.tut=!!form.tut;O.spotTut=!!form.tut;
    O.rival=!!form.riv;O.mini=form.mini;saveO();newLife(fn,ln,g,a,!!form.sb);applyCfg(form);
    if((form.cn||'').trim()){p.cityN=form.cn.trim().slice(0,22);p.cityNS=p.seed;save()}
    if(form.tut)setTimeout(()=>showTut(0),350);
    if(p.skin!=null&&form.skin!=null){p.skin=form.skin;p.hair=form.hair;save();render()}};
  const go=document.getElementById('go');
  if(go)go.onclick=()=>{stKeepNames();stSyncWeg();
    startLife((form.fn||'').trim()||'Lena',(form.ln||'').trim()||'Krüger',form.g,form.a)};
  const rnd=document.getElementById('rnd');
  if(rnd)rnd.onclick=()=>{const g=pick(['w','m']);form.skin=null;
    startLife(pick(g==='m'?MN:FN),pick(LN),g,pick([0,6,13,18]))};
  return true}
if(typeof form!=='undefined'&&form.weg==null){form.weg='erwachsen';form.a=18}
/* ---------- Hooks ---------- */
HOOK.on('life',()=>{try{if(!p)return;stEnsure();
  if(p.age===18&&(p.gen||1)<=1){stSeedPast();stFlashback()}
  else if(p.start)p.start.weg=p.age>=18?'erwachsen':'kindheit';
  try{save()}catch(e){errLog(e)}}catch(e){errLog(e,'start-life')}},60,'start18');
HOOK.on('prerender',()=>{try{if(p)stEnsure()}catch(e){errLog(e,'start-ensure')}},63,'start18');
HOOK.on('year',()=>{try{stCheck()}catch(e){errLog(e,'start-year')}},70,'start18');
HOOK.on('acted',()=>{try{stCheck()}catch(e){errLog(e,'start-acted')}},70,'start18');
try{if(typeof window!=='undefined')window.__start18={ensure:stEnsure,seedPast:stSeedPast,check:stCheck,firstDecision:stFirstDecision,ms:ST_MS}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 49_stadt_design.js. */
