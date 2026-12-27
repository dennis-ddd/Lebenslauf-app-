// Prüft Optimierung Runde 2 (B1–B5): Tutorial Erwachsene 8 Schritte,
// Kindheit 6 objektneutral, keine Stadt-Sperre, dynamische
// Aktionen/Tagesuhr, App-/Gebäude-Tipps, Hilfe-Text.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:'',remove(){}})}
global.document={getElementById:el,addEventListener(){},createElement:()=>el('x'+Math.random()),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){},innerWidth:412,innerHeight:800};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const code=fs.readFileSync(path.join(root,'src/js/52_spotlight_tutorial.js'),'utf8');
const cssFile=fs.readdirSync(path.join(root,'src/css')).find(f=>f.includes('spotlight'));
const css=fs.readFileSync(path.join(root,'src/css',cssFile),'utf8');
const cfg=fs.readFileSync(path.join(root,'src/js/32_einstellungen_spiel.js'),'utf8');
ok('Keine Stadt-Sperre',!code.includes('spotLockNav')&&!code.includes('spot-citylock')
  &&!code.includes('nur die Stadt offen')&&css.includes('pointer-events:none'));
ok('Keine Einstellungen-Schritte',!code.includes("tab='einst'")&&!code.includes('Anfangseinstellungen'));
ok('Kein Ordner-Umweg',!code.includes('spotFolder'));
ok('Weiter/Zurück/Überspringen + Fortschritt',code.includes('Zurück')&&code.includes('Überspringen')
  &&code.includes('Weiter')&&code.includes('spot-bar')&&code.includes('Schritt '));
ok('Spotlight CSS Karte oben',css.includes('.spot-on')&&css.includes('.spot-top'));
ok('Tutorial-Schalter Einstellungen',cfg.includes("'spottut'")&&cfg.includes('O.spotTut'));
ok('Tutorial ansehen startet Spotlight',cfg.includes('ls2ReplayTutorial'));
ok('Replay-Funktion',code.includes('function ls2ReplayTutorial'));
let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(root,'index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'
 +'global.T={applyCfg,newLife,spotSteps,SPOT_STEPS,APPTIP,ORT_TIP,placeCard,viewEinst,O,PLACES,form,get p(){return p},set einTab(v){einTab=v}};';eval(src);
T.newLife('Kim','Berger','w',18,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let steps=T.spotSteps();
ok('Erwachsene 8 Schritte',steps.length===8&&T.SPOT_STEPS.length===8);
ok('Erwachsene Titel',JSON.stringify(steps.map(s=>s.t))===JSON.stringify(
 ['📱 Dein Homescreen','⌄ Panel runterziehen','⚡ Deine Aktionen','+1 Jahr halten',
  '🎓💼 Ausbildung & Jobs','💬 Deine Leute','🏙️ Deine Stadt','🏁 Du bist dran']));
ok('Homescreen ohne Dock, Leiste + Punkte',!steps.some(s=>s.x.includes('Dock'))
  &&steps[0].x.includes('Leiste mit Kontakte, Chats und Stadt')
  &&steps[0].x.includes('Start, Alle Apps, Ziele')
  &&steps[5].x.includes('In der unteren Leiste'));
ok('Panel Schnell-Aktionen',steps[1].x.includes('Job suchen, Training, Liebe und Suchen'));
ok('Aktionen dynamisch 6 + Tagesuhr',steps[2].x.includes('6 Aktionen pro Jahr')
  &&steps[2].x.includes('um 3 Uhr nachts ist Schluss')
  &&steps[2].x.includes('Reich wirst du durch Ausbildung und Job, nicht durch Aktionen'));
ok('Stadt Liste erklärt',steps[6].x.includes('„Liste“')&&steps[6].x.includes('Jobcenter'));
ok('Mitteilungen + Leben',steps[7].x.includes('Mitteilungen')&&steps[7].x.includes('„Leben“'));
const woerter=steps.reduce((n,s)=>n+s.x.split(/\s+/).length,0);
ok('Text kurz (~199 Wörter)',woerter>=180&&woerter<=220);
T.applyCfg({act:0,clock:false,ev:'normal',big:true,wealth:'normal'});
steps=T.spotSteps();
ok('Aktionen unbegrenzt',steps[2].x.includes('Unbegrenzt Aktionen – nur die Tagesuhr bremst dich'));
T.applyCfg({act:9,clock:false,ev:'normal',big:true,wealth:'normal'});
steps=T.spotSteps();
ok('Tagesuhr aus: kein Stunden-Satz',steps[2].x.includes('9 Aktionen pro Jahr')
  &&!steps[2].x.includes('3 Uhr'));
for(const [alter,objekt] of [[0,'Spielzeugkiste'],[6,'Schulranzen'],[13,'Kinderhandy']]){
  T.newLife('Mia','Berger','w',alter,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
  steps=T.spotSteps();
  ok('Kindheit '+alter+' 6 Schritte',steps.length===6);
  ok('Kindheit '+alter+' Objekt',steps[0].t.includes(objekt));
  ok('Kindheit '+alter+' kein Panel/Dock/Klick',
    !steps.some(s=>/Panel|Dock|Klick/.test(s.t+' '+s.x)));
  ok('Kindheit '+alter+' Stadt + Leute + Jahr',
    steps.some(s=>s.t.includes('Deine Stadt'))&&steps.some(s=>s.t.includes('Deine Leute'))
    &&steps.some(s=>s.t.includes('+1 Jahr')));
}
ok('Klick-Tipp neu',T.APPTIP.klick==='Posts ansehen, selbst posten, Follower sammeln, als Influencer Geld verdienen. Vorsicht: Shitstorms kosten Follower und Deals.');
ok('Einstellungen-Tipp korrigiert',T.APPTIP.einst.includes('nur Ton, Tasten, Anzeige und Tutorial')
  &&T.APPTIP.einst.includes('gelten fest für dieses Leben'));
ok('Bank/Liebe/Sport-Tipps bleiben',/Bonität/.test(T.APPTIP.bank)&&!!T.APPTIP.liebe&&!!T.APPTIP.sport);
T.newLife('Kim','Berger','m',18,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
ok('24 Orte unverändert',T.PLACES.length===24);
ok('Gebäude-Tipps für alle Orte',T.PLACES.every(pl=>!!T.ORT_TIP[pl.id]));
T.O.tut=true;T.O.seenTips={};
let h=T.placeCard('jobcenter');
ok('Gebäude-Tipp Jobcenter sichtbar',h.includes('data-g="ort_jobcenter"')&&h.includes('Fachkraft-Job'));
T.O.seenTips.ort_jobcenter=1;
h=T.placeCard('jobcenter');
ok('Gebäude-Tipp nach Schließen weg',!h.includes('data-g="ort_jobcenter"'));
T.einTab='help';
h=T.viewEinst();
ok('Hilfe 8 Schritte',h.includes('Kurze Einführung in 8 Schritten: Handy, Aktionen, Stadt'));
ok('Hilfe alte Beschreibung weg',!h.includes('durch Einstellungen, Handy, Apps und Stadt'));
console.log(errs?errs+' Fehler':'spotlight_tutorial ok');
process.exit(errs?1:0);
