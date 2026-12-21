// Prüft Spielstände wie ein Profi (v7.12): Migration alter Save, mehrere
// Leben anlegen/wechseln/kopieren/umbenennen/löschen (auch aktiv), Export/
// Import mit Vorschau (hinzufügen + ersetzen, einzeln + alle), kaputte und
// zu große Dateien, gefährliche Schlüssel, Autosave im richtigen Slot,
// Dynastie-Übergang bleibt im selben Slot, Obergrenze.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],dataset:{},addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,save,load,act,viewEinst,KEY,BAKK,ERRLOG,O,slList,slSwitch,slCopy,slRename,slDelete,slExportData,slExportAllData,slParseImport,slImportPreview,slApplyImport,slCardHtml,setWant:v=>slWantNew=v,setE:t=>einTab=t,get p(){return p},setP:x=>p=x};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const clear=()=>Object.keys(store).forEach(k=>delete store[k]);
const slotRaw=id=>JSON.parse(store[T.KEY+'-slot-'+id]);

// ---------- Migration: alter einzelner Save wird Leben 1, verlustfrei ----------
T.newLife('Alt','Bestand','w',41,false);
T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
T.p.money=77777;T.p.job={id:'x',t:'Ärztin',pay:90000,part:false,yrs:3,perf:80};T.p.gen=2;T.save();
const oldRaw=store[T.KEY];clear();store[T.KEY]=oldRaw;T.setP(null);
let L=T.slList();
ok('Migration: ein Leben',L.list.length===1&&L.active===L.list[0].id);
ok('Migration: Übersicht',L.list[0].name==='Alt Bestand'&&L.list[0].age===41&&L.list[0].job==='Ärztin'&&L.list[0].gen===2&&L.list[0].money>=77777&&!!L.list[0].city);
ok('Migration: KEY unverändert, Slot-Kopie da',store[T.KEY]===oldRaw&&store[T.KEY+'-slot-'+L.active]===oldRaw);
ok('Migration: Laden geht',T.load()&&T.load().money===77777);
// Altes Format ohne Hülle (reines p) migriert auch
const rawP=JSON.stringify(JSON.parse(oldRaw).p);clear();store[T.KEY]=rawP;T.setP(null);
L=T.slList();ok('Migration altes Format',L.list.length===1&&L.list[0].age===41&&store[T.KEY]===rawP);

// ---------- Neues Leben anlegen, wechseln, Autosave im richtigen Slot ----------
T.setP(T.load());const idA=T.slList().active;
T.p.money=11111;T.save();
T.setWant(1);T.newLife('Zweit','Leben','m',18,false);
T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
L=T.slList();const idB=L.active;
ok('Neues Leben: zwei Leben, neues aktiv',L.list.length===2&&idB!==idA&&T.p.first==='Zweit');
ok('Altes Leben erhalten',slotRaw(idA).p.money===11111);
T.p.money=22222;T.save();
ok('Autosave Slot B',slotRaw(idB).p.money===22222&&slotRaw(idA).p.money===11111);
let r=T.slSwitch(idA,{render:false});
ok('Wechseln zu A',r.ok&&T.p.first==='Alt'&&T.p.money===11111&&T.slList().active===idA);
T.p.money=33333;T.save();
r=T.slSwitch(idB,{render:false});
ok('Wechseln zu B, A gespeichert',r.ok&&T.p.money===22222&&slotRaw(idA).p.money===33333);
ok('KEY spiegelt aktives Leben',JSON.parse(store[T.KEY]).p.first==='Zweit');
// Reload: load() liefert aktives Leben
T.setP(null);ok('Reload lädt aktives Leben',T.load().first==='Zweit');T.setP(T.load());

// ---------- Kopieren, Umbenennen ----------
r=T.slCopy(idB);ok('Kopieren',r.ok&&T.slList().list.length===3);
const idC=r.id;ok('Kopie hat eigenen Stand',slotRaw(idC).p.money===22222&&T.slList().active===idB);
r=T.slRename(idC,'  Mein Testleben  ');
ok('Umbenennen',r.ok&&T.slList().list.find(s=>s.id===idC).name==='Mein Testleben');
ok('Umbenennen leer abgelehnt',!T.slRename(idC,'   ').ok);
T.slSwitch(idC,{render:false});T.p.money=999;T.save();
ok('Kopie unabhängig',slotRaw(idB).p.money===22222&&slotRaw(idC).p.money===999);

// ---------- Export / Import-Vorschau / hinzufügen / ersetzen ----------
const exp=T.slExportData(idA);
ok('Export einzeln',exp&&exp.kind==='lebenslauf-spielstand'&&exp.p.first==='Alt'&&exp.slot.name==='Alt Bestand');
let parsed=T.slParseImport(JSON.stringify(exp));
ok('Import parsen',parsed.ok&&!parsed.all&&parsed.items.length===1);
let prev=T.slImportPreview(parsed);
ok('Import-Vorschau',prev[0].name==='Alt Bestand'&&prev[0].age===41&&prev[0].gen===2&&prev[0].job==='Ärztin');
const before=T.slList().list.length;
r=T.slApplyImport(parsed,'add',{render:false});
ok('Import hinzufügen + spielen',r.ok&&T.slList().list.length===before+1&&T.p.first==='Alt'&&T.p.money===33333);
const idImp=T.slList().active;
exp.p.money=55555;exp.p.age=42;parsed=T.slParseImport(JSON.stringify(exp));
r=T.slApplyImport(parsed,'replace',{render:false});
ok('Import ersetzt aktives Leben',r.ok&&r.replaced&&T.slList().list.length===before+1&&T.slList().active===idImp&&T.p.money===55555&&T.p.age===42);
// Alter Export (Hülle ohne kind/slot) und reines p gehen auch
parsed=T.slParseImport(JSON.stringify({v:3,app:'7.11',t:1,p:exp.p,album:{lives:[{n:'Oma Test',a:88}],keep:{}}}));
ok('Alter Export importierbar',parsed.ok&&parsed.items[0].p.first==='Alt');
parsed=T.slParseImport(JSON.stringify(exp.p));
ok('Reines p importierbar',parsed.ok&&parsed.items[0].p.age===42);
// Alle exportieren und in leerem Gerät wiederherstellen (ersetzen)
const all=T.slExportAllData();
ok('Export alle',all.kind==='lebenslauf-alle'&&all.slots.length===T.slList().list.length);
const allTxt=JSON.stringify(all);clear();T.setP(null);
parsed=T.slParseImport(allTxt);prev=T.slImportPreview(parsed);
ok('Import alle Vorschau',parsed.ok&&parsed.all&&prev.length===all.slots.length);
r=T.slApplyImport(parsed,'replace',{render:false});
ok('Import alle ersetzt',r.ok&&T.slList().list.length===all.slots.length&&!!T.p);

// ---------- Kaputte / gefährliche / zu große Dateien ----------
ok('Kaputtes JSON abgelehnt',!T.slParseImport('{kaputt').ok);
ok('Fremdes JSON abgelehnt',!T.slParseImport('{"a":1}').ok);
ok('Leere Datei abgelehnt',!T.slParseImport('').ok);
ok('Zu große Datei abgelehnt',!T.slParseImport('x'.repeat(2600000)).ok);
ok('Unplausibles Alter abgelehnt',!T.slParseImport(JSON.stringify({p:Object.assign({},exp.p,{age:999})})).ok);
const evil='{"kind":"lebenslauf-spielstand","slot":{"name":"Böse"},"p":'+JSON.stringify(exp.p).slice(0,-1)+',"__proto__":{"polluted":1},"constructor":{"x":1}}}';
parsed=T.slParseImport(evil);
ok('Gefährliche Schlüssel gefiltert',parsed.ok&&!Object.prototype.hasOwnProperty.call(parsed.items[0].p,'__proto__')&&({}).polluted===undefined);
const cntBefore=T.slList().list.length;
parsed=T.slParseImport(JSON.stringify({kind:'lebenslauf-alle',slots:[{name:'Gut',p:exp.p},{name:'Kaputt',p:{a:1}}]}));
ok('Alle-Datei mit einem kaputten Leben komplett abgelehnt',!parsed.ok&&T.slList().list.length===cntBefore);

// ---------- Dynastie-Übergang bleibt im selben Slot ----------
L=T.slList();const idDyn=L.active,cntDyn=L.list.length;
T.p.alive=false;T.newLife('Kind','Bestand','w',20,false);
L=T.slList();
ok('Dynastie: gleicher Slot, keine neue Liste',L.list.length===cntDyn&&L.active===idDyn&&T.p.first==='Kind');

// ---------- Löschen: inaktiv, aktiv, letztes ----------
L=T.slList();const other=L.list.find(s=>s.id!==L.active);
r=T.slDelete(other.id);
ok('Inaktives Leben löschen',r.ok&&!r.wasActive&&T.slList().list.length===cntDyn-1&&!store[T.KEY+'-slot-'+other.id]);
const actBefore=T.slList().active;
r=T.slDelete(actBefore);
ok('Aktives Leben löschen wechselt sicher',r.ok&&r.wasActive&&T.p&&T.slList().active!==actBefore&&JSON.parse(store[T.KEY]).p.first===T.p.first);
while(T.slList().list.length>1)T.slDelete(T.slList().list.find(s=>s.id!==T.slList().active).id);
r=T.slDelete(T.slList().active);
ok('Letztes Leben löschen',r.ok&&r.needsStart&&T.p===null&&!store[T.KEY]&&T.slList().list.length===0);
ok('Gelöschter Stand bleibt gelöscht',T.load()===null);

// ---------- Oberfläche + Obergrenze ----------
T.newLife('Ober','Fläche','w',30,false);T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
T.setE('spiel');const h=T.viewEinst();
ok('Einstellungen zeigt Meine Leben',h.includes('Meine Leben')&&h.includes('Ober Fläche')&&h.includes('Aktiv')&&!/undefined|NaN|\[object/.test(h));
ok('Karte hat Aktionen',T.slCardHtml().includes('sl_new')&&T.slCardHtml().includes('sl_export_all')&&T.slCardHtml().includes('sl_import'));
let guard=0;while(T.slList().list.length<12&&guard++<20)T.slCopy(T.slList().active);
ok('Obergrenze 12 erreicht',T.slList().list.length===12);
r=T.slCopy(T.slList().active);
ok('Über Obergrenze klar abgelehnt',!r.ok&&/12/.test(r.error)&&T.slList().list.length===12);

const real=T.ERRLOG.filter(x=>!/setAttribute|location|setProperty|AudioContext|getContext|vibrate|matchMedia|navigator|screen|querySelector|style|documentElement|dataset|getBoundingClientRect|appendChild|classList|remove|insertBefore/.test(x.m));
real.forEach(x=>console.log('Protokoll:',x.m,x.wo));ok('Fehlerprotokoll leer',!real.length);
console.log('errors',errs);process.exit(errs?1:0);
