// v7.44 Technik: Save-Schema/Migration, Manifest statt Praefix, Bundle-Budget,
// CI schnell/voll, 3D-Cleanup/Qualitaet. Cheat/24 Orte unveraendert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],dataset:{},addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};
global.window={scrollTo(){},addEventListener(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(root,'index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';dialog=function(){};toast=function(){};'+
 'global.T={applyCfg,newLife,save,load,KEY,PLACES,APPVER,SAVEV,SAVE_SCHEMA,savePack,saveUnpack,saveSchemaOf,saveEnvelope,slParseImport,slExportData,slList,GQ,gfxQ,cityDispose,get p(){return p},setP:x=>p=x,setG:x=>G=x,get G(){return G}};';eval(src);
T.O&&0;let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
ok('Version 7.45',T.APPVER==='7.46.3');
ok('Orte 24',T.PLACES.length===24);
ok('Cheat unveraendert',/Casino Goldküste/.test(fs.readFileSync(path.join(root,'src/js/06_casino.js'),'utf8')));
// Manifest + Budget
const man=JSON.parse(fs.readFileSync(path.join(root,'src/manifest.json'),'utf8'));
ok('Manifest CSS/JS',man.css.length===41&&man.js.length===141);
ok('Manifest keine Dopplung',new Set(man.css).size===41&&new Set(man.js).size===141);
const idxBytes=fs.statSync(path.join(root,'index.html')).size;
ok('Bundle unter Budget',idxBytes<=man.bundleBudgetBytes);
ok('Bundle unter 2,832 MB (Budget v7.46.3)',idxBytes<=2832000);
const build=fs.readFileSync(path.join(root,'build.py'),'utf8');
ok('Build liest Manifest',/manifest\.json/.test(build)&&!/CSS_REIHENFOLGE = \[/.test(build));
// CI schnell/voll
const ci=fs.readFileSync(path.join(root,'.github/workflows/Ci.yml'),'utf8');
ok('CI schnell Gate',/schnell:/.test(ci)&&/tests\/schnell\.js/.test(ci));
ok('CI voll nightly/manuell',/voll:/.test(ci)&&/schedule/.test(ci)&&/tests\/alle\.js/.test(ci));
// Save-Schema
T.newLife('Tech','Test','w',33,false);T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
T.p.money=4242;T.p.cheat=true;T.save();
const env=JSON.parse(store[T.KEY]);
ok('Envelope schemaVersion 4',env.v===4&&env.schemaVersion===4&&env.p.schemaVersion===4&&env.p.cheat===true);
// Alt v3 Huelle migriert
const alt=JSON.parse(store[T.KEY]);delete alt.schemaVersion;alt.v=3;delete alt.p.schemaVersion;alt.p.saveV=3;alt.p.money=1111;
let o=T.saveUnpack(JSON.stringify(alt));
ok('v3 migriert zu 4',o&&o.money===1111&&o.schemaVersion===4&&o.cheat===true);
// Reines p (Schema 0) migriert
o=T.saveUnpack(JSON.stringify(alt.p));ok('reines p migriert',o&&o.schemaVersion===4);
// Zukunft abgelehnt, nicht halb geladen
const future=JSON.parse(store[T.KEY]);future.schemaVersion=99;future.v=99;
ok('Zukunft saveUnpack null',T.saveUnpack(JSON.stringify(future))===null);
let parsed=T.slParseImport(JSON.stringify(future));
ok('Zukunft Import klar abgelehnt',!parsed.ok&&/neueren App-Version/.test(parsed.error));
// Kaputt abgelehnt
ok('kaputt null',T.saveUnpack('{kaputt')===null);
parsed=T.slParseImport('{kaputt');ok('kaputt Import abgelehnt',!parsed.ok);
// Export traegt Schema
const exp=T.slExportData(T.slList().active);
ok('Export schemaVersion',exp&&exp.schemaVersion===4&&exp.v===4);
// 3D Qualitaet + Cleanup mit Fake-Szene
ok('GQ Stufen',T.GQ.low.pr===1&&T.GQ.mid.pr===1.35&&T.GQ.high.pr===1.6&&T.GQ.low.fps===30);
let disposed=[];
const tex={isTexture:true,dispose:()=>disposed.push('tex')};
const geo={dispose:()=>disposed.push('geo')};
const fakeMat={map:tex,dispose:()=>disposed.push('mat')};
const mesh={geometry:geo,material:fakeMat};
const scene={traverse:f=>f(mesh),clear:()=>disposed.push('clear')};
T.setG({scene,disp:[{dispose:()=>disposed.push('keep')}],mats:{a:1},pick:[1],cars:[1],peds:[1],boats:[1],ptr:new Map([[1,2]]),down:{}});
T.cityDispose();
ok('Dispose Geo/Mat/Tex/Keep/Clear',['geo','mat','tex','keep','clear'].every(x=>disposed.includes(x)));
ok('Dispose leert Zustand',T.G.scene===null&&T.G.pick.length===0&&T.G.cars.length===0&&T.G.ptr.size===0);
console.log('errors',errs);process.exit(errs?1:0);
