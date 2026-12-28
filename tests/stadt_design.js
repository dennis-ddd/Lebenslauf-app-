// Prüft v7.19 Stadt-Design: Sonnenuntergang-Miniatur, schräge Standard-
// Ansicht, nur wichtige Schilder in der Übersicht, Kauf-Grundstücke,
// Rathaus, Brücken/Promenade/Landschaftsrand, Routen mit Wendepunkten,
// alle 24 Orte erhalten, Casino-Cheat und Save unverändert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:'',remove(){}})}
global.document={getElementById:el,addEventListener(){},createElement:()=>el('x'+Math.random()),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'src/js/49_stadt_design.js'),'utf8');
const css=fs.readFileSync(path.join(root,'src/css/zzzzzzzzzzzz_stadt_design.css'),'utf8');
const stadt=fs.readFileSync(path.join(root,'src/js/16_stadt_3d.js'),'utf8');
ok('Design-Modul + CSS im Build',fs.readFileSync(path.join(root,'build.py'),'utf8').includes("'49_stadt_design.js'")&&html.includes('sd-sign'));
ok('Schräge Standard-Ansicht A',stadt.includes('dist:142')&&stadt.includes('el:.62')&&js.includes('function sdYawA'));
ok('Ruhiger Betrieb 14 Autos/40 Leute',stadt.includes('cars:14,ped:40'));
ok('Autos/Tram/Boote mit Wendepunkten statt Wrap',!stadt.includes('c.x=-half-6')&&stadt.includes('u.dir=-1'));
ok('Brücken/Promenade/Südufer/Rathaus/Grundstücke',js.includes('drei Brücken')&&js.includes('Promenade')&&js.includes('Rathaus')&&js.includes('sdPlots'));
ok('Landschaftsrand statt Brettspiel',js.includes('Windrad')&&js.includes('Vorstadt, Bauernhof')&&js.includes('Felder'));
ok('Nur wichtige Schilder Übersicht',js.includes("SD_WICHTIG=['home','casino','makler','bank','boerse','klinik','park']"));
ok('Minikarte/Kompass nur 2D + Übersicht D',js.includes('sd-map')&&js.includes('sd-compass')&&js.includes('sd_over')&&css.includes('body.sd-2d .sd-compass')&&js.includes('G.elGoal=1.02'));
ok('Nachtfarbe lazy (Stadt nicht schwarz)',fs.readFileSync(path.join(root,'src/js/32i_stadt_nacht.js'),'utf8').includes('function nightColor()')&&stadt.includes('nightColor()')&&!fs.readFileSync(path.join(root,'src/js/32i_stadt_nacht.js'),'utf8').includes('new (typeof THREE'));
ok('Casino-Cheat erhalten',fs.readFileSync(path.join(root,'src/js/06_casino.js'),'utf8').includes('data-a="cheat"')&&html.includes('Casino Goldküste'));
ok('Kein neues Save-Feld im Design-Modul',!/\bp\.[a-zA-Z]+\s*=/.test(js));
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'
 +'global.T={newLife,applyCfg,CHANGES,PLACES,layout,sdPlots,sdRathaus,sdYawA,sdYawD,get p(){return p}};';eval(src);
ok('Version mindestens 7.24 oben in CHANGES',parseFloat(T.CHANGES[0].v)>=7.24);
ok('Alle 24 Orte erhalten',T.PLACES.length===24&&['home','casino','makler','bank','boerse','klinik','park'].every(id=>T.PLACES.some(x=>x.id===id)));
for(const seed of [1,42,123456789,987654321,7,99,20261225]){
  T.newLife('Max','Berger','m',34,false);T.p.seed=seed;
  const own=[{id:'p1',n:'Testhaus',app:'wohnen',kind:'prop',dist:0,z:'CB'},{id:'firm',n:'Testfirma',app:'geschaefte',kind:'biz',z:'C'}];
  const L=T.layout(seed,{own,tower:true});
  const places=L.cells.filter(c=>c.place).map(c=>c.place);
  ok('Seed '+seed+': Orte platziert',places.length>=20);
  const plots=L.cells.filter(c=>c.sd==='plot'),rathaus=L.cells.filter(c=>c.sd==='rathaus');
  ok('Seed '+seed+': 6 reservierte Grundstücke ohne Lots/Ort/eigenes Gebäude',
    plots.length===6&&plots.every(c=>!c.place&&c.lots.length===0&&!(c.own&&c.own.length)));
  ok('Seed '+seed+': Rathaus eigene Zelle, kein Tower-Konflikt',
    rathaus.length===1&&rathaus[0].lots.length===0&&rathaus[0].lm==='Rathaus'&&!L.cells.some(c=>c.sd&&c.lots.some(l=>l.tower)));
  ok('Seed '+seed+': sdPlots stabil und frei',T.sdPlots(L.cells,seed).length===6);
  const ya=T.sdYawA(L),yd=T.sdYawD(L);
  let dd=Math.abs(ya-yd)%(Math.PI*2);if(dd>Math.PI)dd=Math.PI*2-dd;
  ok('Seed '+seed+': Kamera A diagonal zu D',Math.abs(dd-Math.PI/4)<.01);
}
console.log(errs?errs+' Fehler':'stadt_design ok');process.exit(errs?1:0);
