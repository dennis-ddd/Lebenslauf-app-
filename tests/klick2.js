// Prüft Klick 2.0 (v7.10): Livestream mit Chat/Zuschauern/Entscheidungen,
// Kooperationen mit Creator-Personen (Freundschaft/Rivalität), Shitstorm-Verlauf
// mit allen Entscheidungen, Zeitung-Schlagzeilen, Ansehen, alter Save, Alters-Gate.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,QEV,O,k2Ensure,k2Gate,k2Koops,k2Koop,k2StreamRun,k2StormStart,k2StormDecide,k2Year,srAnsehen,setSm:t=>smTab=t,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
function mk(age,fol){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=50000;p.apps=Object.assign({},p.apps,{klick:1,zeitung:1});p.act=6;p.q=[];p.items=['handy','laptop'];
  if(age>=13){T.act('smjoin');if(p.sm)p.sm.fol=fol}
  return p}

// Alters-Gate: Kind 12 kein Konto, 13 Konto aber kein Live, 14 ohne Handy kein Live
let p=mk(12,0);ok('Kind 12: kein Klick-Konto',!p.sm&&!!T.k2Gate());
p=mk(13,5000);ok('13: Konto ja, Live nein',!!p.sm&&/ab 14/.test(T.k2Gate()||''));
ok('13: Stream blockiert',!T.k2StreamRun(['chat','qa']).ok);
p=mk(15,5000);p.items=[];ok('15 ohne Handy: Gate',/Smartphone/.test(T.k2Gate()||''));
p.items=['handy'];ok('15 mit Handy: Gate offen',T.k2Gate()===null);

// Alter Save ohne p.klick2 lädt mit Defaults
p=mk(30,45000);delete p.klick2;
const K=T.k2Ensure();
ok('p.klick2 additiv angelegt',!!K&&K.streams===0&&Array.isArray(K.koops)&&K.storm===null);
T.setSm('profil');let h=T.viewApp('klick');
ok('Einstiegskarte in Klick-App',!bad(h)&&h.includes('Live &amp; Kooperationen')||h.includes('Live & Kooperationen'));
T.act('k2_open');h=T.viewApp('klick');
ok('Klick-2.0-Ansicht mit LIVE und Kooperationen',!bad(h)&&h.includes('LIVE')&&h.includes('@fitlena')&&h.includes('Kooperationen'));

// Livestream: Zuschauer aus Followern, Chat, Einnahmen, Rekord + Zeitung
p.sm.ch={name:'Kim Live',cat:'gaming',subs:12000,streams:5,rec:10,earn:0,com:70,streak:0,plan:[2],ann:[],koopOk:[],goal:null,once:{},hist:[12000],vh:[],sl:2,plq:1};
const m0=p.money,f0=p.sm.fol;
let r=T.k2StreamRun(['chat','qa']);
ok('Stream läuft',r.ok&&r.viewers>500&&r.gain>0&&r.don>0);
ok('Stream-Chat vorhanden',Array.isArray(r.chat)&&r.chat.length>=4&&r.chat.every(c=>c[0]&&c[1]));
ok('Einnahmen und Follower steigen',p.money>m0&&p.sm.fol>f0);
ok('Rekord gesetzt',K.rec===r.viewers&&K.streams===1);
ok('Zeitung: Stream-Rekord',JSON.stringify(p.news||[]).includes('Stream-Rekord')||JSON.stringify((p.cityR||{}).head||[]).includes('Stream-Rekord'));
r=T.k2StreamRun(['ruhig','normal']);r=T.k2StreamRun(['chat','normal']);
ok('Drei Streams pro Jahr',K.count===3);
ok('Vierter Stream blockiert',!T.k2StreamRun(['chat','qa']).ok);

// Kooperation: Post + Stream, Follower-Tausch, Freundschaft, Gedächtnis, Zeitung
p=mk(28,60000);p.act=6;
const koops=T.k2Koops();
ok('Creator-Personen mit Name/Handle/Nische',koops.length>=5&&koops[0].n==='Lena'&&koops[0].h==='@fitlena'&&!!koops[0].niche);
let koopOk=0;for(let i=0;i<koops.length&&!koopOk;i++){p.act=6;const rr=T.k2Koop(i,'post');if(rr.ok)koopOk=rr}
ok('Kooperation Post gelingt',!!koopOk&&koopOk.gain>0);
ok('Koop-Gedächtnis und Bond',koopOk.x.mem.length>=1&&koopOk.x.bond>=1);
ok('Koop einmal pro Jahr/Person',!T.k2Koop(koops.indexOf(koopOk.x),'post').ok);
p.age++;p.act=6;let r2=null;for(let i=0;i<8&&!(r2&&r2.ok);i++){koopOk.x.doneY=-9;p.act=6;r2=T.k2Koop(koops.indexOf(koopOk.x),'stream')}
ok('Kooperation Stream mit Zuschauern',!!(r2&&r2.ok&&r2.viewers>0&&r2.don>0));
ok('Freundschaft nach wiederholter Koop',koopOk.x.rel==='freund');
ok('Zeitung: Kooperation',JSON.stringify(p.news||[]).includes('begeistert Fans')||JSON.stringify((p.cityR||{}).head||[]).includes('begeistert Fans'));

// Shitstorm: Start, Zeitung, Entscheidungen, Ansehen, Beziehungen, Auflösung
p=mk(32,80000);p.partner={name:'Sara',rel:75,mar:false};p.act=6;
const x=T.k2Koops()[0];
const an0=T.srAnsehen();
const S=T.k2StormStart(x,'Streit mit @fitlena eskaliert in den Kommentaren.');
ok('Streit startet mit Hitze',!!S&&S.heat>=40&&S.h==='@fitlena');
ok('Zeitung: Influencer-Streit eskaliert',JSON.stringify(p.news||[]).includes('Influencer-Streit eskaliert')||JSON.stringify((p.cityR||{}).head||[]).includes('Influencer-Streit eskaliert'));
ok('Ansehen sinkt im Streit',T.srAnsehen()<an0);
ok('Beziehung reagiert (Erinnerung Partner)',!!(p.bz&&p.bz.people.partner&&p.bz.people.partner.mem.some(m=>/Streit/.test(m.t))));
h=T.viewApp('klick');T.act('k2_open');h=T.viewApp('klick');
ok('Streit-Karte mit Entscheidungen',h.includes('Streit mit @fitlena')&&h.includes('Cool bleiben')&&h.includes('Zurückschießen'));
const folVor=p.sm.fol,trVor=p.sm.trust,heatVor=S.heat;
r=T.k2StormDecide('zurueck');
ok('Zurückschießen: Follower rauf, Hitze rauf, Trust runter',r.ok&&p.sm.fol>folVor&&T.k2Ensure().storm.heat>heatVor&&p.sm.trust<trVor);
ok('Rivalität nach Zurückschießen',x.rel==='rivale');
const ev=T.QEV.k2_storm();
ok('Streit-Ereignis mit 4 Entscheidungen',!!ev&&ev.o.length===4&&/Streit mit/.test(ev.t));
r=T.k2StormDecide('sorry');
ok('Entschuldigen kühlt ab',r.ok&&(!T.k2Ensure().storm||T.k2Ensure().storm.heat<heatVor+30));
for(let i=0;i<4&&T.k2Ensure().storm;i++)r=T.k2StormDecide('cool');
ok('Streit wird beigelegt',!T.k2Ensure().storm&&r.done);
ok('Verlauf merkt Streit',T.k2Ensure().hist.some(e=>/Streit/.test(e.t)));

// Pause: blockiert Streams, kühlt Streit
p=mk(26,20000);T.k2StormStart(T.k2Koops()[1],'Drama.');
r=T.k2StormDecide('pause');
ok('Pause kühlt und blockiert Streams',r.ok&&!T.k2StreamRun(['chat','qa']).ok&&/Pause/.test(T.k2StreamRun(['chat','qa']).txt));

// Jahreswechsel: offener Streit schwelt weiter + Ereignis in Queue
p=mk(26,20000);p.q=[];T.k2StormStart(T.k2Koops()[2],'Drama.');const heat0=T.k2Ensure().storm.heat;
p.age++;T.k2Year();
ok('Streit eskaliert über Jahr + Queue',T.k2Ensure().storm.heat>heat0&&p.q.some(q=>q.id==='k2_storm'));

// Kein Streit/Stream für Kinder über Jahreswechsel
p=mk(12,0);T.k2Year();ok('Kind: kein Shitstorm',!T.k2Ensure().storm);

console.log(errs?('errors '+errs):'errors 0');
process.exit(errs?1:0);
