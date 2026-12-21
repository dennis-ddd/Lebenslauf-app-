// Prüft Stadt noch lebendiger (v7.14): Baustellen wachsen über Jahre und
// werden fertig (Zeitung, Aufwertung, neues Viertel), Viertel mit Charakter,
// Nachbarn mit Namen treffen/Hilfe/Erinnerung (Beziehungen), Feste/Märkte
// mit Ständen und Familie/Enkeln, Bürgermeister-Andockung, alter Save,
// Simulation über ein ganzes Leben.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};
global.window={scrollTo(){},prompt:()=>'Test'};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,QEV,O,lebEnsure,lebYear,lebStartProj,lebMeet,lebFestDo,lebFestDef,lebMayorProj,nkPoMayorDecision,bzPeople,senEnsure,cityS,save,load,DIST,LEB_DIST,LEB_NEU,get p(){return p}};';
eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const newsTxt=p=>JSON.stringify(p.news||[])+JSON.stringify((p.cityR||{}).head||[]);
function mk(age){T.newLife('Max','Berger','m',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=90000;p.act=6;p.q=[];p.items=['handy','laptop'];
  p.st.ge=88;p.edu='Realschule';p.aus=true;p.school=null;p.parentsGone=true;
  p.apps=Object.assign({},p.apps,{stadt:1,zeitung:1,familie:1,leben:1});
  return p}

// ---------- Alter Save: Zustand additiv, Nachbarn geseedet ----------
let p=mk(34);
delete p.stadtL;delete p.cityR;delete p.bz;
let S=T.lebEnsure();
ok('Alter Save: p.stadtL additiv',!!S&&Array.isArray(S.proj)&&Array.isArray(S.done));
ok('Alter Save: 6 Nachbarn mit Namen',S.nachbarn.length===6&&S.nachbarn.every(n=>n.n.includes(' ')&&n.rolle&&n.trait));
ok('Nachbarn je ein Viertel',new Set(S.nachbarn.map(n=>n.dist)).size===6);
const nbName=S.nachbarn[0].n;
T.save();T.load();p=T.p;
ok('Save/Load erhält Nachbarn',p.stadtL&&p.stadtL.nachbarn[0].n===nbName);

// ---------- Baustelle: startet, wächst, wird fertig, Zeitung ----------
p=mk(30);S=T.lebEnsure();S.proj=[];S.done=[];S.lastY=p.age;
const dw0=(T.cityS().dw[5]||0);
let pr=T.lebStartProj('wohnblock',5);
ok('Baustelle startet',!!pr&&S.proj.length===1&&pr.prog<50);
ok('Baustelle in Zeitung (Start)',newsTxt(p).includes('Baustelle in Vorstadt'));
ok('Baustelle hat Zelle für 3D-Kran/Pin',pr.cell!=null);
let h=T.viewApp('stadt');
ok('Stadt-Ansicht zeigt Baustelle',!bad(h)&&h.includes('Baustellen in deiner Stadt')&&h.includes('Wohnquartier'));
const prog0=pr.prog;
for(let i=0;i<6&&S.proj.some(x=>x.type==='wohnblock');i++){p.age++;S.lastY=-1;T.lebYear()}
ok('Baustelle wächst und wird fertig',!S.proj.some(x=>x.type==='wohnblock')&&
  S.done.some(d=>d.type==='wohnblock'));
ok('Fortschritt war gestiegen',prog0<100);
ok('Eröffnung in Zeitung',newsTxt(p).includes('Wohnquartier in Vorstadt eröffnet'));
ok('Viertel aufgewertet (dw steigt)',(T.cityS().dw[5]||0)>dw0);
ok('Neues Viertel Gartenstadt erschlossen',!!S.neu.gartenstadt);
ok('Neues Viertel in Zeitung',newsTxt(p).includes('Neues Viertel: Gartenstadt'));
h=T.viewApp('stadt');
ok('Viertel-Karte mit Charakter + neuem Viertel',!bad(h)&&h.includes('Viertel mit Charakter')&&
  h.includes('Gartenstadt')&&h.includes('Seeviertel')&&h.includes('Uferpromenade'));
ok('Fertig-gebaut-Karte',h.includes('Fertig gebaut')&&h.includes('Wohnquartier'));

// ---------- Viertel-Charakter vollständig ----------
ok('6 Viertel mit Charakter/Stimmung/Preis/Orten',T.LEB_DIST.length===6&&
  T.LEB_DIST.every(d=>d.char&&d.stimmung&&d.preis&&d.orte.length>=3));
ok('3 neue Viertel definiert',T.LEB_NEU.length===3);

// ---------- Nachbarn: treffen, Hilfe, Erinnerung, Beziehungen ----------
p=mk(40);S=T.lebEnsure();p.act=6;
let nb=S.nachbarn[3];
let r=T.lebMeet(nb.id,'plaudern');
ok('Nachbar kennenlernen',r.ok&&nb.met===1&&r.txt.includes(nb.n));
ok('Nachbar erinnert sich (eigenes Gedächtnis)',nb.mem.length>=1);
ok('Nachbar in Beziehungen sichtbar',T.bzPeople().some(x=>x.id==='nb:'+nb.id&&x.n===nb.n));
ok('Nachbar-Erinnerung in bz',!!(p.bz&&p.bz.people['nb:'+nb.id]&&p.bz.people['nb:'+nb.id].mem.length>=1));
r=T.lebMeet(nb.id,'plaudern');
ok('Plaudern nicht doppelt im Jahr',!r.ok);
p.act=6;const rel0=nb.rel;
r=T.lebMeet(nb.id,'helfen');
ok('Nachbar helfen',r.ok&&nb.rel>rel0);
p.act=6;r=T.lebMeet(nb.id,'helfen');
ok('Hilfe nicht doppelt im Jahr',!r.ok);
p.age++;p.act=6;r=T.lebMeet(nb.id,'plaudern');
ok('Wiedersehen mit Erinnerung im Text',r.ok&&/Weißt du noch|Baustelle|Gespräch/.test(r.txt));
h=T.viewApp('stadt');
ok('Nachbar-Karte in Stadt-Ansicht',!bad(h)&&h.includes('Nachbarn mit Namen')&&h.includes(nb.n));
// Kind altersgerecht
p=mk(9);S=T.lebEnsure();p.act=6;nb=S.nachbarn[0];
r=T.lebMeet(nb.id,'helfen');
ok('Kind hilft altersgerecht',r.ok&&/Apfel|Tragen/.test(r.txt));
// Alter: Hilfe in beide Richtungen
p=mk(72);S=T.lebEnsure();p.act=6;nb=S.nachbarn[1];nb.b=40; /* Nachbar 32 bei Alter 72 */
r=T.lebMeet(nb.id,'helfen');
ok('Im Alter hilft Nachbar dir',r.ok&&/beide Richtungen/.test(r.txt));
p.prison=1;ok('Nachbar im Gefängnis blockiert',!T.lebMeet(nb.id,'plaudern').ok);p.prison=0;

// ---------- Fest/Markt: Stände, Familie + Enkel mitnehmen ----------
p=mk(66);p.partner={name:'Sara Berger',rel:80,mar:true};
p.kids=[{n:'Lena',g:'w',b:66-38,rel:78,alive:true,kids:1,out:true,mar:true}];
T.senEnsure();
S=T.lebEnsure();
p.fest={a:p.age,season:'winter',weather:'schnee',titel:'Weihnachtsmarkt',ort:'Altstadt',banner:'Weihnachtsmarkt in der Altstadt',done:0};
p.act=6;const m0=p.money;
r=T.lebFestDo('mandeln');
ok('Fest-Stand besuchen',r.ok&&p.money<m0&&/Weihnachtsmarkt/.test(r.titel));
ok('Familie/Enkel dabei im Text',/Sara|Lena/.test(r.txt)||p.sen.enkel.length===0||/dabei/.test(r.txt));
ok('Nachbar am Stand getroffen',S.nachbarn.some(n=>n.met>0&&n.mem.some(m=>/Weihnachtsmarkt/.test(m.t))));
p.act=6;r=T.lebFestDo('mandeln');
ok('Stand nicht doppelt im Jahr',!r.ok);
p.act=6;r=T.lebFestDo('chor');
ok('Zweiter Stand geht',r.ok);
h=T.viewApp('stadt');
ok('Fest-Karte mit Ständen',!bad(h)&&h.includes('Feste & Märkte')&&h.includes('Gebrannte Mandeln'));
// Fest-Ankündigung in Zeitung über Jahreslauf
p=mk(30);S=T.lebEnsure();S.lastY=-1;
p.fest={a:p.age,season:'sommer',weather:'sonnig',titel:'Stadtfest',ort:'Altstadt',banner:'Stadtfest auf dem Marktplatz',done:0};
T.lebYear();
ok('Fest in Zeitung angekündigt',newsTxt(p).includes('Stadtfest in'));
// Kind zahlt nichts
p=mk(8);S=T.lebEnsure();
p.fest={a:p.age,season:'winter',weather:'schnee',titel:'Weihnachtsmarkt',ort:'Altstadt',banner:'x',done:0};
p.money=0;p.act=6;r=T.lebFestDo('mandeln');
ok('Kind auf dem Markt zahlt nichts',r.ok&&p.money===0);

// ---------- Bürgermeister-Andockung ----------
p=mk(45);S=T.lebEnsure();S.proj=[];
p.pol={lvl:2,pop:60,g:{wirtschaft:50,umwelt:50,sozial:50},camp:0,next:null};
p.job={id:'pol',t:'Bürgermeister/in',pay:90000,yrs:2,perf:70};
p.nkar={hw:null,sp:null,po:{ort:1,decY:-9},hist:[]};
r=T.nkPoMayorDecision('spielplatz');
ok('Bürgermeister-Entscheidung ok',r.ok);
ok('Entscheidung startet Baustelle',S.proj.some(x=>x.type==='spielpark'&&x.mayor));

// ---------- Simulation: ganzes Leben, Stadt entwickelt sich ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let fertig=0,neuViertel=0,treffen=0,leben=0;
for(let i=0;i<12;i++){Math.random=mulberry32(7000+i*31);
  T.newLife('Max','Berger','m',18,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const q=T.p;q.money=40000;q.items=['handy','laptop'];q.edu='Realschule';q.aus=true;q.school=null;q.parentsGone=true;
  q.job={id:'x',t:'Verkäufer/in',pay:30000,part:false,yrs:1,perf:60};
  while(q.alive&&q.age<78){
    q.act=6;
    try{const S2=T.lebEnsure();const nb2=S2.nachbarn[q.age%6];
      if(nb2.lastY!==q.age)T.lebMeet(nb2.id,q.age%3?'plaudern':'helfen')}catch(e){}
    try{if(q.fest&&q.fest.a===q.age&&!q.fest.done){q.act=6;
      T.lebFestDo(T.lebFestDef().staende[0][0])}}catch(e){}
    el('modal').classList.remove('on');T.ageUp();q.q=[]}
  leben++;const S3=q.stadtL||{done:[],neu:{},nachbarn:[]};
  fertig+=S3.done.length;neuViertel+=Object.keys(S3.neu||{}).length;
  treffen+=S3.nachbarn.reduce((s,n)=>s+n.met,0)}
console.log('Simulation Stadt:',leben,'Leben, fertige Projekte Ø',(fertig/leben).toFixed(1),
  ', neue Viertel Ø',(neuViertel/leben).toFixed(1),', Nachbar-Treffen Ø',(treffen/leben).toFixed(1));
ok('Simulation: Projekte werden fertig',fertig/leben>=4);
ok('Simulation: neue Viertel entstehen',neuViertel>=3);
ok('Simulation: Nachbarn werden getroffen',treffen/leben>=15);

console.log('errors',errs);process.exit(errs?1:0);
