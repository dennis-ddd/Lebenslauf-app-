/* ================= Neue Karrieren: Handwerk, Sport, Politik =================
   Vertieft die vorhandenen Systeme (25_karrieren, Ausbildung/Azubi, zpolitik,
   Stadtzeitung/Ansehen/Bürgermeister in 37_stadt_reagiert), statt Parallelwelten
   zu bauen:
   - Handwerk: Lehre (nutzt p.azubi/p.aus) -> Geselle/in -> Meisterprüfung ->
     eigener Betrieb mit Mitarbeitern, Aufträgen und Ruf. Betrieb ist verkäuflich,
     an erwachsene Kinder übergebbar und wird in der Dynastie vererbt.
   - Sport: Talent wird früh im Verein erkennbar und hilft im Training,
     Wettkämpfe (Minispiel), Profi-Vertrag verhandeln, Sponsoring, schwere
     Verletzung mit Entscheidung (Comeback mit Reha, Trainer/in, Karriereende),
     Ruhm in Zeitung und Klick.
   - Politik: Ortsbeirat (ab 18) vor dem Stadtrat, Bürgermeisterwahl gegen den
     amtierenden Bürgermeister (cityS.mayor) mit Ansehen/Zeitung/Beziehungen im
     Wahlkampf, Entscheidungen als Bürgermeister/in für Stadt und Viertel,
     Wiederwahl/Abwahl über die vorhandene Amtszeit (polYear).
   Zustand additiv in p.nkar, alte Saves bekommen Defaults. Altersgerecht:
   Sport-Talent als Kind/Jugend, Handwerk ab Schulabschluss, Ämter ab 18. */
const NK_TRADES={
 elektro:{t:'Elektriker/in',firma:'Elektro',pay:39000,auftrag:['Sicherungskasten erneuern','Wallbox installieren','Altbau neu verkabeln','Photovoltaik anschließen']},
 tischler:{t:'Tischler/in',firma:'Tischlerei',pay:36000,auftrag:['Einbauschrank bauen','Treppe erneuern','Küche nach Maß','Fenster restaurieren']},
 maler:{t:'Maler/in',firma:'Malerbetrieb',pay:34000,auftrag:['Fassade streichen','Wohnung renovieren','Treppenhaus gestalten','Büro neu tapezieren']},
 shk:{t:'Anlagenmechaniker/in',firma:'Sanitär & Heizung',pay:38000,auftrag:['Bad komplett sanieren','Wärmepumpe einbauen','Heizung modernisieren','Rohrbruch beheben']},
 dach:{t:'Dachdecker/in',firma:'Dachdeckerei',pay:37000,auftrag:['Dach neu eindecken','Gaube bauen','Sturmschaden reparieren','Dachfenster einbauen']},
 mecha:{t:'Kfz-Mechatroniker/in',firma:'Autowerkstatt',pay:38000,auftrag:['Motor instand setzen','Oldtimer restaurieren','Flotte warten','Diagnose-Marathon']}};
let nkOpen=false;
function nkEnsure(){if(!p)return null;
  if(!p.nkar||typeof p.nkar!=='object')p.nkar={};
  const K=p.nkar;
  if(K.hw===undefined)K.hw=null;
  if(K.sp===undefined)K.sp=null;
  if(!K.po||typeof K.po!=='object')K.po={ort:0,ortNext:null,ortCamp:0,kandLvl:null,gegenAmt:null,bonusY:-9,decY:-9,interviewY:-9,mayorY:-9};
  if(!Array.isArray(K.hist))K.hist=[];
  if(p.spo&&!K.sp)K.sp=nkSpNew();
  return K}
function nkSpNew(){return{talent:clamp(Math.round(28+((p.sk&&p.sk.form)||40)*.55+R(-14,24)),5,99),
  seen:false,verletzungen:0,schwer:null,comeback:false,trainer:false,ende:false,
  cupY:-9,cups:0,titel:0,vertragY:-9,sponsorY:-9,rehaY:-9,trainerY:-9,scoutY:-9}}
function nkHist(t){const K=nkEnsure();if(!K)return;K.hist.unshift({a:p.age,t});K.hist=K.hist.slice(0,12)}
function nkHeadline(t,x,kind){try{if(typeof srHeadline==='function'){srHeadline(t,x||'',kind||'leute');return}}catch(e){errLog(e,'nk-news')}
  try{news(t,'lokal',x||'')}catch(e){errLog(e,'nk-news')}}
const nkName=()=>p.first+' '+p.last;
/* Stadt-Ansehen: guter Betrieb und Sporttitel zählen mit (klein, gedeckelt) */
{const _srA2=srAnsehen;srAnsehen=function(){let b=0;const K=p&&p.nkar;
  if(K&&p.age>=18){const B=K.hw&&K.hw.betrieb;if(B)b+=B.ruf>=75?5:B.ruf>=60?3:B.ruf<30?-3:0;
    if(K.sp&&K.sp.titel)b+=Math.min(4,K.sp.titel)}
  return clamp(_srA2()+b,-100,100)}}
/* Betrieb zählt zum Vermögen (Verkaufswert, konservativ) */
{const _nw=netWorth;netWorth=function(){let v=0;try{v=_nw()}catch(e){errLog(e)}
  const B=p&&p.nkar&&p.nkar.hw&&p.nkar.hw.betrieb;
  return v+(B?Math.round(nkHwWert()*.7):0)}}

/* ================= Handwerk ================= */
const nkHw=()=>{const K=nkEnsure();return K?K.hw:null};
function nkHwGate(){ // null = Lehre darf starten, sonst Grund
  if(p.prison)return 'Im Gefängnis geht das nicht.';
  if(p.age<15)return 'Eine Lehre gibt es ab 15 Jahren — und erst mit Schulabschluss.';
  if(p.school)return 'Erst den Schulabschluss machen, dann die Lehre.';
  if((RANK[p.edu]||0)<.5&&!p.aus)return 'Du brauchst einen Schulabschluss für die Lehre.';
  if(p.study)return 'Du studierst gerade — erst das eine, dann das andere.';
  return null}
function nkHwJobSet(stage){const H=nkHw();if(!H)return;const T=NK_TRADES[H.trade];
  const pay=px$(Math.round(T.pay*(stage==='meister'?1.35:1)));
  p.job={id:H.trade==='mecha'?'mecha':'hw',t:(stage==='meister'?'Meister/in ':'Geselle/Gesellin ')+T.t,
    pay,part:false,yrs:0,perf:60}}
function nkHwStart(trade){const K=nkEnsure(),T=NK_TRADES[trade];
  if(!T)return{ok:false,txt:'Dieses Handwerk gibt es nicht.'};
  if(K.hw)return{ok:false,txt:'Du bist schon im Handwerk: '+NK_TRADES[K.hw.trade].t+'.'};
  const gate=nkHwGate();if(gate)return{ok:false,txt:gate};
  if(p.aus&&!p.azubi){ // vorhandene Ausbildung zählt: direkt Geselle/in
    K.hw={trade,stage:'geselle',yrs:Math.min(6,(p.jobYrs&&p.jobYrs[trade])||0),examY:-9,betrieb:null,seit:p.age};
    if(!p.job||p.job.part)nkHwJobSet('geselle');
    nkHist('Als Geselle/Gesellin eingestiegen: '+T.t);
    log('Deine Ausbildung zählt: Du arbeitest jetzt als Geselle/Gesellin ('+T.t+').');
    save();render();return{ok:true,txt:'Deine Ausbildung zählt! Du startest direkt als Geselle/Gesellin: '+T.t+'. Nach 3 Jahren im Beruf kannst du die Meisterprüfung machen.'}}
  K.hw={trade,stage:'lehre',yrs:0,examY:-9,betrieb:null,seit:p.age};
  if(!p.azubi)p.azubi={left:3};
  if(p.job&&!p.job.part){log('Du hörst als '+p.job.t+' auf und beginnst die Lehre.');p.job=null}
  nkHist('Lehre begonnen: '+T.t);
  log('Lehre begonnen: '+T.t+' ('+p.azubi.left+' Jahre, Ausbildungsvergütung gibt es obendrauf).');
  save();render();
  return{ok:true,txt:'Lehre begonnen: '+T.t+'! '+p.azubi.left+' Jahre Berufsschule und Werkstatt — danach bist du Geselle/Gesellin.'}}
function nkHwMeister(){const H=nkHw();
  if(!H||H.stage!=='geselle')return{ok:false,txt:'Die Meisterprüfung gibt es als Geselle/Gesellin.'};
  if(H.yrs<3)return{ok:false,txt:'Erst 3 Jahre als Geselle/Gesellin arbeiten ('+H.yrs+'/3).'};
  if(H.examY===p.age)return{ok:false,txt:'Die Prüfung war dieses Jahr schon. Nächstes Jahr wieder!'};
  const cost=px$(8000);
  if(p.money<cost)return{ok:false,txt:'Meisterkurs und Prüfung kosten '+eur(cost)+'.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;H.examY=p.age;
  const pr=clamp(.5+p.st.in/260+Math.min(.2,H.yrs*.03),.1,.92);
  if(ch(pr)){H.stage='meister';add('gl',10);addRuf(4);
    if(p.job&&(p.job.id==='hw'||p.job.id===H.trade))nkHwJobSet('meister');
    mile('Meisterbrief: '+NK_TRADES[H.trade].t,'star');
    nkHeadline(nkName()+' ist jetzt Meister/in','Nach Jahren in der Werkstatt: '+p.first+' '+p.last+' hat die Meisterprüfung als '+NK_TRADES[H.trade].t+' bestanden.','leute');
    nkHist('Meisterprüfung bestanden');
    save();render();
    return{ok:true,txt:'Bestanden! Du hast den Meisterbrief als '+NK_TRADES[H.trade].t+'. Jetzt kannst du einen eigenen Betrieb gründen — oder als Meister/in mehr verdienen.'}}
  add('gl',-5);nkHist('Meisterprüfung nicht bestanden');
  save();render();
  return{ok:false,txt:'Knapp daneben: Die Prüfungskommission war streng. '+eur(cost)+' sind weg, aber nächstes Jahr geht es wieder.'}}
function nkHwBetriebGruenden(){const H=nkHw();
  if(!H||H.stage!=='meister')return{ok:false,txt:'Einen Betrieb gründen darf nur, wer den Meisterbrief hat.'};
  if(H.betrieb)return{ok:false,txt:'Du hast schon einen Betrieb: '+H.betrieb.name+'.'};
  const cost=px$(60000);
  if(p.money<cost)return{ok:false,txt:'Werkstatt, Wagen und Werkzeug kosten '+eur(cost)+'. Spar noch etwas oder nimm einen Kredit bei der Bank.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;const T=NK_TRADES[H.trade];
  H.betrieb={name:T.firma+' '+p.last,mit:0,ruf:50,auftraege:0,umsatz:0,gewinn:0,seit:p.age,azubi:0};
  p.job={id:'hwchef',t:'Inhaber/in '+H.betrieb.name,pay:0,part:false,yrs:0,perf:80};
  add('gl',10);addRuf(3);ach('unternehmer');
  mile('Eigener Betrieb: '+H.betrieb.name,'big');
  nkHeadline(nkName()+' gründet '+H.betrieb.name,'Neues Handwerk in der Stadt: '+H.betrieb.name+' nimmt ab sofort Aufträge an.','leute');
  nkHist('Betrieb gegründet: '+H.betrieb.name);
  save();render();
  return{ok:true,txt:'Dein Betrieb steht: '+H.betrieb.name+'! Anfangs arbeitest du allein — stelle Mitarbeiter ein, nimm Aufträge an und baue dir einen Ruf auf.'}}
function nkHwWert(){const H=nkHw(),B=H&&H.betrieb;if(!B)return 0;
  return Math.round(px$(70000)+B.mit*px$(45000)+B.ruf*px$(1100)+Math.max(0,B.gewinn)*1.2)}
function nkHwHire(){const H=nkHw(),B=H&&H.betrieb;
  if(!B)return{ok:false,txt:'Erst einen Betrieb gründen.'};
  if(B.mit>=12)return{ok:false,txt:'12 Mitarbeiter sind genug — mehr schafft die Werkstatt nicht.'};
  const cost=px$(3000);
  if(p.money<cost)return{ok:false,txt:'Anwerbung und Einarbeitung kosten '+eur(cost)+'.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;B.mit++;
  const n=pick(FN.concat(MN));
  nkHist('Mitarbeiter eingestellt ('+B.mit+')');
  save();render();
  return{ok:true,txt:n+' fängt bei '+B.name+' an. Jetzt seid ihr '+(B.mit+1)+' Leute — mehr Aufträge, aber auch Lohnkosten jedes Jahr.'}}
function nkHwFire(){const H=nkHw(),B=H&&H.betrieb;
  if(!B||B.mit<=0)return{ok:false,txt:'Keine Mitarbeiter da.'};
  B.mit--;B.ruf=clamp(B.ruf-2,0,100);
  save();render();
  return{ok:true,txt:'Du musst jemanden entlassen. Das Team ist jetzt '+(B.mit+1)+' Leute — die Stimmung leidet etwas.'}}
function nkHwAuftrag(){const H=nkHw(),B=H&&H.betrieb;
  if(!B)return{ok:false,txt:'Erst einen Betrieb gründen.'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  const T=NK_TRADES[H.trade],job=pick(T.auftrag);
  const gut=ch(clamp(.72+B.ruf/400,0,.95));
  const v=Math.round(px$(R(1800,7500))*(1+B.mit*.35)*(gut?1:.35));
  p.money+=v;B.auftraege++;B.umsatz+=v;
  B.ruf=clamp(B.ruf+(gut?R(2,5):-R(3,7)),0,100);
  if(gut&&B.ruf>=80&&ch(.4))nkHeadline(B.name+': Kunden schwärmen','„Beste Handwerker der Stadt“, heißt es über '+B.name+'. Die Warteliste wird länger.','leute');
  save();render();
  return{ok:true,txt:(gut?'Auftrag erledigt: '+job+'. Der Kunde ist begeistert und zahlt '+eur(v)+'.'
    :'Auftrag mit Ärger: '+job+'. Reklamation, Nacharbeit — am Ende bleiben '+eur(v)+' und ein Kratzer im Ruf ('+Math.round(B.ruf)+'/100).'),v,gut}}
function nkHwSell(){const H=nkHw(),B=H&&H.betrieb;
  if(!B)return{ok:false,txt:'Kein Betrieb da.'};
  const v=nkHwWert(),name=B.name;
  p.money+=v;H.betrieb=null;
  if(p.job&&p.job.id==='hwchef')p.job=null;
  add('gl',4);
  nkHeadline(name+' verkauft','Nach '+(p.age-B.seit)+' Jahren wechselt '+name+' den Besitzer. '+nkName()+' macht Kasse: '+eur(v)+'.','leute');
  nkHist('Betrieb verkauft für '+eur(v));
  save();render();
  return{ok:true,txt:name+' ist verkauft: '+eur(v)+' landen auf deinem Konto. Als Meister/in kannst du jederzeit neu gründen.',v}}
function nkHwUebergabe(i){const H=nkHw(),B=H&&H.betrieb,k=(p.kids||[])[i];
  if(!B)return{ok:false,txt:'Kein Betrieb da.'};
  if(!k)return{ok:false,txt:'Dieses Kind gibt es nicht.'};
  if(p.age-k.b<18)return{ok:false,txt:k.n+' ist noch nicht volljährig — den Betrieb gibt es erst ab 18.'};
  const name=B.name;H.betrieb=null;
  if(p.job&&p.job.id==='hwchef')p.job=null;
  k.rel=clamp((k.rel||50)+15,0,100);add('gl',12);addRuf(5);
  try{bzRemember('kid'+i,'Hat mir den Familienbetrieb '+name+' übergeben',5,'„Das ist dein Lebenswerk. Ich passe drauf auf.“')}catch(e){errLog(e)}
  mile('Betrieb an '+k.n+' übergeben','big');
  nkHeadline(name+' bleibt in der Familie',nkName()+' übergibt '+name+' an '+(k.n)+' '+p.last+'. Die Kunden bleiben — der Name auch.','leute');
  nkHist('Betrieb an '+k.n+' übergeben');
  save();render();
  return{ok:true,txt:name+' gehört jetzt '+k.n+'. Ein Lebenswerk in guten Händen — und du hast endlich frei.'}}
/* Dynastie: Betrieb wird vererbt (außer Testament „Stiftung“) */
function nkInheritBetrieb(prev){try{
  const H=prev&&prev.nkar&&prev.nkar.hw,B=H&&H.betrieb;
  if(!B||prev.will==='stiftung'||!p||p===prev)return false;
  const K=nkEnsure();
  K.hw={trade:H.trade,stage:'meister',yrs:3,examY:-9,seit:p.age,
    betrieb:Object.assign({},B,{geerbt:true})};
  if(p.age>=18&&(!p.job||p.job.part))
    p.job={id:'hwchef',t:'Inhaber/in '+B.name,pay:0,part:false,yrs:0,perf:80};
  log('🔨 Du übernimmst den Familienbetrieb '+B.name+' ('+B.mit+' Mitarbeiter, Ruf '+Math.round(B.ruf)+'/100).');
  nkHeadline(B.name+': nächste Generation',p.first+' '+p.last+' führt den Familienbetrieb weiter. Die Kunden kennen den Namen seit '+B.seit+'.','leute');
  return true}catch(e){errLog(e,'nk-erbe');return false}}
{const _dc=dynContinue;dynContinue=function(){const prev=p;const r=_dc.apply(this,arguments);
  if(p&&prev&&p!==prev)nkInheritBetrieb(prev);return r}}
{const _df=dynContinueFriend;dynContinueFriend=function(){const prev=p;const r=_df.apply(this,arguments);
  if(p&&prev&&p!==prev)nkInheritBetrieb(prev);return r}}

/* ================= Sport: Talent, Wettkampf, Verletzung, Trainer ================= */
const nkSp=()=>{const K=nkEnsure();return K?K.sp:null};
function nkTalentTxt(t){return t>=85?'Ausnahmetalent':t>=70?'Großes Talent':t>=55?'Talentiert':t>=40?'Solide Anlagen':'Eher für den Spaß dabei'}
function nkSpTalentCheck(){const s=p.spo,S=nkSp();
  if(!s||!S)return{ok:false,txt:'Erst einem Verein beitreten.'};
  if(S.seen)return{ok:false,txt:'Dein Talent ist längst eingeschätzt: '+nkTalentTxt(S.talent)+'.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.seen=true;
  let txt='Der Trainer schaut genau hin: „'+nkTalentTxt(S.talent)+'“ — so schätzt er dich ein.';
  if(S.talent>=70){add('gl',6);
    txt+=' Er meldet dich für den Förderkader an. Training bringt dir ab jetzt mehr.';
    if(p.age<18&&!p.parentsGone)msg('mama','Der Trainer sagt, du hast richtig Talent! Wir sind so stolz.');
    if(S.talent>=85)nkHeadline('Nachwuchstalent bei '+(s.club||'TSV'),nkName()+' gilt als Ausnahmetalent im '+SPORTS[s.s]+'. Scouts schauen schon zu.','leute')}
  else if(S.talent<40)txt+=' Kein Profi-Material, sagt er ehrlich — aber Spaß macht es trotzdem, und fit hält es auch.';
  nkHist('Talent eingeschätzt: '+nkTalentTxt(S.talent));
  save();render();return{ok:true,txt}}
function nkSpCupResult(sc){const s=p.spo,S=nkSp();
  if(!s||!S)return{ok:false,txt:'Kein Verein.'};
  S.cupY=p.age;S.cups++;
  const pro=p.job&&p.job.id==='sport';
  const preis=sc===3?Math.round(px$(pro?25000:1200)*(1+s.lvl)):sc===2?Math.round(px$(pro?6000:300)*(1+s.lvl*.5)):0;
  const fans=Math.round((sc+1)*(30+s.sk*(s.lvl+1)*6)*(S.talent>=80?1.4:1));
  s.fans+=fans;p.money+=preis;
  if(sc===3){S.titel++;add('gl',8);addRuf(pro?4:2);
    mile('Wettkampf gewonnen: '+SPORTS[s.s],'star');
    nkHeadline(nkName()+' gewinnt den Wettkampf','Großer Tag im '+SPORTS[s.s]+': '+nkName()+' holt den Titel für '+(s.club||'den Verein')+'.','leute');
    if(p.sm)smGain(Math.round(fans*.25))}
  else if(sc>=2)add('gl',3);
  nkHist('Wettkampf: '+['früh raus','Achtelfinale','Finale erreicht','Titel geholt'][sc]);
  save();render();
  return{ok:true,sc,preis,fans,txt:['Früh ausgeschieden. Der Kopf hängt — nächstes Jahr wieder.','Bis ins Achtelfinale. Solide, aber da geht mehr.',
    'Finale erreicht! Knapp verloren, trotzdem ein großer Tag.','TITEL! Du gewinnst den Wettkampf — die Fans feiern dich.'][sc]+
    (preis?' Preisgeld: '+eur(preis)+'.':'')+' +'+kfmt(fans)+' Fans.'}}
function nkSpVertrag(){const s=p.spo,S=nkSp();
  if(!s||!S||!(p.job&&p.job.id==='sport'))return{ok:false,txt:'Nur mit Profivertrag.'};
  if(S.vertragY===p.age)return{ok:false,txt:'Dieses Jahr wurde schon verhandelt.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.vertragY=p.age;
  const pr=clamp(.3+s.sk/160+s.fans/400000,0,.9);
  if(ch(pr)){const alt=p.job.pay;p.job.pay=Math.round(p.job.pay*1.18);
    nkHist('Vertrag verbessert: '+eur(p.job.pay)+'/Jahr');
    save();render();
    return{ok:true,txt:'Der Verein lenkt ein: Neues Gehalt '+eur(p.job.pay)+' statt '+eur(alt)+' im Jahr.'}}
  p.job.perf=clamp((p.job.perf||50)-8,0,100);
  save();render();
  return{ok:false,txt:'Der Manager lacht nur: „Erst Leistung, dann Geld.“ Die Stimmung im Verein ist geknickt.'}}
function nkSpSponsor(){const s=p.spo,S=nkSp();
  if(!s||!S)return{ok:false,txt:'Kein Verein.'};
  if(s.fans<20000)return{ok:false,txt:'Sponsoren kommen ab etwa 20.000 Fans (du hast '+kfmt(s.fans)+').'};
  if(S.sponsorY===p.age)return{ok:false,txt:'Der Sponsorendeal für dieses Jahr läuft schon.'};
  if(p.age<16)return{ok:false,txt:'Sponsorendeals gibt es ab 16.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.sponsorY=p.age;
  const v=Math.round(s.fans*R(2,4));
  p.money+=v;addRuf(2);
  if(p.sm)smGain(Math.round(s.fans*.03));
  nkHist('Sponsorendeal: '+eur(v));
  save();render();
  return{ok:true,txt:'Ein Sportartikel-Hersteller zahlt dir '+eur(v)+' für Werbung mit deinem Gesicht. Dein Klick-Profil wächst gleich mit.',v}}
function nkSpInjury(schwer){const s=p.spo,S=nkSp();
  if(!s||!S)return null;
  S.verletzungen++;
  s.inj=Math.max(s.inj||0,schwer?R(1,2):1);
  add('ge',schwer?-12:-6);add('gl',schwer?-12:-5);
  if(schwer){S.schwer={a:p.age,decided:false};
    nkHeadline('Schwere Verletzung: '+nkName()+' fällt aus','Schock für '+(s.club||'den Verein')+': '+nkName()+' verletzt sich schwer und fällt lange aus. Kommt das Comeback — oder ist es das Karriereende?','leute');
    if(p.q&&!p.q.some(q=>q.id==='nk_sp_verletzung'))p.q.push({id:'nk_sp_verletzung'})}
  nkHist((schwer?'Schwere Verletzung':'Verletzung')+' mit '+p.age);
  return S}
function nkSpDecide(wahl){const s=p.spo,S=nkSp();
  if(!s||!S)return{ok:false,txt:'Keine Sportkarriere.'};
  if(wahl==='comeback'){S.comeback=true;if(S.schwer)S.schwer.decided=true;
    add('gl',4);nkHist('Entscheidung: Comeback versuchen');
    save();render();
    return{ok:true,txt:'Du kämpfst dich zurück: Reha, Geduld, Training. Mach jedes Jahr deine Reha-Einheit — dann steht dem Comeback nichts im Weg.'}}
  if(wahl==='trainer'){S.trainer=true;S.ende=true;if(S.schwer)S.schwer.decided=true;
    s.ex=true;const club=s.club||('TSV '+cityName(p.seed));
    p.job={id:'trainer',t:'Trainer/in ('+SPORTS[s.s]+')',pay:px$(42000+Math.round(s.sk*250)),part:false,yrs:0,perf:60};
    add('gl',6);addRuf(3);mile('Trainerkarriere beginnt','star');
    nkHeadline(nkName()+' wird Trainer/in','Vom Feld an die Seitenlinie: '+nkName()+' trainiert jetzt den Nachwuchs bei '+club+'.','leute');
    nkHist('Trainerkarriere begonnen');
    save();render();
    return{ok:true,txt:'Neues Kapitel: Du bist Trainer/in bei '+club+' ('+eur(p.job.pay)+' im Jahr). Deine Erfahrung ist jetzt dein Kapital.'}}
  if(wahl==='ende'){S.ende=true;if(S.schwer)S.schwer.decided=true;
    s.ex=true;if(p.job&&p.job.id==='sport')p.job=null;
    add('gl',-4);addRuf(3);mile('Karriereende als Profi','star');
    nkHeadline('Danke für alles: '+nkName()+' beendet die Karriere','Die Fans verabschieden '+nkName()+' mit stehenden Ovationen. '+S.titel+' Titel, '+kfmt(s.fans)+' Fans — eine Ära geht zu Ende.','leute');
    nkHist('Karriere beendet');
    save();render();
    return{ok:true,txt:'Du hängst die Schuhe an den Nagel. Die Fans werden dich nicht vergessen — und als Trainer/in kannst du später immer noch einsteigen.'}}
  return{ok:false,txt:'Unbekannte Entscheidung.'}}
function nkSpReha(){const s=p.spo,S=nkSp();
  if(!s||!S||!(s.inj>0))return{ok:false,txt:'Du bist gar nicht verletzt.'};
  if(S.rehaY===p.age)return{ok:false,txt:'Die Reha für dieses Jahr ist erledigt.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.rehaY=p.age;S.comeback=true;
  s.sk=Math.min(100,s.sk+R(2,5));add('ge',3);
  const schneller=ch(.35);
  if(schneller)s.inj=Math.max(0,s.inj-1);
  save();render();
  return{ok:true,txt:'Reha läuft: Physio, Kraftraum, Geduld. Können steigt wieder.'+(schneller?' Und die Ärzte sind begeistert — du bist schneller fit als gedacht!':'')}}
function nkSpTrainerSaison(sc){const s=p.spo,S=nkSp();
  if(!s||!S||!S.trainer)return{ok:false,txt:'Nur als Trainer/in.'};
  S.trainerY=p.age;
  const bonus=sc===3?px$(15000):sc===2?px$(5000):0;
  p.money+=bonus;
  if(sc===3){S.titel++;add('gl',8);addRuf(4);
    nkHeadline('Meister-Trainer/in: '+nkName(),'Dein Team holt den Titel — die Zeitung feiert '+nkName()+' an der Seitenlinie.','leute');
    if(p.sm)smGain(Math.round(s.fans*.05))}
  else if(sc===0){add('gl',-4);if(p.job&&p.job.id==='trainer')p.job.perf=clamp((p.job.perf||50)-10,0,100)}
  nkHist('Trainer-Saison: '+['Abstiegskampf','Mittelfeld','Oben dabei','Meisterschaft'][sc]);
  save();render();
  return{ok:true,sc,bonus,txt:['Eine Saison zum Vergessen: Abstiegskampf bis zum letzten Tag.','Solides Mittelfeld. Die Fans wollen mehr.',
    'Oben dabei! Knapp am Titel vorbei.','MEISTERSCHAFT! Dein Team feiert — und du mittendrin.'][sc]+(bonus?' Erfolgsprämie: '+eur(bonus)+'.':'')}}

/* ================= Politik: Ortsbeirat, Bürgermeisterwahl, Amt ================= */
const nkPo=()=>{const K=nkEnsure();return K?K.po:null};
function nkMayorName(){try{const m=srMayor();return m?m.n:null}catch(e){return p.cityS&&p.cityS.mayor?p.cityS.mayor.n:null}}
function nkIsMayor(){return !!(p.pol&&p.pol.lvl===2&&p.job&&p.job.id==='pol')}
function nkPoOrtCand(){const o=p.pol,P=nkPo();
  if(!o)return{ok:false,txt:'Erst einer Partei beitreten.'};
  if(p.age<18)return{ok:false,txt:'Ämter gibt es ab 18 Jahren.'};
  if(o.lvl>=1||P.ort)return{ok:false,txt:'Du bist schon weiter als der Ortsbeirat.'};
  if(P.ortNext)return{ok:false,txt:'Die Ortsbeiratswahl läuft schon.'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
  P.ortNext=p.age+1;P.ortCamp=0;
  nkHist('Kandidatur Ortsbeirat');
  save();render();
  return{ok:true,txt:'Du kandidierst für den Ortsbeirat! Gewählt wird nächstes Jahr — mach Wahlkampf im Viertel: Klingeln, Plakate, gute Gespräche.'}}
function nkPoOrtCamp(typ){const o=p.pol,P=nkPo();
  if(!o||!P.ortNext)return{ok:false,txt:'Keine Ortsbeiratswahl am Laufen.'};
  if(typ==='plakat'){const c=px$(1200);
    if(p.money<c)return{ok:false,txt:'Plakate kosten '+eur(c)+'.'};
    if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
    p.money-=c;P.ortCamp+=12;
    save();render();
    return{ok:true,txt:'Dein Gesicht hängt im ganzen Viertel. Wahlkampf: '+P.ortCamp+'.'}}
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  P.ortCamp+=R(6,12)+Math.round((p.sk.charme||0)/12);
  save();render();
  return{ok:true,txt:'Von Tür zu Tür im Viertel: Spielplatz, Buslinie, Lärm — du hörst zu. Wahlkampf: '+P.ortCamp+'.'}}
function nkPoMayorDecision(typ){const o=p.pol,P=nkPo();
  if(!nkIsMayor())return{ok:false,txt:'Das entscheidet nur der/die Bürgermeister/in.'};
  if(P.decY===p.age)return{ok:false,txt:'Die große Entscheidung für dieses Jahr ist gefallen.'};
  P.decY=p.age;
  const s=cityS(),S=srEnsure();
  const d=R(0,DIST.length-1),viertel=DIST[d][0];
  let txt='';
  if(typ==='spielplatz'){s.dw[d]=clamp((s.dw[d]||0)+.3,-1,1);
    if(S)S.mood[d]=clamp((S.mood[d]||0)+25,-100,100);
    o.pop=clamp(o.pop+4,0,100);addRuf(3);
    txt='Neuer Spielplatz und sanierte Wege im Viertel '+viertel+'. Die Familien dort feiern dich.';
    nkHeadline(nkName()+' investiert in '+viertel,'Spielplatz, Wege, Licht: Das Viertel '+viertel+' wird aufgewertet. „Endlich tut sich was“, sagen Anwohner.','leute')}
  else if(typ==='strassen'){s.dev=Math.max(0,(s.dev||0)+1);
    o.g.wirtschaft=clamp((o.g.wirtschaft||50)+8,0,100);o.pop=clamp(o.pop+2,0,100);
    txt='Straßen und Brücken werden saniert. Die Wirtschaft jubelt, die Baustellen nerven — aber die Stadt wächst.';
    nkHeadline('Bauprogramm unter '+nkName(),'Kräne über der Stadt: Straßen, Brücken, neue Flächen. Die Wirtschaft lobt das Rathaus.','leute')}
  else if(typ==='fest'){o.pop=clamp(o.pop+6,0,100);add('gl',4);
    if(S)DIST.forEach((x,i)=>{S.mood[i]=clamp((S.mood[i]||0)+8,-100,100)});
    txt='Ein großes Stadtfest für alle Viertel. Tausende feiern — und dein Name steht auf dem Plakat.';
    nkHeadline('Stadtfest: '+nkName()+' lädt ein','Musik, Essen, Feuerwerk: Die ganze Stadt feiert. Der/die Bürgermeister/in mittendrin.','leute')}
  else if(typ==='sparen'){o.g.wirtschaft=clamp((o.g.wirtschaft||50)+6,0,100);
    o.pop=clamp(o.pop-3,0,100);addRuf(1);
    txt='Du sparst im Haushalt und baust Schulden ab. Vernünftig, sagen die einen. Geizig, die anderen.';
    nkHeadline(nkName()+' spart: Haushalt saniert','Weniger Schulden, weniger Geschenke: Das Rathaus hält das Geld zusammen.','leute')}
  else return{ok:false,txt:'Unbekannte Entscheidung.'};
  nkHist('Bürgermeister-Entscheidung: '+typ);
  save();render();
  return{ok:true,txt}}

/* ================= Jahreslauf ================= */
/* Läuft in der Bilanz (yearR0): Betriebsgewinn und Entschädigungen stehen
   in der Jahresabrechnung. Sport-/Politik-Wahlen (sportYear/polYear) laufen
   danach in lifeX — Ergebnisse synchronisiert nkYearAfter. */
function nkYear(R0){if(!p||!p.alive)return;const K=nkEnsure();if(!K)return;
  /* --- Handwerk --- */
  const H=K.hw;
  if(H){
    if(H.stage==='lehre'&&p.aus&&!p.azubi){H.stage='geselle';H.yrs=0;
      if(!p.job||p.job.part)nkHwJobSet('geselle');
      mile('Gesellenbrief: '+NK_TRADES[H.trade].t,'star');
      log('Gesellenbrief in der Tasche! Du arbeitest jetzt als Geselle/Gesellin ('+NK_TRADES[H.trade].t+').');
      nkHist('Gesellenbrief erhalten')}
    if((H.stage==='geselle'||H.stage==='meister')&&!H.betrieb&&p.job&&(p.job.id==='hw'||p.job.id===H.trade))H.yrs++;
    const B=H.betrieb;
    if(B&&!p.prison){
      const umsatz=Math.round((B.mit+1)*px$(65000)*(.72+B.ruf/220)*(.85+Math.random()*.3));
      const kosten=B.mit*px$(42000)+px$(12000);
      const gewinn=umsatz-kosten;
      B.umsatz+=umsatz;B.gewinn=gewinn;
      p.money+=gewinn;
      if(R0&&R0.inc)R0.inc.push(['Betrieb '+B.name,gewinn]);
      B.ruf=clamp(B.ruf+Math.round((55-B.ruf)*.12)+R(-2,3),0,100);
      log(B.name+': Umsatz '+eur(umsatz)+', Kosten '+eur(kosten)+' — '+(gewinn>=0?'Gewinn ':'Verlust ')+eur(Math.abs(gewinn))+'.');
      if(gewinn<0)add('gl',-4);
      if(B.mit>=1&&p.age-(B.grossY||-9)>=3&&ch(.35)){B.grossY=p.age;
        if(p.q&&!p.q.some(q=>q.id==='nk_hw_gross'))p.q.push({id:'nk_hw_gross'})}
      if(B.mit>=3&&ch(.2))log('Einer deiner Mitarbeiter hat einen Azubi mitgebracht — der Nachwuchs steht schon in der Werkstatt.');
    }}
  /* --- Sport --- */
  const s=p.spo,S=K.sp;
  if(s&&S){
    const pro=p.job&&p.job.id==='sport';
    if(pro&&!s.inj&&p.age>=20&&ch(.1+Math.max(0,p.age-30)*.012))nkSpInjury(true);
    if(p.age>=8&&p.age<=14&&S.talent>=80&&!S.seen&&p.age-S.scoutY>=3&&ch(.5)){
      S.scoutY=p.age;
      if(p.q&&!p.q.some(q=>q.id==='nk_sp_talent'))p.q.push({id:'nk_sp_talent'})}
    if(S.trainer&&p.job&&p.job.id==='trainer')s.fans=Math.round(s.fans*1.02);
  }
  /* --- Politik --- */
  const o=p.pol,P=K.po;
  if(o&&P){
    if(P.ort&&o.lvl<2&&!p.prison){const v=px$(2400);p.money+=v;
      if(R0&&R0.inc)R0.inc.push(['Politik: Aufwandsentschädigung Ortsbeirat',v])}
    if(P.ortNext&&p.age>=P.ortNext){P.ortNext=null;
      const sc=o.pop*.5+P.ortCamp*.7+p.ruf*.2+srAnsehen()*.25+(p.sk.charme||0)*.1;
      const w=clamp(.35+(sc-38)/55,.05,.95);
      if(ch(w)){P.ort=1;o.pop=clamp(o.pop+8,0,100);add('gl',8);addRuf(3);
        mile('Gewählt: Ortsbeirat','star');
        nkHeadline(nkName()+' in den Ortsbeirat gewählt','Erstes Amt: '+nkName()+' vertritt ab jetzt das Viertel im Ortsbeirat.','leute');
        log('Wahlsieg! Du sitzt im Ortsbeirat. Der Stadtrat ist der nächste Schritt.');
        nkHist('In den Ortsbeirat gewählt')}
      else{o.pop=clamp(o.pop-6,0,100);add('gl',-6);
        log('Ortsbeiratswahl verloren ('+Math.round(w*100)+' % Chance). Das Viertel kennt dich jetzt trotzdem.');
        nkHist('Ortsbeiratswahl verloren')}
      P.ortCamp=0}
    /* Bürgermeisterwahl in diesem Jahr: Ansehen, Zeitung und Beziehungen
       zählen im Wahlkampf mit (einmalig, vor polYear) */
    if(o.next&&p.age>=o.next&&o.lvl===1&&P.bonusY!==p.age){P.bonusY=p.age;
      let bonus=Math.round(srAnsehen()/4);
      if(p.partner&&(p.partner.rel||0)>=60)bonus+=6;
      if((p.rel&&p.rel.freund)>=60)bonus+=4;
      if(P.ort)bonus+=5;
      o.camp+=bonus;
      if(bonus>0)log('Wahlkampf-Rückenwind: Dein Ansehen in der Stadt bringt +'+bonus+' Wahlkampf-Punkte.')}
    if(o.next&&o.lvl===1&&p.age-P.interviewY>=2&&ch(.6)){
      P.interviewY=p.age;
      if(p.q&&!p.q.some(q=>q.id==='nk_po_interview'))p.q.push({id:'nk_po_interview'})}
  }}
HOOK.on('yearR0',R0=>{try{nkYear(R0)}catch(e){errLog(e,'nk-year')}},63,'karrieren');
/* Nach dem Jahreswechsel: Wahlergebnisse, Comeback, Karriereende abgleichen */
function nkYearAfter(){if(!p||!p.alive)return;const K=nkEnsure();if(!K)return;
  const s=cityS(),P=K.po,o=p.pol;
  /* Bürgermeister/in: Amt und cityS.mayor synchron halten */
  if(nkIsMayor()){
    if(!s.mayor||!s.mayor.me){const alt=s.mayor&&s.mayor.n;
      s.mayor={n:nkName(),y:p.age,me:1};
      if(P.mayorY!==p.age){P.mayorY=p.age;
        nkHeadline(nkName()+' ist Bürgermeister/in von '+cityName(p.seed),
          'Amtseinführung im Rathaus: '+nkName()+' übernimmt das Amt'+(alt&&alt!==nkName()?' von '+alt:'')+'. Die Zeitung titelt über die ganze Seite.','leute');
        nkHist('Bürgermeister/in geworden')}}}
  else if(s.mayor&&s.mayor.me){
    const aufstieg=o&&o.lvl>2;
    const neu=(P.gegenAmt&&P.gegenAmt!==nkName())?P.gegenAmt:pick(FN.concat(MN))+' '+pick(LN);
    s.mayor={n:neu,y:p.age,me:0};
    if(aufstieg){nkHeadline(nkName()+' übergibt das Rathaus','Weiter nach oben: '+nkName()+' gibt das Bürgermeisteramt ab. '+neu+' übernimmt die Stadt.','leute');
      nkHist('Bürgermeisteramt übergeben (Aufstieg)')}
    else{nkHeadline('Abgewählt: '+nkName()+' muss gehen','Die Stadt hat entschieden: '+neu+' ist neuer Bürgermeister/neue Bürgermeisterin. Für '+nkName()+' endet die Amtszeit.','leute');
      log('Du wurdest abgewählt. '+neu+' ist jetzt Bürgermeister/in.');
      nkHist('Abgewählt als Bürgermeister/in')}
    P.gegenAmt=null}
  /* Bürgermeisterwahl verloren: Amtsinhaber bleibt */
  if(o&&P.kandLvl===1&&!o.next&&o.lvl===1){
    const amt=nkMayorName();
    nkHeadline('Bürgermeisterwahl: '+(amt||'Amtsinhaber')+' bleibt',''+nkName()+' hat es nicht geschafft — '+(amt||'der Amtsinhaber')+' bleibt im Rathaus. Die Opposition sammelt sich neu.','leute');
    nkHist('Bürgermeisterwahl verloren');
    P.kandLvl=null;P.gegenAmt=null}
  if(o&&o.lvl>=2)P.kandLvl=null;
  /* Sport: Comeback und Karriereende */
  const sp=p.spo,S=K.sp;
  if(sp&&S){
    if(S.comeback&&!sp.inj&&!sp.ex&&S.schwer&&S.schwer.decided){
      S.comeback=false;S.schwer=null;
      sp.fans=Math.round(sp.fans*1.3);add('gl',10);addRuf(4);
      mile('Comeback nach Verletzung','star');
      nkHeadline('Das Comeback: '+nkName()+' ist zurück','Nach der schweren Verletzung steht '+nkName()+' wieder auf dem Feld. Die Fans feiern eine Rückkehr wie im Film.','leute');
      if(p.sm)smGain(Math.round(sp.fans*.05));
      nkHist('Comeback geschafft')}
    if(sp.ex&&!S.ende&&!S.trainer&&p.age>=28){
      if(p.q&&!p.q.some(q=>q.id==='nk_sp_ende'))p.q.push({id:'nk_sp_ende'})}
  }
  /* Betriebsinhaber wird nicht „entlassen“ */
  if(p.job&&p.job.id==='hwchef')p.job.perf=80;
}
HOOK.on('year',()=>{try{nkYearAfter()}catch(e){errLog(e,'nk-year-after')}},63,'karrieren');
HOOK.on('prerender',()=>{try{if(p)nkEnsure()}catch(e){errLog(e,'nk-ensure')}},63,'karrieren');

/* ================= Ereignisse ================= */
QEV.nk_hw_gross=()=>{const H=nkHw(),B=H&&H.betrieb;if(!B)return null;
  return E('🔨 Großauftrag für '+B.name,'Ein Bauträger bietet einen Großauftrag: '+eur(px$(90000))+' Umsatz, aber enge Fristen und Überstunden fürs ganze Team ('+(B.mit+1)+' Leute).',()=>!!(nkHw()&&nkHw().betrieb),[
   ['Annehmen und durchziehen',()=>{const ok=ch(clamp(.55+B.mit*.05+B.ruf/300,0,.92));
      if(ok){const v=px$(R(28,45)*1000);p.money+=v;B.ruf=clamp(B.ruf+8,0,100);B.auftraege++;
        nkHeadline(B.name+' stemmt Großauftrag','Termingerecht fertig: '+B.name+' liefert den Großauftrag ab. Der Bauträger ist begeistert.','leute');
        return 'Geschafft — und wie! Gewinn: '+eur(v)+'. Euer Ruf steigt auf '+Math.round(B.ruf)+'/100.'}
      const v=px$(R(6,14)*1000);p.money-=v;B.ruf=clamp(B.ruf-10,0,100);add('gl',-6);
      return 'Zu viel auf einmal: Verzug, Vertragsstrafe '+eur(v)+', und der Ruf leidet ('+Math.round(B.ruf)+'/100).'}],
   ['Ablehnen, Qualität geht vor',()=>{B.ruf=clamp(B.ruf+3,0,100);add('gl',2);
      return 'Du sagst ehrlich ab. Der Bauträger ist enttäuscht — deine Kunden merken sich die Ehrlichkeit.'}]])};
QEV.nk_sp_verletzung=()=>{const s=p.spo,S=nkSp();if(!s||!S||!S.schwer)return null;
  return E('🩼 Schwere Verletzung','Die Diagnose ist da: lange Pause, harte Reha. Die Zeitung fragt schon: War es das mit der Karriere von '+nkName()+'?',()=>!!(p.spo&&nkSp()&&nkSp().schwer),[
   ['Comeback: Ich kämpfe mich zurück',()=>nkSpDecide('comeback').txt],
   ['Trainer/in werden: Erfahrung weitergeben',()=>nkSpDecide('trainer').txt],
   ['Karriere beenden: In Würde abtreten',()=>nkSpDecide('ende').txt]])};
QEV.nk_sp_talent=()=>{const s=p.spo,S=nkSp();if(!s||!S)return null;
  return E('⭐ Der Trainer ruft an','„Ihr Kind hat echtes Talent“, sagt der Trainer von '+(s.club||'TSV')+'. Es gibt einen Förderkader — mehr Training, aber auch weniger Freizeit.',()=>!!p.spo&&p.age<=16,[
   ['In den Förderkader!',()=>{S.seen=true;s.sk=Math.min(100,s.sk+6);add('gl',5);
      nkHeadline('Nachwuchstalent bei '+(s.club||'TSV'),nkName()+' kommt in den Förderkader. Der Trainer schwärmt: „Ausnahmetalent.“','leute');
      return 'Förderkader! Mehr Training, bessere Trainer — dein Können steigt sichtbar.'}],
   ['Erst mal Kind bleiben',()=>{add('gl',4);return 'Sport bleibt Spaß, nicht Pflicht. Vielleicht später.'}]])};
QEV.nk_sp_ende=()=>{const s=p.spo,S=nkSp();if(!s||!S||S.trainer||S.ende)return null;
  return E('🏅 Angebot vom Verein','Dein alter Verein '+(s.club||'')+' fragt: Willst du als Trainer/in den Nachwuchs übernehmen? Deine Erfahrung wäre Gold wert.',()=>!!(p.spo&&p.spo.ex),[
   ['Trainer/in werden',()=>nkSpDecide('trainer').txt],
   ['Nein, die Karriere ist vorbei',()=>nkSpDecide('ende').txt]])};
QEV.nk_po_interview=()=>{const o=p.pol,P=nkPo();if(!o||!o.next||o.lvl!==1)return null;
  const amt=P.gegenAmt||nkMayorName()||'der Amtsinhaber';
  return E('📰 Interview im Wahlkampf','Die Stadtzeitung will ein Interview: Du gegen '+amt+'. Die erste Frage sitzt: „Warum sollten die Leute Sie wählen — und nicht den Amtsinhaber?“',()=>!!(p.pol&&p.pol.next),[
   ['Mit Programm überzeugen',()=>{const ok=ch(.4+p.st.in/220);o.camp+=ok?16:5;o.pop=clamp(o.pop+(ok?4:0),0,100);
      if(ok)nkHeadline(nkName()+' punktet im Interview','Klare Antworten, klare Pläne: '+nkName()+' überzeugt im Zeitungsinterview gegen '+amt+'.','leute');
      return ok?'Starkes Interview! Die Umfragen steigen.':'Zu viele Zahlen, zu wenig Herz. Höflicher Artikel, mehr nicht.'}],
   ['Persönlich und nahbar',()=>{const ok=ch(.4+(p.sk.charme||0)/220);o.camp+=ok?18:2;o.pop=clamp(o.pop+(ok?5:-2),0,100);
      return ok?'Du erzählst von deinem Viertel, deinen Leuten. Die Leser lieben es.':'Es wirkt einstudiert. Die Kommentare sind gnadenlos.'}],
   ['Amtsinhaber hart angreifen',()=>{const ok=ch(.45);o.camp+=ok?14:-6;addRuf(-2);
      return ok?amt+' gerät in Erklärungsnot. Treffer!':'Der Angriff wirkt unfair. Das Publikum ist auf '+amt+'s Seite.'}]])};

/* ================= Andocken an vorhandene Aktionen ================= */
HOOK.on('acted',(id,arg)=>{if(!p||!p.alive)return;try{const K=nkEnsure();if(!K)return;
  if(id==='sp_join'&&p.spo){K.sp=nkSpNew();
    if(K.sp.talent>=80&&p.age<=14)log('Der Trainer flüstert: „Das Kind hat was.“ (Talent-Einschätzung in der Karriere-App)')}
  if(id==='sp_train'&&p.spo&&K.sp){const S=K.sp;
    if(S.seen&&S.talent>=55&&!p.spo.inj)p.spo.sk=Math.min(100,p.spo.sk+Math.round(S.talent/28));
    if(p.spo.inj>0&&p.job&&p.job.id==='sport'&&!S.schwer)nkSpInjury(ch(.4))}
  if(id==='po_cand'&&p.pol&&p.pol.next){const o=p.pol,P=K.po;
    if(o.lvl===0&&P.ort){o.camp+=15;log('Als Ortsbeirat startest du mit Rückenwind in den Stadtrat-Wahlkampf (+15).')}
    if(o.lvl===1){const amt=nkMayorName();
      P.kandLvl=1;P.gegenAmt=(amt&&amt!==nkName())?amt:(o.gegner||null);
      if(P.gegenAmt)o.gegner=P.gegenAmt;
      nkHeadline('Bürgermeisterwahl: '+nkName()+' fordert '+(P.gegenAmt||'den Amtsinhaber')+' heraus',
        'Der Wahlkampf ist eröffnet: '+nkName()+' will ins Rathaus — gegen '+(P.gegenAmt||'den Amtsinhaber')+'. Ansehen, Zeitung und Viertel entscheiden mit.','leute');
      nkHist('Bürgermeisterwahl: Kandidatur gegen '+(P.gegenAmt||'Amtsinhaber'))}}
}catch(e){errLog(e,'nk-acted')}},63,'karrieren');

/* ================= Ansicht ================= */
function nkSeg(){const tabs=[['sport','Sport'],['musik','Musik'],['politik','Politik'],['handwerk','Handwerk'],['gang','Untergrund']];
  return '<div class="seg full nkseg">'+tabs.map(([k,l])=>'<button data-a="'+(k==='handwerk'?'nk_tab':'kartab')+'" data-g="'+k+'" aria-pressed="'+(k==='handwerk'?nkOpen:(!nkOpen&&karTab===k))+'">'+l+'</button>').join('')+'</div>'}
function nkHwView(){const K=nkEnsure(),H=K.hw,lock=!!p.prison;
  let h='<section class="card nkhero"><h2 class="h">🔨 Handwerk</h2>'+
    '<p class="note">Lehre → Geselle/Gesellin → Meisterbrief → eigener Betrieb mit Mitarbeitern. Ab Schulabschluss, keine Abkürzungen — aber ein Lebenswerk.</p></section>';
  if(!H){const gate=nkHwGate();
    h+=card('Lehre beginnen',(gate?'<p class="note">'+esc(gate)+'</p>':'')+
      Object.keys(NK_TRADES).map(k=>{const T=NK_TRADES[k];
        return row(T.t,p.aus?'Direkt als Geselle/Gesellin einsteigen':'3 Jahre Lehre · Ausbildungsvergütung · danach Geselle/Gesellin',
          btn('nk_hw_start',k,p.aus?'Einsteigen':'Lehre starten','o',!!gate||lock))}).join('')+
      '<p class="note" style="margin-top:6px">Die Lehre nutzt die normale Ausbildung: Berufsschule, Vergütung, Abschluss zählt überall.</p>');
    return h}
  const T=NK_TRADES[H.trade],B=H.betrieb;
  const stageTxt=B?'Betriebsinhaber/in':H.stage==='lehre'?'Lehrling':H.stage==='geselle'?'Geselle/Gesellin':'Meister/in';
  h+='<section class="card nkhero"><div class="fh"><span class="fic" style="background:linear-gradient(135deg,#F28C28,#B45309)"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 7l-8.5 8.5a2.1 2.1 0 0 0 3 3L17 10"/><path d="M15 4l5 5-3 1-3-3z"/></svg></span>'+
    '<div><b>'+(B?esc(B.name):T.t)+'</b><small>'+stageTxt+' · '+T.t+(B?' · seit '+B.seit:'')+'</small></div></div>'+
    (B?'<div class="nkgrid"><div><b>'+(B.mit+1)+'</b><small>Leute im Team</small></div><div><b>'+Math.round(B.ruf)+'/100</b><small>Ruf</small></div>'+
      '<div><b>'+B.auftraege+'</b><small>Aufträge erledigt</small></div><div><b>'+eur(nkHwWert())+'</b><small>Betriebswert</small></div></div>'+
      '<div class="bar"><i style="width:'+Math.round(B.ruf)+'%;background:#F28C28"></i></div>'+
      '<p class="note">Letztes Jahr: '+(B.gewinn>=0?'Gewinn ':'Verlust ')+eur(Math.abs(B.gewinn))+' · Umsatz gesamt '+eur(B.umsatz)+'</p>'
     :H.stage==='lehre'?'<p class="note">Lehre läuft'+(p.azubi?' — noch '+p.azubi.left+' Jahr(e) bis zum Gesellenbrief.':'.')+'</p>'
     :'<p class="note">'+(H.stage==='geselle'?'Berufsjahre als Geselle/Gesellin: '+H.yrs+'/3 für die Meisterprüfung.':'Meisterbrief in der Tasche — der eigene Betrieb wartet.')+'</p>')+
    '</section>';
  if(H.stage==='geselle')h+=card('Meisterprüfung',
    row('Meisterkurs und Prüfung','Ab 3 Berufsjahren · '+eur(px$(8000))+' · 1 Aktion · einmal im Jahr',
      btn('nk_hw_meister',null,H.examY===p.age?'Dieses Jahr schon':'Antreten','o',lock||H.yrs<3||H.examY===p.age||p.act<=0||p.money<px$(8000))));
  if(H.stage==='meister'&&!B)h+=card('Eigener Betrieb',
    row('Betrieb gründen: '+T.firma+' '+esc(p.last),eur(px$(60000))+' für Werkstatt, Wagen und Werkzeug · 1 Aktion',
      btn('nk_hw_gruenden',null,'Gründen','o',lock||p.act<=0||p.money<px$(60000)))+
    '<p class="note" style="margin-top:6px">Danach: Mitarbeiter einstellen, Aufträge annehmen, Ruf aufbauen. Der Betrieb zählt zum Vermögen und kann verkauft oder an die Kinder übergeben werden.</p>');
  if(B){const kids=(p.kids||[]).map((k,i)=>[k,i]).filter(([k])=>p.age-k.b>=18);
    h+=card('Betrieb führen',
      row('Auftrag annehmen','1 Aktion · '+T.auftrag.join(' · '),btn('nk_hw_auftrag',null,'Annehmen','o',lock||p.act<=0))+
      row('Mitarbeiter einstellen',eur(px$(3000))+' Anwerbung · 1 Aktion · mehr Umsatz, mehr Lohnkosten',
        btn('nk_hw_hire',null,B.mit>=12?'Team voll':'Einstellen','o',lock||p.act<=0||B.mit>=12||p.money<px$(3000)))+
      (B.mit>0?row('Mitarbeiter entlassen','Team verkleinern, Ruf leidet etwas',btn('nk_hw_fire',null,'Entlassen','g',lock)):'')+
      row('Betrieb verkaufen','Aktueller Wert: '+eur(nkHwWert()),btn('nk_hw_sell',null,'Verkaufen','g',lock))+
      kids.map(([k,i])=>row('An '+esc(k.n)+' übergeben','Familienbetrieb bleibt in der Familie · '+(p.age-k.b)+' Jahre alt',
        btn('nk_hw_uebergabe',i,'Übergeben','o',lock))).join(''))}
  return h}
function nkSportCard(){const s=p.spo,S=nkSp(),lock=!!p.prison;
  if(!s){if(p.age<6||p.age>25)return '';
    return card('⭐ Talent im Verein','<p class="note">Tritt oben einem Verein bei — ob du echtes Talent hast, zeigt sich früh im Training. Ausnahmetalente werden gefördert und stehen in der Zeitung.</p>')}
  if(!S)return '';
  const pro=p.job&&p.job.id==='sport';
  let h='<section class="card nkcard"><h2 class="h">⭐ Talent, Wettkampf und Comeback</h2>'+
    row('Talent',S.seen?nkTalentTxt(S.talent)+' ('+S.talent+'/100)':'Noch nicht eingeschätzt — der Trainer schaut schon hin',
      S.seen?'<span class="chip">'+nkTalentTxt(S.talent)+'</span>':btn('nk_sp_talent',null,'Einschätzen lassen','o',lock||p.act<=0))+
    row('Wettkampf','Einmal im Jahr · Minispiel: Reaktion · Preisgeld und Fans'+(S.titel?' · '+S.titel+' Titel':''),
      S.cupY===p.age?'<span class="chip">Gespielt</span>':btn('nk_sp_cup',null,'Antreten','o',lock||p.age<10||s.inj>0||s.ex))+
    (pro?row('Vertrag verhandeln','Einmal im Jahr · 1 Aktion · Gehalt +18 % oder Ärger',
      S.vertragY===p.age?'<span class="chip">Verhandelt</span>':btn('nk_sp_vertrag',null,'Verhandeln','o',lock||p.act<=0)):'')+
    (s.fans>=20000&&p.age>=16?row('Sponsorendeal','Einmal im Jahr · 1 Aktion · Geld für Werbung mit deinem Gesicht',
      S.sponsorY===p.age?'<span class="chip">Läuft</span>':btn('nk_sp_sponsor',null,'Unterschreiben','o',lock||p.act<=0)):'')+
    (s.inj>0?row('Reha','1 Aktion · Können und Gesundheit zurückholen'+(S.comeback?' · Comeback läuft':''),
      S.rehaY===p.age?'<span class="chip">Erledigt</span>':btn('nk_sp_reha',null,'Reha machen','o',lock||p.act<=0)):'')+
    (S.schwer&&!S.schwer.decided?row('Schwere Verletzung: Wie geht es weiter?','Comeback, Trainer/in oder Karriereende',
      btn('nk_sp_decide_open',null,'Entscheiden','o',lock)):'')+
    (S.trainer?row('Trainer-Saison','Einmal im Jahr · Minispiel: Quiz · Meisterschaft möglich',
      S.trainerY===p.age?'<span class="chip">Gespielt</span>':btn('nk_sp_trainer',null,'Saison spielen','o',lock)):'')+
    (s.ex&&!S.trainer&&!S.ende?row('Als Trainer/in einsteigen','Erfahrung weitergeben · Gehalt ab '+eur(px$(42000)),
      btn('nk_sp_trainer_start',null,'Einsteigen','o',lock||p.age<18)):'')+
    '<p class="note" style="margin-top:6px">Titel, Comebacks und schwere Verletzungen landen in der Stadtzeitung — Ruhm zählt auch für dein Ansehen und Klick.</p></section>';
  return h}
function nkPolCard(){const o=p.pol,P=nkPo(),lock=!!p.prison;
  if(!o){if(p.age<16)return '';
    return card('🏛️ Ämter der Stadt','<p class="note">Der Weg ins Rathaus: Ortsbeirat (ab 18) → Stadtrat → Bürgermeisterwahl gegen den amtierenden Bürgermeister. Erst einer Partei beitreten.</p>')}
  const amt=nkMayorName(),ichAmt=nkIsMayor();
  let h='<section class="card nkcard"><h2 class="h">🏛️ Ämter der Stadt</h2>'+
    row('Ortsbeirat',P.ort?'Du vertrittst dein Viertel · Entschädigung '+eur(px$(2400))+'/Jahr':
      P.ortNext?'Wahl nächstes Jahr · Wahlkampf '+P.ortCamp:'Erstes Amt ab 18 · Sprungbrett in den Stadtrat',
      P.ort?'<span class="chip">Im Amt</span>':P.ortNext?'<span class="chip">Wahl läuft</span>':
        btn('nk_po_ort',null,'Kandidieren','o',lock||p.age<18||o.lvl>=1))+
    (P.ortNext?row('Wahlkampf im Viertel','Klingeln (1 Aktion) oder Plakate ('+eur(px$(1200))+', 1 Aktion)',
      '<span class="btns" style="margin:0">'+btn('nk_po_ort_camp','klingeln','Klingeln','o',lock||p.act<=0)+btn('nk_po_ort_camp','plakat','Plakate','',lock||p.act<=0||p.money<px$(1200))+'</span>'):'')+
    row('Bürgermeister/in',ichAmt?'Du bist Bürgermeister/in von '+cityName(p.seed)+' — Wiederwahl am Amtszeitende':
      (amt?esc(amt)+' ist im Amt':'Amt noch offen')+(o.lvl===1?' · Du kannst als Stadtrat kandidieren (ab 25)':''),
      ichAmt?'<span class="chip">Du</span>':'')+
    (o.next&&o.lvl===1?'<p class="note">Bürgermeisterwahl nächstes Jahr gegen '+(esc(P.gegenAmt||amt||'den Amtsinhaber'))+': Ansehen ('+srAnsehen()+'), Zeitung, Beziehungen und Wahlkampf ('+o.camp+') entscheiden.</p>':'')+
    (ichAmt?row('Entscheidung für die Stadt','Einmal im Jahr: Viertel, Straßen, Fest oder Sparen',
      P.decY===p.age?'<span class="chip">Entschieden</span>':btn('nk_po_decision_open',null,'Entscheiden','o',lock)):'')+
    '</section>';
  return h}
{const _vw2=viewWege;viewWege=function(){
  if(nkOpen)return nkSeg()+nkHwView();
  let h=_vw2();
  h=h.replace(/<div class="seg full">[\s\S]*?<\/div>/,nkSeg());
  try{if(karTab==='sport')h+=nkSportCard();
    else if(karTab==='politik')h+=nkPolCard()}catch(e){errLog(e,'nk-view')}
  return h}}

/* ================= Aktionen ================= */
HOOK.on('act',(id,arg)=>{if(!p)return undefined;
  if(id==='kartab'){nkOpen=false;return undefined}
  if(id==='po_cand'&&p.pol&&p.pol.lvl===0&&nkPo()&&nkPo().ort&&p.age>=18&&p.age<POLO[1][2]&&!p.pol.next&&!p.prison){
    p.pol.next=p.age+1;p.pol.camp=15;
    if(!p.pol.gegner)p.pol.gegner=pick(FN.concat(MN))+' '+pick(LN);
    done('Du kandidierst für den Stadtrat — als Ortsbeirat geht das schon ab 18. Gewählt wird nächstes Jahr.');
    return 1}
  if(!String(id).startsWith('nk_'))return undefined;
  try{const show=r=>{if(r&&r.ok)htmlDialog('<h2>'+esc(r.titel||'Karriere')+'</h2><p>'+esc(r.txt)+'</p>','Weiter');
      else if(r){toast(r.txt);render()}return 1};
    switch(id){
    case 'nk_tab':nkOpen=true;render();return 1;
    case 'nk_hw_start':return show(Object.assign(nkHwStart(arg),{titel:'🔨 Handwerk'}));
    case 'nk_hw_meister':return show(Object.assign(nkHwMeister(),{titel:'🎓 Meisterprüfung'}));
    case 'nk_hw_gruenden':return show(Object.assign(nkHwBetriebGruenden(),{titel:'🔨 Eigener Betrieb'}));
    case 'nk_hw_hire':return show(Object.assign(nkHwHire(),{titel:'👥 Mitarbeiter'}));
    case 'nk_hw_fire':return show(Object.assign(nkHwFire(),{titel:'👥 Team'}));
    case 'nk_hw_auftrag':return show(Object.assign(nkHwAuftrag(),{titel:'🔨 Auftrag'}));
    case 'nk_hw_sell':{const B=nkHw()&&nkHw().betrieb;if(!B)return 1;
      dialog('Betrieb verkaufen?',B.name+' bringt dir '+eur(nkHwWert())+'. Danach ist der Betrieb weg — neu gründen geht als Meister/in jederzeit.',
        [['Verkaufen',()=>show(Object.assign(nkHwSell(),{titel:'💶 Verkauf'}))],['Behalten',null]]);return 1}
    case 'nk_hw_uebergabe':{const k=(p.kids||[])[+arg],B=nkHw()&&nkHw().betrieb;if(!k||!B)return 1;
      dialog('Betrieb übergeben?',B.name+' an '+k.n+' übergeben? Der Familienbetrieb bleibt in der Familie — aber er gehört dann '+k.n+'.',
        [['Übergeben',()=>show(Object.assign(nkHwUebergabe(+arg),{titel:'🔨 Übergabe'}))],['Noch nicht',null]]);return 1}
    case 'nk_sp_talent':return show(Object.assign(nkSpTalentCheck(),{titel:'⭐ Talent'}));
    case 'nk_sp_cup':{const s=p.spo,S=nkSp();
      if(!s||!S||S.cupY===p.age||s.inj>0||s.ex||p.age<10||p.prison)return 1;
      mgStart('reakt',3,'Wettkampf: '+SPORTS[s.s],(sc,auto)=>{
        const r=nkSpCupResult(sc);
        dialog('Wettkampf vorbei',r.txt+(auto?' (simuliert)':''),[['Weiter',null]])},s.sk);
      return 1}
    case 'nk_sp_vertrag':return show(Object.assign(nkSpVertrag(),{titel:'📄 Vertrag'}));
    case 'nk_sp_sponsor':return show(Object.assign(nkSpSponsor(),{titel:'💶 Sponsoring'}));
    case 'nk_sp_reha':return show(Object.assign(nkSpReha(),{titel:'🩼 Reha'}));
    case 'nk_sp_decide_open':
      dialog('🩼 Schwere Verletzung','Die Reha wird lang. Wie geht deine Karriere weiter?',
        [['Comeback versuchen',()=>show(Object.assign(nkSpDecide('comeback'),{titel:'💪 Comeback'}))],
         ['Trainer/in werden',()=>show(Object.assign(nkSpDecide('trainer'),{titel:'🏅 Trainer/in'}))],
         ['Karriere beenden',()=>show(Object.assign(nkSpDecide('ende'),{titel:'🏅 Karriereende'}))],
         ['Später entscheiden',null]]);
      return 1;
    case 'nk_sp_trainer_start':return show(Object.assign(nkSpDecide('trainer'),{titel:'🏅 Trainer/in'}));
    case 'nk_sp_trainer':{const S=nkSp();if(!S||!S.trainer||S.trainerY===p.age||p.prison)return 1;
      mgStart('quiz',3,'Trainer-Saison',(sc,auto)=>{
        const r=nkSpTrainerSaison(sc);
        dialog('Saison vorbei',r.txt+(auto?' (simuliert)':''),[['Weiter',null]])},(p.sk.charme||50));
      return 1}
    case 'nk_po_ort':return show(Object.assign(nkPoOrtCand(),{titel:'🏛️ Ortsbeirat'}));
    case 'nk_po_ort_camp':return show(Object.assign(nkPoOrtCamp(arg),{titel:'🗳️ Wahlkampf'}));
    case 'nk_po_decision_open':
      dialog('🏛️ Entscheidung für die Stadt','Einmal im Jahr setzt du als Bürgermeister/in ein Zeichen. Was wird es?',
        [['Viertel aufwerten (Spielplatz & Wege)',()=>show(Object.assign(nkPoMayorDecision('spielplatz'),{titel:'🏛️ Rathaus'}))],
         ['Straßen & Brücken sanieren',()=>show(Object.assign(nkPoMayorDecision('strassen'),{titel:'🏛️ Rathaus'}))],
         ['Großes Stadtfest',()=>show(Object.assign(nkPoMayorDecision('fest'),{titel:'🏛️ Rathaus'}))],
         ['Sparen & Schulden abbauen',()=>show(Object.assign(nkPoMayorDecision('sparen'),{titel:'🏛️ Rathaus'}))],
         ['Später',null]]);
      return 1;
    }}catch(e){errLog(e,'nk-act')}
  return 1},63,'karrieren');
