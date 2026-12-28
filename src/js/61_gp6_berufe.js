/* ================= Großes Paket Scheibe 6: Berufe vertiefen ================
   Berufskarte in der Jobs-App: Arbeitsplatz-Ziel aus Rang/Leistung/
   Dienstjahren (nur Anzeige und Orientierung — ausdrücklich KEIN
   Leistungslohn, kein Gehalt wird angefasst), Kollegen-/Mentor-/Rivale-
   Chat (vorhandene Kontakte chef/rival + Mentor-Erinnerung) und ein
   Beförderungs-Moment als kleine Szene über die vorhandene Warteschlange.
   Der Moment respektiert „max. 1 Szene/Jahr" der Kleinen Momente: Lief
   dieses Jahr schon eine, gibt es nur Log + Chat statt zweiter Szene.
   Caps: je 1 Chat pro Person und Jahr, 1 Moment pro Jahr.
   Zustand additiv in p.gp6, alte Saves laden. */
function gp6Ensure(){if(!p)return null;
  if(!p.gp6||typeof p.gp6!=='object')p.gp6={};
  const S=p.gp6;
  if(!S.chatY||typeof S.chatY!=='object')S.chatY={};
  if(S.promoY==null)S.promoY=-99;
  return S}
function gp6Colleague(){const S=gp6Ensure();if(!S)return 'Kollege/in';
  if(!S.kollege){const h=Math.abs((p.seed||7)*41+13);
    const first=(h%2?FN:MN)[h%(h%2?FN:MN).length];
    S.kollege=first+' '+(typeof LN!=='undefined'?LN[Math.floor(h/8)%LN.length]:'Sommer')}
  return S.kollege}
function gp6Goal(){const j=p.job;if(!j)return null;
  const rk=j.rank||1,perf=j.perf==null?50:j.perf;
  if(j.id==='influ')return 'Arbeitsplatz-Ziel: Community pflegen — Reichweite wächst über Klick, nicht über Druck.';
  if(rk>=4)return 'Arbeitsplatz-Ziel: Ganz oben angekommen. Jetzt zählt: Wissen weitergeben und gesund bleiben.';
  if(perf>=70)return 'Arbeitsplatz-Ziel: Beförderung in Reichweite (Rang '+rk+' von 4, Leistung '+perf+' %). Gute Arbeit wird gesehen.';
  if(perf<40)return 'Arbeitsplatz-Ziel: Leistung stabilisieren (aktuell '+perf+' %). Ein Gespräch mit Mentor/in oder Kolleg/innen hilft.';
  return 'Arbeitsplatz-Ziel: Rang '+(rk+1)+' von 4 erreichen — Leistung über 70 % bringt die Beförderung näher (aktuell '+perf+' %).'}
function gp6Chat(who){const S=gp6Ensure();if(!S)return{ok:false};
  if(!p.job)return{ok:false,txt:'Dafür brauchst du einen Job.'};
  if(S.chatY[who]===p.age)return{ok:false,txt:'Dieses Jahr habt ihr schon ausführlich gesprochen.'};
  const kol=gp6Colleague();
  const mentor=(p.bz&&p.bz.mentor)||'Dein/e Mentor/in';
  const rival=p.rival?p.rival.n:'Dein/e Rivale/Rivalin';
  let txt='',chat=false;
  if(who==='kollege'){
    txt=kol+' (Kolleg/in) in der Pause: „Ohne dich wäre der Laden halb so gut. Kaffee geht auf mich.“';
    if(typeof contacts==='function'&&contacts().some(c=>c.id==='chef')){
      msg('chef','[Team] '+kol+': Kaffee geht auf mich — danke für deine Hilfe diese Woche!');chat=true}
    add('gl',3)}
  else if(who==='mentor'){
    txt=mentor+' (Mentor/in): „Ich sehe, wie du wächst. Bleib ehrlich, bleib neugierig — der Rest kommt.“';
    try{bzRemember('mentor','Ein Gespräch über deinen Berufsweg — Ermutigung zur richtigen Zeit',1)}catch(e){errLog(e,'gp6-mentor-mem')}
    add('gl',3);if(p.job)p.job.perf=clamp((p.job.perf||50)+2,0,100)}
  else if(who==='rivale'){
    if(!p.rival)return{ok:false,txt:'Gerade gibt es keine/n Rivalin/Rivalen.'};
    txt=rival+': „Du machst dich. Aber den nächsten Schritt mache ich.“ — Ansporn, kein Hass.';
    if(typeof contacts==='function'&&contacts().some(c=>c.id==='rival')){
      msg('rival','Nicht schlecht, dein Weg als '+p.job.t+'. Mal sehen, wer von uns weiter kommt.');chat=true}
    try{bzRemember('rival','Ein ehrliches Gespräch über eure Berufe — Respekt statt nur Rivalität',1)}catch(e){errLog(e,'gp6-rival-mem')}
    add('gl',2)}
  else return{ok:false};
  S.chatY[who]=p.age;save();
  dialog('💼 Beruf',txt,[['Weiter',null]]);render();
  return{ok:true,txt,chat}}
/* Beförderung erkennen (Rang steigt) → Moment, max. 1 Szene/Jahr. */
function gp6CheckPromo(){const S=gp6Ensure();if(!S||!p.job)return null;
  const rk=p.job.rank||1,key=p.job.id;
  if(S.lastJob!==key){S.lastJob=key;S.lastRank=rk;return null}
  if(rk<=(S.lastRank||1)){S.lastRank=rk;return null}
  S.lastRank=rk;
  if(S.promoY===p.age)return null;
  S.promoY=p.age;
  const momUsed=p.mom&&p.mom.lastY===p.age;
  if(momUsed||p.prison){
    log('Beförderung als '+p.job.t+' (Rang '+rk+' von 4) — leise gefeiert, die Szene des Jahres war schon vergeben.');
    if(typeof contacts==='function'&&contacts().some(c=>c.id==='chef'))
      msg('chef','Glückwunsch zur Beförderung! Rang '+rk+' — verdient.');
    save();return{ok:true,scene:false}}
  if(!p.q.some(q=>q.id==='gp6_promo'))p.q.push({id:'gp6_promo',d:{rank:rk}});
  save();return{ok:true,scene:true}}
QEV.gp6_promo=d=>{if(!p.job)return null;const rk=(d&&d.rank)||p.job.rank||1;
  const kol=gp6Colleague();
  return E('Beförderung: Rang '+rk+' von 4',
    'Dein Name steht jetzt eine Zeile höher an der Tür. Als '+p.job.t+' hast du dich hochgearbeitet — '+
    kol+' klopft dir auf die Schulter: „Verdient. Wirklich.“',
    ()=>!!p.job&&!p.prison,[
    ['Mit den Kolleg/innen feiern',()=>{add('gl',7);
      if(typeof contacts==='function'&&contacts().some(c=>c.id==='chef'))
        msg('chef','[Team] '+kol+': Auf die Beförderung! Erste Runde geht auf mich. 🎉');
      return 'Kaffee, Kuchen, ehrliche Glückwünsche. So fühlt sich Ankommen an.'}],
    [!p.parentsGone?'Mama anrufen':'Jemandem schreiben',()=>{add('gl',6);
      if(!p.parentsGone){try{bzRel('mama',5);bzRemember('mama','Du hast wegen der Beförderung angerufen',2)}catch(e){}
        msg('mama','Mama, ich wurde befördert! Rang '+rk+'. ❤️',true);
        return 'Mama ist so stolz, dass sie es gleich der Nachbarin erzählt.'}
      return 'Eine Nachricht, ein Herz zurück. Geteilte Freude zählt doppelt.'}],
    ['Still genießen und weiter',()=>{add('gl',4);
      return 'Kein großes Tamtam. Du schaust kurz aufs neue Türschild — und lächelst.'}]])};
HOOK.on('year',()=>{try{gp6CheckPromo()}catch(e){errLog(e,'gp6-year')}},73,'gp6-berufe');
function gp6Card(){if(!p||!p.alive||!p.job||p.prison)return '';
  const S=gp6Ensure(),j=p.job,rk=j.rank||1,kol=gp6Colleague();
  const mentor=(p.bz&&p.bz.mentor)||null;
  let h=row('💼 '+esc(j.t),'Rang '+rk+' von 4 · seit '+(j.yrs||0)+' Jahr(en) · Leistung '+(j.perf==null?50:j.perf)+' %',
    '<span class="num">'+eur(j.pay)+'</span>');
  h+='<p class="note">'+esc(gp6Goal())+'</p>';
  h+='<p class="note">Kolleg/in: '+esc(kol)+(mentor?' · Mentor/in: '+esc(mentor):'')+
    (p.rival?' · Rivale/Rivalin: '+esc(p.rival.n):'')+
    '. Gehalt bleibt, wie es ist — hier geht es um Leute und Ziele, nicht um Leistungslohn.</p>';
  h+='<div class="btns">'+
    btn('gp6_chat','kollege',S.chatY.kollege===p.age?'Kolleg/in ✓':'Mit Kolleg/in reden','o',S.chatY.kollege===p.age)+
    (mentor?btn('gp6_chat','mentor',S.chatY.mentor===p.age?'Mentor/in ✓':'Mentor/in fragen','g',S.chatY.mentor===p.age):'')+
    (p.rival?btn('gp6_chat','rivale',S.chatY.rivale===p.age?'Rivale ✓':'Mit Rivale/Rivalin reden','g',S.chatY.rivale===p.age):'')+
    '</div>';
  return card('💼 Dein Beruf & deine Leute',h)}
HOOK.on('act',(id,arg)=>{if(id!=='gp6_chat')return undefined;
  try{const r=gp6Chat(arg);if(r&&!r.ok&&r.txt)toast(r.txt)}catch(e){errLog(e,'gp6-act')}
  return 1},25,'gp6-berufe');
HOOK.on('view:app',(h,id)=>{if(id!=='jobs')return undefined;
  try{const c=gp6Card();if(!c)return undefined;
    const i=h.indexOf('<section');return i>=0?h.slice(0,i)+c+h.slice(i):c+h}catch(e){errLog(e,'gp6-view');return undefined}},44,'gp6-berufe');
try{if(typeof window!=='undefined')window.__gp6={goal:gp6Goal,chat:gp6Chat,checkPromo:gp6CheckPromo,card:gp6Card,ensure:gp6Ensure,colleague:gp6Colleague}}catch(e){errLog(e)}
