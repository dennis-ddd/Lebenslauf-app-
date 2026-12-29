// Prüft Stadtrand D+A: Felder/Wald-Ring, abgerundete Ecken,
// Asphalt->Schotter->Gras, 3 Landstraßen zu fernen Dörfern mit
// Ortsschildern, Autos raus/rein statt wenden/verschwinden.
// Stadtfunktionen/24 Orte/Casino-Cheat/Save unverändert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};
global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};
global.console.warn=()=>{};
const store={};const els={};
function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],
  addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},
  remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},
  toggle(c,f){f?this.s.add(c):this.s.delete(c)}},
  querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},
  appendChild(){},setAttribute(){},dataset:{},value:'',remove(){}})}
global.document={getElementById:el,addEventListener(){},
  createElement:()=>el('x'+Math.random()),querySelector:()=>null,
  querySelectorAll:()=>[],body:el('body')};
global.window={scrollTo(){}};
global.localStorage={getItem:k=>store[k]??null,
  setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};
global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'src/js/66b_stadtrand.js'),'utf8');
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
ok('Modul im Build vor Fassade (Block-Klammer bleibt in 67)',
  build.indexOf("'66b_stadtrand.js'")>0&&
  build.indexOf("'66b_stadtrand.js'")<build.indexOf("'67_fassade_preise.js'"));
ok('Modul im gebauten index.html',html.includes('Lindenau')&&
  html.includes('srDraw')&&html.includes('Birkenfeld'));
ok('Kein Save-/Spielstand-Zugriff im Stadtrand-Modul',
  !/\bp\.[a-zA-Z]+\s*=[^=]/.test(js)&&!/save\(\)/.test(js));
ok('Casino-Cheat erhalten',
  fs.readFileSync(path.join(root,'src/js/06_casino.js'),'utf8')
    .includes('data-a="cheat"')&&html.includes('Casino Goldküste'));
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+
  ';htmlDialog=function(h,l,then){if(then)then()};'+
  'dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};'+
  'toast=function(){};global.T={newLife,PLACES,layout,'+
  'get p(){return p}};';
eval(src);
const SR=global.window.__stadtrand;
ok('Test-Haken vorhanden',!!SR);
ok('Alle 24 Orte erhalten',T.PLACES.length===24&&
  ['home','casino','park','hafen'].every(id=>T.PLACES.some(x=>x.id===id)));
const roads=SR.roads();
ok('3 Landstraßen',roads.length===3);
ok('Straßen starten an der Stadtstraße (auslaufen statt abgeschnitten)',
  roads.every(r=>Math.abs(Math.abs(r.pts[0][0])-53)<1||
                 Math.abs(Math.abs(r.pts[0][1])-53)<1));
ok('Straßen enden an Dörfern/Weiler',roads.every((r,i)=>
  Math.hypot(r.pts[r.pts.length-1][0]-SR.villages[i].x,
             r.pts[r.pts.length-1][1]-SR.villages[i].z)<14));
ok('Straßen geschwungen (nicht gerade Linie)',roads.every(r=>{
  const a=r.pts[0],b=r.pts[r.pts.length-1],m=r.pts[14];
  const gerade=Math.abs((b[1]-a[1])*m[0]-(b[0]-a[0])*m[1])/
    Math.hypot(b[0]-a[0],b[1]-a[1]);return gerade>2}));
ok('Ortsschilder mit Dorfnamen',roads.every(r=>r.schild.includes(r.n)));
ok('Abgerundete Ecke: Eckpunkt draußen, Straßenmitte drin',
  !SR.inRounded(57,57,58,11)&&SR.inRounded(57,0,58,11)&&
  SR.inRounded(0,0,58,11)&&!SR.inRounded(58,58,58,11));
for(const seed of [1,42,123456789,987654321,20261225]){
  for(const det of [true,false]){
    const f=SR.fields(seed,det,'sommer'),t=SR.trees(seed,det);
    ok('Seed '+seed+' det='+det+': Felder-Ring vorhanden',f.length>=18);
    ok('Seed '+seed+' det='+det+': kein Feld im Fluss (Süden)',
      f.every(x=>x.pts.every(p=>p[1]<=57)));
    ok('Seed '+seed+' det='+det+': kein Feld auf Landstraße/Dorf',
      f.every(x=>SR.roadDist(x.cx,x.cz,roads)>=16));
    ok('Seed '+seed+' det='+det+': Wald-Ring vorhanden, gedeckelt',
      t.length>=(det?90:45)&&t.length<=(det?165:78));
    ok('Seed '+seed+' det='+det+': kein Baum auf Straße/Platte/Wasser',
      t.every(x=>SR.roadDist(x.x,x.z,roads)>5.2&&x.z<56&&
        !SR.inRounded(x.x,x.z,64,17)));
  }
  const L=T.layout(seed,{});
  ok('Seed '+seed+': Stadt bleibt 8x8, Orte platziert',
    L.cells.length===64&&L.cells.filter(c=>c.place).length>=20);
}
const houses=SR.houses();
ok('Dorf-Silhouetten: Häuser + 2 Kirchen',
  houses.length>=17&&houses.filter(h=>h.kirche).length===2);
ok('Dörfer außerhalb der Stadtplatte',
  SR.villages.every(v=>!SR.inRounded(v.x,v.z,64,17)));
/* Auto-Schleife: stetig, kommt zurück, kein Sprung/Verschwinden */
roads.forEach(r=>{const loop=SR.loop(r);let prev=SR.loopPos(loop,0),max=0;
  for(let d=0;d<loop.total;d+=2){const p=SR.loopPos(loop,d);
    max=Math.max(max,Math.hypot(p.x-prev.x,p.z-prev.z));prev=p}
  const back=SR.loopPos(loop,loop.total),start=SR.loopPos(loop,0);
  ok(r.n+': Auto-Schleife stetig + geschlossen',max<3.2&&
    Math.hypot(back.x-start.x,back.z-start.z)<.01&&loop.total>90)});
ok('Winter-Felder hell (Jahreszeit statt Sommergrün im Schnee)',
  SR.fields(42,true,'winter').every(f=>f.col>=0xBFCED6));
console.log(errs?errs+' Fehler':'stadtrand ok');
process.exit(errs?1:0);
