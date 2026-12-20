/* ================= Stadt, die auf dich reagiert =================
   Die Stadt bekommt ein Gedächtnis an den Spieler — wie die Menschen seit v7.3,
   nur größer: Stadtzeitung mit Schlagzeilen über dich (Archiv, gedeckelt),
   Ansehen mit Titel, Bürgermeister/in mit eigener Beziehung und Ehrungen
   (Ehrenbürgerschaft, Straße mit deinem Namen, Schlüssel der Stadt — kriminell
   stattdessen Fahndungsplakat und Polizeikontrollen), Viertel mit Stimmung
   gegenüber dir (dankbar, ängstlich, sauer) und sichtbare Spuren in der Stadt.
   Baut auf Vorhandenem auf: Stadtanzeiger/Lokalnachrichten (p.news), Bekanntheit
   (p.fame), Ruf (p.ruf), Vermächtnis, Unterwelt, Beziehungen, Saisonfeste, Klick.
   Zustand additiv in p.cityR, alte Saves laden unverändert. */
const SR_MAXHEAD=24;
const SR_HONORS=[
 {id:'ehren',n:'Ehrenbürgerschaft',ico:'🎖️',need:45,pts:60,
  d:'Der Rat hat abgestimmt: Du wirst Ehrenbürger/in der Stadt. Urkunde, Festakt, dein Name im Rathaus.'},
 {id:'strasse',n:'Straße mit deinem Namen',ico:'🪧',need:60,pts:90,
  d:'Eine Straße trägt ab heute deinen Namen. Das Schild wird feierlich enthüllt — die Anwohner klatschen.'},
 {id:'schluessel',n:'Schlüssel der Stadt',ico:'🗝️',need:75,pts:120,
  d:'Die höchste Ehre der Stadt: ein goldener Schlüssel, so groß wie ein Unterarm. Die Zeitung titelt über die ganze Seite.'}];
function srEnsure(){if(!p)return null;
  if(!p.cityR||typeof p.cityR!=='object')p.cityR={};
  const S=p.cityR,d={head:[],honors:{},mood:{},mayorRel:50,mayorSeen:null,seenProj:{},
    seenFound:false,seenPrison:false,seenWanted:0,lastY:-1,honorY:-1,posterY:-1,eventY:-1,unread:0};
  for(const k in d)if(S[k]==null)S[k]=(typeof d[k]==='object'&&d[k])?(Array.isArray(d[k])?[]:{}):d[k];
  if(!Array.isArray(S.head))S.head=[];
  if(!S.honors||typeof S.honors!=='object')S.honors={};
  if(!S.mood||typeof S.mood!=='object')S.mood={};
  if(!S.seenProj||typeof S.seenProj!=='object')S.seenProj={};
  return S}
const srName=()=>p.first+' '+p.last;
const srCity=()=>cityName(p.seed);
const srCalYear=()=>{try{return yearNow()}catch(e){return 1990+p.age}};
/* Deterministische Chance ohne RNG-Verbrauch (wie bzChance): Seed-Ströme bleiben stabil */
function srChance(salt,prob){const h=Math.abs(Math.sin((p.seed||7)*12.9898+p.age*78.233+salt*37.719)*43758.5453);
  return (h-Math.floor(h))<prob}
/* ---------- Ansehen: gespeist aus Ruf, Bekanntheit, Vermächtnis, Klick, Beziehungen, Kriminalität ---------- */
function srParts(){const P=[];if(!p)return P;
  const ruf=p.ruf||0;if(ruf)P.push(['Ruf in der Stadt',Math.round(ruf*.35)]);
  const fame=p.fame||0;if(fame>=15)P.push(['Bekanntheit',Math.round(fame*(ruf<0?-.15:.2))]);
  try{const leg=typeof vmLegacy==='function'?vmLegacy():null;
    if(leg&&leg.pts)P.push(['Vermächtnis',Math.min(30,Math.round(leg.pts/18))])}catch(e){errLog(e)}
  const L=p.leg;
  if(L&&L.found)P.push(['Deine Stiftung',Math.min(12,4+Math.round((L.given||0)/250000))]);
  const fol=p.sm?(p.sm.fol||0):0;
  if(fol>=10000)P.push(['Klick-Reichweite',Math.min(12,Math.round(Math.log10(fol)*3-9))]);
  try{if(typeof bzPeople==='function'&&p.bz){const L2=bzPeople();
    if(L2.length){const avg=L2.reduce((s,x)=>s+bzTrust(x.id),0)/L2.length;
      P.push(['Menschen, die dich kennen',Math.round((avg-50)*.2)])}}}catch(e){errLog(e)}
  const c=p.crime;
  if(c&&c.in&&!c.clean)P.push(['Unterwelt',-Math.min(35,Math.round((c.rep||0)/6)+(c.terr||[]).length*4)]);
  if((p.wanted||0)>0)P.push(['Fahndung',-(p.wanted*6)]);
  if(p.prison)P.push(['Gefängnis',-12]);
  if(p.pol&&p.pol.lvl>=2)P.push(['Dein Amt',10]);
  const S=p.cityR;
  if(S&&S.honors){const n=Object.keys(S.honors).length;if(n)P.push(['Ehrungen der Stadt',n*5])}
  return P.filter(x=>x[1]!==0).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))}
function srAnsehen(){if(!p)return 0;
  return clamp(Math.round(srParts().reduce((s,x)=>s+x[1],0)),-100,100)}
function srTitle(){const a=srAnsehen(),c=p.crime;
  if(c&&c.in&&!c.clean&&(c.rep||0)>=90)return'Der Schatten vom Hafen';
  if(a>=70)return'Stadtlegende';
  if(a>=50)return'Wohltäter/in der Stadt';
  if(a>=30)return'Bekanntes Gesicht';
  if(a>=15)return'Im Viertel bekannt';
  if(a<=-45)return'Berüchtigt in der ganzen Stadt';
  if(a<=-25)return'Man tuschelt über dich';
  return p.age<14?'Ein Kind der Stadt':'Einer von vielen'}
/* ---------- Bürgermeister/in: vorhandene Wahl (cityS.mayor) + eigene Beziehung ---------- */
function srMayor(){const s=cityS();
  if(!s.mayor||!s.mayor.n){const h=Math.abs((p.seed||7)*53+11);
    const first=(h%2?FN:MN)[h%(h%2?FN:MN).length];
    s.mayor={n:first+' '+(typeof LN!=='undefined'?LN[Math.floor(h/8)%LN.length]:'Sommer'),y:p.age,me:0}}
  const S=srEnsure();
  if(S.mayorSeen!==s.mayor.n){S.mayorSeen=s.mayor.n;
    if(!s.mayor.me)S.mayorRel=clamp(50+Math.round(srAnsehen()*.3),5,95)}
  return s.mayor}
const srIsMayor=()=>{const m=p.cityS&&p.cityS.mayor;return !!(m&&m.me)};
/* ---------- Stadtzeitung: Schlagzeilen über dich, Archiv gedeckelt ---------- */
function srHeadline(t,x,kind){if(!p||!t)return null;const S=srEnsure();if(!S)return null;
  if(S.head.length&&S.head[0].t===t&&S.head[0].a===p.age)return S.head[0];
  const h={a:p.age,y:srCalYear(),t,x:x||'',k:kind||'stadt'};
  S.head.unshift(h);if(S.head.length>SR_MAXHEAD)S.head.length=SR_MAXHEAD;
  S.unread=(S.unread||0)+1;
  // Auch in die vorhandenen Nachrichten (Stadtanzeiger), ohne Doppel-System
  try{news(t,'lokal',x||'');if(p.news[0]){p.news[0].r=kind==='polizei'?'polizei':kind==='ehre'?'politik':'leute';p.news[0].me=1}}catch(e){errLog(e)}
  return h}
function srShortNotes(){const L=[],c=srCity(),s=p.cityS||{};
  if(s.mayor)L.push('Bürgermeister/in: '+s.mayor.n);
  const fest=s.fest===p.age;
  L.push(fest?'Stadtfest am Wochenende':'Hafenfest in Planung');
  if((p.wanted||0)>=3)L.push('Polizei warnt vor Einbrecherbande');
  else if(p.leg&&p.leg.proj&&p.leg.proj.stadion&&p.leg.proj.stadion.state==='fertig')L.push('Club-Saison: Fans feiern die Kurve');
  else L.push('Rat diskutiert neue Radwege');
  return L.slice(0,3)}
/* Momente, die Schlagzeilen erzeugen — aus Aktionen und Zustandswechseln */
HOOK.on('acted',(id,arg)=>{if(!p||!p.alive)return;try{srEnsure();
  if(id==='vm_proj'){const x=typeof vmProj==='function'?vmProj(arg):null;
    if(x)srHeadline(srName()+' baut: '+x.n,'Kräne über '+srCity()+': Das Großprojekt soll die Stadt verändern.','stadt')}
  else if(id==='vm_found_new')srHeadline(srName()+' gründet eine Stiftung','„Das Geld soll arbeiten, wo es fehlt“, sagt '+p.first+' '+p.last+' bei der Gründung.','ehre');
  else if(id==='vm_buy'&&(arg==='yacht'||arg==='jet'||arg==='insel')){
    const x=typeof vmLife==='function'?vmLife(arg):null;
    if(x)srHeadline(srName()+' gönnt sich: '+x.n,'Die Stadt schaut hin — zwischen Bewunderung und Neid.','leute')}
  else if(id==='uw_terr'){const i=+arg;
    if(DIST[i])srHeadline('Angst im Viertel '+DIST[i][0],'Ladenbesitzer berichten von Schutzgeld-Forderungen. Die Polizei ermittelt.','polizei')}
  else if(id==='uw_exit')srHeadline(srName()+' steigt aus der Unterwelt aus','Nach Jahren im Schatten: ein neuer Anfang, sagt das Umfeld.','leute');
}catch(e){errLog(e,'stadt-acted')}},58,'stadt-reagiert');
/* ---------- Viertel-Stimmung gegenüber dir ---------- */
function srMoodTarget(i){let t=0;const c=p.crime,L=p.leg;
  if(c&&c.in&&!c.clean&&(c.terr||[]).includes(i))t-=70;              // Bande kontrolliert: ängstlich
  if(L&&L.proj){const v=L.proj.viertel;
    if(v&&v.state==='fertig'&&v.dist===i)t+=65;                      // saniert: dankbar
    if(L.proj.stadion&&L.proj.stadion.state==='fertig'&&i===0)t-=25; // Stadion-Lärm in der Altstadt
    if(L.proj.klinik&&L.proj.klinik.state==='fertig'&&i===0)t+=20;
    if(L.proj.theater&&L.proj.theater.state==='fertig'&&i===0)t+=15}
  if(L&&L.found&&L.found.focus==='stadt')t+=12;
  if((p.wanted||0)>=3&&i===4)t-=20;                                  // Fahndung drückt im Hafen
  t+=Math.round(srAnsehen()*.15);
  return clamp(t,-100,100)}
function srMood(i){const S=srEnsure();return S&&S.mood[i]!=null?S.mood[i]:0}
function srMoodTxt(v){return v>=50?'dankbar':v>=20?'wohlgesinnt':v<=-50?'ängstlich':v<=-20?'sauer':'neutral'}
function srFavDist(){let best=0,bv=-1e9;
  DIST.forEach((d,i)=>{const v=srMood(i)+(p.cityS&&p.cityS.dw?(p.cityS.dw[i]||0)*30:0);
    if(v>bv){bv=v;best=i}});
  return DIST[best][0]}
/* ---------- Jahreswechsel: Zeitung, Ehrungen, Viertel, Türen öffnen/schließen ---------- */
function srYear(){if(!p||!p.alive)return;const S=srEnsure();if(!S||S.lastY===p.age)return;S.lastY=p.age;
  const a=srAnsehen(),mayor=srMayor();
  // Bürgermeister-Beziehung driftet mit deinem Ansehen
  if(!srIsMayor())S.mayorRel=clamp(Math.round(S.mayorRel+((50+a*.4)-S.mayorRel)*.25),0,100);
  // Großprojekte fertig geworden?
  const L=p.leg;
  if(L&&L.proj)VM_PROJ.forEach(x=>{const st=L.proj[x.id];
    if(st&&st.state==='fertig'&&!S.seenProj[x.id]){S.seenProj[x.id]=p.age;
      srHeadline(srName()+' eröffnet: '+x.n,'Hunderte kamen zur Eröffnung. „Ohne '+p.first+' gäbe es das nicht“, sagte '+(srIsMayor()?'der Stadtrat':mayor.n)+'.','ehre')}});
  // Stiftung wirkt sichtbar
  if(L&&L.found&&!S.seenFound){S.seenFound=true;
    srHeadline('Stiftung '+p.last+' hilft der Stadt','Erste Ausschüttung: Das Geld kommt an, wo es gebraucht wird.','ehre')}
  // Kriminalität: Fahndung und Gefängnis in der Zeitung
  const w=p.wanted||0;
  if(w>=4&&S.seenWanted<4)srHeadline('Fahndungsplakat: '+srName()+' gesucht','Die Polizei hängt Plakate in der ganzen Stadt auf und bittet um Hinweise.','polizei');
  S.seenWanted=w;
  if(p.prison&&!S.seenPrison){S.seenPrison=true;
    srHeadline(srName()+' muss ins Gefängnis','Viele in '+srCity()+' sind schockiert. Andere sagen: „War nur eine Frage der Zeit.“','polizei')}
  if(!p.prison)S.seenPrison=false;
  // Viertel-Stimmung bewegt sich auf ihr Ziel zu
  DIST.forEach((d,i)=>{const cur=srMood(i),tgt=srMoodTarget(i);
    S.mood[i]=clamp(Math.round(cur+(tgt-cur)*.4),-100,100)});
  if(p.age<14)return; // Kinder: Zeitung ja, Ansehen/Ehrungen noch nicht
  // Ehrungen ab Schwellen (eine pro Jahr, nicht kriminell gesucht)
  const criminal=p.crime&&p.crime.in&&!p.crime.clean;
  if(!criminal&&w<3&&p.age-S.honorY>=2&&!p.q.some(q=>q.id==='sr_honor')){
    const next=SR_HONORS.find(h=>!S.honors[h.id]&&a>=h.need);
    if(next){S.honorY=p.age;p.q.push({id:'sr_honor',d:{id:next.id}});return}}
  // Fahndungsplakat / Polizeikontrollen statt Ehrung
  if((w>=4||(criminal&&(p.crime.rep||0)>=90&&w>=2))&&p.age-S.posterY>=3&&!p.prison){
    S.posterY=p.age;p.q.push({id:'sr_poster'});return}
  // Viertel reagiert: Fest, Dankesbrief oder Protest
  if(p.age-S.eventY>=3){
    const moods=DIST.map((d,i)=>({i,v:srMood(i)})).sort((x,y)=>y.v-x.v);
    const best=moods[0],worst=moods[moods.length-1];
    if(best.v>=50&&srChance(71,.5)){S.eventY=p.age;p.q.push({id:'sr_fest',d:{i:best.i}});return}
    if(worst.v<=-50&&srChance(73,.5)){S.eventY=p.age;p.q.push({id:'sr_protest',d:{i:worst.i}});return}}
  // Ansehen öffnet Türen / Misstrauen schließt sie
  if(p.age-S.eventY>=6&&!p.prison){
    if(a>=30&&srChance(79,.25)){S.eventY=p.age;p.q.push({id:'sr_invite'});return}
    if(a<=-35&&srChance(83,.12)){S.eventY=p.age;p.q.push({id:'sr_control'});return}}
  // Jahresausgabe: die Stadt zieht Bilanz über dich
  if(p.age>=18&&a>=15&&srChance(89,.35))
    srHeadline(srName()+': '+srTitle()+' von '+srCity(),
      'Jahresrückblick: Was '+p.first+' '+p.last+' für die Stadt getan hat — und was die Stadt davon hält.','leute');
}
HOOK.on('year',()=>{try{srYear()}catch(e){errLog(e,'stadt-year')}},66,'stadt-reagiert');
HOOK.on('prerender',()=>{try{if(p)srEnsure()}catch(e){errLog(e,'stadt-ensure')}},66,'stadt-reagiert');
/* ---------- Ereignisse ---------- */
QEV.sr_honor=d=>{const h=SR_HONORS.find(x=>x.id===(d&&d.id));if(!h)return null;
  const S=srEnsure();if(S.honors[h.id])return null;const mayor=srMayor();
  return E(h.ico+' Ehrung: '+h.n,(srIsMayor()?'Der Stadtrat':mayor.n)+' lädt ins Rathaus. '+h.d,()=>true,[
    ['Ehrung annehmen und Rede halten',()=>{S.honors[h.id]=p.age;addRuf(6);add('gl',8);S.mayorRel=clamp(S.mayorRel+8,0,100);
      srHeadline(srName()+' erhält: '+h.n,'Festakt im Rathaus. Die Stadt feiert '+(p.g==='w'?'ihre':'ihren')+' '+srTitle()+'.','ehre');
      if(typeof bzRemember==='function'&&p.friend)bzRemember('freund','Dein Name steht jetzt '+(h.id==='strasse'?'an einer Straße':'im Rathaus')+' der Stadt',2,'„Ich kenne dich noch von früher!“');
      return 'Applaus, Blumen, ein Foto für die Zeitung. '+h.n+' gehört jetzt zu deiner Geschichte.'}],
    ['Bescheiden ablehnen',()=>{S.honors[h.id]=p.age;addRuf(3);add('gl',4);
      srHeadline(srName()+' lehnt Ehrung bescheiden ab','„Die Stadt hat mir mehr gegeben als ich ihr“, sagt '+p.first+' '+p.last+'.','ehre');
      return 'Die Zeitung lobt deine Bescheidenheit. Die Ehrung gilt trotzdem — nur ohne Festakt.'}]])};
QEV.sr_poster=()=>{const S=srEnsure();
  return E('🚨 Fahndungsplakat mit deinem Gesicht','An jeder Litfaßsäule: dein Foto, darunter „Hinweise an die Polizei“. Die Pressekonferenz der Polizei läuft live im Stadtanzeiger.',()=>!p.prison,[
    ['Füße stillhalten und abtauchen',()=>{p.wanted=Math.max(0,(p.wanted||0)-1);
      if(p.crime)p.crime.quiet=(p.crime.quiet||0)+1;
      return 'Du verschwindest für eine Weile von der Bildfläche. Die Fahndung sinkt, die Plakate vergilben.'}],
    ['Anwalt schickt Unterlassung',()=>{const c=px$(8000);if(p.money<c)return 'Der Anwalt will '+eur(c)+'. Die hast du gerade nicht.';
      p.money-=c;addRuf(-2);return 'Die Plakate verschwinden aus rechtlichen Gründen. Die Stadt tuschelt trotzdem.'}],
    ['Ignorieren und weiter machen',()=>{p.wanted=Math.min(5,(p.wanted||0)+1);add('gl',-4);
      srHeadline('Polizei erhöht Druck auf '+srName(),'Kontrollen in der ganzen Stadt. „Wir kriegen ihn/sie“, sagt der Polizeichef.','polizei');
      return 'Kontrollen an jeder Ecke. Die Fahndung steigt.'}]])};
QEV.sr_fest=d=>{const i=d&&d.i!=null?d.i:0,n=DIST[i]?DIST[i][0]:'deinem Viertel';
  return E('🎉 Straßenfest in '+n,'Die Nachbarschaft von '+n+' feiert — und lädt dich als Ehrengast ein. „Ohne dich sähe es hier anders aus.“',()=>true,[
    ['Mitfeiern und eine Runde ausgeben ('+eur(px$(2000))+')',()=>{p.money-=px$(2000);add('gl',9);addRuf(4);
      const S=srEnsure();S.mood[i]=clamp(srMood(i)+10,-100,100);
      srHeadline('Straßenfest in '+n+': '+srName()+' als Ehrengast','Musik, Lichterketten und ein Toast auf den Gast, dem das Viertel viel verdankt.','leute');
      return 'Bis Mitternacht tanzt die Straße. '+n+' hat dich ins Herz geschlossen.'}],
    ['Kurz vorbeischauen',()=>{add('gl',5);addRuf(2);return 'Händeschütteln, Kuchen, Selfies. Dann heim — mit warmem Gefühl.'}]])};
QEV.sr_protest=d=>{const i=d&&d.i!=null?d.i:0,n=DIST[i]?DIST[i][0]:'einem Viertel';
  const terr=p.crime&&p.crime.in&&(p.crime.terr||[]).includes(i);
  return E('✊ Protest in '+n,terr?'Anwohner von '+n+' demonstrieren gegen Schutzgeld und Angst im Viertel. Dein Name fällt immer wieder.':
    'Anwohner von '+n+' sind sauer: Lärm, Baustellen, Veränderungen. Auf einem Schild steht dein Name.',()=>true,[
    ['Gespräch suchen und zuhören',()=>{const S=srEnsure();S.mood[i]=clamp(srMood(i)+18,-100,100);addRuf(3);add('gl',2);
      srHeadline(srName()+' stellt sich den Anwohnern von '+n,'Hitzige Worte, dann ein Handschlag. Der Protest löst sich friedlich auf.','stadt');
      return 'Es wird laut, dann ehrlich. Am Ende gibt es eine Liste — und du arbeitest sie ab.'}],
    ['Aussitzen',()=>{const S=srEnsure();S.mood[i]=clamp(srMood(i)-10,-100,100);addRuf(-4);add('gl',-3);
      srHeadline('Protest in '+n+' wächst','Die Stadt fragt: Warum schweigt '+srName()+'?','stadt');
      return 'Die Schilder werden mehr. Dein Ruf leidet.'}]])};
QEV.sr_invite=()=>{const mayor=srMayor();
  return E('✉️ Einladung ins Rathaus',(srIsMayor()?'Der Stadtrat':mayor.n)+' lädt dich zum Empfang der Stadt ein — als '+srTitle()+'. Gute Gespräche, gute Kontakte.',()=>!p.prison,[
    ['Hingehen und Kontakte knüpfen',()=>{const S=srEnsure();S.mayorRel=clamp(S.mayorRel+10,0,100);
      addRuf(3);add('gl',5);const bonus=px$(R(2,6)*1000);p.money+=bonus;
      return 'Ein Abend, der sich lohnt: neue Kontakte und ein Auftrag über '+eur(bonus)+'.'}],
    ['Höflich absagen',()=>{add('gl',2);return 'Du bleibst zu Hause. Die Einladung allein war schon eine Ehre.'}]])};
QEV.sr_control=()=>E('🚓 Kontrolle am helllichten Tag','Zwei Polizisten halten dich an: „Ausweis bitte. Sie kennen wir doch.“ Die Leute schauen hin.',()=>!p.prison,[
  ['Ruhig bleiben und kooperieren',()=>{add('gl',-3);
    return 'Nichts gefunden, aber das Getuschel bleibt. So fühlt sich Misstrauen an.'}],
  ['Anwalt anrufen',()=>{const c=px$(3000);if(p.money<c)return 'Der Anwalt kostet '+eur(c)+'. Du bleibst ruhig und wartest.';
    p.money-=c;addRuf(1);return 'Dein Anwalt regelt es am Telefon. Die Polizisten ziehen ab — die Blicke bleiben.'}]]);
/* ---------- Legacy: Ehrungen zählen am Lebensende ---------- */
{const _vl=vmLegacy;vmLegacy=function(){const leg=_vl();try{const S=p&&p.cityR;
  if(S&&S.honors)SR_HONORS.forEach(h=>{if(S.honors[h.id]){leg.pts+=h.pts;leg.rows.push([h.ico+' '+h.n,h.pts])}});
  leg.title=leg.pts>=500?'Vermächtnis für Generationen':leg.pts>=300?'Stadtlegende':leg.pts>=150?'Wohltäter/in der Stadt':leg.pts>=50?'Großzügig':'';
  }catch(e){errLog(e)}return leg}}
/* ---------- App: Stadtzeitung ---------- */
APPS.push(['zeitung','Zeitung',0xB49A5E,'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7M7 17h4"/>','linear-gradient(135deg,#EFE3C8,#B49A5E)']);
APP.zeitung=APPS[APPS.length-1];
{const f=FOLD.find(x=>x[0]==='social');if(f&&!f[3].includes('zeitung'))f[3].push('zeitung')}
{const _av=appVisible;appVisible=function(id){if(id==='zeitung')return p&&p.age>=6&&!(typeof kidMode==='function'&&kidMode()&&p.age<6);return _av(id)}}
{const _bo=badgeOf;badgeOf=function(id){if(id==='zeitung'){const S=p&&p.cityR;return S&&S.unread?'!':0}return _bo(id)}}
function srPaper(){const S=srEnsure();S.unread=0;
  const head=S.head[0],rest=S.head.slice(1);
  const kid=p.age<14;
  let h='<section class="srpaper"><div class="srpmast"><span>'+esc(srCity().toUpperCase())+'ER ANZEIGER</span><span>'+srCalYear()+'</span></div>';
  if(head){
    h+='<div class="srphead">'+esc(head.t)+'</div>'+
      '<div class="srpcols"><div>'+esc(head.x||'Die Stadt spricht darüber.')+'</div>'+
      '<div class="srpnotes"><b>Kurz notiert:</b>'+srShortNotes().map(n=>'<span>• '+esc(n)+'</span>').join('')+'</div></div>'+
      '<div class="srpmeta">Alter '+head.a+' · '+(head.k==='polizei'?'Polizei':head.k==='ehre'?'Stadt & Rat':'Leute')+'</div>'}
  else h+='<div class="srphead">'+(kid?'Heute in deiner Stadt':'Die Stadt wartet auf deine Geschichte')+'</div>'+
    '<div class="srpcols"><div>'+(kid?'Schule, Stadtfest und alles, was in '+esc(srCity())+' los ist. Wenn du etwas Großes erlebst, steht es hier.':
      'Noch keine Schlagzeile über dich. Baue etwas, stifte etwas, werde bekannt — oder berüchtigt. Die Zeitung schaut hin.')+'</div>'+
    '<div class="srpnotes"><b>Kurz notiert:</b>'+srShortNotes().map(n=>'<span>• '+esc(n)+'</span>').join('')+'</div></div>';
  h+='</section>';
  if(rest.length)h+='<section class="card"><h2 class="h">🗞️ Dein Schlagzeilen-Archiv</h2>'+
    rest.map(x=>'<div class="srarch"><small>'+x.y+' · Alter '+x.a+'</small><b>'+esc(x.t)+'</b>'+(x.x?'<span>'+esc(x.x)+'</span>':'')+'</div>').join('')+'</section>';
  return h}
function srAnsehenCard(){if(p.age<14)return '';
  const a=srAnsehen(),S=srEnsure(),mayor=srMayor();
  const builds=typeof ownList==='function'?ownList().filter(o=>o.kind==='legacy').length:0;
  const last=S.head[0];
  let h='<section class="srcity"><div class="srchead"><b>🏙️ '+esc(srCity())+' &amp; du</b><span class="srctitle">'+esc(srTitle())+'</span></div>';
  h+='<div class="srcstats"><div><b>'+a+'</b><small>ANSEHEN</small></div>'+
    '<div><b>'+builds+'</b><small>DEINE BAUTEN</small></div>'+
    '<div><b>'+esc(srFavDist())+'</b><small>LIEBLINGS-VIERTEL</small></div></div>';
  h+='<div class="srcbar"><i style="width:'+clamp((a+100)/2,0,100)+'%"></i></div>';
  const parts=srParts().slice(0,4);
  if(parts.length)h+='<div class="srcparts">'+parts.map(x=>'<span>'+esc(x[0])+' <b class="'+(x[1]>=0?'up':'down')+'">'+(x[1]>=0?'+':'')+x[1]+'</b></span>').join('')+'</div>';
  h+='<div class="srcmayor">'+(srIsMayor()?'🏛️ Du bist Bürgermeister/in dieser Stadt.':
    '🏛️ Bürgermeister/in '+esc(mayor.n)+' · Beziehung '+Math.round(S.mayorRel)+'/100')+'</div>';
  const honors=SR_HONORS.filter(x=>S.honors[x.id]);
  if(honors.length)h+='<div class="srchonors">'+honors.map(x=>'<span>'+x.ico+' '+esc(x.n)+'</span>').join('')+'</div>';
  if(last)h+='<button class="srcnews" data-a="goto" data-g="zeitung">📰 „'+esc(last.t)+'“</button>';
  h+='<div class="srcmood"><b>Wie die Viertel zu dir stehen</b>'+
    DIST.map((d,i)=>{const v=srMood(i);
      return '<div class="srcmrow"><span>'+esc(d[0])+'</span><span class="srcmtrack"><i class="'+(v>=0?'pos':'neg')+'" style="width:'+Math.abs(v)+'%"></i></span><b>'+srMoodTxt(v)+'</b></div>'}).join('')+'</div>';
  h+='</section>';return h}
{const _va=viewApp;viewApp=function(id){
  if(id!=='zeitung')return _va(id);
  const A=APP.zeitung;
  return '<div class="appbar"><button class="back pill" data-a="goto" data-g="home" aria-label="Zurück zum Handy"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Handy</span></button><span class="ic" style="background:'+A[4]+'"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+A[3]+'</svg></span><h2>Zeitung</h2><span class="chip actchip">'+akt(p.act)+'</span></div>'+
    srPaper()+(p.age>=14?srAnsehenCard():'')}}
/* Ansehen-Karte in der Stadt-Ansicht */
HOOK.on('view:app',(h,id)=>{if(id!=='stadt'||p.age<14||p.prison)return undefined;
  try{return h+srAnsehenCard()}catch(e){errLog(e,'stadt-view')}},58,'stadt-reagiert');
/* Sichtbar in der Stadt: Banner an eigenen Bauten, Kontrollen im Revier, Stimmung an Viertel-Pins */
HOOK.on('pins',()=>{try{const S=p&&p.cityR;if(!S)return;
  document.querySelectorAll('.pinm.own .plb').forEach(l=>{
    if(/Klinik|Stadion|Theater|Stiftungshaus/.test(l.textContent)&&!l.textContent.startsWith('🎉'))
      l.textContent='🎉 '+l.textContent});
  document.querySelectorAll('.pinm.dl').forEach(b=>{const i=DIST.findIndex(d=>d[0]===b.textContent.trim().replace('★ ',''));
    if(i<0)return;const l=b.querySelector('.plb');if(!l)return;const v=srMood(i);
    const terr=p.crime&&p.crime.in&&(p.crime.terr||[]).includes(i);
    if(terr&&(p.wanted||0)>=3&&!l.textContent.includes('🚓'))l.textContent+=' 🚓';
    else if(v>=50&&!l.textContent.includes('💛'))l.textContent+=' 💛';
    else if(v<=-50&&!terr&&!l.textContent.includes('✊'))l.textContent+=' ✊'});
}catch(e){errLog(e,'stadt-pins')}},58,'stadt-reagiert');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 37_stadt_reagiert.js. */
}
