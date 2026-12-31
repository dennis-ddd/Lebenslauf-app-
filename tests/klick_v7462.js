// v7.46.2: alte Sammel-Karte wirklich weg, Aktionen als Feed-Karten,
// Handy-Zurück oben sichtbar, kein schwarzer Balken (Theme hell).
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={onLine:false};
const fs=require('fs'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
/* Quelle: Karte an der Quelle entfernt, kein Regex-Pflaster mehr */
const gp8=rd('src/js/68_grosses_paket2.js'),v742=rd('src/js/75_paket_v742.js');
ok('gp8KlickCard geloescht',!gp8.includes('gp8KlickCard'));
ok('kein Karten-Titel in 68/75',!gp8.includes('Klick verbunden')&&!v742.includes('Klick verbunden'));
ok('kein Regex-Entfernen mehr',!/replace\(\/<section/.test(v742));
ok('Feed-Karten Idee A',v742.includes('v7462ActionCards')&&v742.includes('v7462-action'));
ok('App-Leiste zuerst',v742.includes('v7462AfterAppbar'));
/* Schwarzer Balken: Theme/Manifest/HTML hell */
ok('theme-color hell',rd('src/shell.html').includes('theme-color" content="#ff7aa8"'));
const man=JSON.parse(rd('manifest.webmanifest'));
ok('Manifest hell',man.theme_color==='#ff7aa8'&&man.background_color==='#fff5f7');
const css=rd('src/css/zzzzzzzzzzzzzzzzzzzz_paket_v742.css');
ok('html hell + sticky Handy',css.includes('html{background:#fff5f7}')&&/klick-appbar\{position:sticky/.test(css)&&/\.back span\{display:inline!important\}/.test(css));
/* Laufzeit: echtes viewApp('klick') aus gebautem index.html */
let src=rd('index.html').split('<script>').slice(1).map(x=>x.split('</script>')[0]).sort((a,b)=>b.length-a.length)[0].trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'');
src+=';toast=function(t){global.__toast=t};global.T={applyCfg,newLife,act,viewApp,PLACES,setSm:t=>smTab=t,setTab:t=>tab=t,get tab(){return tab},get p(){return p}};';
eval(src);
T.newLife('Hannah','Test','w',19,false);
T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
const p=T.p;p.money=1266475;p.apps=Object.assign({},p.apps,{klick:1});p.act=6;p.q=[];
T.act('smjoin');if(p.sm)p.sm.fol=5000;
T.setTab('klick');T.setSm('feed');
let h=T.viewApp('klick');
ok('keine alte Karte im Render',!h.includes('Klick verbunden')&&!h.includes('Freiwillig posten, kein Gesamt-Like-Zähler. Wirkt'));
ok('Handy-Zurueck vorhanden',h.includes('data-a="goto" data-g="home"')&&h.includes('<span>Handy</span>'));
ok('App-Leiste vor Feed-Karten',h.indexOf('klick-appbar')>=0&&h.indexOf('klick-appbar')<h.indexOf('v742-feed'));
ok('Feed-Aktionskarten da (max 2)',(h.match(/v7462-action/g)||[]).length>=1&&(h.match(/v7462-action/g)||[]).length<=2);
ok('kein undefined/NaN',!/undefined|NaN|\[object/.test(h));
/* Aktion aus Feed-Karte wirkt + verschwindet danach */
const m=h.match(/data-a="gp8_klick" data-g="(\w+)"/);
ok('Feed-Aktion klickbar',!!m);
if(m){T.act('gp8_klick',m[1]);h=T.viewApp('klick');
  ok('Aktion erledigt, Karte weg',!h.includes('data-a="gp8_klick" data-g="'+m[1]+'"')&&!h.includes('Klick verbunden'))}
/* Zurück aufs Handy funktioniert */
T.act('goto','home');
ok('Zurueck aufs Handy',T.tab==='home');
ok('24 Orte',T.PLACES.length===24);
console.log(errs?errs+' FEHLER':'ALLE TESTS GRÜN klick_v7462');process.exit(errs?1:0);
