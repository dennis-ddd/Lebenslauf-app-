// Prüft Neue Karrieren (v7.11): Handwerk Lehre->Geselle->Meister->Betrieb
// (Mitarbeiter, Aufträge, Verkauf, Übergabe, Dynastie-Erbe), Sport Talent/
// Wettkampf/Vertrag/Sponsoring/Verletzung mit Comeback, Trainer und Ende,
// Politik Ortsbeirat->Stadtrat->Bürgermeisterwahl gegen Amtsinhaber,
// Bürgermeister-Entscheidung, Abwahl, Zeitung, alter Save, Alters-Gates,
// Simulation mehrerer Handwerker-Leben.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,viewWege,QEV,O,nkEnsure,nkHwStart,nkHwMeister,nkHwBetriebGruenden,nkHwHire,nkHwAuftrag,nkHwSell,nkHwUebergabe,nkHwWert,nkSpTalentCheck,nkSpCupResult,nkSpVertrag,nkSpSponsor,nkSpInjury,nkSpDecide,nkSpReha,nkSpTrainerSaison,nkPoOrtCand,nkPoOrtCamp,nkPoMayorDecision,nkIsMayor,netWorth,srAnsehen,dynContinue,setK:t=>karTab=t,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const newsTxt=p=>JSON.stringify(p.news||[])+JSON.stringify((p.cityR||{}).head||[]);
function mk(age){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=80000;p.act=6;p.q=[];p.items=['handy'];p.st.ge=92;
  p.apps=Object.assign({},p.apps,{wege:1,zeitung:1});
  return p}
function yr(p){p.act=6;p.st.ge=Math.max(p.st.ge,88);el('modal').classList.remove('on');
  T.ageUp();p.q=[];p.act=6;return p}

// ---------- Alters-Gates ----------
let p=mk(10);p.school='Grundschule';
ok('Kind: keine Lehre',!T.nkHwStart('elektro').ok);
ok('Kind: kein Ortsbeirat',!T.nkPoOrtCand().ok);
p=mk(14);p.school=null;p.edu='keine';
ok('14 ohne Abschluss: keine Lehre',!T.nkHwStart('maler').ok);
T.act('sp_join','fussball');
ok('14: Verein und Talent vorhanden',!!p.spo&&!!p.nkar.sp&&p.nkar.sp.talent>=5);
p=mk(17);T.act('po_join',0);
ok('17: Partei ja, Amt nein',!!p.pol&&!T.nkPoOrtCand().ok);

// ---------- Handwerk: Lehre bis Betrieb ----------
p=mk(16);p.school=null;p.edu='Realschule';
let r=T.nkHwStart('elektro');
ok('Lehre startet mit Azubi-System',r.ok&&p.azubi&&p.azubi.left===3&&p.nkar.hw.stage==='lehre');
ok('Zweite Lehre blockiert',!T.nkHwStart('maler').ok);
yr(p);yr(p);yr(p);
ok('Nach 3 Jahren Geselle/in mit Job',p.aus&&p.nkar.hw.stage==='geselle'&&p.job&&p.job.id==='hw');
ok('Meisterprüfung zu früh blockiert',!T.nkHwMeister().ok);
yr(p);yr(p);yr(p);
ok('Berufsjahre gezählt',p.nkar.hw.yrs>=3);
let meister=false;
for(let i=0;i<6&&!meister;i++){p.money=50000;p.act=6;p.st.in=90;
  meister=T.nkHwMeister().ok;if(!meister)yr(p)}
ok('Meisterprüfung bestanden',meister&&p.nkar.hw.stage==='meister');
ok('Zeitung: Meister/in',newsTxt(p).includes('Meister/in'));
p.money=200000;p.act=6;
r=T.nkHwBetriebGruenden();
ok('Betrieb gegründet',r.ok&&p.nkar.hw.betrieb&&p.nkar.hw.betrieb.name==='Elektro Berger'&&p.job.id==='hwchef');
ok('Zeitung: Betriebsgründung',newsTxt(p).includes('Elektro Berger'));
p.act=6;ok('Mitarbeiter 1',T.nkHwHire().ok&&p.nkar.hw.betrieb.mit===1);
p.act=6;T.nkHwHire();p.act=6;T.nkHwHire();
ok('Mitarbeiter 3',p.nkar.hw.betrieb.mit===3);
p.act=6;const m0=p.money;r=T.nkHwAuftrag();
ok('Auftrag bringt Geld und zählt',r.ok&&r.v>0&&p.money>m0&&p.nkar.hw.betrieb.auftraege>=1);
ok('Betriebswert und Vermögen',T.nkHwWert()>100000&&T.netWorth()>=p.money);
const evG=T.QEV.nk_hw_gross();
ok('Großauftrag-Ereignis mit 2 Entscheidungen',!!evG&&evG.o.length===2);
const geldVorJahr=p.money;yr(p);
ok('Betriebsjahr läuft (Gewinn/Verlust gebucht)',p.nkar.hw.betrieb.umsatz>0&&isFinite(p.money)&&p.money!==geldVorJahr);
// Übergabe an erwachsenes Kind
p.kids=[{n:'Lena',g:'w',b:p.age-24,rel:70,tal:'kopf',ts:50,st:{in:70,ge:85,gl:70},fd:{},edu:'Realschule',alive:true,kids:0,mar:false,out:true}];
r=T.nkHwUebergabe(0);
ok('Übergabe an Kind',r.ok&&!p.nkar.hw.betrieb&&newsTxt(p).includes('bleibt in der Familie'));
ok('Beziehungs-Erinnerung Übergabe',!!(p.bz&&p.bz.people.kid0&&p.bz.people.kid0.mem.some(m=>/Familienbetrieb/.test(m.t))));
// Verkauf (neu gründen als Meister/in)
p.money=200000;p.act=6;T.nkHwBetriebGruenden();p.act=6;T.nkHwHire();
const wert=T.nkHwWert(),m1=p.money;r=T.nkHwSell();
ok('Betrieb verkauft',r.ok&&r.v===wert&&p.money===m1+wert&&!p.nkar.hw.betrieb);

// ---------- Handwerk: alter Save mit Ausbildung steigt als Geselle ein ----------
p=mk(34);p.school=null;p.edu='Realschule';p.aus=true;delete p.nkar;
ok('Alter Save: p.nkar additiv',!!T.nkEnsure()&&p.nkar.hw===null&&p.nkar.po.ort===0);
r=T.nkHwStart('tischler');
ok('Mit Ausbildung direkt Geselle/in',r.ok&&p.nkar.hw.stage==='geselle'&&p.job.id==='hw');
let h=T.viewApp('wege');
ok('Karriere-App hat Handwerk-Tab',!bad(h)&&h.includes('Handwerk'));
T.act('nk_tab');h=T.viewApp('wege');
ok('Handwerk-Ansicht mit Stufe',!bad(h)&&h.includes('Tischler/in')&&h.includes('Geselle/Gesellin'));
T.act('kartab','sport');h=T.viewApp('wege');
ok('Sport-Tab wieder aktiv, kein Handwerk-Overlay',!bad(h)&&h.includes('Sportkarriere'));

// ---------- Sport: Talent, Wettkampf, Profi, Verletzung, Comeback ----------
p=mk(9);T.act('sp_join','fussball');
ok('Talent früh angelegt',!!p.nkar.sp&&p.nkar.sp.talent>=5&&!p.nkar.sp.seen);
p.act=6;r=T.nkSpTalentCheck();
ok('Talent-Einschätzung',r.ok&&p.nkar.sp.seen);
r=T.nkSpCupResult(3);
ok('Wettkampf-Titel mit Fans und Preisgeld',r.ok&&p.nkar.sp.titel===1&&r.fans>0&&r.preis>0);
ok('Zeitung: Wettkampf-Sieg',newsTxt(p).includes('gewinnt den Wettkampf'));
// Profi
p.age=24;p.spo.lvl=3;p.spo.sk=84;p.spo.fans=60000;
p.job={id:'sport',t:'Profi (Fußball)',pay:90000,part:false,yrs:2,perf:70};
let vertrag=false;
for(let i=0;i<5&&!vertrag;i++){p.nkar.sp.vertragY=-9;p.act=6;vertrag=T.nkSpVertrag().ok}
ok('Vertrag verhandelt (Gehalt rauf)',vertrag&&p.job.pay>90000);
p.act=6;const m2=p.money;r=T.nkSpSponsor();
ok('Sponsorendeal',r.ok&&p.money>m2);
T.nkSpInjury(true);
ok('Schwere Verletzung mit Ereignis',p.spo.inj>0&&!!p.nkar.sp.schwer&&p.q.some(q=>q.id==='nk_sp_verletzung'));
ok('Zeitung: schwere Verletzung',newsTxt(p).includes('Schwere Verletzung'));
const evV=T.QEV.nk_sp_verletzung();
ok('Verletzungs-Ereignis mit 3 Entscheidungen',!!evV&&evV.o.length===3);
r=T.nkSpDecide('comeback');
ok('Comeback entschieden',r.ok&&p.nkar.sp.comeback);
p.act=6;r=T.nkSpReha();
ok('Reha läuft',r.ok);
p.spo.inj=0;yr(p);
ok('Comeback geschafft, Zeitung',!p.nkar.sp.schwer&&newsTxt(p).includes('Comeback'));
// Trainer-Weg
T.nkSpInjury(true);r=T.nkSpDecide('trainer');
ok('Trainer/in nach Verletzung',r.ok&&p.nkar.sp.trainer&&p.job.id==='trainer'&&p.spo.ex);
r=T.nkSpTrainerSaison(3);
ok('Trainer-Meisterschaft mit Prämie',r.ok&&r.bonus>0&&newsTxt(p).includes('Meister-Trainer'));
// Karriereende-Weg
p=mk(25);T.act('sp_join','tennis');p.age=30;p.spo.lvl=3;p.spo.fans=30000;
p.job={id:'sport',t:'Profi (Tennis)',pay:80000,part:false,yrs:5,perf:60};
T.nkSpInjury(true);r=T.nkSpDecide('ende');
ok('Karriereende in Würde',r.ok&&p.nkar.sp.ende&&!p.job&&newsTxt(p).includes('beendet die Karriere'));

// ---------- Politik: Ortsbeirat -> Stadtrat -> Bürgermeisterwahl ----------
p=mk(20);p.school=null;p.edu='Abitur';p.ruf=30;p.sk.charme=70;
T.act('po_join',1);
r=T.nkPoOrtCand();
ok('Ortsbeirat-Kandidatur ab 18',r.ok&&p.nkar.po.ortNext===p.age+1);
p.act=6;ok('Wahlkampf Klingeln',T.nkPoOrtCamp('klingeln').ok&&p.nkar.po.ortCamp>0);
p.act=6;p.money=50000;ok('Wahlkampf Plakate',T.nkPoOrtCamp('plakat').ok);
p.pol.pop=92;p.nkar.po.ortCamp=90;yr(p);
ok('Ortsbeirat gewonnen',p.nkar.po.ort===1&&newsTxt(p).includes('Ortsbeirat'));
T.act('po_cand');
ok('Stadtrat-Kandidatur mit 20 als Ortsbeirat',!!p.pol.next&&p.pol.camp>=15);
p.pol.pop=95;p.pol.camp=110;yr(p);
ok('Stadtrat gewonnen',p.pol.lvl===1);
// Bürgermeisterwahl gegen Amtsinhaber
p.age=26;p.cityS=p.cityS||{};p.cityS.mayor={n:'Alt Amt',y:p.age-2,me:0};
T.act('po_cand');
ok('Gegenkandidat ist Amtsinhaber',p.pol.gegner==='Alt Amt'&&p.nkar.po.gegenAmt==='Alt Amt');
ok('Zeitung: Herausforderung',newsTxt(p).includes('fordert Alt Amt heraus'));
const evI=T.QEV.nk_po_interview();
ok('Zeitungsinterview-Ereignis',!!evI&&evI.o.length===3);
p.pol.pop=95;p.pol.camp=130;p.ruf=50;yr(p);
ok('Bürgermeisterwahl gewonnen',p.pol.lvl===2&&T.nkIsMayor());
ok('cityS.mayor ist der Spieler',p.cityS.mayor.me===1&&p.cityS.mayor.n==='Kim Berger');
ok('Zeitung: Amtseinführung',newsTxt(p).includes('ist Bürgermeister/in'));
r=T.nkPoMayorDecision('spielplatz');
ok('Bürgermeister-Entscheidung Viertel',r.ok&&newsTxt(p).includes('investiert in'));
ok('Zweite Entscheidung im Jahr blockiert',!T.nkPoMayorDecision('fest').ok);
// Abwahl am Amtszeitende
let abgewahlt=false;
for(let i=0;i<12&&!abgewahlt;i++){p.pol.pop=0;p.ruf=-60;p.pol.term=p.age+1;yr(p);
  abgewahlt=!(p.job&&p.job.id==='pol')}
ok('Abwahl möglich',abgewahlt&&p.cityS.mayor.me===0&&newsTxt(p).includes('Abgewählt'));
// Bürgermeisterwahl verloren: Amtsinhaber bleibt
p=mk(28);p.school=null;p.edu='Abitur';T.act('po_join',0);
p.pol.lvl=1;p.pol.pop=2;p.ruf=-80;p.sk.charme=0;
p.cityS=p.cityS||{};p.cityS.mayor={n:'Alt Amt',y:p.age-1,me:0};
T.act('po_cand');p.pol.camp=0;yr(p);
ok('Bürgermeisterwahl verloren, Amt bleibt',p.pol.lvl===1&&p.cityS.mayor.n==='Alt Amt'&&newsTxt(p).includes('bleibt'));

// ---------- Dynastie: Betrieb wird vererbt ----------
p=mk(72);p.school=null;p.edu='Realschule';p.aus=true;p.will='gleich';p.cy0=1954;
T.nkHwStart('shk');p.nkar.hw.stage='meister';p.money=300000;p.act=6;
T.nkHwBetriebGruenden();p.act=6;T.nkHwHire();p.act=6;T.nkHwHire();
p.kids=[{n:'Lena',g:'w',b:p.age-30,rel:90,tal:'kopf',ts:50,st:{in:70,ge:85,gl:70},fd:{},edu:'Realschule',alive:true,kids:0,mar:false,out:true}];
p.alive=false;p.cause='im Schlaf';
T.dynContinue(0,false);p=T.p;
ok('Betrieb an Erbin übergegangen',p.first==='Lena'&&!!(p.nkar&&p.nkar.hw&&p.nkar.hw.betrieb)&&
  p.nkar.hw.betrieb.name==='Sanitär & Heizung Berger'&&p.nkar.hw.betrieb.mit===2);
ok('Erbin ist Inhaberin',p.job&&p.job.id==='hwchef');

// ---------- Simulation: Handwerker-Leben ----------
let betriebe=0,meisterAnzahl=0;
for(let life=0;life<8;life++){
  p=mk(16);p.school=null;p.edu='Realschule';p.money=30000;
  const trades=['elektro','tischler','maler','shk','dach','mecha'];
  T.nkHwStart(trades[life%trades.length]);
  for(let a=0;a<26&&p.alive;a++){yr(p);p.act=6;
    const H=p.nkar&&p.nkar.hw;if(!H)break;
    if(H.stage==='geselle'&&H.yrs>=3&&p.money>20000){p.st.in=85;T.nkHwMeister()}
    else if(H.stage==='meister'&&!H.betrieb&&p.money>80000)T.nkHwBetriebGruenden();
    else if(H.betrieb&&H.betrieb.mit<4&&p.money>20000)T.nkHwHire();
    else if(H.betrieb)T.nkHwAuftrag();
    if(!isFinite(p.money)){ok('Simulation Geld endlich Leben '+life,false);break}}
  if(p.nkar.hw.stage==='meister')meisterAnzahl++;
  if(p.nkar.hw.betrieb)betriebe++;
}
ok('Simulation: Meister in den meisten Leben',meisterAnzahl>=5);
ok('Simulation: Betriebe gegründet',betriebe>=3);
console.log('Simulation: '+meisterAnzahl+'/8 Meister, '+betriebe+'/8 Betriebe am Ende');

console.log(errs?errs+' Fehler':'karrieren ok');
process.exit(errs?1:0);
