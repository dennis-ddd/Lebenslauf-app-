// Prüft die selbst gestaltbare Handy-Startseite (71_handy_startseite.js):
// App-Laden fest auf Seite 1, Bearbeiten/Hinzufügen/Entfernen/Anordnen,
// neue Apps erscheinen, Dock/Seiten 2+3 unverändert, nur Erwachsenen-
// Smartphone, kaputte/alte Saves. Lädt index.html; solange das Modul
// noch nicht in build.py eingehängt ist, hängt der Test es aus src/js
// an (danach erkennt er die eingebaute Fassung und hängt nichts an).
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const mod=fs.readFileSync(path.join(root,'src','js','71_handy_startseite.js'),'utf8');
const css=fs.readFileSync(path.join(root,'src','css','zzzzzzzzzzzzzzzz_handy_start.css'),'utf8');

// --- Statisch ---
ok('Modul umhuellt hiHome',/const _hsHome=hiHome/.test(mod));
ok('Modul nutzt HOOK act',/HOOK\.on\('act'/.test(mod)&&mod.includes("'handy-startseite'"));
ok('Drag + langer Druck vorhanden',mod.includes('pointerdown')&&mod.includes('hs-tile')&&mod.includes('elementFromPoint'));
ok('Buttons-Fallback vorhanden',mod.includes('hs_move')&&mod.includes('hs_add')&&mod.includes('hs_remove'));
ok('CSS Bearbeiten-Raster',/\.hs-editgrid\{display:grid;grid-template-columns:repeat\(4/.test(css));
ok('CSS Hinzufuegen-Liste scrollt innen',/\.hs-addlist\{[^}]*overflow-y:auto/.test(css));
ok('CSS reduzierte Bewegung',css.includes('prefers-reduced-motion'));
ok('CSS Querformat/Fold',css.includes('max-height:520px')&&css.includes('max-width:360px'));
if(html.includes('hsStartEnsure'))ok('CSS gebaut',html.includes('.hs-editgrid'));

// --- Spiel laden (+ Modul, falls noch nicht eingebaut) ---
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'');
if(!src.includes('hsStartEnsure')&&!src.includes('function hsEnsure'))
  src+='\n'+mod.replace(/\/\* Gesamt-Block-Klammer:[\s\S]*$/,'');
src+=';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(t){global.__toast=t};'+
 'global.T={applyCfg,newLife,act,viewHome,O,CHANGES,get p(){return p},set p(v){p=v}};';
eval(src);
const HS=global.window.__hsStart;
ok('__hsStart da',!!HS);
const life=(age)=>{T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
  if(age>=13&&!T.p.items.some(i=>i.startsWith('handy')))T.p.items.push('handy');
  return T.p};
const page1=h=>h.split('data-vfpage="1"')[0];

// --- Erwachsen: Standard + App-Laden auf Seite 1 ---
let p=life(34);delete p.hs;
let h=T.viewHome();
ok('Erwachsen: hs-Raster auf Seite 1',page1(h).includes('hs-grid'));
ok('App-Laden auf Seite 1',page1(h).includes('data-g="store"')&&page1(h).includes('App-Laden'));
ok('Bearbeiten-Knopf auf Seite 1',page1(h).includes('data-a="hs_edit"'));
ok('Seite 2 Alle Apps bleibt',h.includes('Alle Apps')&&h.includes('Ordner'));
ok('Seiten-Punkte Start/Alle Apps/Ziele',h.includes('>Start<')&&h.includes('>Ziele<'));
let apps=HS.apps();
ok('Standard max 12, mit store',apps.length<=12&&apps.includes('store'));
ok('Dock-Apps nicht doppelt im Raster',!apps.some(id=>['familie','chats','stadt'].includes(id)));
ok('Save additiv p.hs.start',!!(p.hs&&p.hs.start&&Array.isArray(p.hs.start.apps)&&Array.isArray(p.hs.start.known)));

// --- Bearbeiten: entfernen, hinzufuegen, verschieben, Reihenfolge ---
T.act('hs_edit');h=T.viewHome();
ok('Bearbeiten-Modus an',HS.edit()===true&&h.includes('hs-editgrid')&&h.includes('Apps hinzufügen'));
ok('Entfernen-/Verschiebe-Knoepfe',h.includes('hs_remove')&&h.includes('hs_move'));
ok('App-Laden ohne Entfernen-Knopf (Schloss)',h.includes('hs-pin')&&!h.includes('data-a="hs_remove" data-g="store"'));
ok('Store entfernen verweigert',HS.remove('store')===false&&HS.apps().includes('store'));
const before=HS.apps();
ok('App entfernen',HS.remove('sport')===true&&!HS.apps().includes('sport'));
ok('Entfernte App kommt nicht von selbst zurueck',!HS.apps().includes('sport'));
ok('App wieder hinzufuegen',HS.add('sport')===true&&HS.apps().slice(-1)[0]==='sport');
ok('Doppel-Hinzufuegen kein Duplikat',HS.add('sport')===true&&HS.apps().filter(x=>x==='sport').length===1);
const i0=HS.apps().indexOf('sport');
ok('Verschieben nach vorn',HS.move('sport',-1)===true&&HS.apps().indexOf('sport')===i0-1);
ok('Verschieben am Rand still',HS.move(HS.apps()[0],-1)===false);
const rev=HS.apps().slice().reverse();
ok('Zieh-Reihenfolge uebernehmen',HS.setOrder(rev)===true&&HS.apps().join()===rev.join());
ok('Kaputte Zieh-Reihenfolge repariert',HS.setOrder(['store','store','x','👾',42])===true&&
  HS.apps()[0]==='store'&&HS.apps().length===before.length);
ok('Standard wiederherstellen',HS.reset()===true&&HS.apps().includes('store')&&HS.apps().length<=12);
T.act('hs_done');ok('Fertig beendet Bearbeiten',HS.edit()===false);

// --- Voll: 12 Apps, keine 13. ---
p.apps={klick:1,news:1,boerse:1,geschaefte:1,casino:1,wege:1,wohnen:1,garage:1,strasse:1};
p.fs=true;HS.ensure();
while(HS.apps().length<12){const rest=HS.pool().find(id=>!HS.apps().includes(id));if(!rest)break;HS.add(rest)}
const extra=HS.pool().find(id=>!HS.apps().includes(id));
if(extra)ok('13. App abgelehnt (voll)',HS.add(extra)===false&&HS.apps().length===12);
else ok('Pool passt komplett (kein 13. Kandidat)',HS.apps().length<=12);

// --- Neue App erscheint von selbst ---
HS.remove('boerse');delete p.apps.boerse;HS.ensure();
while(HS.apps().length>=12)HS.remove(HS.apps().find(id=>id!=='store'));
ok('Geloeschte App raus aus Startseite',!HS.apps().includes('boerse'));
p.apps.boerse=1;p.appSeen=p.appSeen||{};p.appSeen.boerse=0; /* wie appget in 32c */
const seen=HS.apps();
ok('Neu installierte App erscheint auf Startseite',seen.includes('boerse'));
// Voll + neue App: steht in Hinzufuegen-Liste statt zu verdraengen
while(HS.apps().length<12){const rest=HS.pool().find(id=>!HS.apps().includes(id));if(!rest)break;HS.add(rest)}
HS.remove('casino');delete p.apps.casino;HS.ensure();
const fill=HS.pool().find(id=>!HS.apps().includes(id)&&id!=='casino');
if(fill)HS.add(fill);
p.apps.casino=1;p.appSeen.casino=0;
const fullApps=HS.apps();
ok('Neue App verdraengt bei voller Startseite nichts',fullApps.length===12&&!fullApps.includes('casino'));
HS.setEdit(true);
ok('Neue App in Hinzufuegen-Liste mit Neu',HS.grid().includes('data-a="hs_add" data-g="casino"'));
HS.setEdit(false);

// --- Kaputter / alter Save ---
p.hs={wall:{phone:1},start:{apps:['store','store',42,null,'gibtsnicht','chats','👾','bank','bank'],
  known:'kaputt'}};
const clean=HS.ensure();
ok('Kaputter Save bereinigt',clean.apps.join()==='store,bank'||clean.apps[0]==='store');
ok('Hintergrundwahl p.hs.wall bleibt',p.hs.wall.phone===1);
ok('Dock-App aus kaputtem Save entfernt',!clean.apps.includes('chats'));
p.hs='kaputt';ok('p.hs als String repariert',!!HS.ensure()&&HS.apps().includes('store'));
delete p.hs;ok('Alter Save ohne p.hs',HS.apps().includes('store')&&HS.apps().length<=12);

// --- Gefaengnis: Raster da, gesperrte Apps deaktiviert ---
p=life(34);p.prison=2;h=T.viewHome();
ok('Gefaengnis: Startseite da, App-Laden gesperrt',page1(h).includes('hs-grid')&&
  /data-g="store" disabled/.test(page1(h)));
p.prison=0;

// --- Lebensstufen unveraendert ---
p=life(5);h=T.viewHome();
ok('Spielzeugkiste ohne hs',h.includes('vf-kiste')&&!h.includes('hs-grid')&&!h.includes('hs_edit'));
p=life(8);h=T.viewHome();
ok('Schulranzen ohne hs',h.includes('vf-ranzen')&&!h.includes('hs-grid'));
p=life(34);p.items=p.items.filter(x=>!x.startsWith('handy'));h=T.viewHome();
ok('Kinderhandy ohne hs',h.includes('vf-kinder')&&!h.includes('hs-grid')&&!h.includes('hs_edit'));
T.act('hs_edit');ok('hs_edit auf Kinderhandy wirkungslos',HS.edit()===false);

console.log(errs?errs+' Fehler':'handy_startseite ok');
process.exit(errs?1:0);
