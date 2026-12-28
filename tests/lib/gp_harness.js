// Gemeinsamer Lader für die Großes-Paket-Tests (gp1–gp7): lädt das gebaute
// index.html wie tests/momente.js und stellt Spiel + Scheiben-Funktionen bereit.
require('./zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__html=h;if(then)then()};dialog=function(t,x,opts){global.__dlg={t,x};if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(t){global.__toast=t};'+
 'global.T={applyCfg,newLife,act,showEvent,QEV,E,PLACES,O,msg,contacts,people,bzPeople,bzRemember,bzRel,lsGrudge,lsRepair,lsDistrict,lsDistrictScore,srHeadline,srEnsure,klConnects,klFollowed,viewApp,viewHome,get p(){return p},get chatSel(){return chatSel},get smTab(){return smTab},set smTab(v){smTab=v}};';eval(src);
T.O.mini='skip';
let errs=0;
function ok(n,c){if(!c){errs++;console.log('FEHLER',n)}}
function finish(){console.log('errors',errs);process.exit(errs?1:0)}
function adult(age){T.newLife('Kim','Berger','w',age||38,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});return T.p}
function casinoCheat(){const c=fs.readFileSync(path.join(__dirname,'..','..','src/js/06_casino.js'),'utf8');
  return /Casino Goldküste/.test(c)&&/p\.cheat/.test(c)}
module.exports={T,ok,finish,adult,casinoCheat,els,fs,path};
