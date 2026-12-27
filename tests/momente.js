// Prüft Kleine Momente groß (v7.30): 7 Trigger, max. 1/Jahr, Abstand,
// überspringbar ohne Nachteil, Selten/Öfter/Aus nur Anzeige, alter Save
// ohne p.mom, 24 Orte und Casino-Cheat unverändert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){global.__dlg={t,x};if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,showEvent,momCan,momClassify,momYear,momFreq,momEnsure,QEV,E,PLACES,O,cfgCard,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};

T.newLife('Kim','Berger','w',38,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.mom;p.partner={name:'Sara',rel:80,mar:true};
ok('Alter Save: p.mom additiv',!!T.momEnsure()&&p.mom.lastY===-99);
// 7 Trigger-Klassifikation
ok('Trigger Versöhnung',T.momClassify({t:'Jonas zieht einen Schlussstrich'})==='versoehnung');
ok('Trigger Wiedersehen',T.momClassify({t:'Wiedersehen mit Lena'})==='wiedersehen');
ok('Trigger Verrat',T.momClassify({t:'🤫 Das Geheimnis ist draußen'})==='verrat');
ok('Trigger Stadtfest mit Partner',T.momClassify({t:'Stadtfest'})==='fest');
p.partner=null;ok('Stadtfest ohne Leute keine Szene',T.momClassify({t:'Stadtfest'})===null);
p.partner={name:'Sara',rel:80,mar:true};
ok('Trigger Job/Kind/Abschied als QEV',!!T.QEV.mom_job&&!!T.QEV.mom_kind&&!!T.QEV.mom_abschied);
ok('Zufallsereignis keine Szene',T.momClassify({t:'Rubbellos'})===null);
// Abstand + max 1/Jahr
p.mom.lastY=p.age-2;ok('Abstand 3 Jahre (Selten) blockt',!T.momCan('wiedersehen'));
ok('Kind darf Abstand brechen',T.momCan('kind'));
ok('Abschied darf Abstand brechen',T.momCan('abschied'));
p.mom.lastY=p.age;ok('Max. 1 pro Jahr auch für Kind',!T.momCan('kind'));
p.mom.lastY=p.age-3;ok('Nach 3 Jahren wieder erlaubt',T.momCan('wiedersehen'));
p.mom.skipY=p.age-1;p.mom.lastY=p.age-3;
ok('Überspringen verlängert Abstand',!T.momCan('wiedersehen'));
p.mom.skipY=-99;
// Einstellung nur Anzeige
T.act('momfreq','aus');ok('Aus schaltet Szenen ab',T.momFreq()==='aus'&&!T.momCan('kind'));
ok('Einstellung in Hilfe-Karte',T.cfgCard().includes('Kleine Momente')&&T.cfgCard().includes('Öfter'));
T.act('momfreq','oefter');p.mom.lastY=p.age-2;
ok('Öfter = Abstand 2',T.momCan('wiedersehen'));
T.act('momfreq','selten');p.mom.lastY=-99;
// Szene ersetzt Dialog, gleiche Entscheidung
const before=p.st.gl;
T.showEvent(T.E('Wiedersehen mit Lena','Nach Jahren steht Lena vor dir.',()=>true,
 [['Zeit nehmen',()=>{p.st.gl+=8;return 'Drei Stunden wie zehn Minuten.'}],
  ['Weitergehen',()=>{p.st.gl-=2;return 'Ein Nicken.'}]]));
const dlgHtml=els['dlg'].innerHTML;
ok('Szene gerendert mit Kicker+Überspringen',dlgHtml.includes('Kleiner Moment')&&dlgHtml.includes('Überspringen')&&dlgHtml.includes('Wiedersehen mit Lena'));
ok('Szene zählt als die eine des Jahres',p.mom.lastY===p.age&&p.mom.seen.wiedersehen===1);
ok('Kein Effekt ohne Wahl',p.st.gl===before);
// Zweite Szene im selben Jahr -> normaler Dialog
global.__dlg=null;
T.showEvent(T.E('Wiedersehen mit Tom','Tom steht vor dir.',()=>true,[['Hallo',()=>'Hallo.']]));
ok('Zweite im Jahr = normaler Dialog',els['dlg'].innerHTML.includes('Wiedersehen mit Tom')&&!els['dlg'].innerHTML.includes('Kleiner Moment'));
// Eigene Trigger: erster Job wird eingereiht, aber nicht doppelt
p.age+=4;p.mom.lastY=-99;p.job={id:'x',t:'Elektromeisterin',pay:60000,part:false,yrs:1,perf:60};
p.q=[];T.momYear();
ok('Erster Job eingereiht',p.q.some(q=>q.id==='mom_job'));
const ev=T.QEV.mom_job();
ok('Job-Szene mit 3 Wahlen',ev&&ev.mom==='job'&&ev.o.length===3);
p.mom.seen.job=1;p.q=[];T.momYear();
ok('Job-Szene nur einmal',!p.q.some(q=>q.id==='mom_job'));
// Kind + Abschied
p.kids=[{n:'Mia',g:'w',b:p.age,rel:90,alive:true}];p.q=[];T.momYear();
ok('Kind-Szene eingereiht',p.q.some(q=>q.id==='mom_kind'));
ok('Kind-Szene Text',/Mia ist da/.test(T.QEV.mom_kind().t));
p.mom.seen.kind=1;p.parentsGone=true;p.q=[];T.momYear();
ok('Abschied-Szene eingereiht',p.q.some(q=>q.id==='mom_abschied'));
// Orte + Cheat
ok('24 Orte erhalten',T.PLACES.length===24);
const casino=fs.readFileSync(path.join(__dirname,'..','src/js/06_casino.js'),'utf8');
ok('Casino-Cheat unverändert',/Casino Goldküste/.test(casino)&&/p\.cheat/.test(casino));
console.log('errors',errs);process.exit(errs?1:0);
