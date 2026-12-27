// v7.32: Neu installierte Apps auf Homescreen, Wisch-Seiten, Punkte
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewHome,CHANGES,APPVER,get p(){return p},set p(v){p=v}};';eval(src);
ok('Version 7.32',T.APPVER==='7.32'&&T.CHANGES[0].v==='7.32');
T.newLife('Kim','Berger','w',34,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
const p=T.p;p.items=['handy3'];p.apps={casino:1,geschaefte:1,boerse:1,wohnen:1,garage:1,strasse:1,news:1,klick:1,wege:1};
p.appSeen={};Object.keys(p.apps).forEach(k=>p.appSeen[k]=1);p.appSeen.casino=0;p.fs=true;
const h=T.viewHome();
const page0=h.split('data-vfpage="1"')[0];
ok('Neue App Casino vorne Seite 1',page0.includes('hi-app-casino'));
ok('Neu-Schild sichtbar',page0.includes('badge nb">Neu'));
ok('Weitere Seite vorhanden',h.includes('hi-more')&&h.includes('Weitere Apps'));
ok('Installierte Apps auf Wisch-Seite',h.includes('hi-app-geschaefte')&&h.includes('hi-app-wohnen'));
const dots=(h.match(/data-a="vf_page"/g)||[]).length;
ok('Punkte funktionierend je Seite',dots>=4);
ok('Casino-Cheat Code vorhanden',html.includes('cheat')&&html.includes('Glückssträhne'));
console.log(errs?errs+' Fehler':'neue_apps ok');process.exit(errs?1:0);
