// v7.31 Top-5-Optimierung
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),head:el('head')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';toast=function(){};global.T={applyCfg,newLife,act,viewApp,placeCard,optPlaceState,PLACES,APPVER,get p(){return p},get tab(){return tab},get fTab(){return fTab}};';eval(src);
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
T.newLife('Kim','Berger','w',25,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
const p=T.p;
ok('Version 7.44.1.1',T.APPVER==='7.44.1');
ok('24 Orte',T.PLACES.length===24);
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
ok('SW keine fehlende Schrift',!sw.includes('nunito-latin-ext.woff2')&&sw.includes('lebenslauf-v8'));
// v7.33 A+B+C: CORE ohne './', ohne Three/icon-512, jeder CORE-Pfad existiert
const core=[...sw.match(/const CORE = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
ok('SW CORE ohne Doppel-Index/Three/icon-512',!core.includes('./')&&!core.some(x=>x.includes('three'))&&!core.some(x=>x.includes('icon-512')));
core.forEach(x=>ok('SW CORE existiert: '+x,fs.existsSync(path.join(__dirname,'..',x.replace('./','')))));
ok('SW revalidiert statt no-store',sw.includes("cache: 'no-cache'")&&!sw.includes("cache: 'no-store'"));
ok('SW Icon/Namen cache-first',sw.includes("'/icons/'")&&sw.includes("'/inhalte/namen.txt'"));
const korrekturen=fs.readFileSync(path.join(__dirname,'..','src/js/32g_korrekturen.js'),'utf8');
ok('Namen ohne zweites render',korrekturen.includes('applyNames(t)')&&!korrekturen.includes('applyNames(t);if(p)render()'));
const handyJs=fs.readFileSync(path.join(__dirname,'..','src/js/53_handy_interface.js'),'utf8');
ok('Panel-Geste Richtungs-Wache',handyJs.includes('Math.abs(dy)<=Math.abs(dx)'));
const optCss=fs.readFileSync(path.join(__dirname,'..','src/css/zzzzzzzzzzzzzzzz_optimierung.css'),'utf8');
ok('Kontrast hsec/Segment wirksam (spezifisch + dunkler Verlauf)',
  optCss.includes('body.vf-stage-phone .hsec')&&optCss.includes('#c2185b,#bf360c')&&optCss.includes('aria-pressed="true"]'));
ok('Trefferflächen >=44 (Pille/Griff/Punkte)',
  optCss.includes('.hi-pull{min-height:44px')&&optCss.includes('.hi-handle{width:120px;height:44px')&&optCss.includes('min-height:44px;padding:0 14px'));
ok('Punkte eigener Streifen statt absolut über Dock',optCss.includes('.vf-dots{position:static'));
const stadt=fs.readFileSync(path.join(__dirname,'..','src/js/16_stadt_3d.js'),'utf8');
ok('Stadt F/G Schatten-Takt + Dispose',stadt.includes('shadowMap.autoUpdate=false')&&stadt.includes('keep(new THREE.SpriteMaterial')&&stadt.includes('keep(new THREE.InstancedMesh'));
const shell=fs.readFileSync(path.join(__dirname,'..','src/shell.html'),'utf8');
ok('Three nicht blockierend',!shell.includes('vendor/three.min.js'));
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
ok('Three lazy Loader',html.includes("s.src='vendor/three.min.js'"));
ok('Kein Geld-Ziele',!html.includes('Dein nächstes Geld-Ziel')&&!html.includes('geldziele'));
const klinik=T.placeCard('klinik');
ok('Ort Zustandszeile+Tiefenlink',klinik.includes('opt-state')&&klinik.includes('Gesundheit öffnen'));
T.act('opt_place','klinik');ok('Tiefenlink Klinik->Freizeit Gesundheit',T.tab==='freizeit'&&T.fTab==='gesund');
p.apps={wege:1,strasse:1};p.crime={in:true,clean:false};p.wanted=3;p.dirty=5000;
const strasse=T.viewApp('strasse');
ok('Krimi ein Weg',strasse.includes('Unterwelt öffnen')&&!strasse.includes('Ladendiebstahl'));
p.gang={lvl:1,rep:30};const wege=T.viewApp('wege');
ok('Karriere kein Untergrund-Duplikat',!wege.includes('>Untergrund<')&&wege.includes('Kriminalität'));
const shop=T.viewApp('shop');
ok('Shop Geräte+Kleidung',shop.includes('Einkaufszentrum')&&shop.includes('Kleidung & Stil'));
const frei=T.viewApp('freizeit');
ok('Freizeit ohne Shoppen-Reiter',!frei.includes('data-g="shop"'));
const casino=fs.readFileSync(path.join(__dirname,'..','src/js/06_casino.js'),'utf8');
ok('Casino-Cheat unverändert',/p\.cheat/.test(casino));
console.log('errors',errs);process.exit(errs?1:0);
