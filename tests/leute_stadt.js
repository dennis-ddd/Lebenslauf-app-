// Prüft v7.22: Leute vergessen nichts + Stadt reagiert.
// Gedächtnis-Persistenz/Migration, verzögerte Folge nur einmal, Reparatur,
// Stadtteil-Reaktion/Caps/Abklingen, Zeitung/Klick, Save, Casino-Cheat.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewApp,O,QEV,bzEnsure,bzRemember,bzPeople,bzTrust,lsEnsure,lsGrudge,lsReason,lsForecast,lsRepair,lsMemoryYear,lsDistrict,lsDistrictScore,lsCityPulse,lsCityYear,PLACES,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);

// Migration: alter Save ohne neue Felder, Erinnerungen aus vorhandenen Daten
T.newLife('Kim','Berger','w',42,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;p.partner={name:'Lena',rel:82,mar:true};p.job={id:'x',t:'Elektromeisterin',pay:52000,yrs:8,perf:80};
p.sm={h:'@kim.berger',fol:60000,likes:0,posts:[],vids:[],trust:80,deals:[],spon:[],studio:{},priv:{react:{},follow:{freund:1},saved:{},posted:{}}};
delete p.bz;delete p.cityR;T.lsEnsure();
ok('Migration legt p.bz/p.cityR additiv an',!!p.bz&&!!p.cityR&&!!p.cityR.dist);
ok('Erinnerung aus Ehe abgeleitet',p.bz.people.partner.mem.some(m=>/Hochzeit/.test(m.t)&&m.mid&&m.kind));
ok('Erinnerung aus Klick abgeleitet',p.bz.people.freund.mem.some(m=>/Klick-Kanal/.test(m.t)));
ok('Viertelwerte für alle 6 Viertel',Object.keys(p.cityR.dist).length===6);
let h=T.viewApp('familie');
ok('Personenkarte Chips/Grund/Folge',!bad(h)&&h.includes('ls-chip')&&h.includes('Grund für')&&h.includes('Folge-Andeutung'));

// Persistenz: JSON-Roundtrip erhält Gedächtnis + Viertel
const round=JSON.parse(JSON.stringify(p));
ok('Persistenz Gedächtnis',round.bz.people.partner.mem.length>=2);
ok('Persistenz Viertel',round.cityR.dist[0].stolz!=null);

// Groll sichtbar + Reparatur senkt, Erinnerung bleibt
T.bzRemember('freund','Du warst nicht auf der Hochzeit, weil du im Casino warst',-3,'„Das vergesse ich nicht.“');
const g0=T.lsGrudge('freund');
ok('Groll messbar',g0>=20);
ok('Grund für Groll benannt',/Grund für Groll/.test(T.lsReason('freund').txt));
h=T.viewApp('familie');
ok('Reparatur-Button sichtbar',h.includes('Ehrlich reparieren')&&h.includes('Groll:'));
let repaired=false;
for(let i=0;i<15&&!repaired;i++){p.act=6;p.money=10000;const r=T.lsRepair('freund');repaired=r.ok}
ok('Reparatur gelingt',repaired);
ok('Groll sinkt nach Reparatur',T.lsGrudge('freund')<g0);
ok('Erinnerung bleibt nach Vergebung',p.bz.people.freund.mem.some(m=>/Casino warst/.test(m.t)&&m.forgiven));

// Verzögerte Folge nur einmal
T.newLife('Kim','Berger','w',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;T.lsEnsure();p.q=[];
const mem=T.bzRemember('freund','Du hast in der schwersten Nacht geholfen',3);
mem.a=p.age-3;mem.due=p.age;mem.done=0;p.bz.lsYear=-1;
const d=T.lsMemoryYear();
ok('Verzögerte Folge in Queue',!!d&&p.q.some(q=>q.id==='ls_memory'));
ok('Erinnerung als ausgelöst markiert',mem.done===1);
p.q=[];p.bz.lsYear=-1;
ok('Dieselbe Erinnerung löst nicht zweimal aus',!T.lsMemoryYear()||!p.q.some(q=>q.id==='ls_memory'&&q.d.mid===mem.mid));
const ev=T.QEV.ls_memory(d);
ok('Folge-Ereignis mit Rückblende',!!ev&&/nicht vergessen|Jahrestag/.test(ev.t)&&/schwersten Nacht/.test(ev.x));
const money0=p.money;ev.o[0][1]();
ok('Dankbarkeit bringt Hilfe/Tipp',p.money>money0);

// Schlechte Folge: Klick-Bezug nur wenn gefolgt (Text), Reparaturweg im Ereignis
p.sm={h:'@kim',fol:20000,likes:0,posts:[],vids:[],trust:70,deals:[],spon:[],studio:{},priv:{react:{},follow:{freund:1},saved:{},posted:{}}};
const badMem=T.bzRemember('freund','Du hast das geliehene Geld nie zurückgegeben',-3);
const ev2=T.QEV.ls_memory({id:'freund',mid:badMem.mid});
ok('Groll-Folge nennt Klick wenn gefolgt',!!ev2&&/Klick/.test(ev2.x));
ok('Groll-Folge hat Reparatur-Option',ev2.o.some(o=>/reparieren/.test(o[0])));

// Stadtteil-Reaktion + Caps pro Jahr
T.newLife('Kim','Berger','m',38,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;T.lsEnsure();
const before={...T.lsDistrict(3)};
T.lsCityPulse(3,{stolz:10,wohl:6,sicherheit:3},'Südstadt redet über deine Stiftung',{kind:'ehre'});
ok('Stiftung hebt Viertel',T.lsDistrict(3).stolz>before.stolz&&T.lsDistrict(3).wohl>before.wohl);
ok('Talk gespeichert',p.cityR.talk[0].t.includes('Südstadt redet'));
for(let i=0;i<8;i++)T.lsCityPulse(3,{stolz:14,wohl:14,sicherheit:14},'Noch mehr Talk',{log:false});
ok('Jahres-Cap pro Viertel',T.lsDistrict(3).pulseN<=18);
ok('Viertelwerte gedeckelt',Object.values(p.cityR.dist).every(x=>Math.abs(x.stolz)<=50&&Math.abs(x.sicherheit)<=50&&Math.abs(x.wohl)<=50));

// Kriminalität drückt Sicherheit + Zeitung
p.cityR.dist[1].pulseY=-1;p.cityR.dist[1].pulseN=0;
const sec0=T.lsDistrict(1).sicherheit;
T.act('einbruch');
ok('Kriminalität drückt Sicherheit',T.lsDistrict(1).sicherheit<sec0);
ok('Zeitung berichtet Unruhe',p.cityR.head.some(x=>/Unruhe|Polizei/.test(x.t))||p.news.some(x=>/Unruhe|Polizei/.test(x.t)));

// Abklingen über Jahre Richtung Ziel
p.cityR.dist[0].stolz=50;p.cityR.dist[0].sicherheit=50;p.cityR.dist[0].wohl=50;
p.cityR.lsYear=-1;p.q=[];T.lsCityYear();
ok('Viertelwerte klingen ab',T.lsDistrict(0).stolz<50&&T.lsDistrict(0).wohl<50);

// Stadt-/Zeitungsansicht + Klick-Anbindung
p.sm={h:'@kim',fol:80000,likes:0,posts:[],vids:[],trust:80,deals:[],spon:[],studio:{},priv:{react:{},follow:{},saved:{},posted:{}}};
p.bz.lsSeen={};const stolz0=T.lsDistrict(0).stolz;p.cityR.dist[0].pulseY=-1;p.cityR.dist[0].pulseN=0;
T.act('klpost','fest');
ok('Großer Klick-Post bewegt Altstadt',T.lsDistrict(0).stolz>stolz0||p.cityR.talk.some(x=>/Klick-Post/.test(x.t)));
h=T.viewApp('stadt');
ok('Stadtansicht zeigt Reaktion/Viertel',!bad(h)&&h.includes('Die Stadt reagiert')&&h.includes('Stolz'));
h=T.viewApp('zeitung');
ok('Zeitung zeigt Straßen-Talk',!bad(h)&&h.includes('Auf der Straße gehört'));

// Funktionen erhalten
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat vorhanden',fs.readFileSync(path.join(__dirname,'..','src/js/15_aktionen.js'),'utf8').includes("case 'cheat'"));
p.cheat=false;for(let i=0;i<7;i++)T.act('cheat');
ok('Casino-Cheat 7x Logo toggelt',p.cheat===true);

console.log(errs?errs+' Fehler':'leute_stadt ok');
process.exit(errs?1:0);
