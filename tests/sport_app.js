// Prüft Sport-App (v7.20): eigene App mit vorhandenen Aktivitäten
// (Training, Joggen, Fitnessstudio, Verein, Turniere), Sport-Karriere
// nur als Anzeige, Freizeit ohne Sport-Tab.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewApp,appVisible,APPS,FOLD,O,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
function mk(age){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=80000;p.act=6;p.q=[];p.items=['handy','laptop'];
  p.apps=Object.assign({},p.apps,{wege:1,klick:1});return p}

// App registriert, Ordner, Alters-Gate
ok('Sport-App in APPS',T.APPS.some(a=>a[0]==='sport'&&a[1]==='Sport'));
ok('Sport im Freizeit-Ordner',T.FOLD.find(f=>f[0]==='freizeit')[3].includes('sport'));
let p=mk(5);ok('5 Jahre: Sport-App noch nicht sichtbar',!T.appVisible('sport'));
p=mk(20);ok('20 Jahre: Sport-App sichtbar',T.appVisible('sport'));

// Vorhandene Aktivitäten gebündelt
let h=T.viewApp('sport');
ok('Sport-App rendert sauber',!bad(h));
['Fitnessstudio','Studio Basic','Studio Premium','Trainingsschwerpunkt','Verein','Fußballverein','Boxclub','Lauftreff','Turniere','Stadtlauf','Boxabend','Marathon','Training','Joggen','Form von 100','Kampf von 100'].forEach(t=>ok('Sport enthält '+t,h.includes(t)));
ok('Ohne Karriere: Hinweis + Weg zur Karriere-App',h.includes('Sport-Karriere')&&h.includes('data-g="wege"'));

// Freizeit hat keinen Sport-Tab mehr, Rest bleibt
h=T.viewApp('freizeit');
ok('Freizeit ohne Sport-Tab',!h.includes('data-g="sport"')&&h.includes('Aktiv')&&h.includes('Gesundheit'));

// Karriere nur anzeigen
p.spo={s:'fussball',lvl:2,club:'FC Teststadt',sk:70,fans:12000,inj:0,ex:false,done:false};
p.job={id:'sport',t:'Profi (Fußball)',pay:90000,part:false,yrs:2,perf:70};
h=T.viewApp('sport');
ok('Karriere angezeigt',h.includes('Fußball · Profi 2. Liga')&&h.includes('FC Teststadt')&&h.includes('Können')&&h.includes('Fans'));
ok('Karriere nur Anzeige, kein Training-Knopf der Karriere',!h.includes('data-a="sp_train"')&&!h.includes('data-a="sp_game"'));

// Aktionen funktionieren weiter über die Sport-App-Knöpfe
p.act=6;const f0=p.sk.form;T.act('jog');
ok('Joggen wirkt',p.sk.form>=f0);
T.act('club','lauf');ok('Verein beitreten wirkt',p.clubs.includes('lauf'));
T.act('gym','basic');ok('Studio abschließen wirkt',p.gym==='basic'&&p.gymU>0);
T.act('train');ok('Training wirkt',p.gymU===2);

console.log(errs?errs+' Fehler':'sport_app ok');
process.exit(errs?1:0);
