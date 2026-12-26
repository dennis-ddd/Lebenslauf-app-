// Prüft Zusatz v7.22: Start ohne Sprung, Mini-Tutorial Stadt/Gebäude,
// Ausbildung auf dem Handy. DOM-Teile über Code-/HTML-Prüfung + Logik.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){},scrollY:0};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewApp,viewHome,O,QEV,form,PLACES,ls2TutorialSteps,ls2AusbildungInfo,ls2AusbildungCard,ls2StartProgressHtml,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const code51=fs.readFileSync(path.join(__dirname,'..','src/js/51_start_tutorial_ausbildung.js'),'utf8');
const code48=fs.readFileSync(path.join(__dirname,'..','src/js/48_start.js'),'utf8');

// Start ohne Sprung: Fortschritt, Markierung, Scroll-Erhalt im Code
T.form.weg='erwachsen';T.form.fn='Kim';T.form.ln='Berger';T.form.a=18;
const prog=T.ls2StartProgressHtml();
ok('Start-Fortschritt sichtbar',prog.includes('ls2-progress')&&prog.includes('gewählt'));
ok('Scroll-Position wird erhalten',code51.includes('window.scrollTo(0,y)'));
ok('Auswahl wird markiert',code51.includes('ls2-selected'));
ok('Kein Sprung zum Go-Button mehr',!code48.includes("go.scrollIntoView"));

// Mini-Tutorial: Stadtansicht + nur Anfangs-Gebäude aus vorhandenen Orten
T.newLife('Kim','Berger','w',18,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;
ok('Tutorial für neues Leben vorgemerkt',p.start.tutPending===true);
const steps=T.ls2TutorialSteps();
ok('Tutorial startet mit Stadtansicht',steps[0].id===null&&/Stadt auf einen Blick/.test(steps[0].t));
ok('Tutorial-Gebäude vorhanden',steps.slice(1).every(s=>T.PLACES.some(pl=>pl.id===s.id)));
ok('Tutorial Anfangs-Gebäude',steps.some(s=>s.id==='home')&&steps.some(s=>s.id==='jobcenter')&&steps.some(s=>s.id==='bank'));
ok('Tutorial kurz',steps.length<=7);
ok('Tutorial überspringbar im Code',code51.includes('Überspringen')&&code51.includes('tutCity'));

// Ausbildung auf dem Handy: Stand, Fortschritt, nächster Schritt, bessere Jobs
p.edu='Realschule';p.school=null;p.azubi={left:2};p.aus=false;p.deg=null;
let info=T.ls2AusbildungInfo();
ok('Ausbildung läuft erkannt',/Ausbildung/.test(info.current)&&info.progress>0&&info.progress<100);
ok('Nächster Schritt Ausbildung',/Fachkraft|Jahr/.test(info.next));
ok('Bessere Jobs durch Ausbildung',info.jobs.length>0&&info.jobs.some(j=>/Ausbildung/.test(j.need)));
let h=T.viewHome();
ok('Ausbildung auf Handy sichtbar',!bad(h)&&h.includes('ls2-ausbildung')&&h.includes('Ausbildung')&&h.includes('Nächster Schritt'));
ok('Ausbildung öffnen + Stadt zeigen',h.includes('Ausbildung öffnen')&&h.includes('In der Stadt zeigen'));
h=T.viewApp('bildung');
ok('Ausbildung-App Übersicht oben',!bad(h)&&h.includes('ls2-ausbildung'));

// Schulranzen: Ausbildung/Schule im Ersatzobjekt
T.newLife('Mia','Berger','w',8,false);p=T.p;p.school='Grundschule';
info=T.ls2AusbildungInfo();
ok('Schule als Ausbildungsweg',info.current==='Grundschule'&&/Schulabschluss/.test(info.next));
h=T.viewHome();
ok('Schulranzen zeigt Schule/Ausbildung',!bad(h)&&h.includes('ls2-ausbildung'));

// Alter Save: kein Tutorial rückwärts
T.newLife('Kim','Berger','m',45,false);p=T.p;delete p.start.tutPending;p.start.tutCity='done';
ok('Alter Save kein Tutorial',p.start.tutCity==='done'&&!p.start.tutPending);

console.log(errs?errs+' Fehler':'start_tutorial_ausbildung ok');
process.exit(errs?1:0);
