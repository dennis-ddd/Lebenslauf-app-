/* ================= Beziehungen mit Gedächtnis =================
   Jede wichtige Person (Eltern, beste/r Freund/in, Partner/in, Kinder, Geschwister,
   Freundeskreis, Rivale, Mentor/in, Ex-Partner/in) merkt sich wenige gewichtige
   Momente statt jeden Klick: mit Alter, Art (gut/schlecht/neutral), Text und Zitat.
   Daraus entstehen Vertrauen und Stimmung, Rückkehrer nach Jahren, Hilfe in der
   Krise, offene Rechnungen, Versöhnung oder Bruch — und am Lebensende die
   Grab-Gäste mit ihren Sätzen. Zustand additiv in p.bz, alte Saves laden und
   bekommen Start-Erinnerungen aus den vorhandenen Beziehungen (inkl. NPC- und
   Freundeskreis-Erinnerungen, die es schon gab). Max. 8 Erinnerungen pro Person. */
const BZ_MAXMEM=8,BZ_MAXPEOPLE=14;
function bzEnsure(){if(!p)return null;
  if(!p.bz||typeof p.bz!=='object')p.bz={};
  const B=p.bz,d={people:{},seeded:false,crisisY:-99,retY:-99,bruchY:-99,prisonMem:false,lastPartner:null,mentor:null,kidSeen:{}};
  for(const k in d)if(B[k]==null)B[k]=(typeof d[k]==='object'&&d[k])?{}:d[k];
  if(!B.people||typeof B.people!=='object')B.people={};
  if(!B.kidSeen||typeof B.kidSeen!=='object')B.kidSeen={};
  if(p.partner)B.lastPartner=p.partner.name;
  if(!B.seeded){B.seeded=true;bzSeed()}
  return B}
function bzPerson(id){const B=bzEnsure();if(!B)return null;
  let o=B.people[id];
  if(!o){if(Object.keys(B.people).length>=BZ_MAXPEOPLE)return null;
    o=B.people[id]={mem:[],seen:p.age,gone:false}}
  if(!Array.isArray(o.mem))o.mem=[];
  return o}
function bzRemember(id,t,v,q){if(!p||!id||!t)return null;const o=bzPerson(id);if(!o)return null;
  v=clamp(Math.round(v||0),-3,3);
  const last=o.mem[o.mem.length-1];
  if(last&&last.t===t&&last.a===p.age)return last;
  const m={a:p.age,t,v,open:v<=-2};
  if(q)m.q=q;
  o.mem.push(m);o.seen=p.age;
  // Deckeln: leichte, alte Erinnerungen fallen zuerst weg, schwere bleiben
  while(o.mem.length>BZ_MAXMEM){
    let idx=0,best=1e9;
    o.mem.forEach((x,i)=>{const score=Math.abs(x.v)*10-(p.age-x.a);if(score<best){best=score;idx=i}});
    o.mem.splice(idx,1)}
  return m}
/* Wer ist gerade wichtig? id, Name, Rolle, Basis-Beziehungswert */
function bzPeople(){if(!p)return[];const L=[];
  if(!p.parentsGone)L.push({id:'mama',n:'Mama',role:'Deine Mutter',base:(p.rel&&p.rel.mama)!=null?p.rel.mama:70,ico:'👩'},
    {id:'papa',n:'Papa',role:'Dein Vater',base:(p.rel&&p.rel.papa)!=null?p.rel.papa:70,ico:'👨'});
  if(p.age>=6&&p.friend)L.push({id:'freund',n:p.friend,role:'Beste/r Freund/in seit der Schulzeit',base:(p.rel&&p.rel.freund)!=null?p.rel.freund:65,ico:'🧑'});
  if(p.partner)L.push({id:'partner',n:p.partner.name,role:p.partner.mar?'Dein/e Ehepartner/in':'Dein/e Partner/in',base:p.partner.rel!=null?p.partner.rel:60,ico:'💑'});
  (p.kids||[]).forEach((k,i)=>{if(k.alive!==false)L.push({id:'kid'+i,n:k.n,role:'Dein Kind · '+(p.age-k.b)+' Jahre',base:k.rel!=null?k.rel:70,ico:'🧒'})});
  (p.sibs||[]).forEach((s,i)=>{if(p.age+(s.d||0)>=0)L.push({id:'sib'+i,n:s.n,role:(s.g==='w'?'Deine Schwester':'Dein Bruder'),base:s.rel!=null?s.rel:60,ico:'👫'})});
  (typeof fkList==='function'?fkList():(p.fk||[])).forEach(f=>L.push({id:'fk:'+f.id,n:f.n,role:'Freund/in aus „'+(f.from||'früher')+'“'+(f.st&&f.st.far?' · lebt in '+f.st.far:''),base:f.cl!=null?f.cl:55,ico:'🙂'}));
  if(p.rival&&typeof O!=='undefined'&&O.rival&&p.age>=6)L.push({id:'rival',n:p.rival.n,role:p.rival.friend?'Früher Rivale, heute Freund/in':'Dein/e Rivale/Rivalin seit der Schulzeit',base:p.rival.friend?65:30,ico:'⚔️'});
  const B=p.bz;
  if(B&&B.mentor&&p.age>=12)L.push({id:'mentor',n:B.mentor,role:'Dein/e Lehrer/in und Mentor/in',base:60,ico:'🎓'});
  if(B&&B.people)Object.keys(B.people).forEach(id=>{if(id.startsWith('ex')&&B.people[id].name&&!L.some(x=>x.id===id))
    L.push({id,n:B.people[id].name,role:'Deine erste große Liebe',base:45,ico:'💔'})});
  return L.slice(0,BZ_MAXPEOPLE)}
function bzFind(id){return bzPeople().find(x=>x.id===id)||null}
function bzName(id){const x=bzFind(id);if(x)return x.n;
  const B=p&&p.bz,o=B&&B.people[id];return (o&&o.name)||id}
/* Vertrauen: Basis-Beziehung + Erinnerungen, alte leichte verblassen, schwere bleiben */
function bzTrust(id){const x=bzFind(id),B=p&&p.bz,o=B&&B.people[id];
  const base=x?x.base:50;let s=0;
  if(o)(o.mem||[]).forEach(m=>{const diff=Math.max(0,p.age-m.a);
    const decay=Math.abs(m.v)>=3?Math.max(.7,1-diff*.02):Math.max(.35,1-diff*.05);
    s+=m.v*decay*(m.open?1.25:1)});
  return clamp(Math.round(base*.65+17.5+s*4),0,100)}
function bzMood(id){const B=p&&p.bz,o=B&&B.people[id],tr=bzTrust(id);
  const recent=o?(o.mem||[]).filter(m=>p.age-m.a<=2):[];
  const open=o?(o.mem||[]).some(m=>m.open&&m.v<=-2):false;
  if(open&&tr<35)return'wütend';
  if(open)return'verletzt';
  if(recent.some(m=>m.v>=2))return'dankbar';
  if(tr>=75)return'warm';
  if(tr>=55)return'zugewandt';
  if(tr>=40)return'neutral';
  if(tr>=25)return'enttäuscht';
  return'distanziert'}
function bzOpenWound(id){const B=p&&p.bz,o=B&&B.people[id];
  if(!o)return null;return (o.mem||[]).filter(m=>m.open&&m.v<=-2).slice(-1)[0]||null}
function bzBestMem(id,good){const B=p&&p.bz,o=B&&B.people[id];if(!o||!o.mem.length)return null;
  const L=o.mem.filter(m=>good?m.v>0:m.v<0);
  if(!L.length)return null;
  return L.slice().sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)||b.a-a.a)[0]}
function bzMentorName(){const h=Math.abs((p.seed||7)*31+17);
  const first=(h%2?FN:MN)[h%(h%2?FN:MN).length];
  return first+' '+(typeof LN!=='undefined'?LN[Math.floor(h/8)%LN.length]:'Sommer')}
/* Deterministische Chance ohne RNG-Verbrauch: hält Seed-Ströme anderer Systeme stabil */
function bzChance(salt,prob){const h=Math.abs(Math.sin((p.seed||7)*12.9898+p.age*78.233+salt*37.719)*43758.5453);
  return (h-Math.floor(h))<prob}
/* Start-Erinnerungen für alte Saves und neue Leben */
function bzSeed(){const B=p.bz;
  const seed=(id,t,v,a,q)=>{const o=bzPerson(id);if(!o)return;
    if(o.mem.some(m=>m.t===t))return;
    const m={a:Math.max(0,Math.min(p.age,a==null?p.age:a)),t,v,open:v<=-2};if(q)m.q=q;o.mem.push(m)};
  if(!p.parentsGone){seed('mama','Sie hat dich großgezogen und war immer da',2,Math.min(p.age,6),'„Mein Schatz.“');
    seed('papa','Er hat dir beigebracht, nicht aufzugeben',1,Math.min(p.age,8))}
  if(p.age>=6&&p.friend)seed('freund','Ihr kennt euch seit der Schulzeit und habt alles geteilt',2,Math.min(p.age,8),'„Wir gegen den Rest.“');
  if(p.partner)seed('partner','Ihr habt euch kennen- und lieben gelernt',2,p.age);
  (p.kids||[]).forEach((k,i)=>{if(k.alive!==false)seed('kid'+i,k.adopt?'Du hast '+k.n+' in deine Familie aufgenommen':'Die Geburt von '+k.n+' — der schönste Tag',3,Math.max(0,k.b))});
  (p.sibs||[]).forEach((s,i)=>seed('sib'+i,'Gemeinsame Kindheit, gemeinsame Geheimnisse',1,Math.min(p.age,10)));
  if(p.rival&&p.age>=6)seed('rival','Seit der Schulzeit messt ihr euch aneinander',-1,Math.min(p.age,10));
  // Vorhandene NPC-Erinnerungen übernehmen statt doppelt zu führen
  if(p.npc)Object.keys(p.npc).forEach(id=>{const o=p.npc[id];
    (o&&o.mem||[]).forEach(m=>seed(id,m.t,clamp(Math.round(m.v||0),-3,3),m.a))});
  (p.fk||[]).forEach(f=>{(f.mem||[]).forEach(m=>seed('fk:'+f.id,m.t,1,m.a))});
  if(p.age>=12&&!B.mentor)B.mentor=bzMentorName();
  if(B.mentor)seed('mentor','Er/Sie hat an dich geglaubt, als andere es nicht taten',2,Math.min(p.age,14),'„Aus dir wird was.“')}
/* Beziehungswert der Person zusätzlich bewegen (vorhandene Systeme) */
function bzRel(id,n){try{
  if(id==='partner'&&p.partner)p.partner.rel=clamp(p.partner.rel+n,0,100);
  else if(p.rel&&p.rel[id]!=null)p.rel[id]=clamp(p.rel[id]+n,0,100);
  else if(id.startsWith('kid')){const k=p.kids[+id.slice(3)];if(k)k.rel=clamp((k.rel||60)+n,0,100)}
  else if(id.startsWith('sib')){const s=(p.sibs||[])[+id.slice(3)];if(s)s.rel=clamp(s.rel+n,0,100)}
  else if(id.startsWith('fk:')){const f=(p.fk||[]).find(x=>'fk:'+x.id===id);if(f&&typeof fkCl==='function')fkCl(f,n)}
}catch(e){errLog(e)}}
/* ---------- Erinnerungen aus echten Spielmomenten ---------- */
HOOK.on('acted',(id,arg)=>{if(!p||!p.alive)return;try{bzEnsure();
  const B=p.bz;
  switch(id){
  case 'meet':bzRemember('freund','Ihr habt einen richtig guten Tag miteinander verbracht',1);break;
  case 'call':{const who=String(arg||'');if(bzFind(who))bzRemember(who,'Du hast angerufen und dir Zeit genommen',1);
    if(who.startsWith('kid'))B.kidSeen[who]=p.age;break}
  case 'love':bzRemember('partner','Du hast eine liebe Nachricht geschickt, einfach so',1);break;
  case 'time':bzRemember('partner','Schöne Zeit zu zweit, ohne Handy und ohne Eile',1);break;
  case 'grat':{const who=String(arg||'');if(bzFind(who))bzRemember(who,'Du hast an den Geburtstag gedacht',1);break}
  case 'invyes':{const who=String(arg||'');if(bzFind(who))bzRemember(who,'Du bist zur Einladung gekommen',1);break}
  case 'invno':{const who=String(arg||'');if(bzFind(who))bzRemember(who,'Du hast die Einladung abgesagt',-1);break}
  case 'kidtime':{const k=p.kids[+arg];if(k){bzRemember('kid'+arg,'Du warst da: ein Nachmittag nur für euch',2);B.kidSeen['kid'+arg]=p.age}break}
  case 'kidgift':{const k=p.kids[+arg];if(k)bzRemember('kid'+arg,'Du hast mit 2.000 € ausgeholfen, ohne zu zögern',2,'„Danke. Wirklich.“');break}
  case 'fkmeet':bzRemember('fk:'+arg,'Ihr habt euch getroffen wie früher',1);break;
  case 'fkmsg':bzRemember('fk:'+arg,'Du hast dich gemeldet, statt dich zu verlieren',1);break;
  case 'propose':if(p.partner&&p.partner.mar)bzRemember('partner','Der Antrag — und das Ja',3,'„Bester Tag meines Lebens!“');break;
  case 'baby':if(p.partner)bzRemember('partner','Ihr seid Eltern geworden',3);break;
  case 'split':{const nm=B.lastPartner;if(nm){const exId='ex'+p.age;const o=bzPerson(exId);
      if(o){o.name=nm;bzRemember(exId,'Die Trennung. Es hat wehgetan, auf beiden Seiten',-2,'„Vielleicht in einem anderen Leben.“')}}
    break}
  case 'will':{if(String(arg).startsWith('kid'))(p.kids||[]).forEach((k,i)=>{
        if('kid'+i===arg)bzRemember('kid'+i,'Im Testament stehst du an erster Stelle',1);
        else if(k.alive!==false)bzRemember('kid'+i,'Im Testament wirst du übergangen',-2,'„Also so ist das.“')});
      else if(arg==='stiftung')(p.kids||[]).forEach((k,i)=>{if(k.alive!==false)
        bzRemember('kid'+i,'Das Erbe soll an eine Stiftung gehen, nicht an die Familie',-1)});
      else if(arg==='gleich')(p.kids||[]).forEach((k,i)=>{if(k.alive!==false)
        bzRemember('kid'+i,'Das Testament teilt gerecht zwischen allen Kindern',1)});
      break}
  case 'vm_found_new':(p.kids||[]).forEach((k,i)=>{if(k.alive!==false)
      bzRemember('kid'+i,'Du hast eine Stiftung gegründet, statt nur reich zu sein',2)});
    if(p.friend)bzRemember('freund','Deine Stiftung hilft Menschen in der Stadt',1);break;
  case 'vm_proj':if(p.friend)bzRemember('freund','Dein Großprojekt verändert die Stadt',1);
    (p.kids||[]).forEach((k,i)=>{if(k.alive!==false)bzRemember('kid'+i,'Dein Name steht jetzt an einem Gebäude der Stadt',1)});break;
  }
  // Kriminalität/Gefängnis: Partner, Kinder und Mama reagieren
  if(p.prison>0&&!B.prisonMem){B.prisonMem=true;
    if(p.partner)bzRemember('partner','Du sitzt im Gefängnis. Er/Sie hält trotzdem zu dir — noch',-2);
    (p.kids||[]).forEach((k,i)=>{if(k.alive!==false&&p.age-k.b>=5)
      bzRemember('kid'+i,'Du warst im Gefängnis, statt da zu sein',-2)});
    if(!p.parentsGone)bzRemember('mama','Ihr Kind im Gefängnis. Sie besucht dich trotzdem',-1,'„Halt durch.“')}
  if(!p.prison)B.prisonMem=false;
}catch(e){errLog(e,'beziehungen-acted')}},55,'beziehungen');
/* ---------- Jahreswechsel: Vergessenes, Krise, Rückkehrer, Bruch, Familie ---------- */
function bzYear(){if(!p||!p.alive)return;const B=bzEnsure();if(!B)return;
  // Mentor/in taucht in der Schulzeit auf
  if(p.age===12&&!B.mentor){B.mentor=bzMentorName();
    bzRemember('mentor','Er/Sie hat an dich geglaubt, als andere es nicht taten',2,'„Aus dir wird was.“')}
  // Vergessene Geburtstage des letzten Jahres (Kalender-System bestraft schon, hier bleibt die Erinnerung)
  if(p.age-1>=14&&typeof people==='function')people().forEach(([id,n])=>{
    if(p.grat&&p.grat[id]===p.age-1)return;
    if(bzFind(id))bzRemember(id,'Du hast den Geburtstag vergessen',-1)});
  // Kinder merken sich Abwesenheit
  (p.kids||[]).forEach((k,i)=>{if(k.alive===false)return;const ka=p.age-k.b;
    if(ka>=4&&ka<18&&B.kidSeen['kid'+i]!==p.age-1&&!p.prison&&bzChance(11+i,.5))
      bzRemember('kid'+i,'Du warst dieses Jahr selten da',-1)});
  // Eltern werden alt: Hilfe wird zur Erinnerung
  if(!p.parentsGone&&p.age+(p.pa||30)>=78&&p.age>=18){
    if(p.care==='selbst'){bzRemember('mama','Du pflegst deine Eltern selbst',2,'„Was würden wir ohne dich tun?“');
      bzRemember('papa','Du bist da, wenn er dich braucht',2)}
    else if(p.care==='heim')bzRemember('mama','Sie lebt im Pflegeheim und wartet auf deine Besuche',-1)}
  const peopleNow=bzPeople();
  // Hilfe in der Krise oder offene Rechnung
  const crisis=p.money<0||p.prison>0||(p.st&&p.st.ge<30);
  if(crisis&&p.age>=16&&p.age-B.crisisY>=3&&peopleNow.length){
    const sorted=peopleNow.slice().sort((a,b)=>bzTrust(b.id)-bzTrust(a.id));
    const helper=sorted[0],debtor=peopleNow.find(x=>bzOpenWound(x.id)&&bzTrust(x.id)<40);
    if(helper&&bzTrust(helper.id)>=60){B.crisisY=p.age;p.q.push({id:'bz_help',d:{id:helper.id,kind:p.prison>0?'knast':p.money<0?'geld':'krank'}})}
    else if(debtor){B.crisisY=p.age;p.q.push({id:'bz_rechnung',d:{id:debtor.id}})}}
  // Rückkehrer: lange nicht gesehen
  if(p.age>=20&&p.age-B.retY>=4&&bzChance(21,.3)){
    const cand=peopleNow.filter(x=>{const o=B.people[x.id];
      return o&&p.age-(o.seen||p.age)>=8&&['freund','rival','mentor'].includes(x.id)||
        (o&&x.id.startsWith('ex')&&p.age-(o.seen||p.age)>=5)||
        (o&&x.id.startsWith('fk:')&&x.role.includes('lebt in')&&p.age-(o.seen||p.age)>=6)});
    if(cand.length){B.retY=p.age;p.q.push({id:'bz_return',d:{id:cand[Math.abs((p.seed||7)+p.age)%cand.length].id}})}}
  // Bruch: offene schwere Wunde + wenig Vertrauen eskaliert
  if(p.age>=16&&p.age-B.bruchY>=3&&bzChance(31,.25)){
    const cand=peopleNow.find(x=>bzOpenWound(x.id)&&bzTrust(x.id)<30);
    if(cand){B.bruchY=p.age;p.q.push({id:'bz_bruch',d:{id:cand.id}})}}
  // Geschwister-Rivalität um Anerkennung
  if(p.age>=25&&(p.sibs||[]).length&&bzChance(41,.08)){
    const s=(p.sibs||[]).map((x,i)=>({x,i})).find(({x})=>x.rel<40);
    if(s)p.q.push({id:'bz_sib',d:{id:'sib'+s.i}})}
}
HOOK.on('year',()=>{try{bzYear()}catch(e){errLog(e,'beziehungen-year')}},62,'beziehungen');
HOOK.on('prerender',()=>{try{if(p)bzEnsure()}catch(e){errLog(e,'beziehungen-ensure')}},62,'beziehungen');
/* ---------- Ereignisse ---------- */
QEV.bz_help=d=>{const x=bzFind(d&&d.id);if(!x)return null;const n=x.n;
  const best=bzBestMem(x.id,true);
  const flash=best?' „Weißt du noch? Mit '+best.a+': '+best.t+'. Jetzt bin ich dran.“':'';
  if(d.kind==='knast')return E(n+' steht vor dem Gefängnistor',n+' besucht dich, bringt Bücher und Nachrichten von draußen.'+flash,()=>!!p.prison,[
    ['Danke sagen und zuhören',()=>{bzRemember(x.id,'Du hast dich bedankt und wirklich zugehört',2);bzRel(x.id,8);add('gl',6);return 'Eine Stunde, die sich wie ein ganzer Sommer anfühlt.'}],
    ['Stolz ablehnen',()=>{bzRemember(x.id,'Du hast die Hilfe im Gefängnis abgelehnt',-1);bzRel(x.id,-6);return n+' geht langsam. Die Tür fällt ins Schloss.'}]]);
  if(d.kind==='krank')return E(n+' ist für dich da','Dir geht es schlecht, und '+n+' steht mit Suppe und Zeit vor der Tür.'+flash,()=>true,[
    ['Hilfe annehmen',()=>{bzRemember(x.id,'Du hast die Hilfe angenommen, statt stolz zu sein',2);bzRel(x.id,8);add('ge',4);add('gl',5);return 'Suppe, Ruhe, jemand, der bleibt. Es wird besser.'}],
    ['„Geht schon“',()=>{bzRemember(x.id,'Du hast niemanden an dich rangelassen',-1);return n+' stellt die Suppe vor die Tür und geht.'}]]);
  const amt=px$(R(2,6)*1000);
  return E(n+' hilft dir aus der Klemme','Dein Konto ist im Minus. '+n+' hat es mitbekommen und bietet dir '+eur(amt)+' an — ohne Zinsen, ohne Predigt.'+flash,()=>true,[
    ['Annehmen und zurückzahlen versprechen',()=>{p.money+=amt;bzRemember(x.id,'Du hast die Hilfe angenommen und dein Wort gegeben',2);bzRel(x.id,6);add('gl',4);
      return eur(amt)+' auf dem Konto. Und ein Versprechen, das zählt.'}],
    ['Stolz ablehnen',()=>{bzRemember(x.id,'Du hast die Hilfe in der Krise abgelehnt',-1);bzRel(x.id,-5);add('gl',-3);return 'Du schaffst es allein. Irgendwie. '+n+' versteht es — fast.'}]])};
QEV.bz_rechnung=d=>{const x=bzFind(d&&d.id);if(!x)return null;const n=x.n,w=bzOpenWound(x.id);
  const amt=px$(R(1,4)*1000);
  return E('Offene Rechnung: '+n,n+' meldet sich, jetzt, wo es dir schlecht geht: „'+(w?w.t:'Du weißt genau, was war')+'. Das habe ich nicht vergessen.“ Forderung: '+eur(amt)+' Wiedergutmachung.',()=>true,[
    ['Zahlen und Frieden schließen ('+eur(amt)+')',()=>{if(p.money<amt)return 'Du hast das Geld gerade nicht. '+n+' lacht bitter.';
      p.money-=amt;if(w){w.open=false;w.v=-1}bzRemember(x.id,'Du hast die alte Rechnung beglichen',2);bzRel(x.id,10);add('gl',3);
      return 'Bezahlt. '+n+' nickt: „Okay. Schwamm drüber.“'}],
    ['Abwimmeln',()=>{bzRemember(x.id,'Du hast die offene Rechnung wieder abgewimmelt',-2);bzRel(x.id,-12);addRuf(-3);
      return n+' erzählt es weiter. Dein Ruf leidet.'}]])};
QEV.bz_return=d=>{const x=bzFind(d&&d.id);if(!x)return null;const n=x.n;
  const best=bzBestMem(x.id,true),bad=bzBestMem(x.id,false);
  const role=x.id==='mentor'?'inzwischen Schulleiter/in':x.id==='rival'?'inzwischen erfolgreich im Beruf':
    x.id.startsWith('ex')?'inzwischen in einer anderen Stadt zu Hause':'inzwischen Ärztin/Arzt in deiner Stadt';
  const flash=best?' „Weißt du noch? Mit '+best.a+': '+best.t+'.“':bad?' „Ich habe nicht vergessen: '+bad.t+'.“':'';
  return E('Wiedersehen mit '+n,'Nach Jahren steht '+n+' vor dir, '+role+'.'+flash,()=>true,[
    ['Zeit nehmen und Geschichten austauschen',()=>{bzRemember(x.id,'Das Wiedersehen nach all den Jahren',2);bzRel(x.id,12);add('gl',8);
      const o=p.bz.people[x.id];if(o)o.seen=p.age;
      return 'Drei Stunden vergehen wie zehn Minuten. Manche Menschen bleiben.'}],
    ['Um einen Gefallen bitten',()=>{const ok=bzTrust(x.id)>=55;
      if(ok){const amt=px$(R(2,8)*1000);p.money+=amt;bzRemember(x.id,'Du hast um Hilfe gebeten und sie bekommen',1);bzRel(x.id,4);
        return n+' hilft dir mit '+eur(amt)+' und Kontakten. „Für dich immer.“'}
      bzRemember(x.id,'Du hast dich nur gemeldet, als du etwas brauchtest',-2);bzRel(x.id,-10);
      return n+' schaut dich lange an. „Nach all der Zeit … dafür?“'}],
    ['Höflich weitergehen',()=>{bzRemember(x.id,'Beim Wiedersehen bist du höflich weitergegangen',-1);add('gl',-2);
      return 'Ein Lächeln, ein Nicken. Manche Kapitel bleiben zu.'}]])};
QEV.bz_bruch=d=>{const x=bzFind(d&&d.id);if(!x)return null;const n=x.n,w=bzOpenWound(x.id);
  return E(n+' zieht einen Schlussstrich',n+' schreibt dir eine lange Nachricht. Kern: „'+(w?w.t:'Es ist zu viel passiert')+'. Ich kann das nicht mehr.“',()=>true,[
    ['Ehrlich entschuldigen und es wiedergutmachen',()=>{const cost=px$(R(1,3)*1000);
      if(ch(.35+bzTrust(x.id)/200)){if(w){w.open=false;w.v=-1}
        bzRemember(x.id,'Du hast dich ehrlich entschuldigt und es wiedergemacht',3,'„Okay. Neuer Anfang.“');
        bzRel(x.id,15);add('gl',6);return 'Ein langes Gespräch, Tränen, dann ein vorsichtiger neuer Anfang.'}
      bzRemember(x.id,'Die Entschuldigung kam zu spät',-1);bzRel(x.id,-8);
      return '„Danke für die Worte. Aber es ist vorbei.“'}],
    ['Loslassen',()=>{bzRel(x.id,-15);add('gl',-6);
      bzRemember(x.id,'Ihr habt euch verloren',-2);
      return 'Du löschst den Chatverlauf. Es tut weh, aber es ist ehrlich.'}]])};
QEV.bz_sib=d=>{const x=bzFind(d&&d.id);if(!x)return null;const n=x.n;
  return E('Alte Rivalität mit '+n,n+' sagt beim Familienessen: „Du warst immer Mamas Liebling. Und jetzt auch noch das.“ Alle schauen auf ihre Teller.',()=>true,[
    ['Offen reden, statt zu streiten',()=>{bzRemember(x.id,'Ihr habt offen über die alte Rivalität geredet',2);bzRel(x.id,12);add('gl',4);
      return 'Es wird ein langer Abend. Am Ende lacht ihr über früher.'}],
    ['Kontern',()=>{bzRemember(x.id,'Der Streit um Anerkennung am Familientisch',-2);bzRel(x.id,-12);add('gl',-4);
      return 'Die Tür knallt. Mama weint in der Küche.'}],
    ['Etwas Großzügiges tun',()=>{const amt=px$(R(2,5)*1000);if(p.money<amt)return 'Dafür fehlt dir gerade das Geld.';
      p.money-=amt;bzRemember(x.id,'Du hast großzügig geteilt, statt zu streiten',2);bzRel(x.id,14);
      return n+' ist sprachlos. „Damit hätte ich nicht gerechnet.“'}]])};
/* ---------- Aktionen auf der Personen-Karte ---------- */
HOOK.on('act',(id,arg)=>{if(!String(id).startsWith('bz_'))return undefined;
  const B=bzEnsure();if(!B)return 1;const x=bzFind(arg);if(!x)return 1;
  if(id==='bz_versoehn'){const w=bzOpenWound(arg);if(!w){toast('Keine offene Wunde bei '+x.n+'.');return 1}
    if(p.prison){toast('Das geht nicht aus dem Gefängnis.');return 1}
    CUR='familie';if(!useAct())return 1;
    if(ch(.4+bzTrust(arg)/250)){w.open=false;w.v=Math.max(-1,w.v+1);
      bzRemember(arg,'Du hast dich entschuldigt — und es war ehrlich',2,'„Schwamm drüber.“');
      bzRel(arg,10);done(x.n+' verzeiht dir. „Schwamm drüber. Aber vergiss es nicht.“')}
    else{bzRemember(arg,'Die Entschuldigung hat noch nicht gereicht',-1);bzRel(arg,-3);
      done(x.n+' ist noch nicht so weit. „Gib mir Zeit.“')}
    return 1}
  if(id==='bz_geschenk'){const cost=px$(p.age<18?50:500);
    if(p.money<cost){toast('Ein Geschenk kostet '+eur(cost)+'.');return 1}
    if(p.prison){toast('Das geht nicht aus dem Gefängnis.');return 1}
    p.money-=cost;bzRemember(arg,'Du hast ein Geschenk gemacht, einfach so',1);
    bzRel(arg,6);add('gl',2);done(x.n+' freut sich über dein Geschenk.');return 1}
  return undefined},45,'beziehungen');
/* ---------- Personen-Karten in der Familie-App ---------- */
function bzCard(x){const tr=bzTrust(x.id),mood=bzMood(x.id),o=p.bz.people[x.id];
  const mem=o?o.mem.slice().sort((a,b)=>b.a-a.a).slice(0,4):[];
  const wound=bzOpenWound(x.id);
  let h='<section class="bzcard"><div class="bzhead"><span class="bzava">'+x.ico+'</span><div class="bztitle">'+
    '<b>'+esc(x.n)+'</b><small>'+esc(x.role)+'</small>'+
    '<div class="bzpills"><span class="bzpill trust">Vertrauen '+tr+'</span>'+
    '<span class="bzpill">Stimmung: '+mood+'</span></div></div></div>';
  if(mem.length){h+='<div class="bzmemhead">Was '+(x.id==='mama'?'sie':x.id==='papa'?'er':'diese Person')+' sich merkt</div><div class="bzmems">'+
    mem.map(m=>'<div class="bzmem '+(m.v>0?'good':m.v<0?'bad':'')+(m.open?' open':'')+'">'+
      '<span class="bzico">'+(m.v>=2?'💛':m.v===1?'🌱':m.v<=-2?'💔':m.v===-1?'🌧️':'📝')+'</span>'+
      '<span><b>Mit '+m.a+'</b> '+esc(m.t)+'.'+(m.q?' <i>'+esc(m.q)+'</i>':'')+
      (m.open?' <em>Noch nicht ganz verziehen.</em>':'')+'</span></div>').join('')+'</div>'}
  else h+='<p class="bznote">Noch keine gemeinsamen Momente, die zählen. Zeit, Hilfe und ehrliche Gespräche bleiben hängen.</p>';
  h+='<div class="btns">'+(wound?btn('bz_versoehn',x.id,'Versöhnen · 1 Aktion','o',!!p.prison||p.act<=0):'')+
    btn('bz_geschenk',x.id,'Geschenk ('+eur(px$(p.age<18?50:500))+')','g',!!p.prison||p.money<px$(p.age<18?50:500))+'</div>';
  h+='</section>';return h}
function bzSection(){if(!p||p.age<6)return '';bzEnsure();
  const L=bzPeople().filter(x=>p.age<12?['mama','papa','freund'].includes(x.id):true);
  if(!L.length)return '';
  return '<section class="card bzsec"><h2 class="h">💞 Menschen &amp; Erinnerungen</h2>'+
    '<p class="note">Diese Menschen merken sich, was du tust: Hilfe, Zeit und ehrliche Gespräche bauen Vertrauen auf — vergessene Geburtstage und offene Rechnungen bleiben auch. Wer dir vertraut, hilft in der Krise. Wer eine Rechnung offen hat, meldet sich.</p></section>'+
    L.map(bzCard).join('')}
HOOK.on('view:app',(h,id)=>{if(id!=='familie')return undefined;
  try{return h+bzSection()}catch(e){errLog(e,'beziehungen-view')}},55,'beziehungen');
/* ---------- Grab-Gäste am Lebensende ---------- */
function bzGraveGuests(){if(!p)return[];bzEnsure();
  return bzPeople().map(x=>({x,tr:bzTrust(x.id),best:bzBestMem(x.id,true),wound:bzOpenWound(x.id)}))
    .sort((a,b)=>b.tr-a.tr)}
HOOK.on('view:death',h=>{try{const G=bzGraveGuests();if(!G.length)return undefined;
  const came=G.filter(g=>g.tr>=40).slice(0,6),absent=G.filter(g=>g.tr<25);
  if(!came.length&&!absent.length)return undefined;
  let c='<section class="card"><h2 class="h">🕯️ Wer am Grab stand</h2>';
  if(came.length)c+=came.map(g=>'<div class="bzgrave"><b>'+esc(g.x.n)+'</b> <small>'+esc(g.x.role)+'</small>'+
    '<p>'+(g.best?'„Mit '+g.best.a+': '+esc(g.best.t)+'. Das vergesse ich nie.“':'„Er/Sie war einfach da.“')+'</p></div>').join('');
  else c+='<p class="note">Es war still am Grab. Zu still.</p>';
  if(absent.length)c+='<p class="note">Nicht gekommen: '+absent.map(g=>esc(g.x.n)).join(', ')+
    (absent[0].wound?' — „'+esc(absent[0].wound.t)+'.“':'')+'</p>';
  c+='</section>';
  const a=h.indexOf('id="again"'),i=a>=0?h.lastIndexOf('<button',a):-1;
  return i>=0?h.slice(0,i)+c+h.slice(i):h+c}catch(e){errLog(e,'beziehungen-death')}},62,'beziehungen');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 37_stadt_reagiert.js. */
