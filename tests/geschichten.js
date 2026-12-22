// Prüft „Verkettete Geschichten“: Anfang säen, Rückkehr nach Jahren
// („Vor X Jahren …“), Auflösung mit Folgen, Ton der ersten Entscheidung
// verändert die Rückkehr, Alters-Gates, alter Save ohne p.chain,
// Gefängnis verschiebt die Rückkehr, Simulation ohne Fehler.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,viewApp,viewDeath,O,QEV,GK_DEFS,gkEnsure,gkYear,gkCard,gkSow,bzEnsure,get p(){return p},set p(v){p=v}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const life=(age)=>{T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
  // v7.16: 18er-Start sät die offene Versprechen-Geschichte (in start18.js
  // geprüft) — hier isoliert testen, sonst blockiert sie andere Ketten.
  if(T.p.chain){T.p.chain.open=[];delete T.p.chain.seen.versprechen}
  return T.p};

// Mindestens 8 Ketten, alle mit Alters-Fenster und Rückkehr-Spanne
ok('mindestens 8 Ketten',T.GK_DEFS.length>=8);
ok('alle Ketten mit Alter und Rückkehr',T.GK_DEFS.every(d=>d.min<d.max&&d.ret[0]>=5&&d.ret[1]<=30));

// Alter Spielstand ohne p.chain lädt, Zustand additiv
let p=life(35);delete p.chain;
ok('p.chain additiv angelegt',!!T.gkEnsure()&&Array.isArray(p.chain.open)&&Array.isArray(p.chain.done));
const altSave=JSON.parse(JSON.stringify(p));delete altSave.chain;T.p=altSave;p=T.p;
ok('alter Save (JSON) ohne p.chain lädt',!!T.gkEnsure()&&p.chain.open.length===0);

// Jede Kette einmal komplett: Anfang -> Jahre später Rückkehr -> Auflösung
for(const d of T.GK_DEFS){
  p=life(Math.max(d.min,6));p.money=d.id==='schuld'?10000:100000;p.partner=null;p.pets=[];
  T.bzEnsure();p.q=[];
  const sev=T.QEV.gk_seed({id:d.id});
  ok(d.id+': Anfang mit 2-3 Optionen',!!sev&&sev.o.length>=2&&sev.o.length<=3&&!bad(sev.t+sev.x));
  sev.o[0][1](); // erste (gute) Entscheidung
  const e=p.chain.open.find(x=>x.id===d.id);
  ok(d.id+': Geschichte gesät',!!e&&e.tone==='gut'&&!!e.name&&e.seedAge===p.age);
  ok(d.id+': Rückkehr in 5-30 Jahren',!!e&&e.retAge-e.seedAge>=5&&e.retAge-e.seedAge<=30);
  p.age=e.retAge;p.money=200000;p.partner=null;p.prison=0;p.q=[];
  T.gkYear();
  ok(d.id+': Rückkehr wird ausgelöst',p.q.some(q=>q.id==='gk_back'));
  const bev=T.QEV.gk_back(p.q.find(q=>q.id==='gk_back').d);
  ok(d.id+': Rückkehr mit „Vor X Jahren“',!!bev&&/Vor \d+ Jahren/.test(bev.x)&&bev.o.length>=2&&!bad(bev.t+bev.x));
  bev.o[0][1]();
  ok(d.id+': Auflösung archiviert',!p.chain.open.some(x=>x.id===d.id)&&p.chain.done.some(x=>x.id===d.id));
}

// Bahnhof gut: Investor zahlt, Zeitung schreibt
p=life(30);p.money=50000;p.q=[];
T.QEV.gk_seed({id:'bahnhof'}).o[0][1]();
let e=p.chain.open[0];p.age=e.retAge;
const m0=p.money;
T.QEV.gk_back({uid:e.uid}).o[0][1]();
ok('Investor bringt Geld',p.money>m0+5000);
ok('Zeitung schreibt über die Geschichte',!!(p.cityR&&p.cityR.head&&p.cityR.head.length));

// Schlechte erste Entscheidung verändert die Rückkehr (Rivalin wird Chefin)
p=life(14);p.money=50000;T.bzEnsure();p.q=[];
T.QEV.gk_seed({id:'rivalin'}).o[2][1](); // lästern
e=p.chain.open[0];
ok('Lästern als Ton gemerkt',e.tone==='schlecht');
ok('Rivalin erinnert sich (Beziehungen)',!!(p.bz.people.rival&&p.bz.people.rival.mem.some(m=>/kleingeredet/.test(m.t))));
p.age=Math.max(e.retAge,30);p.job={id:'buero',t:'Sachbearbeiter/in',pay:50000,part:false,yrs:3,perf:50};
const bev=T.QEV.gk_back({uid:e.uid});
ok('Rivalin ist jetzt Chefin',/Chefin/.test(bev.t+bev.x)&&/Nur Glück/.test(bev.x));
bev.o[1][1](); // ehrlich ansprechen / entschuldigen
ok('Versöhnung mit der Chefin',p.chain.done.some(x=>x.id==='rivalin')&&p.bz.people.rival.mem.some(m=>/entschuldigt/.test(m.t)));

// Alte Schuld: ohne Geld bleibt die Geschichte offen, mit Geld wird sie beglichen
p=life(30);p.money=10000;p.q=[];
T.QEV.gk_seed({id:'schuld'}).o[0][1]();
e=p.chain.open[0];p.age=e.retAge;p.money=100;
T.QEV.gk_back({uid:e.uid}).o[0][1]();
ok('Schuld ohne Geld bleibt offen',p.chain.open.some(x=>x.id==='schuld'));
p.money=100000;const m1=p.money;
T.QEV.gk_back({uid:e.uid}).o[0][1]();
ok('Schuld beglichen kostet Geld und schließt',p.money<m1&&p.chain.done.some(x=>x.id==='schuld'));

// Alters-Gates: Kinder bekommen nur kindgerechte Anfänge, keine Erwachsenen-Ketten
const kidOk=['brieftasche','versprechen','tier','lehrer','rivalin'];
let kidSeeds=0;
for(let age=6;age<=12;age++){p=life(age);p.q=[];p.chain.lastSeedY=-99;
  T.gkYear();const q=p.q.find(x=>x.id==='gk_seed');
  if(q){kidSeeds++;ok('Kind-Kette altersgerecht ('+q.d.id+' mit '+age+')',kidOk.includes(q.d.id))}}
ok('Kinder bekommen Geschichten-Anfänge',kidSeeds>=1);
let adultSeeds=0;
for(let age=30;age<=50;age+=2){p=life(age);p.money=5000;p.q=[];p.chain.lastSeedY=-99;
  T.gkYear();const q=p.q.find(x=>x.id==='gk_seed');
  if(q){adultSeeds++;ok('Erwachsenen-Kette altersgerecht ('+q.d.id+' mit '+age+')',
    !['versprechen','lehrer','rivalin','liebe'].includes(q.d.id))}}
ok('Erwachsene bekommen Geschichten-Anfänge',adultSeeds>=1);

// Gefängnis verschiebt die Rückkehr statt sie zu verlieren
p=life(30);p.money=50000;p.q=[];
T.QEV.gk_seed({id:'bahnhof'}).o[0][1]();
e=p.chain.open[0];p.age=e.retAge;p.prison=2;p.q=[];
T.gkYear();
ok('Rückkehr im Gefängnis verschoben',e.retAge===p.age+1&&!p.q.some(q=>q.id==='gk_back'));
p.prison=0;p.age=e.retAge;p.chain.lastRetY=-99;T.gkYear();
ok('Rückkehr nach der Haft ausgelöst',p.q.some(q=>q.id==='gk_back'));

// Geschichten-Karte in der Leben-App + Bilanz am Lebensende
T.QEV.gk_back(p.q.find(q=>q.id==='gk_back').d).o[0][1](); // Geschichte zu Ende erzählen
let h=T.viewApp('leben');
ok('Geschichten-Karte in Leben-App',!bad(h)&&h.includes('Deine Geschichten')&&h.includes('Der Fremde am Bahnhof'));
p.alive=false;p.cause='Test';
h=T.viewDeath();
ok('Geschichten-Bilanz am Lebensende',!bad(h)&&h.includes('Deine Geschichten'));

// Simulation: ein ganzes Leben, Geschichten säen, zurückkehren, auflösen
p=life(6);p.money=200000;
let simErr=0;
for(let y=0;y<75&&p.alive;y++){
  p.st.ge=90;p.st.gl=70;if(p.money<50000)p.money=100000;p.prison=0;
  el('modal').classList.remove('on');
  try{T.ageUp()}catch(x){simErr++;console.log('SIM-FEHLER',x.message)}
  // Wartende Geschichten-Ereignisse mit erster Option auflösen
  for(let i=0;i<4;i++){const qi=p.q.findIndex(q=>q.id==='gk_seed'||q.id==='gk_back');
    if(qi<0)break;const q=p.q.splice(qi,1)[0];
    try{const ev=T.QEV[q.id](q.d);if(ev&&ev.c())ev.o[0][1]()}catch(x){simErr++;console.log('SIM-EVENT-FEHLER',q.id,x.message)}}
  if(p.chain.open.length>3){simErr++;console.log('SIM-FEHLER zu viele offene Geschichten')}
}
ok('Simulation ohne Fehler',simErr===0);
ok('Simulation erzählt Geschichten zu Ende',p.chain.done.length>=2);
console.log('Simulation: Alter '+p.age+', zu Ende erzählt '+p.chain.done.length+
  ' ('+p.chain.done.map(x=>x.id).join(', ')+'), offen '+p.chain.open.length);

console.log(errs?errs+' Fehler':'geschichten ok');
process.exit(errs?1:0);
