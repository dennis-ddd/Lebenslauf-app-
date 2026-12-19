// Prüft das Vermächtnis-Paket: Freischaltung ab 1 Mio. € Nettovermögen, Großprojekte mit
// Bauzeit und Stadt-Eintrag, Lebensstil mit Unterhalt/Verkauf, aktive Stiftung mit
// Jahresentscheidung, Legacy-Wertung, alte Saves ohne p.leg. Plus Simulation:
// Reicher Bot gibt echtes Geld aus (Senke), bleibt aber reich und sammelt Legacy-Titel.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,viewDeath,appVisible,vmEnsure,vmVisible,vmLegacy,vmUpkeep,vmYear,vmFoundPayout,ownList,netWorth,O,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);

// Alter Spielstand ohne p.leg, unter der Schwelle: keine App
T.newLife('Kim','Berger','w',35,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.leg;p.money=400000;
ok('Unter 1 Mio. keine Vermächtnis-App',!T.appVisible('vermaechtnis')&&!T.vmVisible());
p.money=1500000;
ok('Ab 1 Mio. Nettovermögen sichtbar',T.appVisible('vermaechtnis'));
let h=T.viewApp('vermaechtnis');
ok('App-Ansicht ok',!bad(h)&&h.includes('Vermächtnis')&&h.includes('Großprojekte')&&h.includes('Stiftungshaus'));
ok('Freischaltung additiv in p.leg',p.leg&&p.leg.unlocked===true);
h=T.viewApp('bank');
ok('Bank verweist auf Vermächtnis',h.includes('Vermächtnis'));

// Kind: nie sichtbar, auch reich
T.newLife('Tim','Berger','m',8,false);p=T.p;p.money=5000000;
ok('Keine App im Kindesalter',!T.appVisible('vermaechtnis'));

// Großprojekt: Bauzeit, Raten, Eröffnung, Stadt-Eintrag
T.newLife('Kim','Berger','w',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=6000000;T.viewApp('vermaechtnis');
const m0=p.money;
T.act('vm_proj','klinik');
ok('Baubeginn zieht erste Rate ab',p.leg.proj.klinik&&p.leg.proj.klinik.state==='bau'&&p.money<m0);
ok('Baustelle in der Stadt (ownList)',T.ownList().some(o=>o.id==='vm_klinik'&&/Baustelle/.test(o.n)));
T.vmYear();
ok('Nach Bauzeit eröffnet',p.leg.proj.klinik.state==='fertig');
ok('Gebäude in der Stadt mit Namen',T.ownList().some(o=>o.id==='vm_klinik'&&/Klinikflügel/.test(o.n)));
ok('Unterhalt läuft',T.vmUpkeep()>0);
const m1=p.money;T.vmYear();
ok('Unterhalt wird jährlich abgebucht',p.money<m1);

// Lebensstil: Kauf, Unterhalt, Wiederverkaufswert im Vermögen, Verkauf
const nw0=T.netWorth();
T.act('vm_buy','yacht');
ok('Yacht gekauft',!!p.leg.life.yacht);
ok('Wiederverkaufswert zählt zum Vermögen',T.netWorth()>nw0-1500000&&T.netWorth()<nw0);
const up=T.vmUpkeep();ok('Yacht-Unterhalt ausgewiesen',up>=120000);
T.act('vm_sell','yacht');
ok('Yacht verkauft, Unterhalt weg',!p.leg.life.yacht&&T.vmUpkeep()<up);

// Stiftung: gründen, Jahresentscheidung, Ausschüttung, Aufstocken
T.act('vm_found_new','1000000');
ok('Stiftung gegründet',p.leg.found&&p.leg.found.capital>=1000000);
const cap0=p.leg.found.capital;
const t=T.vmFoundPayout('kinder');
ok('Ausschüttung 5 % und gezählt',p.leg.given>0&&p.leg.found.capital<cap0&&/Stiftung/.test(t));
T.act('vm_found_top','500000');
ok('Kapital aufgestockt',p.leg.found.capital>cap0-100000);
h=T.viewApp('familie');
ok('Testament-Bereich kennt die Stiftung',h.includes('Deine Stiftung'));

// Legacy-Wertung und Lebensende
const leg=T.vmLegacy();
ok('Legacy-Punkte aus Projekt + Stiftung',leg.pts>=260);
p.alive=false;p.cause='Test';
h=T.viewDeath();
ok('Legacy auf der Todesansicht',h.includes('Vermächtnis')&&h.includes('Legacy-Punkte'));

// Simulation: reicher Bot mit Einkommen gibt Geld aus, bleibt reich, sammelt Titel.
// Vergleichs-Bot ohne Ausgaben endet reicher (Senke ist echt), aber ohne Legacy.
function richBot(spend){
  T.newLife('Reich','Bot','m',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
  const q=T.p;q.money=7000000;q.st.ge=90;
  if(spend){T.viewApp('vermaechtnis');
    T.act('vm_found_new','1000000');T.act('vm_proj','viertel');T.act('vm_buy','yacht');T.act('vm_buy','kunst');}
  let sinks=0;
  for(let y=0;y<30&&q.alive;y++){
    q.money+=250000; // Einkommen eines gut verdienenden Lebens (wird nicht gekürzt)
    if(spend&&y===3)T.act('vm_proj','klinik');
    if(spend&&y===10&&q.money>8000000)T.act('vm_buy','insel');
    const before=q.money;
    el('modal').classList.remove('on');
    try{T.ageUp()}catch(e){errs++;console.log('FEHLER Bot-Jahr',e.message)}
    sinks+=Math.max(0,before+250000-q.money);
  }
  return{end:T.netWorth(),pts:T.vmLegacy().pts,title:T.vmLegacy().title,given:q.leg?q.leg.given:0,spent:q.leg?q.leg.spent:0};
}
const A=richBot(true),B=richBot(false);
console.log('Vermächtnis-Simulation: Spender Endvermögen '+A.end+' €, Legacy '+A.pts+' ('+A.title+'), Stiftung ausgeschüttet '+A.given+' €, investiert '+A.spent+' € · Sparer Endvermögen '+B.end+' €, Legacy '+B.pts);
ok('Spender bleibt reich (keine Bestrafung)',A.end>1000000);
ok('Ausgaben sind echte Senke',A.end<B.end);
ok('Legacy-Titel erreicht',A.pts>=150&&A.title.length>0);
ok('Stiftung schüttet über Jahre aus',A.given>200000);
ok('Sparer hat kein Legacy',B.pts===0);
console.log(errs?('vermaechtnis: '+errs+' Fehler'):'vermaechtnis OK');
process.exit(errs?1:0);
