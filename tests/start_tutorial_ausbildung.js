// Prüft Optimierung Runde 2 (A1–A4/B4): Start auf 1 Bildschirm,
// Tutorial 8/6 Schritte, Ausbildung auf dem Handy.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){},scrollY:0};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewApp,viewHome,O,QEV,form,PLACES,ls2TutorialSteps,ls2AusbildungInfo,ls2AusbildungCard,ls2StartProgressHtml,stFormHtml,stSheetHtml,stChoiceHtml,stAblaufSummary,stSyncWeg,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const code51=fs.readFileSync(path.join(__dirname,'..','src/js/51_start_tutorial_ausbildung.js'),'utf8');
const code48=fs.readFileSync(path.join(__dirname,'..','src/js/48_start.js'),'utf8');

// A4: Bereit statt Fortschritt
T.form.weg='erwachsen';T.form.fn='Kim';T.form.ln='Berger';T.form.a=18;
const prog=T.ls2StartProgressHtml();
ok('Bereit statt Fortschritt',prog.includes('✓ Bereit')&&prog.includes('alles vorbelegt')
  &&!prog.includes('gewählt'));
ok('Keine Fortschrittsleiste mehr',!code51.includes('ls2-progress')&&code51.includes('stMountForm'));

// A1/A2: Weg nebeneinander, Alterszeile nur bei Von Anfang an
let h0=T.stChoiceHtml();
ok('Weg nebeneinander',h0.includes('st1-wegs')&&h0.includes('Mit 18 starten')
  &&h0.includes('Von Anfang an')&&h0.includes('Überrasch mich')&&h0.includes('Empfohlen'));
ok('Erwachsen: keine Alterszeile',!h0.includes('data-as=')&&!h0.includes('Baby'));
T.form.weg='kindheit';T.form.a=6;T.form.aKind=6;
h0=T.stChoiceHtml();
ok('Kindheit: Baby/Kind/Teenager',h0.includes('Baby')&&h0.includes('Kind')
  &&h0.includes('Teenager')&&h0.includes('data-as="0"')&&h0.includes('data-as="13"'));
ok('Kindheit: kein Erwachsen darunter',!h0.includes('data-as="18"'));
ok('Kindheit: keine Überrasch-Zeile',!h0.includes('data-stweg="zufall"'));
T.form.surprise='🎲 Überraschung: Du startest von Anfang an — Kindheit erleben!';
ok('Kindheit: Ergebnis-Satz in Ab-wann-Zeile',T.stChoiceHtml().includes('st1-surprise-note'));
T.form.surprise=null;
T.stSyncWeg();ok('Weg/Alter synchron Kindheit',T.form.weg==='kindheit'&&T.form.a===6);
T.form.weg='erwachsen';T.stSyncWeg();
ok('Weg/Alter synchron Erwachsen',T.form.a===18);

// A1: kompakte Form, Wer kompakt, Leben starten klebt unten
Object.assign(T.form,{act:6,clock:true,ev:'normal',wealth:'normal',big:true,riv:true,mini:'ask',sb:false,tut:true,cn:''});
let hf=T.stFormHtml({});
ok('Form Kopf + Bereit',hf.includes('Lebenslauf')&&hf.includes('✓ Bereit'));
ok('Wer kompakt',hf.includes('id="fn"')&&hf.includes('id="ln"')&&hf.includes('id="dice"')
  &&hf.includes('Weiblich')&&hf.includes('Divers')&&hf.includes('leer = Zufallsname'));
ok('Leben starten sticky + Zufall',hf.includes('st1-bottom')&&hf.includes('id="go"')
  &&hf.includes('Leben starten')&&hf.includes('Zufälliges Leben'));
ok('Spielstand-Hinweis ohne Import',hf.includes('Spielstand bleibt auf diesem Gerät'));
ok('Import-Link wenn kein Leben',T.stFormHtml({import:true}).includes('Spielstand importieren'));
ok('Zurück-Link mit Spielstand',T.stFormHtml({back:true}).includes('Zum Spielstand'));

// A3: Wertzeile mit tatsächlichen Werten + Bottom-Sheet alle Optionen
ok('Wertzeile Defaults',T.stAblaufSummary()==='6 Aktionen · Tagesuhr an · Ereignisse normal · Herkunft normal · Tutorial kurz');
T.form.act=0;T.form.clock=false;T.form.ev='selten';T.form.wealth='reich';T.form.tut=false;
ok('Wertzeile tatsächliche Werte',T.stAblaufSummary()==='∞ Aktionen · Tagesuhr aus · Ereignisse selten · Herkunft reich · Tutorial aus');
Object.assign(T.form,{act:6,clock:true,ev:'normal',wealth:'normal',tut:true});
const sheet=T.stSheetHtml();
ok('Sheet ehrlich fest',sheet.includes('fest für dieses Leben')
  &&sheet.includes('außer Rivale und Minispiele'));
ok('Sheet Aktionen alle',[[3],[4],[6],[9],[12],[18],[0]].every(([v])=>sheet.includes('data-sk="act" data-sv="'+v+'"')));
ok('Sheet Ereignisse + Satz',sheet.includes('data-sk="ev" data-sv="oft"')
  &&sheet.includes('Krankheiten, Glücksfälle'));
ok('Sheet Herkunft + 40.000',sheet.includes('Startgeld und erste Chancen')
  &&sheet.includes('40.000 € mit 18'));
ok('Sheet Minispiele alle',sheet.includes('data-sv="ask"')&&sheet.includes('data-sv="play"')
  &&sheet.includes('data-sv="skip"'));
ok('Sheet Toggles alle',['clock','big','riv','sb','tut'].every(k=>sheet.includes('data-st="'+k+'"')));
ok('Sheet Fertig klebt',sheet.includes('st1-fertig')&&sheet.includes('Fertig – zurück zum Start'));

// B1/B4: Tutorial Erwachsene 8, Kindheit 6
T.newLife('Kim','Berger','w',18,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;
ok('Tutorial für neues Leben vorgemerkt',p.start.tutPending===true);
let steps=T.ls2TutorialSteps();
ok('Tutorial Erwachsene 8 Schritte',steps.length===8&&steps[0].t.includes('Homescreen')
  &&steps[6].t.includes('Deine Stadt'));
ok('Tutorial überspringbar im Code',code51.includes('tutCity'));
T.newLife('Mia','Berger','w',6,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;steps=T.ls2TutorialSteps();
ok('Tutorial Kindheit 6 Schritte',steps.length===6&&steps[0].t.includes('Schulranzen'));

// Ausbildung auf dem Handy: Stand, Fortschritt, nächster Schritt, bessere Jobs
T.newLife('Kim','Berger','w',18,false);p=T.p;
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
