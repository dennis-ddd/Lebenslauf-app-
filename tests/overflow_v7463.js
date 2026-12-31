// v7.46.4: Overflow-Fix (fb/btn wrap) + Ladenname erste Frage beim Kauf,
// spaeter aendern, grapheme-sicher (Emoji/Familie), Schild-Name in Ansicht.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};
function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},
 classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},
 querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){},value:''}),
 insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};
global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={onLine:false};
const fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
/* CSS: Ursache Screenshot behoben */
const css=rd('src/css/zzzzzzzzzzzzzzzzzzzzzz_overflow_v7463.css');
ok('fb wrap',/\.fb\{flex-wrap:wrap\}/.test(css));
ok('btn sm min-width 0',/\.btn\.sm\{min-width:0\}/.test(css));
ok('btn wrap text',/\.btn\{white-space:normal/.test(css));
ok('Manifest CSS+JS',rd('src/manifest.json').includes('overflow_v7463')&&rd('src/manifest.json').includes('79_name_overflow_v7463'));
/* Laufzeit */
let src=rd('index.html').split('<script>').slice(1).map(x=>x.split('</script>')[0]).sort((a,b)=>b.length-a.length)[0].trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'');
src+=';toast=function(t){global.__toast=t};global.T={applyCfg,newLife,act,viewBiz,viewApp,PLACES,frontName,v7463Clean,get p(){return p}};';
eval(src);
T.newLife('Hannah','Test','w',19,false);
T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
const p=T.p;p.money=1266475;p.q=[];
p.biz={co:{name:'Test GmbH',a:19},hold:false,fronts:[],firm:null,shop:null,bank:null};
/* Kauf: erste Frage Name, noch nicht gekauft, Geld noch da */
const geldVor=p.money;
T.act('front','kiosk');
ok('Name-Frage Dialog',el('dlg').innerHTML.includes('Wie soll dein Laden heißen?'));
ok('Schild-Vorschau',el('dlg').innerHTML.includes('fnamePrev')&&el('dlg').innerHTML.includes('Kiosk an der Ecke'));
ok('noch nicht gekauft',!p.biz.fronts.includes('kiosk')&&p.money===geldVor);
/* Grapheme: Familie + langer Name, max 28, kein kaputtes Surrogat */
const lang='👨‍👩‍👧‍👦👨‍👩‍👧‍👦 Donaudampfschifffahrtsgesellschafts-Kiosk 🥐☕🥐☕';
const clean=T.v7463Clean(lang);
const seg=[...new Intl.Segmenter('de',{granularity:'grapheme'}).segment(clean)];
ok('max 28 Grapheme',seg.length<=28);
ok('kein lone surrogate',!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(clean));
ok('HTML wird escaped',T.v7463Clean('<b>x</b>')==='<b>x</b>');
/* Besitz + Rename-Knopf + Name in Ansicht */
p.biz.fronts=['kiosk'];p.biz.lvl={kiosk:3};p.biz.dem={kiosk:[.9]};
p.biz.frontNames={kiosk:'👨‍👩‍👧‍👦 Eck-Kiosk'};
T.act('goto','geschaefte');T.act('biztab','laeden');T.act('bizself','kiosk');
const h=T.viewBiz();
ok('Name in Ladenkarte',h.includes('Eck-Kiosk'));
ok('Rename-Knopf da',h.includes('data-a="front_rename"')&&h.includes('Name ändern'));
ok('Verkaufen+Platz da',h.includes('Verkaufen')&&h.includes('Platz auf Karte'));
ok('Gehört dir da',h.includes('Gehört dir'));
ok('kein undefined/NaN',!/undefined|NaN|\[object/.test(h));
/* Rename-Dialog oeffnet mit aktuellem Namen */
T.act('front_rename','kiosk');
ok('Rename-Dialog',el('dlg').innerHTML.includes('Ladenname ändern')&&el('dlg').innerHTML.includes('Eck-Kiosk'));
ok('24 Orte',T.PLACES.length===24);
console.log(errs?errs+' FEHLER':'ALLE TESTS GRÜN overflow_v7463');process.exit(errs?1:0);
