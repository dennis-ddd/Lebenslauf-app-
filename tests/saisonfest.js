// Prüft saisonale Stadt-Ereignisse: nur passende Jahreszeit, max. 1/Jahr,
// nicht im Gefängnis, altersgerecht (Kinder mit Eltern, zahlen nichts), Effekte verbucht.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}};global.clearTimeout=()=>{};
const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(){}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){},contains:()=>false}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body'),documentElement:{style:{setProperty(){}}}};
global.window={scrollTo(){}};global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const fs=require('fs'),path=require('path');
let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';global.T={applyCfg,newLife,ageUp,QEV,cwState,festYear,festOpen,get p(){return p},setDialog:f=>dialog=f};';eval(src);
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};T.setDialog(()=>{});
const wx=(season,weather)=>{global.window.__stadtWetter={season,weather}};
const fresh=(age)=>{T.newLife('Kim','Test','w',age,false);T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.q=[];p.fest=null;p.prison=0;p.money=1000;p.st.gl=50;return p};
const labels=e=>e.o.map(o=>o[0]).join('|');
// Winter + Schnee: Weihnachtsmarkt mit Schneemann, Glühwein nur für Erwachsene
wx('winter','schnee');let p=fresh(30);
ok('Winter-Fest eingereiht',!!T.festYear(true)&&p.q.filter(q=>q.id==='fest').length===1);
ok('max. 1 pro Jahr',T.festYear(true)===null&&p.q.filter(q=>q.id==='fest').length===1);
ok('Fest offen (Banner)',T.festOpen());
let e=T.QEV.fest(p.q[0].d);
ok('Titel Weihnachtsmarkt',e.t==='Weihnachtsmarkt'&&e.c());
ok('Schneemann bei Schnee',/Schneemann/.test(labels(e)));
ok('Glühwein für Erwachsene',/Glühwein/.test(labels(e))&&!/Kinderpunsch/.test(labels(e)));
ok('nach Zeigen nicht mehr offen',!T.festOpen());
const m0=p.money,g0=p.st.gl;const gift=e.o.find(o=>/Geschenk/.test(o[0]));const txt=gift[1]();
ok('Geschenk kostet Geld, Glück steigt',p.money<m0&&p.st.gl>g0&&txt.length>5);
// Falsche Jahreszeit: Ereignis verfällt, Banner aus
p.fest=null;p.q=[];wx('winter','bewoelkt');T.festYear(true);
wx('sommer','sonnig');e=T.QEV.fest(p.q[0].d);
ok('falsche Jahreszeit: Bedingung falsch',!e.c()&&!T.festOpen());
ok('ohne Schnee Karussell statt Schneemann',/Karussell/.test(labels(e))&&!/Schneemann/.test(labels(e)));
// Gefängnis: kein Fest
p=fresh(30);p.prison=2;wx('winter','schnee');
ok('kein Fest im Gefängnis',T.festYear(true)===null&&!p.q.some(q=>q.id==='fest'));
// Kind: mit Eltern, Kinderpunsch, zahlt nichts, Beziehung steigt
p=fresh(8);wx('winter','schnee');T.festYear(true);e=T.QEV.fest(p.q[0].d);
ok('Kind mit Eltern',/Mama und Papa/.test(e.x));
ok('Kinderpunsch statt Glühwein',/Kinderpunsch/.test(labels(e))&&!/Glühwein/.test(labels(e)));
const km=p.money,kr=p.rel.mama;e.o.find(o=>/Kinderpunsch/.test(o[0]))[1]();
ok('Kind zahlt nichts, Eltern-Beziehung steigt',p.money===km&&p.rel.mama>kr);
// Zu jung / ohne Begleitung
p=fresh(2);ok('kein Fest mit 2 Jahren',T.festYear(true)===null);
p=fresh(8);p.parentsGone=true;ok('Kind ohne Begleitung: kein Fest',T.festYear(true)===null);
// Sommer + Sonne: Stadtfest mit Freibad; Herbst + Regen: verregneter Markt
p=fresh(25);wx('sommer','sonnig');T.festYear(true);e=T.QEV.fest(p.q[0].d);
ok('Stadtfest im Sommer',e.t==='Stadtfest'&&/Freibad/.test(labels(e))&&/Feuerwerk/.test(labels(e))&&/Bühne/.test(labels(e)));
p=fresh(25);wx('herbst','regen');T.festYear(true);e=T.QEV.fest(p.q[0].d);
ok('verregneter Herbstmarkt',e.t==='Herbstmarkt im Regen'&&/Trotzdem/.test(labels(e))&&/Zuhause bleiben/.test(labels(e)));
const hg=p.st.gl,he=p.st.ge;e.o.find(o=>/Trotzdem/.test(o[0]))[1]();
ok('Trotzdem gehen: Glück +, Gesundheit −',p.st.gl>hg&&p.st.ge<he);
p=fresh(25);wx('herbst','sonnig');T.festYear(true);e=T.QEV.fest(p.q[0].d);
ok('Erntefest im Herbst',e.t==='Erntefest'&&/Kürbissuppe/.test(labels(e)));
p=fresh(25);wx('fruehling','sonnig');T.festYear(true);e=T.QEV.fest(p.q[0].d);
ok('Frühlingsfest mit Blütenfest',e.t==='Frühlingsfest'&&/Blütenfest/.test(labels(e))&&/Ostermarkt/.test(labels(e)));
// Kein Geld: ehrlicher Bummel statt Minus
p=fresh(30);p.money=0;wx('winter','bewoelkt');T.festYear(true);e=T.QEV.fest(p.q[0].d);
e.o.find(o=>/Geschenk/.test(o[0]))[1]();
ok('ohne Geld kein Kauf',p.money===0);
// Jahreswechsel-Integration: Fest kommt über ageUp in die Warteschlange, nie doppelt
p=fresh(30);wx('winter','schnee');let seen=0;
for(let y=0;y<12&&p.alive;y++){el('modal').classList.remove('on');
  const before=p.fest?p.fest.a:-1;T.ageUp();
  ok('nie zwei Feste in der Warteschlange',p.q.filter(q=>q.id==='fest').length<=1);
  if(p.fest&&p.fest.a===p.age&&p.fest.a!==before)seen++}
ok('Fest wird beim Jahreswechsel eingereiht',seen>=1);
console.log('Feste in 12 Jahren:',seen);console.log('errors',errs);process.exit(errs?1:0);
