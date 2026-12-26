// Prüft Paket B (v7.8 Handy-Handling): Die Seite scrollt nicht mehr
// aus dem Bildschirm, der Handy-Rahmen füllt die Höhe und scrollt
// innen, Ordner stehen fest in der Mitte. Statische CSS-Prüfung der
// Regeln plus Funktionsprüfung der Karten-Einfügung ins Handy.
// (Die echten Viewport-Messungen laufen per Puppeteer, siehe
// ~/workspace/lebenslauf-handy/*-messungen.json.)
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};

// --- Statisch: CSS-Regeln der App-Shell ---
const css=fs.readFileSync(path.join(__dirname,'..','src','css','zzzzz_handy.css'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const rule=(n,re)=>{ok('CSS '+n,re.test(css));ok('CSS gebaut '+n,re.test(html))};
rule('Body auf Bildschirmhöhe, kein Seiten-Scroll',/body\{height:100vh;height:100dvh;overflow:hidden/);
rule('#app füllt Bildschirmhöhe',/#app\{height:100vh;height:100dvh;min-height:0;overflow:hidden\}/);
rule('Schrift-Zoom kompensiert',/body\.fs2 #app\{height:calc\(100vh\/1\.22\);height:calc\(100dvh\/1\.22\)\}/);
rule('Interner Scroll-Bereich',/#view,#view2\{min-height:0;overflow-y:auto/);
rule('Handy-Rahmen füllt Höhe, scrollt innen',/#view>\.phone\{flex:1 1 auto;min-height:0;overflow-y:auto/);
rule('Startansicht selbst scrollt nicht',/#view:has\(>\.phone\)\{overflow:hidden\}/);
rule('Ordner fest in Bildschirmmitte',/\.fsheet\{position:fixed;left:50%;right:auto;top:50%;bottom:auto;\s*transform:translate\(-50%,-50%\)/);
rule('Ordner ohne Innen-Scroll',/\.fsheet\{[^}]*overflow:hidden/);
rule('Stadt-Karte füllt Platz',/#city\{flex:1 1 auto;min-height:160px;height:auto;max-height:none\}/);
rule('Dialoge auf Bildschirmhöhe begrenzt',/\.dlg\{max-height:calc\(100dvh - 36px\);overflow-y:auto/);
rule('Startansicht scrollt innen',/\.start\{flex:1 1 auto;min-height:0;overflow-y:auto/);

// --- Funktion: Karten stehen im Handy, Ordner-Markup intakt ---
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewHome,handyInPhone,CHANGES,O,get p(){return p},set p(v){p=v}};';eval(src);
ok('Version 7.27.1 oben in CHANGES',T.CHANGES[0].v==='7.27.1');
const life=(age)=>{T.newLife('Kim','Berger','w',age,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});return T.p};
const inPhone=(h,marker)=>{const ph=h.indexOf('<section class="phone'),m=h.indexOf(marker);
  return ph>=0&&m>ph&&h.includes('vf-pages')};
let p=life(34);let h=T.viewHome();
ok('Erwachsen: Ziele-Karte im Handy (Seite 3)',inPhone(h,'pzc'));
ok('Erwachsen: Ordner-Knöpfe vorhanden',h.includes('data-a="hfold"'));
p.apps={bank:1,boerse:1,wohnen:1,casino:1,geschaefte:1};
T.act('hfold','geld');h=T.viewHome();
ok('Ordner Geld offen mit Apps',h.includes('class="fsheet"')&&h.includes('Casino')&&h.includes('Bank'));
T.act('hfold','');h=T.viewHome();
ok('Ordner wieder zu',!h.includes('class="fsheet"'));
p=life(8);h=T.viewHome();
ok('Ranzen: Ziele-Karte im Ranzen',h.includes('kidw vf vf-ranzen ranzen')&&inPhone(h,'pzc'));
p=life(3);h=T.viewHome();
ok('Kiste: Ziele-Karte in der Kiste',h.includes('kidw vf vf-kiste kiste')&&inPhone(h,'pzc'));
ok('Kiste: Zeitraffer-Karte in der Kiste',inPhone(h,'fastgo'));
// handyInPhone-Fallbacks
ok('handyInPhone ohne Ringe: in den Rahmen',T.handyInPhone('<section class="phone x">A</section>','<b>K</b>').includes('class="phone x"><b>K</b>A'));
ok('handyInPhone ohne Handy: davor',T.handyInPhone('<section class="card">A</section>','<b>K</b>').startsWith('<b>K</b><section'));
ok('App-Animation im Code',html.includes('hi-app-zoom')&&html.includes('prefers-reduced-motion'));
console.log(errs?errs+' Fehler':'handy ok');
process.exit(errs?1:0);
