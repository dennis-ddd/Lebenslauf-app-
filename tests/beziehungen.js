// Prüft „Beziehungen mit Gedächtnis“: Erinnerungen entstehen aus Aktionen,
// Vertrauen/Stimmung reagieren, Rückkehrer/Hilfe/Versöhnung/Bruch auslösbar,
// alter Save ohne p.bz lädt mit Start-Erinnerungen, Grab-Gäste am Lebensende.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,viewDeath,O,bzEnsure,bzRemember,bzPeople,bzTrust,bzMood,bzOpenWound,bzYear,bzGraveGuests,QEV,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);

// Alter Spielstand ohne p.bz: Start-Erinnerungen werden geseedet
T.newLife('Kim','Berger','w',35,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.bz;p.partner={name:'Lena',rel:80,mar:true};p.kids=[{n:'Mia',b:28,rel:75,g:'w',tal:'kopf',ts:50,st:{in:60,ge:80,gl:70},fd:{},edu:'keine',alive:true,kids:0}];
T.bzEnsure();
ok('p.bz additiv angelegt',!!p.bz&&!!p.bz.people);
ok('Start-Erinnerung Freund',p.bz.people.freund&&p.bz.people.freund.mem.length>=1);
ok('Start-Erinnerung Kind (Geburt)',p.bz.people.kid0&&p.bz.people.kid0.mem.some(m=>m.v===3));
let h=T.viewApp('familie');
ok('Personen-Karten in Familie-App',!bad(h)&&h.includes('Menschen')&&h.includes('Vertrauen')&&h.includes('sich merkt'));

// Erinnerung entsteht aus Aktion, Vertrauen steigt
const tr0=T.bzTrust('freund');
T.act('meet');
ok('Treffen erzeugt Erinnerung',p.bz.people.freund.mem.some(m=>/guten Tag/.test(m.t)));
ok('Vertrauen steigt nach guter Erinnerung',T.bzTrust('freund')>=tr0);

// Schwere schlechte Erinnerung: offene Wunde, Stimmung, Vertrauen sinkt
const tr1=T.bzTrust('freund');
T.bzRemember('freund','Du warst nicht auf der Hochzeit, weil du im Casino warst',-3,'„Das vergesse ich nicht.“');
ok('Offene Wunde erkannt',!!T.bzOpenWound('freund'));
ok('Vertrauen sinkt deutlich',T.bzTrust('freund')<tr1-5);
ok('Stimmung verletzt/wütend',['verletzt','wütend'].includes(T.bzMood('freund')));
h=T.viewApp('familie');
ok('Wunde auf Karte sichtbar',h.includes('Noch nicht ganz verziehen')&&h.includes('Versöhnen'));

// Versöhnung auslösbar (mehrere Versuche, Chance steigt mit Vertrauen)
let healed=false;
for(let i=0;i<12&&!healed;i++){p.act=6;T.act('bz_versoehn','freund');healed=!T.bzOpenWound('freund')}
ok('Versöhnung heilt die Wunde',healed);
ok('Versöhnungs-Erinnerung vorhanden',p.bz.people.freund.mem.some(m=>/entschuldigt/.test(m.t)));

// Deckeln: max. 8 Erinnerungen
for(let i=0;i<15;i++)T.bzRemember('mama','Moment Nummer '+i,i%3-1);
ok('Erinnerungen gedeckelt',p.bz.people.mama.mem.length<=8);

// Hilfe in der Krise: Geldkrise + hohes Vertrauen -> Ereignis in der Queue
T.newLife('Kim','Berger','w',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=-5000;p.rel.freund=95;T.bzEnsure();
T.bzRemember('freund','Du hast in der schwersten Nacht geholfen',3);
p.bz.crisisY=-99;p.q=[];
T.bzYear();
ok('Hilfe-Ereignis ausgelöst',p.q.some(q=>q.id==='bz_help'));
const ev=T.QEV.bz_help({id:'freund',kind:'geld'});
ok('Hilfe-Ereignis mit Rückblende',!!ev&&/Weißt du noch/.test(ev.x));
const m0=p.money;ev.o[0][1]();
ok('Hilfe bringt Geld und Erinnerung',p.money>m0&&p.bz.people.freund.mem.some(m=>/Wort gegeben/.test(m.t)));

// Offene Rechnung statt Hilfe, wenn Vertrauen niedrig
T.newLife('Kim','Berger','m',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=-1000;p.rel={mama:10,papa:10,freund:10};p.parentsGone=true;p.partner=null;p.kids=[];p.sibs=[];p.fk=[];T.bzEnsure();
T.bzRemember('freund','Du hast das geliehene Geld nie zurückgegeben',-3);
p.bz.crisisY=-99;p.q=[];
T.bzYear();
ok('Offene Rechnung oder Bruch ausgelöst',p.q.some(q=>['bz_rechnung','bz_bruch'].includes(q.id)));

// Rückkehrer: lange nicht gesehen
T.newLife('Kim','Berger','w',45,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;T.bzEnsure();p.bz.people.freund.seen=20;p.bz.retY=-99;p.q=[];
// Zufall fest seeden ist hier nicht nötig: Ereignis direkt prüfen + Queue über Jahre
const rev=T.QEV.bz_return({id:'freund'});
ok('Rückkehrer-Ereignis mit Rückblende',!!rev&&/Wiedersehen/.test(rev.t));
rev.o[0][1]();
ok('Wiedersehen erzeugt Erinnerung',p.bz.people.freund.mem.some(m=>/Wiedersehen/.test(m.t)));
let queued=false;
for(let i=0;i<30&&!queued;i++){p.bz.people.freund.seen=p.age-10;p.bz.retY=-99;p.q=[];T.bzYear();
  queued=p.q.some(q=>q.id==='bz_return')}
ok('Rückkehrer wird über Jahre ausgelöst',queued);

// Gefängnis: Partner/Kinder reagieren
T.newLife('Kim','Berger','m',38,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.partner={name:'Sara',rel:70,mar:false};
p.kids=[{n:'Ben',b:30,rel:70,g:'m',tal:'sport',ts:40,st:{in:50,ge:80,gl:70},fd:{},edu:'keine',alive:true,kids:0}];
T.bzEnsure();p.prison=2;T.act('goto','home');
ok('Gefängnis-Erinnerung Partner',p.bz.people.partner&&p.bz.people.partner.mem.some(m=>/Gefängnis/.test(m.t)));
ok('Gefängnis-Erinnerung Kind',p.bz.people.kid0&&p.bz.people.kid0.mem.some(m=>/Gefängnis/.test(m.t)));
p.prison=0;

// Testament: übergangenes Kind merkt es sich
p.kids.push({n:'Emma',b:32,rel:70,g:'w',tal:'kunst',ts:40,st:{in:50,ge:80,gl:70},fd:{},edu:'keine',alive:true,kids:0});
T.act('will','kid0');
ok('Übergangenes Kind hat Wunde',!!T.bzOpenWound('kid1'));

// Grab-Gäste am Lebensende
T.newLife('Kim','Berger','w',80,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.partner={name:'Lena',rel:90,mar:true};
p.kids=[{n:'Mia',b:50,rel:85,g:'w',tal:'kopf',ts:50,st:{in:60,ge:80,gl:70},fd:{},edu:'Abitur',alive:true,kids:2}];
T.bzEnsure();T.bzRemember('partner','Ihr habt euch kennen- und lieben gelernt',3);
const G=T.bzGraveGuests();
ok('Grab-Gäste berechnet',G.length>=3&&G[0].tr>=G[G.length-1].tr);
p.alive=false;p.cause='Test';
h=T.viewDeath();
ok('Grab-Gäste auf Todesansicht',!bad(h)&&h.includes('Wer am Grab stand')&&h.includes('Lena'));

// Kind: Karten altersgerecht (nur Eltern/Freund)
T.newLife('Tim','Berger','m',8,false);p=T.p;T.bzEnsure();
h=T.viewApp('familie');
ok('Kinder-Karten ohne Fehler',!bad(h));

console.log(errs?errs+' Fehler':'beziehungen ok');
process.exit(errs?1:0);
