/* ================= Unterwelt: Kriminalitätsweg „Von der Straße zum Ring“ =================
   Fünf Stufen wie eine Karriere: Kleinkram → Einbrecher → Bandenmitglied → Eigene Leute → Ring-Anführer/in.
   Kern ist die Fahndung (0–5 Sterne, p.wanted): Sie steigt pro krummer Tour, sinkt bei Ruhe und macht
   Erwischt-Wahrscheinlichkeiten berechenbar statt zufällig. Gefängnis ist kürzer und seltener
   als früher; dafür gibt es Banden-Schulden, Rivalen, Rache und einen echten Ausstieg.
   Zustand additiv in p.crime, alte Saves laden unverändert. Die vorhandene Bande (p.gang),
   Schwarzgeld (p.dirty) und Verstecke bleiben die Basis und werden hier nur ausgebaut. */
const UW_STAGES=['Kleinkram','Einbrecher','Bandenmitglied','Eigene Leute','Ring-Anführer/in'];
const UW_REP=[0,15,40,90,160]; // Straßenruf-Schwellen je Stufe
const UW_COUPS=[
 // Stufe 1: Kleinkram
 [{id:'klau2',n:'Ladendiebstahl',d:'Kleinigkeiten mitgehen lassen. Kaum Risiko, kaum Geld.',loot:[30,220],succ:.8,heat:.25,jail:0,rep:2,sk:'charme',prep:0},
  {id:'hehl',n:'Hehlerei',d:'„Gefundene“ Sachen weiterverkaufen.',loot:[120,600],succ:.72,heat:.35,jail:0,rep:3,sk:'charme',prep:50},
  {id:'tasche2',n:'Taschendiebstahl',d:'In der vollen Fußgängerzone.',loot:[80,500],succ:.68,heat:.4,jail:1,rep:3,sk:'charme',prep:0}],
 // Stufe 2: Einbrecher
 [{id:'wohnung',n:'Einbruch: Wohnung',d:'Ein Fenster im Erdgeschoss steht offen.',loot:[900,4500],succ:.64,heat:.55,jail:1,rep:5,sk:'schloss',prep:200},
  {id:'laden',n:'Einbruch: Laden',d:'Nachts durch die Hintertür, Kasse und Ware.',loot:[2500,9000],succ:.58,heat:.65,jail:2,rep:6,sk:'schloss',prep:500},
  {id:'villa2',n:'Einbruch: Villa',d:'Alarmanlage, Hund, aber auch ein Tresor.',loot:[6000,20000],succ:.5,heat:.8,jail:2,rep:8,sk:'schloss',prep:1200}],
 // Stufe 3: Bandenmitglied (Anführer/in gibt Anteil)
 [{id:'liefer2',n:'Lieferung für den Anführer',d:'Ein Päckchen ohne Fragen von A nach B.',loot:[2000,6000],succ:.72,heat:.4,jail:1,rep:5,sk:'fahren',prep:300,cut:.3},
  {id:'schutz2',n:'Schutzgeld eintreiben',d:'Ladenbesitzer „überzeugen“.',loot:[4000,12000],succ:.62,heat:.6,jail:1,rep:7,sk:'kampf',prep:500,cut:.3},
  {id:'lager2',n:'Lagerhaus ausräumen',d:'Ware für eine ganze Woche Arbeit.',loot:[10000,35000],succ:.52,heat:.85,jail:2,rep:10,sk:'schloss',prep:2500,cut:.35}],
 // Stufe 4: Eigene Leute
 [{id:'revier2',n:'Revierkampf',d:'Die Rivalen müssen aus deinem Viertel.',loot:[6000,18000],succ:.6,heat:.7,jail:2,rep:10,sk:'kampf',prep:2000},
  {id:'transport',n:'Geldtransport abfangen',d:'Route und Zeit sind bekannt. Der Rest ist Timing.',loot:[15000,45000],succ:.54,heat:.9,jail:3,rep:14,sk:'fahren',prep:6000},
  {id:'tresor',n:'Tresor einer Filiale',d:'Deine Leute, dein Plan, dein Risiko.',loot:[20000,60000],succ:.5,heat:.95,jail:3,rep:16,sk:'schloss',prep:9000}],
 // Stufe 5: Ring-Anführer/in
 [{id:'hafen2',n:'Container im Hafen',d:'Ein Container, der offiziell nie ankam.',loot:[40000,130000],succ:.5,heat:1,jail:3,rep:18,sk:'charme',prep:20000},
  {id:'grosscoup',n:'Die große krumme Tour',d:'Monate Planung. Einmal alles.',loot:[70000,220000],succ:.46,heat:1,jail:4,rep:24,sk:'schloss',prep:40000}]];
const UW_LAWYER=[['Kein Anwalt',0,0],['Pflichtverteidiger',3000,.12],['Staranwalt',15000,.25],['„Der Professor“',50000,.4]];
let uwTab='coups';
function uwEnsure(){if(!p)return null;
  if(!p.crime||typeof p.crime!=='object')p.crime={};
  const c=p.crime,d={in:false,rep:0,crew:0,loyal:55,debt:0,terr:[],rival:20,prep:0,coup:null,lawyer:0,clean:false,past:false,coups:0,caught:0,stage:1,quiet:0,warnY:-1,exitY:-1};
  for(const k in d)if(c[k]==null)c[k]=Array.isArray(d[k])?[]:d[k];
  if(p.gang){c.in=true;c.clean=false;c.rep=Math.max(c.rep,p.gang.rep||0)}
  c.stage=uwStage(c);return c}
function uwStage(c){c=c||p.crime;if(!c)return 1;let s=1;UW_REP.forEach((t,i)=>{if(c.rep>=t)s=i+1});
  if(s>=3&&!p.gang&&!(c.crew>0))s=2;                 // Bandenmitglied nur mit Bande
  if(s>=4&&!(c.crew>=1))s=3;                          // Eigene Leute braucht Leute
  if(s>=5&&!(c.crew>=4&&c.terr.length>=2))s=4;        // Ring-Anführer/in braucht Leute und Gebiete
  return s}
function uwSync(){const c=uwEnsure();if(!c)return;c.stage=uwStage(c);
  if(p.gang){p.gang.rep=Math.max(p.gang.rep||0,c.rep);const want=[0,0,1,3,4][c.stage-1]||0;
    if(p.gang.rank<want){p.gang.rank=want;log('Aufstieg in der Unterwelt: Du bist jetzt '+UW_STAGES[c.stage-1]+'.');if(c.stage>=5)mile('Ring-Anführer/in','star')}}}
function uwVisible(){if(!p||!p.alive||p.age<14)return false;
  if(typeof kidMode==='function'&&kidMode())return false;
  const c=p.crime;return !!(c&&c.in&&!c.clean)}
function uwEnter(silent){const c=uwEnsure();if(!c||p.age<14)return false;
  if(c.clean){c.rep=Math.floor(c.rep/2);c.clean=false;log('Die Vergangenheit hat dich wieder. Du bist zurück in der Unterwelt.')}
  if(!c.in){c.in=true;if(!silent)log('Du kennst jetzt die Leute, die man kennen muss. Die Unterwelt-App ist auf deinem Handy.')}
  uwSync();return true}
function uwCoupList(){const c=uwEnsure();return UW_COUPS[c.stage-1]}
function uwNextCoup(){const c=uwEnsure();if(c.coup&&UW_COUPS.flat().some(x=>x.id===c.coup))return UW_COUPS.flat().find(x=>x.id===c.coup);
  const L=uwCoupList();return L[Math.abs((p.seed||1)+p.age*7+c.coups*13)%L.length]}
function uwChance(cp){const c=uwEnsure();
  let s=cp.succ+(p.sk[cp.sk]||0)/450+c.prep*.12+Math.min(6,c.crew)*.015-(p.wanted||0)*.055-c.rival/600;
  if((p.props||[]).some(x=>x.use==='versteck'))s+=.03;
  if(p.sm&&(p.sm.fol||0)>=50000)s-=.04; // berühmt sein hilft nicht beim Klauen
  return clamp(s,.12,.95)}
function uwRiskTxt(cp){const s=uwChance(cp);return s>=.75?'geringes Risiko':s>=.6?'machbar':s>=.45?'riskant':'sehr riskant'}
function uwHeat(cp){const c=uwEnsure();let h=cp.heat*.55-c.prep*.15;if((p.props||[]).some(x=>x.use==='versteck'))h-=.15;
  if(ch(clamp(h,.05,1)))p.wanted=Math.min(5,(p.wanted||0)+1)}
function uwCaught(cp,txt){const c=uwEnsure();c.caught++;c.rep=Math.max(0,c.rep-4);c.loyal=Math.max(0,c.loyal-6);
  const law=UW_LAWYER[c.lawyer],lawCost=Math.round(px$(law[1])*(1+c.stage*.15)),bribe=Math.round(px$(2000)*(1+c.stage*1.5));
  const jail=Math.max(cp.jail?1:0,cp.jail-(c.lawyer>=2?1:0));
  const opts=[];
  if(cp.jail>0&&p.money>=lawCost)opts.push(['Anwalt einschalten ('+eur(lawCost)+')',()=>{p.money-=lawCost;
    if(ch(.55+law[2]+c.rep/500)){p.wanted=Math.max(0,(p.wanted||0)-1);return 'Dein Anwalt zerlegt die Beweislage. Verfahren eingestellt — aber die Polizei kennt jetzt dein Gesicht.'}
    return uwJail(Math.max(1,jail-1),'Trotz Anwalt verurteilt.') }]);
  if(p.money>=bribe)opts.push(['Zeugen „überzeugen“ ('+eur(bribe)+')',()=>{p.money-=bribe;addRuf(-6);
    if(ch(.55+c.rep/500)){p.wanted=Math.max(0,(p.wanted||0)-1);return 'Der Zeuge erinnert sich an nichts mehr. Praktisch.'}
    p.wanted=Math.min(5,(p.wanted||0)+1);return uwJail(jail+1,'Die Einschüchterung fliegt auf. Das Gericht ist nicht amüsiert.')}]);
  if(c.rep>=40)opts.push(['Die Leute halten dicht',()=>{c.loyal=Math.max(0,c.loyal-18);
    if(ch(.35+c.loyal/200))return 'Niemand redet. Die Polizei muss dich laufen lassen — deine Leute haben was gut bei dir.';
    return uwJail(jail,'Einer deiner Leute hat geredet.')}]);
  opts.push([cp.jail>0?'Strafe absitzen':'Geldstrafe zahlen',()=>cp.jail>0?uwJail(jail,'Das Gericht verurteilt dich.'):((p.money-=px$(500)),add('gl',-6),'Erwischt! Geldstrafe: '+eur(px$(500))+'.')]);
  dialog('Erwischt!',txt+' Die Polizei hat dich. Wie kommst du da raus?',opts);
  return 'Erwischt bei: '+cp.n}
function uwJail(y,why){const c=uwEnsure();y=Math.min(3,Math.max(1,y));p.prison=y;p.wanted=Math.max(0,(p.wanted||0)-2);p.job=null;add('gl',-12);addRuf(-8);
  try{ach('knast')}catch(e){errLog(e)}sel='jva';
  if(p.gang&&c.debt>0)c.debt=Math.round(c.debt*1.2);
  news(p.first+' '+p.last+' muss ins Gefängnis','lokal');
  return why+' '+y+' Jahr(e) Gefängnis.'}
function uwDoCoup(id){const c=uwEnsure();if(!c||!c.in||p.prison||p.age<14)return null;
  const cp=id&&id!=='auto'?UW_COUPS.flat().find(x=>x.id===id):uwNextCoup();
  if(!cp||UW_COUPS[c.stage-1].indexOf(cp)<0)return null;
  p.crimes++;c.coups++;c.quiet=0;addRuf(-3);
  const prep=c.prep;c.prep=0;c.coup=null;
  if(ch(uwChance(cp))){let loot=R(cp.loot[0],cp.loot[1]);loot=Math.round(px$(loot));
    if(cp.cut)loot=Math.round(loot*(1-cp.cut));
    if(c.crew>0)loot=Math.round(loot*(1+Math.min(6,c.crew)*.04));
    c.rep+=cp.rep;c.loyal=Math.min(100,c.loyal+4);uwHeat(cp);uwSync();
    p.sk[cp.sk]=Math.min(100,(p.sk[cp.sk]||0)+2);
    let t;
    if(loot>=1000){p.dirty=(p.dirty||0)+loot;t=cp.n+' geglückt: +'+eur(loot)+' Schwarzgeld.'+(cp.cut?' Der Anführer hat seinen Anteil schon genommen.':'')}
    else{p.money+=loot;t=cp.n+' geglückt: +'+eur(loot)+'.'}
    if(c.stage>=5&&ch(.5))news('Mysteriöse krumme Tour in '+cityName(p.seed),'gross','Die Polizei tappt im Dunkeln. Die Stadt rätselt, wer dahintersteckt.');
    log(t);checkAch();save();render();dialog(cp.n,t+'\n\nFahndung: '+(p.wanted||0)+' von 5 · Straßenruf: '+c.rep,[['Weiter',null]]);
    return t}
  // Fehlschlag: Flucht oder erwischt
  uwHeat(cp);
  if(ch(clamp(.55+prep*.15+Math.min(6,c.crew)*.02-(p.wanted||0)*.04,.1,.85))){
    c.rep=Math.max(0,c.rep-2);const t=cp.n+' ist schiefgegangen, aber du bist entkommen. Die Fahndung steigt.';
    log(t);save();render();dialog(cp.n,t,[['Knapp',null]]);return t}
  const t=uwCaught(cp,cp.n+' ist schiefgegangen.');
  log(t);checkAch();save();render();return t}
function uwYear(){if(!p||!p.alive)return;const c=uwEnsure();if(!c)return;
  // Ruhe senkt die Fahndung zusätzlich (der -1 aus dem Jahreswechsel kommt dazu)
  if(c.in&&!p.prison){c.quiet++;
    if(c.quiet>=1&&(p.wanted||0)>0){p.wanted=Math.max(0,p.wanted-1);log('Es ist ruhiger um dich geworden. Die Fahndung sinkt.')}
    // Warnung vor dem Zugriff
    if((p.wanted||0)>=3&&c.warnY!==p.age){c.warnY=p.age;
      p.q.push({id:'uw_warn'});}
    // Zugriff bei hoher Fahndung — aber mit Vorwarnung und Ausweg, kein Zufalls-Knast
    if((p.wanted||0)>=5&&!p.prison&&ch(.25))p.q.push({id:'uw_raid'});
    // Lohn für die Leute und Gebiets-Einnahmen
    if(c.crew>0){const wage=c.crew*px$(3500);let pay=wage;
      const fromDirty=Math.min(p.dirty||0,pay);p.dirty-=fromDirty;pay-=fromDirty;p.money-=pay;
      if(p.money<-20000&&c.loyal<40){c.crew=Math.max(0,c.crew-1);log('Einer deiner Leute geht: Du zahlst zu schlecht. Leute: '+c.crew+'.')}
      c.loyal=clamp(c.loyal+(p.money>=0?2:-6),0,100)}
    if(c.terr.length){const inc=c.terr.length*R(6000,14000);p.dirty=(p.dirty||0)+Math.round(px$(inc));
      log('Schutzgeld aus deinen Gebieten: +'+eur(Math.round(px$(inc)))+' Schwarzgeld.')}
    // Rivalen-Druck
    c.rival=clamp(c.rival+R(-6,10)+(c.terr.length*3),0,100);
    if(c.rival>=75&&ch(.4)){p.q.push({id:'uw_rival'});c.rival=45}
    // Schulden wachsen, Bande wird ungeduldig
    if(c.debt>0){c.debt=Math.round(c.debt*1.2);
      if(c.debt>60000&&ch(.4))p.q.push({id:'uw_debt'})}
    // Klick-Ruhm verrät dich
    if(p.sm&&(p.sm.fol||0)>=100000&&(p.wanted||0)>=3&&ch(.3)){p.wanted=Math.min(5,p.wanted+1);
      log('Ein Fan hat dich erkannt und der Polizei einen Tipp gegeben. Die Fahndung steigt.')}
    // Kinder reagieren
    (p.kids||[]).forEach(k=>{const ka=p.age-k.b;if(ka>=12&&ka<=25&&ch(.12)){
      if(ch(.5)){k.rel=Math.min(100,(k.rel||50)+6);log(k.n+' findet dein Leben aufregend und will „auch mal mit“ – du redest es ihm/ihr aus.')}
      else{k.rel=Math.max(0,(k.rel||50)-8);log(k.n+' hat von deinen Geschäften gehört und geht auf Abstand.')}}});
  }
  // Vergangenheit nach dem Ausstieg
  if(c.clean&&c.past&&!p.prison&&(c.exitY<0||p.age-c.exitY<=10)&&ch(.08))p.q.push({id:'uw_past'}); // Fairer: Vergangenheit nur 10 Jahre, 8 % statt 14 %
  uwSync()}
/* Ereignisse */
QEV.uw_warn=()=>E('Polizei im Viertel','Ein Bekannter warnt dich: „Die Polizei fragt in deinem Viertel herum. Nach dir.“ Deine Fahndung steht bei '+(p.wanted||0)+' von 5.',
  ()=>true,[['Ruhig bleiben (dieses Jahr keine krumme Tour)',()=>{const c=uwEnsure();c.quiet=Math.max(c.quiet,1);return 'Du tauchst ab. Keine krummen Touren, keine Spuren.'}],
  ['Anwalt vorbereiten ('+eur(px$(4000))+')',()=>{p.money-=px$(4000);const c=uwEnsure();c.lawyer=Math.max(c.lawyer,1);return 'Dein Anwalt ist informiert und hat alle Nummern. Falls sie kommen, bist du vorbereitet.'}],
  ['Ignorieren',()=>{p.wanted=Math.min(5,(p.wanted||0)+1);return 'Du machst weiter wie bisher. Die Polizei sammelt weiter.'}]]);
QEV.uw_raid=()=>E('Zugriff!','Blaulicht vor deiner Tür. Die Fahndung war zu hoch — jetzt steht die Polizei im Flur.',
  ()=>true,[['Anwalt rufen',()=>{const c=uwEnsure(),law=UW_LAWYER[c.lawyer],cost=Math.round(px$(law[1])*(1+c.stage*.3));
      if(p.money<cost)return 'Du kannst dir den Anwalt nicht leisten. '+uwJail(R(1,2),'Festgenommen.');p.money-=cost;
      if(ch(.4+law[2]+c.rep/700)){p.wanted=2;return 'Dein Anwalt findet Formfehler. Du kommst frei, aber die Fahndung bleibt bei 2.'}
      return uwJail(R(1,3),'Trotz Anwalt: Haftbefehl.')}],
  ['Durchs Fenster fliehen',()=>{if(ch(.4+(p.sk.kampf||0)/300)){p.wanted=5;add('ge',-6);return 'Du entkommst über die Dächer, verletzt und jetzt landesweit gesucht.'}
      return uwJail(R(2,3),'Am Zaun erwischt.')}],
  ['Ergeben',()=>{p.wanted=1;return uwJail(1,'Du ergibst dich. Das Gericht rechnet es dir an.')}]]);
QEV.uw_rival=()=>E('Rivalen-Bande','Die Konkurrenz will deine Gebiete. Nachts brennt ein Auto vor deinem Versteck — eine Nachricht.',
  ()=>true,[['Zurückschlagen (Leute)',()=>{const c=uwEnsure();
      if(ch(.4+Math.min(6,c.crew)*.07+c.rep/500)){c.rep+=8;c.rival=20;return 'Deine Leute gewinnen den Revierkampf. Die Rivalen ziehen sich zurück.'}
      c.crew=Math.max(0,c.crew-1);add('ge',-10);return 'Der Kampf geht schief. Einer deiner Leute liegt im Krankenhaus, die Truppe schrumpft.'}],
  ['Gebiet abgeben',()=>{const c=uwEnsure();if(c.terr.length)c.terr.pop();c.rep=Math.max(0,c.rep-8);return 'Du gibst ein Gebiet ab. Frieden, aber dein Ruf leidet.'}],
  ['Verhandeln ('+eur(px$(15000))+')',()=>{p.money-=px$(15000);const c=uwEnsure();c.rival=25;return 'Geld wechselt den Besitzer, die Grenzen werden neu gezogen. Vorerst Ruhe.'}]]);
QEV.uw_debt=()=>E('Die Bande will ihr Geld','Deine Schulden bei der Bande sind auf '+eur(uwEnsure().debt)+' gewachsen. Der Anführer schickt zwei Leute vorbei, die sehr freundlich lächeln.',
  ()=>true,[['Sofort zahlen',()=>{const c=uwEnsure();if(p.money<c.debt)return 'Du hast nicht genug. Sie geben dir ein Jahr — mit Zinsen.';p.money-=c.debt;c.debt=0;return 'Schulden beglichen. Der Anführer nickt anerkennend.'}],
  ['Aufschub erbitten',()=>{const c=uwEnsure();c.loyal=Math.max(0,c.loyal-15);c.debt=Math.round(c.debt*1.15);return 'Ein Jahr Aufschub. Aber man vergisst nicht, wer schuldet.'}],
  ['Sich verstecken',()=>{add('ge',-12);add('gl',-8);return 'Sie finden dich trotzdem. Krankenhaus statt Friedhof — diesmal.'}]]);
QEV.uw_past=()=>E('Die Vergangenheit klopft','Ein alter Bekannter aus der Unterwelt steht vor deiner Tür: „Du schuldest uns noch was. Oder wir erzählen deiner Familie alles.“',
  ()=>true,[['Zahlen ('+eur(px$(12000))+')',()=>{p.money-=px$(12000);return 'Du zahlst. Er verschwindet — hoffentlich für immer.'}],
  ['Ablehnen',()=>{if(ch(.5)){p.wanted=Math.min(5,(p.wanted||0)+2);return 'Ein anonymer Tipp an die Polizei. Die Fahndung steigt.'}return 'Er blufft nur. Du hörst nie wieder von ihm.'}],
  ['Wieder einsteigen',()=>{uwEnter(true);return 'Du bist zurück im Geschäft. Manche Türen schließen sich nie ganz.'}]]);
/* Aktionen */
HOOK.on('act',(id,arg)=>{
  if(!String(id).startsWith('uw_'))return undefined;
  const c=uwEnsure();if(!c)return 1;const lock=!!p.prison;
  switch(id){
  case 'uw_tab':uwTab=arg;render();return 1;
  case 'uw_enter':if(p.age<14||lock)return 1;const wasIn=c.in&&!c.clean;uwEnter();if(wasIn){render();return 1}if(p.age>=16&&!p.gang&&c.rep>=25&&!(p.pol&&p.pol.lvl>=2)){/* Angebot des Anführers in der App */}
    done('Die Unterwelt-App ist jetzt auf deinem Handy.');return 1;
  case 'uw_boss':{if(p.gang||p.age<16||lock||(p.pol&&p.pol.lvl>=2))return 1;
    if(p.pol){p.pol=null;log('Deine Partei hat dich ausgeschlossen.')}
    p.gang={n:pick(GANGS),rank:0,rep:c.rep};c.in=true;c.clean=false;addRuf(-10);uwSync();
    done('Der Anführer der '+p.gang.n+' nimmt dich auf. Ab jetzt gibt es Aufträge — und einen Anteil für ihn.');return 1}
  case 'uw_prep':{if(!c.in||lock||!useAct())return 1;const cp=uwNextCoup();const cost=Math.round(px$(cp.prep)*(c.prep+1));
    if(c.prep>=2){toast('Besser vorbereitet geht nicht.');refundAct();return 1}
    if(p.money<cost){toast('Vorbereitung kostet '+eur(cost)+'.');refundAct();return 1}
    p.money-=cost;c.prep++;done('Vorbereitung Stufe '+c.prep+': Route, Zeiten, Fluchtweg. Erfolgschance steigt, Fahndungs-Risiko sinkt.');return 1}
  case 'uw_coup':if(!c.in||lock||!useAct())return 1;uwDoCoup(arg);return 1;
  case 'uw_skip':c.coup=null;c.prep=0;done('Du lässt die Tour sausen. Der Anführer merkt sich das.');c.loyal=Math.max(0,c.loyal-3);return 1;
  case 'uw_hire':{if(!c.in||lock||c.rep<80)return 1;const cost=px$(8000);
    if(p.money<cost){toast('Anwerben kostet '+eur(cost)+' Handgeld.');return 1}
    p.money-=cost;c.crew++;c.loyal=Math.min(100,c.loyal+3);uwSync();
    done('Neues Mitglied angeworben. Leute: '+c.crew+' (Lohn '+eur(px$(3500))+' pro Person und Jahr).');return 1}
  case 'uw_fire':if(c.crew<=0)return 1;c.crew--;c.loyal=Math.max(0,c.loyal-5);done('Mitglied entlassen. Leute: '+c.crew+'.');return 1;
  case 'uw_terr':{if(!c.in||lock||c.rep<90)return 1;
    let idx=arg==='auto'?DIST.findIndex((d,i)=>!c.terr.includes(i)):+arg;
    if(idx<0||c.terr.includes(idx))return 1;const cost=px$(25000);
    if(p.money<cost){toast('Ein Gebiet zu übernehmen kostet '+eur(cost)+' (Leute, Druck, Bestechung).');return 1}
    p.money-=cost;c.terr.push(idx);c.rival=Math.min(100,c.rival+15);uwSync();
    done(DIST[idx][0]+' gehört jetzt dir. Schutzgeld fließt — aber die Rivalen schauen hin.');return 1}
  case 'uw_lawyer':{const t=+arg;if(!UW_LAWYER[t]||t<=c.lawyer)return 1;const cost=px$(UW_LAWYER[t][1]*2);
    if(p.money<cost){toast('Der Anwalt verlangt '+eur(cost)+' Vorschuss.');return 1}
    p.money-=cost;c.lawyer=t;done(UW_LAWYER[t][0]+' steht ab jetzt auf deiner Kurzwahl.');return 1}
  case 'uw_loan':{if(!c.in||lock)return 1;const v=px$(20000);c.debt+=v;p.money+=v;
    done('Die Bande leiht dir '+eur(v)+'. Zinsen: 20 % pro Jahr. Sie vergessen nie.');return 1}
  case 'uw_debt':{if(c.debt<=0)return 1;const v=Math.min(c.debt,Math.max(0,p.money));
    if(v<=0){toast('Kein Geld zum Tilgen.');return 1}c.debt-=v;p.money-=v;
    done(v>=c.debt+v?'Schulden bei der Bande komplett beglichen.':'Schulden getilgt: '+eur(v)+'. Rest: '+eur(c.debt)+'.');return 1}
  case 'uw_wash':{if(!p.dirty||lock)return 1;const rate=c.stage>=5?.78:.62;const v=Math.round(p.dirty*rate);
    p.money+=v;p.dirty=0;done('Gewaschen: '+eur(v)+' sauberes Geld'+(c.stage>=5?' (dein Ring wäscht günstiger).':'.'));return 1}
  case 'uw_exit':{if(!c.in||lock)return 1;
    if(c.debt>0){dialog('Ausstieg','Die Bande lässt dich nicht gehen, solange du '+eur(c.debt)+' schuldest. Erst tilgen, dann reden.',[['Verstanden',null]]);return 1}
    const danger=.06+c.stage*.04+(c.terr.length*.03); // Fairer: Stufe 1-2 fast sicher, Ring max. ~32 %
    c.in=false;c.clean=true;c.past=true;c.exitY=p.age;c.crew=0;c.terr=[];c.prep=0;
    const gn=p.gang?p.gang.n:null;p.gang=null;p.wanted=Math.max(0,(p.wanted||0)-2);addRuf(10);
    if(ch(danger)){add('ge',-12);add('gl',-6);done('Der Ausstieg kostet dich fast das Leben: Krankenhaus, Narben, aber du bist raus. Die Unterwelt-App verschwindet von deinem Handy.')}
    else{add('gl',10);mile('Sauber geworden','star');done('Du bist raus'+(gn?' bei den '+gn:'')+'. Neuer Alltag, alte Vergangenheit — die App ist weg.')}
    if(tab==='unterwelt')tab='home';save();render();return 1}
  }
  return undefined},40,'unterwelt');
HOOK.on('year',()=>{try{uwYear()}catch(e){errLog(e,'unterwelt')}},60,'unterwelt');
/* Stadt: eigene Gebiete gold markieren */
HOOK.on('pins',()=>{try{const c=p&&p.crime;if(!c||!c.terr||!c.terr.length)return;
  document.querySelectorAll('.pinm.dl').forEach(b=>{const i=DIST.findIndex(d=>d[0]===b.textContent.trim());
    if(c.terr.includes(i)){const l=b.querySelector('.plb');if(l){l.style.background='linear-gradient(135deg,#FFC24D,#B8860B)';l.style.color='#241A00';l.textContent='★ '+DIST[i][0]}}})}catch(e){errLog(e)}},60,'unterwelt-gebiete');
/* App registrieren */
APPS.push(['unterwelt','Unterwelt',0xFFC24D,'<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>','linear-gradient(135deg,#241A2E,#17141F)']);
APP.unterwelt=APPS[APPS.length-1];
{const f=FOLD.find(x=>x[0]==='freizeit');if(f&&!f[3].includes('unterwelt'))f[3].push('unterwelt')}
{const _av=appVisible;appVisible=function(id){if(id==='unterwelt')return uwVisible();return _av(id)}}
{const _bo=badgeOf;badgeOf=function(id){if(id==='unterwelt')return (p.wanted||0)>=3?'!':0;return _bo(id)}}
function uwStars(){const w=p.wanted||0;return '<span class="uwstars" aria-label="Fahndung '+w+' von 5">'+[0,1,2,3,4].map(i=>'<i class="'+(i<w?'on':'')+'">★</i>').join('')+'</span>'}
function viewUnterwelt(){const c=uwEnsure();const lock=!!p.prison;const st=c.stage;
  const nextRep=UW_REP[st],cp=uwNextCoup();
  let h='<section class="uw"><div class="uwhead"><div><b>Unterwelt</b><small>'+UW_STAGES[st-1]+(p.gang?' · '+esc(p.gang.n):'')+'</small></div>'+uwStars()+'</div>';
  if((p.wanted||0)>=3)h+='<p class="uwwarn">⚠ Die Polizei fragt in deinem Viertel herum. Fahndung '+(p.wanted||0)+' von 5 — ruhig bleiben senkt sie.</p>';
  else if((p.wanted||0)>0)h+='<p class="uwwarn soft">Fahndung '+(p.wanted||0)+' von 5. Sie sinkt, wenn du die Füße stillhältst.</p>';
  h+='<div class="uwstats"><div><small>Straßenruf</small><b>'+c.rep+'</b></div><div><small>Leute</small><b>'+c.crew+'</b></div><div><small>Schulden</small><b class="'+(c.debt?'down':'')+'">'+eur(c.debt)+'</b></div></div>';
  if(lock)h+='<p class="note">Im Gefängnis läuft hier nichts. Noch '+p.prison+' Jahr(e).</p>';
  // Angebot des Anführers
  if(!p.gang&&c.rep>=25&&p.age>=16&&st<3)h+='<div class="uwcard gold"><b>Der Anführer will dich treffen</b><p>Dein Ruf ist angekommen. Als Bandenmitglied gibt es größere Aufträge — gegen einen Anteil für ihn.</p>'+btn('uw_boss',null,'Anführer treffen','o',lock)+'</div>';
  // Nächste krumme Tour
  h+='<div class="uwcard coup"><small>NÄCHSTE KRUMME TOUR · STUFE '+st+'</small><b>'+cp.n+'</b><p>'+cp.d+'</p>'+
    '<div class="uwmeta"><span>Beute '+eur(px$(cp.loot[0]))+'–'+eur(px$(cp.loot[1]))+(cp.cut?' (nach Anteil des Anführers)':'')+'</span><span>'+uwRiskTxt(cp)+' ('+Math.round(uwChance(cp)*100)+' %)</span><span>Vorbereitung: '+c.prep+'/2</span></div>'+
    '<div class="btns">'+btn('uw_prep',null,'Vorbereiten'+(cp.prep?' ('+eur(Math.round(px$(cp.prep)*(c.prep+1)))+')':''),'g',lock||p.act<=0||c.prep>=2)+
    btn('uw_coup','auto','Durchziehen','o',lock||p.act<=0)+btn('uw_skip',null,'Ablehnen','g',lock)+'</div></div>';
  // Kacheln / Tabs
  h+='<div class="uwtiles">'+[['coups','Krumme Touren','Alle Ziele deiner Stufe'],['crew','Leute',c.crew+' Leute · Loyalität '+c.loyal],['gebiete','Gebiete',c.terr.length+' von '+DIST.length+' Vierteln'],['anwalt','Anwalt',UW_LAWYER[c.lawyer][0]]]
    .map(([k,n,s])=>'<button class="uwtile'+(uwTab===k?' on':'')+'" data-a="uw_tab" data-g="'+k+'"><b>'+n+'</b><small>'+s+'</small></button>').join('')+'</div>';
  if(uwTab==='coups'){h+='<div class="uwcard">'+uwCoupList().map(x=>row(x.n,eur(px$(x.loot[0]))+'–'+eur(px$(x.loot[1]))+' · '+uwRiskTxt(x),btn('uw_coup',x.id,'Machen','o',lock||p.act<=0))).join('')+
    (p.dirty>0?row('Schwarzgeld waschen',eur(p.dirty)+' · du bekommst '+Math.round((c.stage>=5?.78:.62)*100)+' %',btn('uw_wash',null,'Waschen','g',lock)):'')+'</div>'}
  else if(uwTab==='crew'){h+='<div class="uwcard">'+
    row('Deine Leute',c.crew+' Leute · Lohn '+eur(px$(3500))+' pro Person/Jahr · Loyalität '+c.loyal+' %',
      btn('uw_hire',null,'Anwerben ('+eur(px$(8000))+')','o',lock||c.rep<80)+(c.crew?btn('uw_fire',null,'Entlassen','g',lock):''))+
    (c.rep<80?'<p class="note">Eigene Leute ab Straßenruf 80. Aktuell: '+c.rep+'.</p>':'')+
    row('Kredit von der Bande','20.000 € sofort, 20 % Zinsen pro Jahr',btn('uw_loan',null,'Leihen','g',lock))+
    (c.debt>0?row('Schulden tilgen','Offen: '+eur(c.debt),btn('uw_debt',null,'Tilgung zahlen','o',lock||p.money<=0)):'')+'</div>'}
  else if(uwTab==='gebiete'){h+='<div class="uwcard">'+DIST.map((d,i)=>row((c.terr.includes(i)?'★ ':'')+d[0],
      c.terr.includes(i)?'Dein Gebiet · Schutzgeld fließt':'Übernahme ab Ruf 90 · '+eur(px$(25000)),
      c.terr.includes(i)?'<span class="chip">Deins</span>':btn('uw_terr',String(i),'Übernehmen','o',lock||c.rep<90))).join('')+
    '<p class="note">Rivalen-Druck: '+c.rival+' %. Deine Gebiete sind in der Stadt gold markiert.</p></div>'}
  else{h+='<div class="uwcard">'+UW_LAWYER.map((l,i)=>row(l[0],i===0?'Du bist auf dich gestellt':'Vorschuss '+eur(px$(l[1]*2))+' · bessere Chancen vor Gericht',
      i===c.lawyer?'<span class="chip">Aktiv</span>':i<c.lawyer?'':btn('uw_lawyer',String(i),'Engagieren','o',lock))).join('')+'</div>'}
  // Fortschritt + Ausstieg
  h+='<div class="uwprog"><div class="listseg"><span>'+UW_STAGES[st-1]+(st<5?' → '+UW_STAGES[st]:' · ganz oben')+'</span><span>'+(nextRep?('Ruf '+c.rep+' / '+nextRep):'Maximalstufe')+'</span></div>'+
    (nextRep?'<div class="bar"><i style="width:'+clamp((c.rep-UW_REP[st-1])/(nextRep-UW_REP[st-1])*100,0,100)+'%"></i></div>':'')+
    (st===2&&!p.gang?'<p class="note">Für die nächste Stufe brauchst du eine Bande (Ruf 25+).</p>':
     st===3&&c.crew<1?'<p class="note">Für die nächste Stufe brauchst du Ruf 90 und eigene Leute (Reiter Leute).</p>':
     st===4?'<p class="note">Ring-Anführer/in: Ruf 160, mindestens 4 Leute und 2 Gebiete.</p>':'')+'</div>';
  h+='<button class="btn g uwexit" data-a="uw_exit"'+(lock?' disabled':'')+'>Sauber werden — Ausstieg</button>'+
    '<p class="note" style="text-align:center">Ausstieg nur ohne Schulden. Die Bande lässt niemanden gern gehen.</p></section>';
  return h}
{const _va=viewApp;viewApp=function(id){
  if(id!=='unterwelt')return _va(id);
  const A=APP.unterwelt;
  return '<div class="appbar"><button class="back pill" data-a="goto" data-g="home" aria-label="Zurück zum Handy"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Handy</span></button><span class="ic" style="background:'+A[4]+'"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+A[3]+'</svg></span><h2>Unterwelt</h2><span class="chip actchip">'+akt(p.act)+'</span></div>'+
    (p.prison?card('','<p class="note">Im Gefängnis nicht verfügbar.</p>'):viewUnterwelt())}}
/* Einstieg über die Straße-App */
HOOK.on('view:app',(h,id)=>{if(id!=='strasse'||p.age<14)return undefined;const c=p.crime;
  if(c&&c.in&&!c.clean)return h+card('Unterwelt','<p class="note">Deine krummen Touren, Leute und Gebiete warten in der Unterwelt-App.</p>'+btn('goto','unterwelt','Öffnen','o'));
  if(c&&c.clean)return h+card('Vergangenheit','<p class="note">Du bist sauber. Die Unterwelt kennt deinen Namen trotzdem noch.</p>'+btn('uw_enter',null,'Wieder einsteigen','g',!!p.prison));
  return h+card('Unterwelt','<p class="note">Wer hier auffällt, bekommt irgendwann einen Anruf. Ab dann gibt es eine eigene App für krumme Touren, Leute und Gebiete.</p>'+btn('uw_enter',null,'Kontakte knüpfen','g',!!p.prison))},50,'unterwelt-einstieg');
