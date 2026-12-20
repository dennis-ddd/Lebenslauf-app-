// Prüft „Stadt, die auf dich reagiert“: Schlagzeilen entstehen und werden
// archiviert (gedeckelt), Ansehen/Titel reagieren auf Vermächtnis und
// Kriminalität, Ehrung auslösbar, Viertel-Stimmung (dankbar/ängstlich),
// Bürgermeister-Beziehung, alter Save ohne p.cityR lädt.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,O,QEV,srEnsure,srHeadline,srAnsehen,srTitle,srYear,srMood,srMoodTxt,srMayor,vmLegacy,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);

// Alter Spielstand ohne p.cityR lädt, Zustand additiv
T.newLife('Kim','Berger','w',45,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.cityR;
T.srEnsure();
ok('p.cityR additiv angelegt',!!p.cityR&&Array.isArray(p.cityR.head));
let h=T.viewApp('zeitung');
ok('Zeitungs-App ohne Fehler',!bad(h)&&h.includes('ANZEIGER'));
h=T.viewApp('stadt');
ok('Ansehen-Karte in Stadt-Ansicht',!bad(h)&&h.includes('&amp; du')&&h.includes('ANSEHEN')&&h.includes('Viertel'));

// Schlagzeile entsteht, Archiv gedeckelt, auch in Nachrichten
T.srHeadline('Kim Berger eröffnet: Klinikflügel','Hunderte kamen zur Eröffnung.','ehre');
ok('Schlagzeile im Archiv',p.cityR.head[0].t.includes('Klinikflügel'));
ok('Schlagzeile auch in Nachrichten',p.news.some(n=>n.t.includes('Klinikflügel')&&n.me));
for(let i=0;i<40;i++)T.srHeadline('Schlagzeile Nummer '+i,'Text','stadt');
ok('Archiv gedeckelt',p.cityR.head.length<=24);
h=T.viewApp('zeitung');
ok('Zeitung zeigt Schlagzeile und Archiv',h.includes('Schlagzeile Nummer 39')&&h.includes('Archiv')&&h.includes('Kurz notiert'));

// Ansehen: Vermächtnis hebt, Kriminalität senkt
T.newLife('Kim','Berger','w',50,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.ruf=60;p.fame=50;
p.leg={unlocked:true,proj:{klinik:{state:'fertig',left:0},viertel:{state:'fertig',left:0,dist:3},stadion:{state:'fertig',left:0}},
  life:{},found:{capital:2000000,focus:'stadt',years:5,since:45},given:500000,spent:9000000,decideY:p.age};
const aGood=T.srAnsehen();
ok('Ansehen hoch durch Ruf/Vermächtnis/Stiftung',aGood>=45);
ok('Titel Wohltäter oder Stadtlegende',['Wohltäter/in der Stadt','Stadtlegende'].includes(T.srTitle()));
p.crime={in:true,clean:false,rep:120,crew:4,terr:[4],debt:0,loyal:60,rival:20,prep:0,coup:null,lawyer:0,quiet:0,coups:10,caught:0,stage:4,warnY:-1,exitY:-1};
p.wanted=4;p.ruf=-40;
const aBad=T.srAnsehen();
ok('Ansehen sinkt durch Unterwelt/Fahndung',aBad<aGood-30);
ok('Krimineller Titel Schatten vom Hafen',T.srTitle()==='Der Schatten vom Hafen');
p.crime.in=false;p.crime.clean=true;p.wanted=0;p.ruf=60;

// Ehrung auslösbar über Jahreswechsel + Ereignis, Legacy-Bonus
p.q=[];p.cityR.honorY=-99;p.cityR.lastY=-1;
T.srYear();
ok('Ehrungs-Ereignis in Queue',p.q.some(q=>q.id==='sr_honor'));
const ev=T.QEV.sr_honor({id:'ehren'});
ok('Ehrungs-Ereignis mit Bürgermeister',!!ev&&/Ehrenbürgerschaft/.test(ev.t));
const leg0=T.vmLegacy().pts;
ev.o[0][1]();
ok('Ehrung gespeichert + Schlagzeile',!!p.cityR.honors.ehren&&p.cityR.head.some(x=>/Ehrenbürgerschaft/.test(x.t)));
ok('Ehrung zählt Legacy',T.vmLegacy().pts>=leg0+60);
ok('Bürgermeister vorhanden mit Beziehung',!!T.srMayor().n&&p.cityR.mayorRel>=0&&p.cityR.mayorRel<=100);

// Viertel-Stimmung: saniert dankbar, Bande ängstlich
p.cityR.mood={};p.cityR.lastY=-1;p.q=[];
T.srYear();
ok('Saniertes Viertel wohlgesinnt/dankbar',T.srMood(3)>0);
p.crime={in:true,clean:false,rep:120,crew:4,terr:[4],debt:0,loyal:60,rival:20,prep:0,coup:null,lawyer:0,quiet:0,coups:10,caught:0,stage:4,warnY:-1,exitY:-1};
p.wanted=4;
for(let i=0;i<4;i++){p.cityR.lastY=-1;p.q=[];T.srYear()}
ok('Banden-Viertel ängstlich',T.srMood(4)<=-50&&T.srMoodTxt(T.srMood(4))==='ängstlich');
ok('Fahndungsplakat-Schlagzeile',p.cityR.head.some(x=>/Fahndungsplakat/.test(x.t)));

// Kind: Zeitung einfach, keine Ansehen-Karte
T.newLife('Tim','Berger','m',8,false);p=T.p;T.srEnsure();
h=T.viewApp('zeitung');
ok('Kinder-Zeitung ohne Fehler und ohne Ansehen',!bad(h)&&h.includes('ANZEIGER')&&!h.includes('ANSEHEN'));
h=T.viewApp('stadt');
ok('Stadt-Ansicht Kind ohne Ansehen-Karte',!bad(h)&&!h.includes('Lieblings-Viertel'));

// Casino-Cheat unangetastet vorhanden
ok('Casino-Cheat noch im Code',fs.readFileSync(path.join(__dirname,'..','src/js/15_aktionen.js'),'utf8').includes("case 'cheat'"));

console.log(errs?errs+' Fehler':'stadt_reagiert ok');
process.exit(errs?1:0);
