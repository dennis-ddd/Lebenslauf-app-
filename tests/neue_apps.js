// v7.32/v7.33: Neu-App auf festem Slot Seite 1, eine Alle-Apps-Seite, benannte Punkte
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewHome,CHANGES,APPVER,get p(){return p},set p(v){p=v}};';eval(src);
ok('Version 7.34.2',T.APPVER==='7.34.2'&&T.CHANGES[0].v==='7.34.2');
T.newLife('Kim','Berger','w',34,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
const p=T.p;p.items=['handy3'];p.apps={casino:1,geschaefte:1,boerse:1,wohnen:1,garage:1,strasse:1,news:1,klick:1,wege:1};
p.appSeen={};Object.keys(p.apps).forEach(k=>p.appSeen[k]=1);p.appSeen.casino=0;p.fs=true;
const h=T.viewHome();
const page0=h.split('data-vfpage="1"')[0];
const gridIds=x=>[...x.matchAll(/hi-app-([a-z]+)/g)].map(m=>m[1]);
const g0=gridIds(page0);
ok('Neue App Casino auf festem Slot Seite 1 (Reihe 3, Platz 9)',g0[8]==='casino');
ok('Einstellungen bleibt Seite 1 (nicht verdrängt)',g0.includes('einst')&&g0.length===12);
ok('Feste Apps an festen Plätzen',g0.slice(0,8).join(',')==='inbox,bildung,jobs,liebe,klick,sport,bank,einst'&&g0.slice(9).join(',')==='post,leben,kalender');
ok('Neu-Schild sichtbar',page0.includes('badge nb">Neu'));
ok('Kein Dock, keine Weitere-Apps-Seite mehr',!h.includes('hi-dock')&&!h.includes('Weitere Apps'));
const page1=h.split('data-vfpage="1"')[1].split('data-vfpage="2"')[0]
  .replace(/<div class="apps srchres"[\s\S]*?<\/div>/,'').replace(/<div class="widgets"[\s\S]*?<\/div>/,'');
ok('Installierte Apps oben auf Alle-Apps-Seite',page1.includes('Neu &amp; installiert')&&page1.includes('hi-app-geschaefte')&&page1.includes('hi-app-wohnen'));
['casino','geschaefte','boerse','wohnen','garage','strasse','wege','news'].forEach(id=>
  ok('Keine Dopplung auf Alle-Apps-Seite: '+id,(page1.match(new RegExp('data-g="'+id+'"','g'))||[]).length===1));
const dots=(h.match(/data-a="vf_page"/g)||[]).length;
ok('Genau 3 Seiten mit benannten Punkten',dots===3&&h.includes('<span>Start</span>')&&h.includes('<span>Alle Apps</span>')&&h.includes('<span>Ziele</span>'));
// Nach dem Öffnen bleibt Casino auf demselben Platz, nur das Schild geht weg
p.appSeen.casino=1;
const h2=T.viewHome(),g2=gridIds(h2.split('data-vfpage="1"')[0]);
ok('Nach Öffnen gleiche Position, Schild weg',g2.join(',')===g0.join(',')&&!h2.split('data-vfpage="1"')[0].includes('badge nb">Neu'));
// Nächste neue App übernimmt den Slot, feste Apps bleiben
p.appSeen.geschaefte=0;
const g3=gridIds(T.viewHome().split('data-vfpage="1"')[0]);
ok('Nächste Neu-App auf dem Slot, Einstellungen bleibt',g3[8]==='geschaefte'&&g3.includes('einst')&&g3.length===12);
ok('Casino-Cheat Code vorhanden',html.includes('cheat')&&html.includes('Glückssträhne'));
console.log(errs?errs+' Fehler':'neue_apps ok');process.exit(errs?1:0);
