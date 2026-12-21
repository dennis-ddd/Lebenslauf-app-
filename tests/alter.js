// Prüft Alter schöner machen (v7.13): Enkel als Beziehungspersonen (Geburt,
// Einschulung, Besuche/Geschichten/Geschenke/Hilfe, Grab-Gäste, Dynastie),
// Bucket-List ab 60/Rente (generiert, abhaken, eigenes Ziel), Lebensrückblick
// mit echten Erinnerungen, Lebensgeschichte als Buch, Ehrenamt, Glück-
// Simulation im Alter (verletzliche Ausgangslage, passiv vs. aktiv), alter Save.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};
global.window={scrollTo(){},prompt:()=>'Noch einmal ans Meer'};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,QEV,O,senEnsure,senSyncEnkel,senYear,senBucketDo,senBucketAddOwn,senBookDo,senReviewDo,senEhrenDo,senEnkelDo,senReviewItems,senLegacyPts,bzRemember,bzPeople,bzGraveGuests,vmLegacy,continueAs,save,load,setFam:t=>famTab=t,setL:t=>lTab=t,get p(){return p}};';
eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const newsTxt=p=>JSON.stringify(p.news||[])+JSON.stringify((p.cityR||{}).head||[]);
const kid=(n,g,age,pAge,extra)=>Object.assign({n,g,b:pAge-age,rel:78,tal:'kopf',ts:55,
  st:{in:70,ge:88,gl:80},fd:{},edu:'Abitur',alive:true,kids:0,mar:true,out:true,job:'Ärztin/Arzt'},extra||{});
function mk(age){T.newLife('Max','Berger','m',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=90000;p.act=6;p.q=[];p.items=['handy','laptop'];
  p.st.ge=88;p.edu='Realschule';p.aus=true;p.school=null;p.parentsGone=true;
  p.apps=Object.assign({},p.apps,{familie:1,leben:1,news:1,zeitung:1});
  return p}

// ---------- Alter Save: aus der Enkel-Zahl werden Personen ----------
let p=mk(72);
p.partner={name:'Sara Berger',rel:80,mar:true};
p.kids=[kid('Lena','w',40,72,{kids:2}),kid('Jonas','m',37,72,{kids:1})];
delete p.sen;delete p.bz;delete p.chain;delete p.cityR;
let S=T.senEnsure();
ok('Alter Save: p.sen additiv',!!S&&Array.isArray(S.enkel));
ok('Alter Save: 3 Enkel aus k.kids',S.enkel.length===3);
ok('Enkel-Alter plausibel',S.enkel.every(e=>{const a=p.age-e.b,ka=p.age-p.kids[e.parent].b;
  return a>=0&&a<=28&&ka-a>=20}));
ok('Enkel haben Namen/Beziehung/Eltern',S.enkel.every(e=>e.n&&e.rel>=45&&e.parentName));
ok('Enkel in Beziehungen',T.bzPeople().filter(x=>x.id.startsWith('enkel:')).length===3);
ok('Enkel-Erinnerungen geseedet',S.enkel.some(e=>p.bz.people['enkel:'+e.id]&&
  p.bz.people['enkel:'+e.id].mem.length>=2));
T.setFam('kinder');let h=T.viewApp('familie');
ok('Familie-App zeigt Enkel',!bad(h)&&h.includes('Deine Enkel')&&h.includes(S.enkel[0].n));
T.setFam('baum');h=T.viewApp('familie');
ok('Stammbaum zeigt nächste Generation',!bad(h)&&h.includes('Nächste Generation'));
ok('Grab-Gäste kennen Enkel',T.bzGraveGuests().some(g=>g.x.id.startsWith('enkel:')));
// Speichern/Laden erhält Enkel
const enkelName=S.enkel[0].n;T.save();T.load();p=T.p;
ok('Save/Load erhält Enkel',p.sen&&p.sen.enkel.length===3&&p.sen.enkel[0].n===enkelName);

// ---------- Geburt und Einschulung als Ereignisse ----------
p=mk(58);p.partner={name:'Sara Berger',rel:80,mar:true};
p.kids=[kid('Lena','w',30,58,{kids:0})];delete p.sen;T.senEnsure();
p.kids[0].kids=1;T.senSyncEnkel([0]);
S=p.sen;ok('Geburt: Enkelkind Alter 0',S.enkel.length===1&&p.age-S.enkel[0].b===0);
ok('Geburt: Ereignis in Warteschlange',p.q.some(q=>q.id==='sen_enkel_geburt'));
let ev=T.QEV.sen_enkel_geburt(S.enkel[0].id);
ok('Geburt: 3 Entscheidungen',!!ev&&ev.o.length===3&&/ist da/.test(ev.t));
const rel0=S.enkel[0].rel;ev.o[0][1]();
ok('Geburt besuchen: Beziehung + Erinnerung',S.enkel[0].rel>rel0&&
  p.bz.people['enkel:'+S.enkel[0].id].mem.some(m=>/gehalten/.test(m.t)));
// Einschulung mit 6
p.age=64;S.enkel[0].schule=false;p.q=[];
T.senYear();
ok('Einschulung: Ereignis mit 6',p.q.some(q=>q.id==='sen_enkel_einschulung'));
ev=T.QEV.sen_enkel_einschulung(S.enkel[0].id);
ok('Einschulung: Text und Entscheidungen',!!ev&&/Einschulung/.test(ev.t)&&ev.o.length===3);
const rel1=S.enkel[0].rel;p.money=5000;ev.o[0][1]();
ok('Einschulung dabei: Beziehung + Erinnerung',S.enkel[0].schule&&S.enkel[0].rel>rel1&&
  p.bz.people['enkel:'+S.enkel[0].id].mem.some(m=>/Einschulung/.test(m.t)));
// „Opa, erzähl von früher!“
ev=T.QEV.sen_enkel_frage(S.enkel[0].id);
ok('Frage-Ereignis',!!ev&&/erzähl von früher/.test(ev.t));
ev.o[0][1]();
ok('Geschichte erzählt: Erinnerung',p.bz.people['enkel:'+S.enkel[0].id].mem.some(m=>/von früher erzählt/.test(m.t)));

// ---------- Enkel-Aktionen ----------
p.act=6;let r=T.senEnkelDo('zeit',S.enkel[0].id);
ok('Enkel-Zeit',r.ok);
r=T.senEnkelDo('zeit',S.enkel[0].id);
ok('Enkel-Zeit nicht doppelt im Jahr',!r.ok);
p.act=6;r=T.senEnkelDo('geschichte',S.enkel[0].id);
ok('Enkel-Geschichte',r.ok&&/erzähl von früher/.test(r.txt));
p.act=6;p.money=5000;r=T.senEnkelDo('geschenk',S.enkel[0].id);
ok('Enkel-Geschenk kostet Geld',r.ok&&p.money<5000);
p.act=6;r=T.senEnkelDo('hilfe',S.enkel[0].id);
ok('Enkel-Hilfe (Kind)',r.ok);
S.enkel[0].b=p.age-25;S.enkel[0].last={};p.act=6;r=T.senEnkelDo('hilfe',S.enkel[0].id);
ok('Enkel-Hilfe (erwachsen hilft dir)',r.ok&&/beide Richtungen/.test(r.txt));
p.prison=1;ok('Enkel-Aktion im Gefängnis blockiert',!T.senEnkelDo('zeit',S.enkel[0].id).ok);p.prison=0;

// ---------- Bucket-List ----------
p=mk(59);p.partner={name:'Sara Berger',rel:82,mar:true};
p.kids=[kid('Lena','w',32,59,{kids:1})];delete p.sen;T.senEnsure();
ok('Bucket-List vor 60 ohne Rente zu',!p.sen.bucket.started&&!T.senBucketDo('ballon').ok);
p.age=60;T.senEnsure();S=p.sen;
ok('Bucket-List ab 60 generiert',!!S.bucket.started&&S.bucket.items.length>=6);
const titles=S.bucket.items.map(x=>x.t).join(' | ');
ok('Bucket: mit Sara ans Meer',titles.includes('Mit Sara ans Meer'));
ok('Bucket: Heißluftballon',titles.includes('Heißluftballon'));
ok('Bucket: Lebensgeschichte',titles.includes('Lebensgeschichte aufschreiben'));
ok('Bucket: Enkel-Tag',S.bucket.items.some(x=>x.id==='enkel_tag'));
T.setL('ziele');h=T.viewApp('leben');
ok('Ziele-Ansicht zeigt Bucket-List',!bad(h)&&h.includes('BUCKET-LIST')&&h.includes('Mit Sara ans Meer'));
p.money=20000;p.act=6;const m0=p.money;
r=T.senBucketDo('ballon');
ok('Ballon abgehakt mit Kosten/Zeitung',r.ok&&p.money<m0&&newsTxt(p).includes('Heißluftballon'));
ok('Ballon nicht doppelt',!T.senBucketDo('ballon').ok);
p.act=6;const saraRel=p.partner.rel;
r=T.senBucketDo('meer');
ok('Meer mit Sara: Beziehung + Erinnerung',r.ok&&p.partner.rel>saraRel&&
  p.bz.people.partner.mem.some(m=>/ans Meer/.test(m.t)));
r=T.senBucketAddOwn('Noch einmal ans Meer');
ok('Eigenes Ziel hinzufügen',r.ok&&S.bucket.items.some(x=>x.own));
const own=S.bucket.items.find(x=>x.own);p.act=6;r=T.senBucketDo(own.id);
ok('Eigenes Ziel abhaken',r.ok&&own.done);
ok('Legacy aus Bucket-List',T.senLegacyPts().pts>=16&&T.vmLegacy().rows.some(x=>/Bucket-List/.test(x[0])));

// ---------- Rückblick mit echten Erinnerungen + Buch ----------
p=mk(72);p.partner={name:'Sara Berger',rel:85,mar:true};
p.kids=[kid('Lena','w',40,72,{kids:1})];delete p.sen;T.senEnsure();
T.bzRemember('partner','Ihr habt euch am Hafen kennengelernt',3,'„Bester Zufall.“');
T.bzRemember('kid0','Du warst bei Lenas Abitur in der ersten Reihe',2);
p.chain={open:[],done:[{id:'bahnhof',name:'Jonas Fremd',seedAge:25,endAge:44,tone:'gut'}],seen:{},lastSeedY:0,lastRetY:0,n:1};
p.cityR={head:[{a:65,t:'Max Berger eröffnet Elektro Berger',x:'Kunden schwärmen.',k:'leute'}],honors:{},mood:{},mayorRel:50,unread:0};
p.nkar={hw:null,sp:null,po:{ort:0},hist:[{a:45,t:'Meisterprüfung bestanden'}]};
p.leg={unlocked:true,proj:{},life:{},found:{capital:500000,years:3},given:120000,spent:0,decideY:-1};
p.ms=[{a:28,t:'Lena ist geboren',k:'kid'},{a:50,t:'Eigener Betrieb: Elektro Berger',k:'big'}];
const items=T.senReviewItems();
const itemTxt=items.map(x=>x.t).join(' | ');
ok('Rückblick: Beziehungs-Erinnerung echt',itemTxt.includes('am Hafen kennengelernt'));
ok('Rückblick: Geschichte echt',itemTxt.includes('Fremde am Bahnhof'));
ok('Rückblick: Zeitung echt',itemTxt.includes('eröffnet Elektro Berger'));
ok('Rückblick: Karriere echt',itemTxt.includes('Meisterprüfung bestanden'));
ok('Rückblick: Vermächtnis echt',itemTxt.includes('Vermächtnis')||itemTxt.includes('Stiftung'));
T.setL('lauf');h=T.viewApp('leben');
ok('Lauf-Ansicht zeigt Rückblick',!bad(h)&&h.includes('LEBENSRÜCKBLICK')&&h.includes('am Hafen kennengelernt'));
p.act=6;r=T.senReviewDo();
ok('Rückblick machen',r.ok&&/echte Erinnerungen/.test(r.txt));
ok('Rückblick nicht doppelt im Jahr',!T.senReviewDo().ok);
const leg0=T.vmLegacy().pts;
for(let i=0;i<4;i++){p.act=6;r=T.senBookDo();ok('Buchkapitel '+(i+1),r.ok)}
ok('Buch fertig mit Titel',p.sen.book.ch===4&&!!p.sen.book.doneAge&&/lesen soll|Mein Leben/.test(p.sen.book.title));
ok('Buch in Zeitung',newsTxt(p).includes('Lebensgeschichte'));
ok('Buch: Bucket-Ziel geschafft',p.sen.bucket.items.find(x=>x.kind==='buch').done);
ok('Buch: Kinder/Enkel erinnern sich',
  p.bz.people.kid0.mem.some(m=>/Lebensgeschichte/.test(m.t))&&
  p.bz.people['enkel:'+p.sen.enkel[0].id].mem.some(m=>/Buch für dich/.test(m.t)));
ok('Buch bringt Legacy',T.vmLegacy().pts>leg0);
ok('Buch nicht doppelt',!T.senBookDo().ok);

// ---------- Ehrenamt ----------
p=mk(55);delete p.sen;T.senEnsure();p.act=6;
r=T.senEhrenDo();
ok('Ehrenamt starten',r.ok&&p.sen.ehren.active&&p.sen.ehren.shifts===1);
ok('Ehrenamt-Schicht nicht doppelt im Jahr',!T.senEhrenDo().ok);
p.age=56;p.act=6;r=T.senEhrenDo();
ok('Ehrenamt-Schicht nächstes Jahr',r.ok&&p.sen.ehren.shifts===2);
p=mk(49);delete p.sen;T.senEnsure();
ok('Ehrenamt-Gate ab 50',!T.senEhrenDo().ok);
ok('Buch-Gate ab 50',!T.senBookDo().ok);

// ---------- Dynastie: Buch und Enkel gehen weiter ----------
p=mk(80);p.partner={name:'Sara Berger',rel:80,mar:true};
p.kids=[kid('Lena','w',45,80,{kids:2})];delete p.sen;T.senEnsure();
const enkelNamen=p.sen.enkel.map(e=>e.n);
p.sen.book={ch:4,title:'Was Mia einmal lesen soll',doneAge:75,chapters:[],family:null};
p.alive=false;p.cause='friedlich im Schlaf';
T.continueAs(0);p=T.p;
ok('Dynastie: als Lena weiter',p.first==='Lena'&&p.alive);
ok('Dynastie: Enkel werden Kinder mit Namen',p.kids.length===2&&
  enkelNamen.every(n=>p.kids.some(k=>k.n===n)));
ok('Dynastie: Buch geerbt',!!(p.sen&&p.sen.book.family&&p.sen.book.family.author==='Max Berger'));

// ---------- Glück-Simulation im Alter ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function simSetup(seed){Math.random=mulberry32(seed);
  T.newLife('Max','Berger','m',60,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const q=T.p;q.money=9000;q.sav=2000;q.act=6;q.q=[];q.items=['handy','laptop'];
  q.st={gl:55,ge:66,in:55,au:40};q.sk.form=35;q.edu='Realschule';q.aus=true;q.school=null;
  q.home='dreizimmer';q.owned=[];q.parentsGone=true;q.partner=null;
  q.kids=[kid('Lena','w',30,60,{rel:48,kids:1,edu:'Realschule',job:'Pflegefachkraft'})];
  q.job={id:'x',t:'Verkäufer/in',pay:29000,part:false,yrs:15,perf:60};
  q.fk=[{id:'f0',n:'Ute',g:'w',d:0,tr:'treu',from:'Nachbarschaft',since:40,cl:46,met:60,st:{mar:0,kids:1,far:0},mem:[]}];
  q.rel.freund=38;q.hob={};q.goals={abschluss:18,job:20,kind:30};
  q.ls=Object.assign({},q.ls,{diet:'normal',vors:'beschw',krank:'spaeter'});
  T.senEnsure();return q}
function simAktiv(q){const tryAct=(id,arg)=>{q.act=6;try{T.act(id,arg)}catch(e){}};
  tryAct('garten');tryAct('seniorsport');tryAct('enkel');
  const f=(q.fk||[])[0];if(f)tryAct('fkmeet',f.id);
  if(q.alt&&q.alt.c)Object.keys(q.alt.c).forEach(k=>{if(!q.alt.c[k].t&&q.money>4000)tryAct('altfix',k)});
  (q.sen.enkel||[]).slice(0,1).forEach(e=>{tryAct('sen_enkel_zeit',e.id);tryAct('sen_enkel_geschichte',e.id)});
  tryAct('sen_ehrenamt');
  const b=(q.sen.bucket.items||[]).find(x=>!x.done&&q.money>(x.cost||0)+3000);
  if(b)tryAct('sen_bucket',b.id);
  if(q.age%3===0)tryAct('sen_rueckblick');
  if(q.sen.book.ch<4)tryAct('sen_buch')}
function sim(mode,n){const at80=[],at75=[];let sum=0,cnt=0;
  for(let i=0;i<n;i++){const q=simSetup(1000+i*17);
    while(q.alive&&q.age<86){
      ['kid0','freund'].forEach(id=>{try{T.act('grat',id)}catch(e){}});
      try{T.act('mailpayall')}catch(e){}
      (q.terms||[]).forEach((t,j)=>{try{T.act('term',String(j))}catch(e){}});
      if(mode==='aktiv')simAktiv(q);
      q.act=6;el('modal').classList.remove('on');T.ageUp();q.q=[];
      if(q.age>=65&&q.alive){sum+=q.st.gl;cnt++}
      if(q.age===75&&q.alive)at75.push(q.st.gl);
      if(q.age===80&&q.alive)at80.push(q.st.gl)}}
  const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
  return{avg75:avg(at75),n75:at75.length,avg80:avg(at80),n80:at80.length,
    low80:at80.filter(x=>x<20).length,avg:sum/Math.max(1,cnt)}}
const simPassiv=sim('passiv',30),simAktivR=sim('aktiv',30);
console.log('Glück-Simulation verletzlich: passiv Ø65-85',simPassiv.avg.toFixed(1),
  '@75',simPassiv.avg75.toFixed(1),'@80',simPassiv.avg80.toFixed(1),'(n='+simPassiv.n80+')',
  '| aktiv Ø65-85',simAktivR.avg.toFixed(1),'@75',simAktivR.avg75.toFixed(1),
  '@80',simAktivR.avg80.toFixed(1),'(n='+simAktivR.n80+', <20: '+simAktivR.low80+')');
ok('Glück aktiv > passiv (Ø65-85)',simAktivR.avg>simPassiv.avg+3);
ok('Glück aktiv @80 kein Kollaps auf 1-2',simAktivR.n80>=5&&simAktivR.avg80>25);
ok('Glück passiv gestützt (Ø65-85)',simPassiv.avg>45);

console.log('errors',errs);process.exit(errs?1:0);
