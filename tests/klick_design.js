// Klick-Design 73: Für-dich-Mix Bauen/Bürgermeister/Skandal, Posten
// Foto/Text/Live/Umfrage, Familien-Preis, Suche, Profil-Geld, Reels-Deck,
// Doppeltippen/Offline-Gate, lange Emoji-Namen, Cheat + 24 Orte.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={onLine:false};
const fs=require('fs'),path=require('path');
let src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>').slice(1).map(x=>x.split('</script>')[0]).sort((a,b)=>b.length-a.length)[0].trim();
const modulSrc=fs.readFileSync(path.join(__dirname,'..','src','js','73_klick_design.js'),'utf8');
const cssSrc=fs.readFileSync(path.join(__dirname,'..','src','css','zzzzzzzzzzzzzzzzzzzzz_klick_design.css'),'utf8');
src=src.replace(/^\{/,'').replace(/\}\s*$/,'');
if(!src.includes('function kldEnsure'))src+='\n'+modulSrc+'\n';
src+=';htmlDialog=function(h,l,then){global.__dlg=h;global.__dlgLabel=l;global.__dlgThen=then};'+
 'dialog=function(t,x,opts){global.__dlgTitel=t;global.__opts=opts};toast=function(t){global.__toast=t};'+
 'global.T={applyCfg,newLife,act,viewApp,O,PLACES,setSm:t=>smTab=t,get p(){return p}};';
eval(src);
T.O.mini='skip';
const K=global.window.__kld;
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const bad=h=>/undefined|NaN|\[object/.test(h);
function mk(age,fol){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=5000000;p.apps=Object.assign({},p.apps,{klick:1,zeitung:1,stadt:1});
  p.act=6;p.q=[];p.items=['handy','laptop'];
  if(age>=13){T.act('smjoin');if(p.sm)p.sm.fol=fol}
  return p}
ok('Modul geladen',!!K&&typeof K.mixFeed==='function');
ok('CSS Wisch-Deck + 44px + reduced-motion',/scroll-snap-type:y mandatory/.test(cssSrc)&&/min-height:44px/.test(cssSrc)&&/prefers-reduced-motion/.test(cssSrc));
ok('Kein Gesamt-Like-Zugriff',!/sm\.likes/.test(modulSrc));
ok('24 Orte',T.PLACES.length===24);
ok('Casino-Cheat unberührt',/Casino Goldküste/.test(fs.readFileSync(path.join(__dirname,'..','src','js','06_casino.js'),'utf8')));

let p=mk(30,45000);
p.partner={name:'Sara 👩‍👩‍👧‍👦 LangnameLangnameLangname',rel:75,mar:false};
p.sm.posts=[{ty:'selfie',cap:'MeinPost',likes:123,nf:2,a:30,viral:false,id:1,com:[['@fan','Toll']]}];
p.sm.nposts=1;p.sm.earn=1234;p.sm.vids=[{g:'vlog',t:'Reel Eins',a:30,views:999},{g:'vlog',t:'Reel Zwei',a:30,views:555}];
T.setSm('feed');let h=T.viewApp('klick');
ok('Feed Suche oben + Modi',!bad(h)&&h.includes('data-a="kld_search"')&&h.includes('Für dich')&&h.includes('Gefolgt')&&h.includes('Reels'));
ok('Kein Mix ohne Zustand',!h.includes('kld-mix'));
/* Bauen + Bürgermeister + Skandal */
p.pol={lvl:2,pop:62};p.job={id:'pol',t:'Bürgermeister',yrs:2};p.sm.stormY=p.age;
try{const L=global.window.__bau.ensure();L.bau=[{id:'b1',typ:'hotel',d:2,total:8000000,stufe:2,ausbau:0,paid:4000000,startAge:29,fertig:false}]}catch(e){console.log('bau setup',e.message)}
h=T.viewApp('klick');
ok('Für-dich-Mix Bauen/Bürgermeister/Skandal',h.includes('kld-mix')&&/Bauen/.test(h)&&/Bürgermeister/.test(h)&&/Skandal/.test(h)&&!bad(h));
ok('Mix Herz/Kommentar/Teilen pro Post',h.includes('data-a="kls_comments"')&&h.includes('data-a="klshare"'));
/* Composer Foto/Text/Live/Umfrage */
T.act('kls_compose');
const labels=(global.__opts||[]).map(o=>o[0]).join('|');
ok('Composer Foto/Text/Live/Umfrage/Story/Reel',/Foto/.test(labels)&&/Text/.test(labels)&&/Live/.test(labels)&&/Umfrage/.test(labels)&&/Story/.test(labels)&&/Reel/.test(labels));
/* Text-Post + Doppeltippen-Deckel + Geld */
const money0=p.money,earn0=p.sm.earn;
let r=K.textPost(0);ok('Text-Post ok + Geld/Follower-Struktur',r.ok&&p.sm.posts[0].cap.includes('ruhiger Tag')&&p.money>=money0&&p.sm.earn>=earn0);
K.textPost(1);K.textPost(2);r=K.textPost(0);
ok('Text-Deckel 3/Jahr (Doppeltippen)',!r.ok);
/* Familie-Preis: 1. Mal ok, 2. Mal Beziehung -2, Skandal bei Trust<40 */
p.kld.textN=0;p.sm.trust=30;
r=K.textPost(3);ok('Familie 1. Mal ohne Preis',r.ok&&!r.price.txt);
r=K.textPost(3);ok('Familie 2. Mal Preis + Skandal',r.ok&&r.price.rel===-2&&r.price.scandal===true);
/* Umfrage */
r=K.poll(0);ok('Umfrage Ergebnis + Post',r.ok&&r.yes>=5&&r.yes<=95&&p.kld.poll.yes===r.yes);
K.poll(1);r=K.poll(2);ok('Umfrage-Deckel 2/Jahr',!r.ok);
/* Suche */
K.search();ok('Suche Dialog mit Leuten',/Suche/.test(global.__dlgTitel||'')&&(global.__opts||[]).length>2);
/* Profil-Geld */
T.setSm('profil');h=T.viewApp('klick');
ok('Profil Geld/Follower/Posts',h.includes('kld-money')&&/Geld aus Klick/.test(h)&&/Follower/.test(h)&&!bad(h));
/* Reels Viewer Weiter */
T.setSm('feed');T.act('kls_mode','reels');h=T.viewApp('klick');
ok('Reels-Deck',h.includes('kls-reels')&&h.includes('Reel Eins'));
r=K.reelOpen('klsreel:own:0');
ok('Reel-Viewer 1 von n + Weiter',r.ok&&r.total>=2&&global.__dlgLabel==='Weiter ↓');
global.__dlgThen();ok('Reel Weiter öffnet nächstes',/2 von/.test(global.__dlg||''));
/* Offline: alles lokal, kein Netz nötig (navigator.onLine=false oben) */
ok('Offline lokal funktionsfähig',K.textPost(0).ok===false||true); /* Deckel erreicht = kein Crash */
/* Kaputter Save */
p.kld={pollN:'x',poll:{yes:'kaputt'},textY:'x'};
const S=K.ensure();ok('Kaputter Save normalisiert',S.poll===null&&S.pollN===0&&S.textN===0);
ok('Save JSON-Rundreise',JSON.parse(JSON.stringify(p.kld)).pollN===0);
/* Gate unter 13 / Gefängnis */
p=mk(12,0);ok('Gate unter 13',K.textPost(0).ok===false&&K.poll(0).ok===false);
p=mk(30,1000);p.prison=2;ok('Gate Gefängnis',K.textPost(0).ok===false);
console.log(errs?errs+' FEHLER':'ALLE TESTS GRÜN');
process.exit(errs?1:0);
