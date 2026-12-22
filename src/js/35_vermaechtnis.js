/* ================= Vermächtnis: Spiel für Reiche statt Geld-Bremse =================
   Schaltet sich ab 1 Mio. € Nettovermögen frei (netWorth(): Konto + Sparen + Festgeld +
   Depot + Immobilien + Geschäfte − Kredite, plus Wiederverkaufswert des Lebensstils).
   Kein Einkommen wird gekürzt — stattdessen bekommt Geld Ziele: Großprojekte, die man
   in der 3D-Stadt sieht, Lebensstil mit echtem Unterhalt, eine aktiv geführte Stiftung
   und eine Legacy-Wertung am Lebensende. Zustand additiv in p.leg, alte Saves laden. */
const VM_UNLOCK=1000000;
const VM_PROJ=[
 {id:'stiftungshaus',n:'Stiftungshaus',ico:'🏛️',cost:1200000,years:1,upkeep:30000,pts:150,z:'CB',
  d:'Ein Haus für deine Stiftung: Beratung, Kurse, ein Saal für die Nachbarschaft. Stiftungs-Wirkung +50 %.',
  eff:'Ruf +2/Jahr · Stiftung wirkt stärker'},
 {id:'viertel',n:'Stadtviertel sanieren',ico:'🏘️',cost:2000000,years:2,upkeep:40000,pts:200,z:'R',
  d:'Das schwächste Viertel bekommt neue Fassaden, einen Spielplatz und Läden, die bleiben.',
  eff:'Viertel wird beliebter · Ruf +2/Jahr'},
 {id:'klinik',n:'Klinikflügel mit deinem Namen',ico:'🏥',cost:3500000,years:2,upkeep:80000,pts:260,z:'CB',
  d:'Ein neuer Flügel am Klinikum, dein Name über dem Eingang. Menschen werden hier gesund.',
  eff:'Ruf +3/Jahr · Gesundheit +1/Jahr'},
 {id:'theater',n:'Theater & Konzerthaus',ico:'🎭',cost:4500000,years:3,upkeep:120000,pts:280,z:'C',
  d:'Eine Bühne für die Stadt: Premieren, Schulklassen, ausverkaufte Abende.',
  eff:'Ruf +2, Glück +2/Jahr · Ticket-Einnahmen möglich'},
 {id:'stadion',n:'Fußballclub & Stadion',ico:'🏟️',cost:8000000,years:3,upkeep:250000,pts:340,z:'BR',
  d:'Du kaufst den Club der Stadt und baust ihm ein Stadion. Samstags gehört dir die Kurve.',
  eff:'Ruf +2, Glück +2/Jahr · Saison kann Gewinn oder Verlust bringen'}];
const VM_LIFE=[
 {id:'kunst',n:'Kunstsammlung',ico:'🖼️',cost:800000,upkeep:25000,resale:.9,pts:40,
  d:'Werke, die in Museen hängen könnten. Versicherung und Klima-Anlage kosten jedes Jahr.',
  eff:'Ruf +2/Jahr'},
 {id:'rennstall',n:'Rennstall',ico:'🐎',cost:1000000,upkeep:150000,resale:.5,pts:30,
  d:'Pferde, Trainer, Rennbahn. Manchmal gewinnt einer — dann klingelt es richtig.',
  eff:'Glück +2/Jahr · Preisgelder möglich'},
 {id:'yacht',n:'Yacht',ico:'🛥️',cost:1500000,upkeep:120000,resale:.6,pts:30,
  d:'Liegeplatz im Hafen, Mannschaft, Sprit. Sonnenuntergänge inklusive, Paparazzi leider auch.',
  eff:'Glück +3, Ruf +1/Jahr'},
 {id:'jet',n:'Privatjet',ico:'🛩️',cost:4000000,upkeep:350000,resale:.55,pts:40,
  d:'Kein Warten mehr am Gate. Dafür Hangar, Piloten und Wartung — jedes Jahr.',
  eff:'Glück +3, Ruf +1/Jahr'},
 {id:'insel',n:'Eigene Insel',ico:'🏝️',cost:7500000,upkeep:300000,resale:.75,pts:60,
  d:'Ein Stück Land nur für dich: Haus, Steg, Boot, Personal. Feste, von denen die Stadt spricht.',
  eff:'Glück +4, Ruf +2/Jahr'}];
const VM_FOCUS=[
 ['kinder','Kinder & Bildung','Stipendien, Schulmaterial, ein sicherer Ort nach der Schule.'],
 ['gesundheit','Gesundheit','Geräte fürs Klinikum, Vorsorge, Hilfe für Kranke ohne Geld.'],
 ['stadt','Deine Stadt','Parks, Spielplätze, Vereine — sichtbar für alle.'],
 ['forschung','Forschung','Stipendien für junge Forschende, ein Labor, das deinen Namen trägt.'],
 ['sport','Sport & Jugend','Trikots, Plätze, Trainer für die Jugendmannschaften.']];
let vmTab='projekte';
function vmEnsure(){if(!p)return null;
  if(!p.leg||typeof p.leg!=='object')p.leg={};
  const L=p.leg,d={unlocked:false,proj:{},life:{},found:null,given:0,spent:0,decideY:-1};
  for(const k in d)if(L[k]==null)L[k]=(typeof d[k]==='object'&&d[k])?{}:d[k];
  if(!L.proj||typeof L.proj!=='object')L.proj={};
  if(!L.life||typeof L.life!=='object')L.life={};
  return L}
function vmLifeValue(){const L=p&&p.leg;if(!L||!L.life)return 0;
  return VM_LIFE.reduce((s,x)=>s+(L.life[x.id]?Math.round(px$(x.cost)*x.resale):0),0)}
/* Lebensstil zählt mit Wiederverkaufswert zum Vermögen — Reichtum wird nicht bestraft. */
{const _nw=netWorth;netWorth=function(){return _nw()+vmLifeValue()}}
function vmUnlockCheck(quiet){if(!p||!p.alive||p.age<18)return false;const L=vmEnsure();if(!L)return false;
  if(!L.unlocked&&netWorth()>=VM_UNLOCK){L.unlocked=true;
    if(!quiet){log('Du bist Millionär/in. Ab jetzt gibt es die Vermächtnis-App: Großprojekte, Lebensstil und deine eigene Stiftung.');
      news(p.first+' '+p.last+' ist jetzt Millionär/in','promi','Die Stadt fragt sich: Was macht man mit so viel Geld? Die Antwort steht in der neuen Vermächtnis-App.');
      mile('Millionär/in','star');try{toast('🏛️ Vermächtnis-App freigeschaltet')}catch(e){errLog(e)}}
    return true}
  return L.unlocked}
function vmVisible(){if(!p||!p.alive||p.age<18)return false;
  if(typeof kidMode==='function'&&kidMode())return false;
  const L=p.leg;return !!((L&&L.unlocked)||netWorth()>=VM_UNLOCK)}
function vmProj(id){return VM_PROJ.find(x=>x.id===id)}
function vmLife(id){return VM_LIFE.find(x=>x.id===id)}
function vmUpkeep(){const L=vmEnsure();if(!L)return 0;let s=0;
  VM_PROJ.forEach(x=>{const st=L.proj[x.id];if(st&&st.state==='fertig')s+=px$(x.upkeep)});
  VM_LIFE.forEach(x=>{if(L.life[x.id])s+=px$(x.upkeep)});
  return s}
function vmLegacy(){const L=vmEnsure();if(!L)return{pts:0,title:'',rows:[]};let pts=0;const rows=[];
  VM_PROJ.forEach(x=>{const st=L.proj[x.id];if(!st)return;
    const v=st.state==='fertig'?x.pts:Math.round(x.pts*(1-st.left/x.years)*.5);
    pts+=v;rows.push([x.ico+' '+x.n+(st.state==='fertig'?'':' (im Bau)'),v])});
  VM_LIFE.forEach(x=>{if(L.life[x.id]){pts+=x.pts;rows.push([x.ico+' '+x.n,x.pts])}});
  if(L.found){const v=Math.round(L.given/10000)+(L.found.years||0)*5;pts+=v;
    rows.push(['🤲 Stiftung ('+eur(L.given)+' ausgeschüttet)',v])}
  if(p.will==='stiftung'){pts+=50;rows.push(['📜 Erbe an eine Stiftung',50])}
  const title=pts>=500?'Vermächtnis für Generationen':pts>=300?'Stadtlegende':pts>=150?'Wohltäter/in der Stadt':pts>=50?'Großzügig':'';
  return{pts,title,rows}}
function vmFoundBoost(){const L=vmEnsure();const st=L&&L.proj.stiftungshaus;
  return st&&st.state==='fertig'?1.5:1}
function vmYear(){if(!p||!p.alive)return;const L=vmEnsure();if(!L)return;
  vmUnlockCheck();
  if(!L.unlocked)return;
  // Großprojekte: Raten zahlen, bauen, eröffnen
  VM_PROJ.forEach(x=>{const st=L.proj[x.id];if(!st)return;
    if(st.state==='bau'){const rate=Math.round(px$(x.cost)/x.years);
      if(p.money<rate){log('Baustelle '+x.n+': Die Rate von '+eur(rate)+' ist nicht gedeckt — der Bau ruht ein Jahr.');add('gl',-2);return}
      p.money-=rate;L.spent+=rate;st.paid=(st.paid||0)+rate;st.left--;
      if(st.left<=0){st.state='fertig';st.doneAge=p.age;
        news(x.n+' eröffnet','gross',p.first+' '+p.last+' hat es möglich gemacht: '+x.n+' ist fertig. Die Stadt feiert, die Zeitung titelt groß.');
        log('Eröffnung: '+x.n+' ist fertig und gehört jetzt zum Stadtbild.');
        mile(x.n+' eröffnet','star');addRuf(6);add('gl',6);
        if(p.sm)p.sm.fol=Math.round((p.sm.fol||0)*1.05)+5000;
        p.q.push({id:'vm_open',d:{id:x.id}})}
      else log('Baustelle '+x.n+': Rate gezahlt, noch '+st.left+' Jahr(e) Bauzeit.')}
    else{const up=px$(x.upkeep);p.money-=up;
      if(x.id==='stiftungshaus')addRuf(2);
      if(x.id==='viertel'){addRuf(2);try{const s=cityS();const d=st.dist!=null?st.dist:3;
        s.dw[d]=clamp((s.dw[d]||0)+.08,-1,1)}catch(e){errLog(e)}}
      if(x.id==='klinik'){addRuf(3);add('ge',1)}
      if(x.id==='theater'){addRuf(2);add('gl',2);const inc=Math.round(px$(R(0,160000)));p.money+=inc;
        if(inc>100000)log('Theater: Ausverkaufte Saison, '+eur(inc)+' Ticket-Einnahmen.')}
      if(x.id==='stadion'){addRuf(2);add('gl',2);const inc=Math.round(px$(R(-150000,350000)));p.money+=inc;
        log('Fußballclub: '+(inc>=0?'Saison mit Gewinn: +'+eur(inc)+'.':'Saison mit Verlust: '+eur(inc)+'.'))}}});
  // Lebensstil: Unterhalt und Wirkung
  let lifeUp=0;
  VM_LIFE.forEach(x=>{if(!L.life[x.id])return;lifeUp+=px$(x.upkeep);
    if(x.id==='kunst')addRuf(2);
    if(x.id==='rennstall'){add('gl',2);if(ch(.35)){const w=Math.round(px$(R(50000,300000)));p.money+=w;log('Rennstall: Dein Pferd gewinnt! Preisgeld '+eur(w)+'.')}}
    if(x.id==='yacht'){add('gl',3);addRuf(1)}
    if(x.id==='jet'){add('gl',3);addRuf(1)}
    if(x.id==='insel'){add('gl',4);addRuf(2)}});
  if(lifeUp){p.money-=lifeUp;
    if(p.money<0){add('gl',-3);log('Der Unterhalt deines Lebensstils ('+eur(lifeUp)+'/Jahr) drückt dein Konto ins Minus. Verkaufen geht in der Vermächtnis-App.')}}
  // Lebensstil-Ereignis (höchstens eins pro Jahr)
  const owned=VM_LIFE.filter(x=>L.life[x.id]);
  if(owned.length&&ch(.45)&&!p.prison)p.q.push({id:'vm_life',d:{id:pick(owned).id}});
  // Stiftung: Kapital arbeitet, jährliche Entscheidung
  if(L.found){const F=L.found;F.years=(F.years||0)+1;
    F.capital=Math.round(F.capital*1.04);
    // Entscheidung verpasst (Ereignis-Stau): Stiftung schüttet mit letztem Schwerpunkt aus,
    // statt gar nicht. So bleibt die Jahresentscheidung Spiel, aber kein Flaschenhals.
    if(L.decideY<p.age-1&&p.age>(F.since||0)+1)vmFoundPayout(F.focus||'stadt');
    else if(L.decideY!==p.age&&!p.q.some(q=>q.id==='vm_found'))p.q.push({id:'vm_found'})}
}
function vmFoundPayout(focus){const L=vmEnsure();if(!L||!L.found)return '';
  const F=L.found,boost=vmFoundBoost();
  const pay=Math.max(10000,Math.round(F.capital*.05));
  F.capital=Math.max(0,F.capital-pay);L.given+=pay;F.focus=focus;L.decideY=p.age;
  const ruf=Math.round((2+pay/200000)*boost);addRuf(ruf);add('gl',3);
  let t='Deine Stiftung schüttet '+eur(pay)+' aus: '+((VM_FOCUS.find(f=>f[0]===focus)||[])[1]||focus)+'. Ruf +'+ruf+'.';
  if(focus==='stadt'){try{const s=cityS();const d=Object.keys(s.dw).sort((a,b)=>(s.dw[a]||0)-(s.dw[b]||0))[0];
    if(d!=null)s.dw[d]=clamp((s.dw[d]||0)+.1,-1,1)}catch(e){errLog(e)}}
  if(focus==='gesundheit')add('ge',1);
  if(focus==='kinder')(p.kids||[]).forEach(k=>{if(k.alive!==false)k.rel=clamp((k.rel||50)+2,0,100)});
  if(focus==='sport'&&L.proj.stadion&&L.proj.stadion.state==='fertig'){addRuf(2);t+=' Die Jugendabteilung deines Clubs feiert dich.'}
  // Kinder wirken mit oder streiten
  const grown=(p.kids||[]).filter(k=>k.alive!==false&&p.age-k.b>=18);
  if(grown.length&&ch(.35)){const k=pick(grown);
    if(ch(.65)){k.rel=clamp((k.rel||50)+6,0,100);t+=' '+k.n+' arbeitet im Stiftungsrat mit — ihr seid euch näher denn je.'}
    else{k.rel=clamp((k.rel||50)-6,0,100);t+=' '+k.n+' findet, das Geld gehöre in die Familie. Es gibt Streit am Esstisch.'}}
  log(t);return t}
/* Ereignisse */
QEV.vm_open=d=>{const x=vmProj(d&&d.id);if(!x)return null;
  return E('Eröffnung: '+x.n,'Band durchgeschnitten, Kameras blitzen. '+x.n+' ist fertig — und die ganze Stadt weiß, wem sie das verdankt.',
  ()=>true,[['Große Feier ('+eur(px$(50000))+')',()=>{p.money-=px$(50000);addRuf(4);add('gl',6);
      if(p.sm)p.sm.fol=Math.round((p.sm.fol||0)*1.03)+2000;
      return 'Eine Feier, von der man noch Jahre spricht. Dein Name steht jetzt an einem Gebäude der Stadt.'}],
    ['Bescheiden bleiben',()=>{addRuf(2);add('gl',3);return 'Du lächelst in die Kameras und gehst früh nach Hause. Die Zeitung lobt deine Bescheidenheit.'}]])};
QEV.vm_found=()=>{const L=vmEnsure();if(!L||!L.found||L.decideY===p.age)return null;
  const pay=Math.max(10000,Math.round(L.found.capital*.05));
  return E('Stiftungsrat: Wohin fließt das Geld?','Deine Stiftung schüttet dieses Jahr '+eur(pay)+' aus (5 % des Kapitals von '+eur(L.found.capital)+'). Du entscheidest, wofür.',
  ()=>true,VM_FOCUS.map(([k,n,d])=>[n+' — '+d,()=>vmFoundPayout(k)]))};
const VM_LIFEEV={
 yacht:()=>E('Regatta im Hafen','Deine Yacht ist zur Regatta gemeldet. Die Mannschaft schaut dich fragend an: selbst steuern?',
  ()=>true,[['Selbst steuern',()=>{if(ch(.5)){addRuf(4);add('gl',8);news(p.first+' '+p.last+' gewinnt die Hafen-Regatta','lokal');return 'Du gewinnst! Champagner auf Deck, dein Name in der Zeitung.'}
      add('gl',3);return 'Letzter Platz, aber der schönste Sonnenuntergang des Jahres.'}],
    ['Zuschauen und feiern',()=>{add('gl',5);addRuf(2);return 'Von Deck aus anfeuern, danach Party im Hafen. So geht Reichtum.'}]]),
 jet:()=>E('Panne am Privatjet','Triebwerk-Warnung vor dem Start. Die Wartung wird teuer — oder du fliegst Linie wie alle.',
  ()=>true,[['Reparieren ('+eur(px$(90000))+')',()=>{p.money-=px$(90000);return 'Neues Teil, neuer Start. Der Jet schnurrt wieder.'}],
    ['Linienflug nehmen',()=>{add('gl',-3);if(ch(.4)){news(p.first+' '+p.last+' fliegt Economy — Paparazzi staunen','promi');addRuf(2);return 'Ein Foto von dir in Reihe 34 geht viral. Die Leute finden es sympathisch.'}
      return 'Eng, laut, verspätet. Du vermisst deinen Jet.'}]]),
 insel:()=>E('Fest auf deiner Insel','Freunde, Familie, ein Boot voller Musiker: Das Inselfest steht an. Die Stadt redet schon darüber.',
  ()=>true,[['Groß feiern ('+eur(px$(60000))+')',()=>{p.money-=px$(60000);add('gl',9);addRuf(4);
      (p.kids||[]).forEach(k=>{if(k.alive!==false)k.rel=clamp((k.rel||50)+3,0,100)});
      return 'Feuerwerk über dem Wasser. Deine Kinder erzählen noch ihren Enkeln davon.'}],
    ['Klein und privat',()=>{add('gl',6);return 'Nur die engsten Menschen, Lagerfeuer, Sterne. Perfekt.'}]]),
 kunst:()=>E('Ausstellung deiner Sammlung','Ein Museum möchte deine Kunstsammlung zeigen. Leihgabe mit deinem Namen am Eingang?',
  ()=>true,[['Ausleihen',()=>{addRuf(5);add('gl',4);news('Sammlung '+p.last+' im Museum zu sehen','lokal');return 'Schlangen vor dem Museum. Dein Name steht in Goldlettern am Eingang.'}],
    ['Privat behalten',()=>{add('gl',3);return 'Die Bilder bleiben, wo sie sind: bei dir. Auch schön.'}]]),
 rennstall:()=>E('Großes Rennen','Dein bestes Pferd startet beim großen Rennen. Die Quote steht gut.',
  ()=>true,[['Anfeuern und wetten ('+eur(px$(20000))+')',()=>{p.money-=px$(20000);
      if(ch(.45)){const w=Math.round(px$(R(80000,250000)));p.money+=w;add('gl',8);return 'Sieg! Preisgeld und Wette bringen '+eur(w)+'.'}
      add('gl',-2);return 'Knapp daneben. Das Pferd bekommt trotzdem Möhren.'}],
    ['Nur zuschauen',()=>{add('gl',3);return 'Ein schöner Renntag, ganz ohne Herzrasen am Wettschalter.'}]])};
QEV.vm_life=d=>{const L=vmEnsure();if(!L||!d||!L.life[d.id]||!VM_LIFEEV[d.id])return null;return VM_LIFEEV[d.id]()};
/* Aktionen */
HOOK.on('act',(id,arg)=>{
  if(!String(id).startsWith('vm_'))return undefined;
  const L=vmEnsure();if(!L)return 1;vmUnlockCheck(true);
  if(!L.unlocked){toast('Die Vermächtnis-App schaltet sich ab 1 Mio. € Nettovermögen frei.');return 1}
  switch(id){
  case 'vm_tab':vmTab=arg;render();return 1;
  case 'vm_proj':{const x=vmProj(arg);if(!x||L.proj[x.id])return 1;
    const rate=Math.round(px$(x.cost)/x.years);
    if(p.money<rate){toast('Die erste Baurate kostet '+eur(rate)+'.');return 1}
    p.money-=rate;L.spent+=rate;
    const st={state:x.years<=1?'fertig':'bau',left:x.years-1,paid:rate,startAge:p.age};
    if(x.id==='viertel'){try{const s=cityS();st.dist=Number(Object.keys(s.dw).sort((a,b)=>(s.dw[a]||0)-(s.dw[b]||0))[0]||3)}catch(e){st.dist=3}}
    L.proj[x.id]=st;
    if(st.state==='fertig'){st.doneAge=p.age;news(x.n+' eröffnet','gross',p.first+' '+p.last+' hat es möglich gemacht: '+x.n+' ist fertig.');
      mile(x.n+' eröffnet','star');addRuf(6);add('gl',6);p.q.push({id:'vm_open',d:{id:x.id}});
      done(x.ico+' '+x.n+' ist eröffnet! In der Stadt erkennst du es am goldenen Dach und der Fahne.')}
    else{news('Baubeginn: '+x.n,'lokal','Kräne über der Stadt: '+p.first+' '+p.last+' baut '+x.n+'. Fertig in '+st.left+' Jahr(en).');
      done('🏗️ Baubeginn: '+x.n+'. Erste Rate '+eur(rate)+' gezahlt, noch '+st.left+' Jahr(e) Bauzeit. Die Baustelle steht in der Stadt.')}
    return 1}
  case 'vm_buy':{const x=vmLife(arg);if(!x||L.life[x.id])return 1;const cost=px$(x.cost);
    if(p.money<cost){toast(x.n+' kostet '+eur(cost)+'.');return 1}
    p.money-=cost;L.spent+=cost;L.life[x.id]={since:p.age};add('gl',6);addRuf(2);
    news(p.first+' '+p.last+' gönnt sich: '+x.n,'promi','Unterhalt: '+eur(px$(x.upkeep))+' pro Jahr. Die Stadt schaut hin.');
    done(x.ico+' '+x.n+' gehört dir! Unterhalt '+eur(px$(x.upkeep))+' pro Jahr — dafür '+x.eff+'.');return 1}
  case 'vm_sell':{const x=vmLife(arg);if(!x||!L.life[x.id])return 1;
    const v=Math.round(px$(x.cost)*x.resale);p.money+=v;delete L.life[x.id];
    done(x.ico+' '+x.n+' verkauft: +'+eur(v)+'. Kein Unterhalt mehr.');return 1}
  case 'vm_found_new':{if(L.found)return 1;const cap=px$(+arg||500000);
    if(p.money<cap){toast('Stiftungskapital: '+eur(cap)+' nötig.');return 1}
    p.money-=cap;L.spent+=cap;L.found={capital:cap,focus:null,years:0,since:p.age};
    addRuf(5);mile('Eigene Stiftung gegründet','star');
    news(p.first+' '+p.last+' gründet eine Stiftung','gross','Startkapital: '+eur(cap)+'. Jedes Jahr entscheidet der Stiftungsrat, wofür das Geld arbeitet.');
    done('🤲 Deine Stiftung ist gegründet! Kapital '+eur(cap)+', jedes Jahr schüttet sie 5 % aus — du entscheidest, wofür.');return 1}
  case 'vm_found_top':{if(!L.found)return 1;const cap=px$(+arg||500000);
    if(p.money<cap){toast('Aufstockung: '+eur(cap)+' nötig.');return 1}
    p.money-=cap;L.spent+=cap;L.found.capital+=cap;addRuf(3);
    done('Stiftungskapital aufgestockt auf '+eur(L.found.capital)+'. Die jährliche Ausschüttung wächst mit.');return 1}
  case 'vm_decide':{if(!L.found||L.decideY===p.age)return 1;
    p.q.push({id:'vm_found'});done('Der Stiftungsrat wartet auf deine Entscheidung.');return 1}
  }
  return undefined},40,'vermaechtnis');
HOOK.on('year',()=>{try{vmYear()}catch(e){errLog(e,'vermaechtnis')}},65,'vermaechtnis');
HOOK.on('prerender',()=>{try{vmUnlockCheck()}catch(e){errLog(e,'vermaechtnis-unlock')}},65,'vermaechtnis-unlock');
/* Stadt: Großprojekte als eigene Gebäude (goldenes Dach, Fahne, Pin) */
{const _ol=ownList;ownList=function(){const L=_ol();try{const G=p&&p.leg;
  if(G&&G.proj)VM_PROJ.forEach(x=>{const st=G.proj[x.id];if(!st)return;
    L.push({id:'vm_'+x.id,n:st.state==='fertig'?x.n:'🏗️ Baustelle: '+x.n,app:'vermaechtnis',kind:'legacy',z:x.z})});
  }catch(e){errLog(e)}return L}}
{const _co=cityOpts;cityOpts=function(){const o=_co();try{const G=p&&p.leg;
  if(G&&G.proj)o.key+='|vm:'+VM_PROJ.map(x=>G.proj[x.id]?G.proj[x.id].state:'-').join(',');
  }catch(e){errLog(e)}return o}}
/* App registrieren */
APPS.push(['vermaechtnis','Vermächtnis',0xE3B341,'<path d="M4 21h16M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9M3 12l9-7 9 7z"/>','linear-gradient(135deg,#F6D365,#B8860B 60%,#6E4E00)']);
APP.vermaechtnis=APPS[APPS.length-1];
{const f=FOLD.find(x=>x[0]==='geld');if(f&&!f[3].includes('vermaechtnis'))f[3].push('vermaechtnis')}
{const _av=appVisible;appVisible=function(id){if(id==='vermaechtnis')return vmVisible();return _av(id)}}
{const _bo=badgeOf;badgeOf=function(id){if(id==='vermaechtnis'){const L=p&&p.leg;
  return L&&L.found&&L.decideY!==p.age?'!':0}return _bo(id)}}
function vmBar(v){return '<div class="vmbar"><i style="width:'+clamp(v,0,100)+'%"></i></div>'}
function viewVermaechtnis(){const L=vmEnsure();vmUnlockCheck(true);
  const leg=vmLegacy(),up=vmUpkeep();
  let h='<section class="vm"><div class="vmhead"><div><b>🏛️ Vermächtnis</b><small>Was bleibt von dir, wenn das Geld keine Rolle mehr spielt?</small></div>'+
    (leg.title?'<span class="vmtitle">'+esc(leg.title)+'</span>':'')+'</div>';
  h+='<div class="vmstats"><div><small>Vermögen</small><b>'+eur(netWorth())+'</b></div>'+
    '<div><small>Legacy-Punkte</small><b>'+leg.pts+'</b></div>'+
    '<div><small>Unterhalt / Jahr</small><b>'+eur(up)+'</b></div></div>';
  h+='<div class="vmtabs">'+[['projekte','🏗️ Projekte'],['leben','✨ Lebensstil'],['stiftung','🤲 Stiftung'],['bilanz','📜 Bilanz']]
    .map(([k,n])=>'<button class="vmtab'+(vmTab===k?' on':'')+'" data-a="vm_tab" data-g="'+k+'">'+n+'</button>').join('')+'</div>';
  if(vmTab==='projekte'){
    h+='<p class="vmnote">Großprojekte zahlst du in Bauraten pro Jahr. Baustelle und fertiges Gebäude stehen in der Stadt — goldenes Dach, Fahne, dein Name.</p>';
    VM_PROJ.forEach(x=>{const st=L.proj[x.id];const rate=Math.round(px$(x.cost)/x.years);
      h+='<div class="vmcard'+(st&&st.state==='fertig'?' done':'')+'"><div class="vmrow"><b>'+x.ico+' '+x.n+'</b>'+
        (st?(st.state==='fertig'?'<span class="vmchip gold">Eröffnet</span>':'<span class="vmchip">🏗️ noch '+st.left+' Jahr(e)</span>'):'')+'</div>'+
        '<p>'+x.d+'</p><div class="vmmeta"><span>Kosten '+eur(px$(x.cost))+(x.years>1?' in '+x.years+' Raten à '+eur(rate):'')+'</span>'+
        '<span>Unterhalt '+eur(px$(x.upkeep))+'/Jahr</span><span>'+x.eff+'</span><span>+'+x.pts+' Legacy</span></div>';
      if(st&&st.state==='bau')h+=vmBar((1-st.left/x.years)*100);
      if(!st)h+='<div class="btns">'+btn('vm_proj',x.id,'Baubeginn ('+eur(rate)+')','o',p.money<rate||!!p.prison)+'</div>';
      h+='</div>'})}
  else if(vmTab==='leben'){
    h+='<p class="vmnote">Freiwillig, aber echt: Kaufpreis plus Unterhalt jedes Jahr. Verkaufen geht jederzeit zum Wiederverkaufswert.</p>';
    VM_LIFE.forEach(x=>{const own=L.life[x.id];const cost=px$(x.cost);
      h+='<div class="vmcard'+(own?' done':'')+'"><div class="vmrow"><b>'+x.ico+' '+x.n+'</b>'+
        (own?'<span class="vmchip gold">Deins seit '+own.since+'</span>':'')+'</div><p>'+x.d+'</p>'+
        '<div class="vmmeta"><span>Kauf '+eur(cost)+'</span><span>Unterhalt '+eur(px$(x.upkeep))+'/Jahr</span><span>'+x.eff+'</span>'+
        '<span>Verkauf ca. '+eur(Math.round(cost*x.resale))+'</span></div><div class="btns">'+
        (own?btn('vm_sell',x.id,'Verkaufen (+'+eur(Math.round(cost*x.resale))+')','g',!!p.prison)
            :btn('vm_buy',x.id,'Kaufen ('+eur(cost)+')','o',p.money<cost||!!p.prison))+'</div></div>'})}
  else if(vmTab==='stiftung'){
    if(!L.found){
      h+='<div class="vmcard"><b>🤲 Deine eigene Stiftung</b><p>Statt nur im Testament: Kapital einzahlen, jedes Jahr entscheidest du im Stiftungsrat, wofür 5 % des Kapitals arbeiten — Kinder, Gesundheit, Stadt, Forschung oder Sport. Das Kapital selbst wächst mit 4 % pro Jahr.</p>'+
        '<div class="btns">'+[500000,1000000,2500000].map(v=>btn('vm_found_new',String(v),'Gründen mit '+eur(px$(v)),'o',p.money<px$(v)||!!p.prison)).join('')+'</div>'+
        '<p class="vmnote">Tipp: Mit dem Stiftungshaus (Projekte) wirkt jede Ausschüttung 50 % stärker.</p></div>'}
    else{const F=L.found,pay=Math.max(10000,Math.round(F.capital*.05));
      h+='<div class="vmcard done"><div class="vmrow"><b>🤲 Stiftung '+esc(p.last)+'</b><span class="vmchip gold">seit '+F.since+'</span></div>'+
        '<div class="vmmeta"><span>Kapital '+eur(F.capital)+'</span><span>Ausschüttung '+eur(pay)+'/Jahr</span>'+
        '<span>Bisher ausgeschüttet '+eur(L.given)+'</span>'+(F.focus?'<span>Zuletzt: '+esc((VM_FOCUS.find(f=>f[0]===F.focus)||[])[1]||F.focus)+'</span>':'')+'</div>'+
        (L.decideY!==p.age?'<p>Der Stiftungsrat wartet: Wohin fließt das Geld dieses Jahr?</p><div class="btns">'+btn('vm_decide',null,'Jetzt entscheiden','o',!!p.prison)+'</div>'
          :'<p>Für dieses Jahr ist entschieden. Nächstes Jahr tagt der Rat wieder.</p>')+
        '<div class="btns">'+[500000,1000000].map(v=>btn('vm_found_top',String(v),'Kapital +'+eur(px$(v)),'g',p.money<px$(v)||!!p.prison)).join('')+'</div></div>';
      h+='<div class="vmcard"><b>Wofür deine Stiftung arbeiten kann</b>'+VM_FOCUS.map(([k,n,d])=>row(n,d)).join('')+'</div>'}}
  else{
    h+='<div class="vmcard"><div class="vmrow"><b>📜 Deine Legacy-Bilanz</b><b class="vmpts">'+leg.pts+' Punkte</b></div>'+
      (leg.title?'<p>Titel: <b>'+esc(leg.title)+'</b> — so wird man sich an dich erinnern.</p>':'<p>Noch kein Titel. Ab 50 Punkten bist du „Großzügig“, ab 150 „Wohltäter/in der Stadt“, ab 500 „Vermächtnis für Generationen“.</p>')+
      (leg.rows.length?leg.rows.map(([n,v])=>row(n,'','<b>+'+v+'</b>')).join(''):'<p class="vmnote">Noch nichts gebaut, gestiftet oder hinterlassen. Projekte, Stiftung und ein Stiftungs-Testament zählen.</p>')+
      '<p class="vmnote">Insgesamt ins Vermächtnis investiert: '+eur(L.spent)+' · Stiftung ausgeschüttet: '+eur(L.given)+'</p></div>'}
  h+='</section>';return h}
{const _va=viewApp;viewApp=function(id){
  if(id!=='vermaechtnis')return _va(id);
  const A=APP.vermaechtnis;
  return '<div class="appbar"><button class="back pill" data-a="goto" data-g="home" aria-label="Zurück zum Handy"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Handy</span></button><span class="ic" style="background:'+A[4]+'"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+A[3]+'</svg></span><h2>Vermächtnis</h2><span class="chip actchip">'+akt(p.act)+'</span></div>'+
    (p.prison?card('','<p class="note">Im Gefängnis nicht verfügbar. Dein Vermächtnis wartet draußen.</p>'):viewVermaechtnis())}}
/* Bank-App: Hinweis, sobald das Ziel in Reichweite ist */
HOOK.on('view:app',(h,id)=>{if(id!=='bank'||p.age<18)return undefined;
  if(vmVisible())return h+card('🏛️ Vermächtnis','<p class="note">Großprojekte, Lebensstil und deine Stiftung warten in der Vermächtnis-App.</p>'+btn('goto','vermaechtnis','Öffnen','o'));
  const nw=netWorth();if(nw>=500000)return h+card('🏛️ Vermächtnis in Sicht','<p class="note">Ab 1 Mio. € Nettovermögen schaltet sich die Vermächtnis-App frei: Großprojekte in der Stadt, Lebensstil mit Unterhalt, eigene Stiftung. Dir fehlen noch '+eur(VM_UNLOCK-nw)+'.</p>');
  return undefined},50,'vermaechtnis-bank');
/* Testament: eigene Stiftung einbinden */
HOOK.on('view:app',(h,id)=>{if(id!=='familie')return undefined;const L=p.leg;
  if(L&&L.found)return h+card('🤲 Deine Stiftung','<p class="note">Kapital '+eur(L.found.capital)+', bisher ausgeschüttet '+eur(L.given)+'.</p>'+
    (p.will==='stiftung'?'<p class="note">Dein Testament lässt das Erbe an deine eigene Stiftung gehen — sie führt dein Werk fort.</p>'
      :'<p class="note">Tipp: Im Testament-Tab kannst du das Erbe an deine Stiftung gehen lassen.</p>')+
    btn('goto','vermaechtnis','Stiftung öffnen','g'));
  return undefined},50,'vermaechtnis-testament');
/* Lebensende: Legacy-Wertung auf Grabstein-Bilanz */
HOOK.on('view:death',h=>{try{const leg=vmLegacy();if(!leg.pts)return undefined;
  const c='<section class="card"><h2 class="h">🏛️ Vermächtnis</h2>'+
    (leg.title?'<p style="text-align:center"><b style="font-size:19px">'+esc(leg.title)+'</b><br><span class="note">'+leg.pts+' Legacy-Punkte — nicht nur der Kontostand zählt.</span></p>'
      :'<p class="note" style="text-align:center">'+leg.pts+' Legacy-Punkte</p>')+
    leg.rows.map(([n,v])=>row(n,'','<b>+'+v+'</b>')).join('')+'</section>';
  const a=h.indexOf('id="again"'),i=a>=0?h.lastIndexOf('<button',a):-1;
  return i>=0?h.slice(0,i)+c+h.slice(i):h+c}catch(e){errLog(e,'vermaechtnis-death')}},60,'vermaechtnis');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 37_stadt_reagiert.js. */
