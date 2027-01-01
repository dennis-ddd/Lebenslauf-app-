/* ================= Kleine Momente groß (v7.30) =================
   Präsentations-Schicht über vorhandenen Ereignissen: Seltene Augenblicke
   werden eine kurze Szene (Ort als Bühne, Erinnerungssatz, zwei Sätze) —
   mit derselben Entscheidung und denselben Effekten wie bisher. Sieben
   Trigger: erster Job, Kind geboren, Versöhnung/Bruch, Wiedersehen,
   Verrat (Geheimnis-Rückkehr), Stadtfest mit deinen Leuten, Abschied von
   den Eltern. Höchstens 1 Szene/Jahr, Abstand 3 Jahre (Selten, Standard)
   bzw. 2 Jahre (Öfter); Geburt/Abschied dürfen den Abstand brechen, aber
   nie zwei im selben Jahr. Immer überspringbar = ruhiger Standardausgang,
   kein Nachteil; wer überspringt, bekommt die nächste Szene später.
   Einstellung in den Einstellungen unter Hilfe (nur Anzeige, O.momFreq —
   ändert keinen Spielwert). Zustand additiv in p.mom, alte Saves laden.
   Casino/Cheat unangetastet, keine neue Währung, keine neue App. */
function momEnsure(){if(!p)return null;
  if(!p.mom||typeof p.mom!=='object')p.mom={};
  const M=p.mom;
  if(M.lastY==null)M.lastY=-99;
  if(!M.seen||typeof M.seen!=='object')M.seen={};
  if(M.skipY==null)M.skipY=-99;
  return M}
function momFreq(){return (typeof O!=='undefined'&&O&&O.momFreq)||'selten'}
function momGap(){return momFreq()==='oefter'?2:3}
function momCan(id){if(!p||!p.alive||p.prison)return false;
  if(momFreq()==='aus')return false;
  const M=momEnsure();if(!M)return false;
  if(M.seen[id])return false;                    // jeder Moment nur einmal
  if(M.lastY===p.age)return false;              // höchstens 1 pro Jahr
  const gap=momGap()+(p.age-M.skipY<6?2:0);      // Überspringen = seltener
  if(p.age-M.lastY>=gap)return true;
  return id==='kind'||id==='abschied'}           // einmalig: darf Abstand brechen
const MOM_META={
 job:{ort:'Dein erster Arbeitsplatz',scene:'buero',def:2},
 kind:{ort:'Klinik, 4:12 Uhr',scene:'klinik',def:0},
 versoehnung:{ort:'Eine Bank im Stadtpark',scene:'stadt',def:0},
 wiedersehen:{ort:'Bahnhof',scene:'stadt',def:0},
 verrat:{ort:'23:47 Uhr, dein Handy',scene:'haus',def:1},
 fest:{ort:'Marktplatz, Feuerwerk',scene:'stadt',def:2},
 abschied:{ort:'Zuhause bei deinen Eltern',scene:'heim',def:0}};
function momClassify(e){const t=(e&&e.t)||'';
  if(e&&e.mom)return e.mom;
  if(/zieht einen Schlussstrich|Offene Rechnung/.test(t))return'versoehnung';
  if(/^Wiedersehen mit|ist zurück$/.test(t))return'wiedersehen';
  if(/Geheimnis ist draußen/.test(t))return'verrat';
  if(/^(Stadtfest|Weihnachtsmarkt|Erntefest|Frühlingsfest)$/.test(t)&&
     p.age>=18&&(p.partner||(p.kids||[]).some(k=>k.alive!==false&&p.age-k.b>=16)))
    return'fest';
  return null}
function momResolve(e,idx,skipped){const o=e.o[Math.min(idx,e.o.length-1)];
  const r=o[1]();log(r);checkAch();save();render();
  if(skipped)dialog('Ergebnis',r,[['Weiter',null]]);
  else dialog('Ergebnis',r,[['Weiter',null]])}
function momShow(e,id){const M=momEnsure(),meta=MOM_META[id]||MOM_META.wiedersehen;
  M.lastY=p.age;M.seen[id]=(M.seen[id]||0)+1;
  p.evSeen=p.evSeen||{};p.evSeen[e.t]=(p.evSeen[e.t]||0)+1;
  const text=typeof e.x==='function'?e.x():e.x;
  const d=document.getElementById('dlg'),m=document.getElementById('modal');
  d.className='dlg momente mitbuehne';
  d.innerHTML='<div class="momtop"><span class="momkicker">✨ Kleiner Moment · mit '+p.age+' · '+esc(meta.ort)+'</span>'+
    '<button class="momskip" data-momskip="1" aria-label="Szene überspringen">Überspringen ✕</button></div>'+
    (typeof buehneHead==='function'?buehneHead(meta.scene):'')+
    '<h2>'+esc(e.t)+'</h2><p>'+esc(text).replace(/\n/g,'<br>')+'</p>'+
    '<div class="ch">'+e.o.map((o,i)=>'<button class="btn" data-o="'+i+'">'+esc(o[0])+'</button>').join('')+'</div>'+
    '<p class="note momnote">Dieselbe Entscheidung wie immer — nur größer erzählt. Überspringen kostet nichts.</p>';
  m.classList.add('on');d.scrollTop=0;
  d.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
    m.classList.remove('on');d.className='dlg';momResolve(e,+b.dataset.o,false)});
  const sk=d.querySelector('[data-momskip]');
  if(sk)sk.onclick=()=>{M.skipY=p.age;m.classList.remove('on');d.className='dlg';
    momResolve(e,meta.def,true)};
  const first=d.querySelector('[data-o]');if(first)first.focus();
  save()}
/* Szene ersetzt die Dialog-Darstellung, kommt nie obendrauf. */
{const _se=showEvent0;showEvent0=function(e){
  try{const id=momClassify(e);
    if(id&&momCan(id)){momShow(e,id);return}
    if(id&&momFreq()!=='aus'&&e.o&&e.o.length){
      /* Normaler Dialog: beim Beantworten als gesehen markieren,
         sonst kommt derselbe Moment später als Szene wieder. */
      const M=momEnsure();
      e=Object.assign({},e,{o:e.o.map(o=>[o[0],function(){M.seen[id]=(M.seen[id]||0)+1;return o[1].apply(this,arguments)}])})}}catch(err){errLog(err,'momente')}
  return _se(e)}}
/* Eigene einmalige Trigger über die vorhandene Warteschlange p.q */
QEV.mom_job=()=>{const M=momEnsure();
  if(!p.job||M.seen.job||p.age<16)return null;
  const mama=!p.parentsGone;
  return Object.assign(E('Dein Name steht an der Tür',
    'Erster Tag als '+p.job.t+'. Dein Name steht schon am Türschild, als wäre es selbstverständlich.'+
    (mama?' In deiner Tasche: Brote von Mama, mit Zettel. „Du schaffst das.“':' Du atmest einmal tief durch, bevor du reingehst.'),
    ()=>!!p.job&&!p.prison,[
    [mama?'Mama anrufen':'Jemandem schreiben',()=>{
      if(mama){try{bzRel('mama',6);bzRemember('mama','Du hast am ersten Arbeitstag angerufen',2)}catch(e){}
        msg('mama','Hab die Brote gefunden. Danke, Mama. ❤️',true);
        return 'Mama lacht am Telefon: „Ich wusste, du rufst an.“ Der Tag fühlt sich gleich leichter an.'}
      add('gl',4);return 'Eine Nachricht, ein Herz zurück. Du gehst rein.'}],
    ['Kolleg/innen einladen',()=>{add('gl',6);
      return 'Kaffee für alle am ersten Tag. Am Mittag kennt dich schon das halbe Team.'}],
    ['Still reingehen und anfangen',()=>{add('gl',3);
      if(p.job)p.job.perf=clamp((p.job.perf||50)+3,0,100);
      return 'Kein großes Tamtam. Du fängst einfach an — und es läuft.'}]]),{mom:'job'})};
QEV.mom_kind=()=>{const M=momEnsure();const k=(p.kids||[])[0];
  if(!k||M.seen.kind)return null;
  return Object.assign(E(k.n+' ist da',
    '4:12 Uhr. '+(p.partner?p.partner.name+' flüstert: „'+(k.g==='w'?'Sie':'Er')+' hat deine Nase.“ ':'')+
    'Ein ganz neuer Mensch, und du bist ab jetzt jemandes Zuhause.',
    ()=>true,[
    ['Dableiben und staunen',()=>{add('gl',10);
      try{bzRemember('kid0','Die Nacht, in der du geboren wurdest — ich war da',3)}catch(e){}
      return 'Du hältst '+k.n+' im Arm, bis die Sonne aufgeht. Nichts wird je wieder wie vorher — zum Glück.'}],
    ['Foto nur für euch',()=>{add('gl',8);
      return 'Ein Foto, nur für euch. Nicht fürs Internet, nicht für Klick — für später, wenn '+k.n+' groß ist.'}],
    [!p.parentsGone?'Mama anrufen: „Du bist Oma.“':'Freund/in anrufen',()=>{
      if(!p.parentsGone){try{bzRel('mama',8)}catch(e){}
        msg('mama','Mama … du bist Oma. '+k.n+' ist da. ❤️',true);
        return 'Am anderen Ende: erst Stille, dann Freudentränen. „Ich komme morgen. Mit Kuchen.“'}
      add('gl',6);return 'Dein bester Freund jubelt ins Telefon, als wäre es sein eigenes Kind.'}]]),{mom:'kind'})};
QEV.mom_abschied=()=>{const M=momEnsure();
  if(!p.parentsGone||M.seen.abschied)return null;
  return Object.assign(E('Abschied von Mama und Papa',
    'Das Haus ist still. Ihre Tassen stehen noch im Schrank, der Garten riecht wie früher. '+
    'Manche Abschiede sind laut — dieser ist leise und groß.',
    ()=>true,[
    ['Bleiben und erinnern',()=>{add('gl',-4);
      try{bzRemember('mama','Ich war da und habe mich verabschiedet',3);
          bzRemember('papa','Ich war da und habe mich verabschiedet',3)}catch(e){}
      return 'Du sitzt noch lange da. Es tut weh — und es ist richtig so. Ihr Chat bleibt lesbar, für immer.'}],
    ['Freund/in anrufen',()=>{add('gl',-2);
      try{bzRel('freund',6)}catch(e){}
      return 'Dein bester Freund kommt vorbei, ohne viele Worte. Manche Menschen muss man nicht rufen — sie sind einfach da.'}],
    ['Ein Foto mitnehmen',()=>{add('gl',-3);
      return 'Das Foto vom letzten Sommerurlaub. Es bekommt einen festen Platz bei dir zuhause.'}]]),{mom:'abschied'})};
function momYear(){if(!p||!p.alive||p.prison||momFreq()==='aus')return;
  const M=momEnsure();if(!M)return;
  const q=id=>{if(!p.q.some(x=>x.id===id))p.q.push({id})};
  // Einmalige Momente nur einreihen, wenn sie auch als Szene laufen dürfen —
  // sonst bliebe der Standard-Log/Dialog wie heute (kein Extra-Modal).
  if(p.job&&!M.seen.job&&p.age>=16&&momCan('job'))q('mom_job');
  else if((p.kids||[]).length&&!M.seen.kind&&momCan('kind'))q('mom_kind');
  else if(p.parentsGone&&!M.seen.abschied&&momCan('abschied'))q('mom_abschied')}
HOOK.on('year',()=>{try{momYear()}catch(e){errLog(e,'momente-year')}},69,'momente');
/* Einstellung: nur Anzeige (O), kein Spielwert — wie Tutorial an/aus. */
{const _cc=cfgCard;cfgCard=function(){const f=momFreq();
  const chip=(v,l)=>'<button class="sch" data-a="momfreq" data-g="'+v+'" aria-pressed="'+(f===v)+'"><b>'+l+'</b></button>';
  return _cc()+'<section class="card sc"><h2 class="h">Kleine Momente</h2>'+
    '<div class="sl">Seltene Augenblicke als kurze Szene — höchstens eine pro Jahr, immer überspringbar, ohne Nachteil</div>'+
    '<div class="schips">'+chip('selten','Selten')+chip('oefter','Öfter')+chip('aus','Aus')+'</div>'+
    '<p class="note">Nur Anzeige: Die Entscheidungen und ihre Folgen bleiben exakt dieselben.</p></section>'}}
HOOK.on('act',(id,arg)=>{if(id!=='momfreq')return undefined;
  if(!['selten','oefter','aus'].includes(arg))return 1;
  O.momFreq=arg;saveO();render();return 1},35,'momente');
try{if(typeof window!=='undefined')window.__momente={can:momCan,classify:momClassify,freq:momFreq}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks. */
/* Gesamt-Block wird am Ende von 55_optimierung.js geschlossen. */
