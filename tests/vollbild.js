// Prüft v7.9 „Echtes Handy im Vollbild“: Statusleiste, Begrüßung,
// Chips, Heute-Widget, Homescreen-Seiten, Dock-Markup, Ordner,
// Stufen (Kiste/Ranzen/Kinderhandy/Smartphone/Zukunft),
// Hintergrundwahl im Save und alte Saves ohne p.hs.
// (Viewport-Messungen laufen per Puppeteer, siehe
// ~/workspace/lebenslauf-handy-vollbild/messungen.json.)
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};

// --- Statisch: Vollbild-CSS ---
const css=fs.readFileSync(path.join(__dirname,'..','src','css','zzzzz_vollbild.css'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const rule=(n,re)=>{ok('CSS '+n,re.test(css));ok('CSS gebaut '+n,re.test(html))};
rule('Webseiten-Kopf weg',/body\.vf-on \.top\{display:none!important\}/);
rule('Handy füllt Bildschirm',/#view>\.phone\.vf\{[^}]*height:100%[^}]*border-radius:0!important/);
rule('Seiten zum Wischen',/\.phone\.vf \.vf-pages\{[^}]*overflow-x:auto[^}]*scroll-snap-type:x mandatory/);
rule('Seiten-Punkte',/\.phone\.vf \.vf-dots button\[aria-selected="true"\]/);
rule('Dock unten',/body\.vf-on \.age\.tbar\.vf-dock\{grid-template-columns:repeat\(4/);
ok('Kinderhandy ohne Tastenfeld (v7.9.3)',!/\.phone\.vf-kinder::after\{content:/.test(css)&&!/\.phone\.vf-kinder::after\{content:/.test(html));
rule('Zukunft Glas',/#view>\.phone\.vf-future\{/);
rule('Animation App',/@keyframes vfAppIn/);
rule('Animation Jahreswechsel',/@keyframes vfYear/);
rule('Reduced Motion',/@media \(prefers-reduced-motion:reduce\)\{[^}]*animation:none!important/);
// v7.9.1: kompakte Seite 1 (Viewport-Messungen per Puppeteer,
// ~/workspace/lebenslauf-homescreen-kompakt/messungen.json)
rule('Kompakte Seite 1',/\.phone\.vf \.vf-page\[data-vfpage="0"\]\{gap:8px;padding:8px 16px 10px;justify-content:space-between\}/);
rule('Chips in einer Zeile',/\.phone\.vf \.vfchips\{flex-wrap:nowrap;gap:6px\}/);
rule('Schnell-Aktionen flacher',/\.vf-page\[data-vfpage="0"\] \.uxq\{min-height:54px/);
rule('Ordner kompakt',/\.vf-page\[data-vfpage="0"\] \.fic\{grid-template-columns:repeat\(2,19px\)/);
ok('Kein Zahlenblock mehr im CSS',!css.includes('7      8      9')&&!html.includes('7      8      9'));
rule('Kleine Höhen noch kompakter (ab 860px, sonst Überlauf bei 800px)',/@media \(max-height:860px\)\{[^}]*\.vf-page\[data-vfpage="0"\]\{gap:6px/);
rule('Mini-Stufe ab 780px',/@media \(max-height:780px\)\{[^}]*\.vf-page\[data-vfpage="0"\]\{gap:5px/);
rule('Gegenstand-Stufen erst ab 700px kleiner',/@media \(max-height:700px\)\{\s*\.phone\.vf-kiste \.vf-page\[data-vfpage="0"\] \.kwhero>img/);
rule('Schulranzen kompakt ab 860px (Seite 1 passt bei 800px)',/@media \(max-height:860px\)\{\s*\.phone\.vf-ranzen \.vf-page\[data-vfpage="0"\]\{gap:5px/);
rule('Schulranzen Mini-Stufe ab 780px (Seite 1 passt bei 760px)',/@media \(max-height:780px\)\{\s*\.phone\.vf-ranzen \.vf-page\[data-vfpage="0"\] \.kwplan span\{padding:2px 0\}/);

let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewHome,viewEinst,CHANGES,O,FOLD,vfStage,vfWallIdx,get p(){return p},set p(v){p=v},get tab(){return tab},set tab(v){tab=v}};';eval(src);
ok('Version 7.40.1 oben in CHANGES',T.CHANGES[0].v==='7.40.1');
const life=(age)=>{T.newLife('Kim','Berger','w',age,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});return T.p};

// --- Erwachsene: Homescreen wie Entwurf ---
let p=life(34);p.items=['handy3'];p.kph=1;p.money=86400;p.st={gl:72,ge:80,in:68,au:61};
p.apps={bank:1,boerse:1,wohnen:1,casino:1,geschaefte:1,strasse:1,garage:1};
delete p.hs; // alter Save ohne Hintergrundwahl
let h=T.viewHome();
ok('Stufe Smartphone',T.vfStage()==='phone');
ok('Statusleiste mit Uhr/Jahr/Netz/Akku',h.includes('vfstatus')&&h.includes('vfyr')&&h.includes('5G')&&h.includes('Akku'));
ok('Begrüßung mit Name',h.includes('hi-greet')&&h.includes('Kim')&&h.includes('hi-clock'));
ok('Drei App-Reihen statt Dock + Suchleiste (v7.33)',!h.includes('hi-dock')&&h.includes('hi-grid')&&h.includes('hi-search'));
T.act('hi_panel','auf');h=T.viewHome();
ok('Panel mit Heute wichtig',h.includes('hi-panel')&&h.includes('Heute wichtig')&&h.includes('Glück')&&h.includes('Gesundheit'));
ok('Heute-wichtig höchstens zwei Einträge (Rest über Alle)',
  (h.split('Heute wichtig')[1].match(/hi-newsi/g)||[]).length<=3);
ok('Schnell-Aktionen im Panel',h.includes('hi-quick')&&h.includes('Weiter wie letztes Jahr'));T.act('hi_panel','zu');h=T.viewHome();ok('Panel wieder zu',!h.includes('hi-panel'));
ok('Homescreen-Seiten mit Wisch-Überlauf',h.includes('vf-pages')&&(h.match(/data-vfpage=/g)||[]).length>=3);
ok('Seiten-Punkte mit Funktion',h.includes('vf-dots')&&h.includes('data-a="vf_page"'));
ok('App-Design-CSS gebaut',html.includes('vf-stage-phone')&&html.includes('hi-panel{overscroll-behavior:contain'));
ok('Stadt-Wisch nicht am neuen Handy',html.includes("!t.closest('.hi-phone')"));
ok('Ordner vorhanden',h.includes('data-a="hfold"')&&h.includes('Ordner'));
ok('Alle Apps auf Seite 2 inkl. Zeitung/Mitteilungen',h.includes('Zeitung')&&h.includes('Mitteilungen'));
ok('Hintergrund-Knopf',h.includes('Hintergrund ändern'));
ok('Alter Save ohne p.hs lädt und bekommt Defaults',!!p.hs&&typeof p.hs.wall==='object');
// Ordner öffnen/schließen
T.act('hfold','geld');h=T.viewHome();
ok('Ordner Geld offen mit Apps',h.includes('class="fsheet"')&&h.includes('Casino')&&h.includes('Bank'));
T.act('hfold','');h=T.viewHome();
ok('Ordner wieder zu',!h.includes('class="fsheet"'));
// Hintergrundwahl im Save
T.act('vf_wall','phone:2');
ok('Hintergrundwahl im Save',p.hs.wall.phone===2&&T.vfWallIdx('phone')===2);
h=T.viewHome();
ok('Gewählter Hintergrund im Homescreen',h.includes('--wall:linear-gradient(160deg,#F5A25D'));
// Einstellungen zeigen Auswahl
T.act('vf_walls');
const eh=T.viewEinst();
ok('Einstellungen: Homescreen-Hintergrund',eh.includes('Homescreen-Hintergrund')&&eh.includes('data-a="vf_wall"'));

// --- Zukunft ---
p.cy0=2050;p.age=34;
ok('Stufe Zukunft ab 2048',T.vfStage()==='future');
h=T.viewHome();
ok('Zukunfts-Handy Klasse',h.includes('vf-future'));
T.act('vf_wall','future:2');
ok('Zukunfts-Hintergrund getrennt gespeichert',p.hs.wall.future===2&&p.hs.wall.phone===2);
p.cy0=1990;

// --- Kinderhandy: Speicher + Schlösser, keine Erwachsenen-Apps offen ---
p=life(11);p.kph=1;p.items=[];p.money=300;
ok('Stufe Kinderhandy',T.vfStage()==='kinder');
h=T.viewHome();
ok('Kinderhandy Klasse + Speicherbalken',h.includes('vf-kinder')&&h.includes('Speicher 14 von 16 MB'));
ok('Gesperrte Apps mit Schloss',h.includes('vflocked')&&h.includes('🔒'));
ok('Casino nicht offen erreichbar',!h.includes('data-a="goto" data-g="casino"'));

// --- Ranzen ---
p=life(8);p.items=[];p.kph=0;p.money=120;
ok('Stufe Ranzen',T.vfStage()==='ranzen');
h=T.viewHome();
ok('Ranzen Vollbild mit Stundenplan',h.includes('vf-ranzen')&&h.includes('kwplan'));
ok('Ranzen große Kacheln + Vordertasche',h.includes('kwgrid')&&h.includes('Vordertasche'));
ok('Ranzen keine Erwachsenen-Funktionen',!h.includes('data-g="casino"')&&!h.includes('data-g="unterwelt"'));
T.act('vf_wall','ranzen:3');
ok('Ranzen-Hintergrund im Save',p.hs.wall.ranzen===3);

// --- Kiste ---
p=life(3);p.items=[];p.kph=0;p.money=40;
ok('Stufe Kiste',T.vfStage()==='kiste');
h=T.viewHome();
ok('Kiste Vollbild mit großen Kacheln',h.includes('vf-kiste')&&h.includes('kwgrid'));
ok('Kiste Zeitraffer erreichbar',h.includes('fastgo'));
ok('Kiste keine Erwachsenen-Funktionen',!h.includes('data-g="casino"')&&!h.includes('data-g="bank"'));

// --- Zusatz-Apps in Ordnern erreichbar ---
const foldIds=T.FOLD.flatMap(f=>f[3]);
ok('Zeitung/Vermächtnis/Unterwelt/Mitteilungen in Ordnern',
  ['zeitung','vermaechtnis','unterwelt','inbox'].every(id=>foldIds.includes(id)));

console.log(errs?errs+' Fehler':'vollbild ok');
process.exit(errs?1:0);
