// Prüft die Familien-Dynastie: Todes-Karte, Übergang als Kind (Erbe,
// Testament, Stiftung, Immobilien, dieselbe Stadt, Zeitung), Vorspulen
// bis 18, ohne Kinder Erbe eines Freundes, Erbstreit, Stammbaum,
// Dynastie-Wertung, alter Save ohne p.dyn, zwei Generationen.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,viewDeath,viewApp,O,dynEnsure,dynContinue,dynContinueFriend,dynFriendHeir,dynDispute,dynTreeHtml,estate,shareOf,bzEnsure,vmLegacy,get p(){return p},set p(v){p=v}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const kid=(n,b,rel)=>({n,g:'w',b,rel:rel==null?80:rel,tal:'kopf',ts:50,st:{in:70,ge:85,gl:70},fd:{},edu:'Abitur',alive:true,kids:0,mar:false,out:true,job:'Ärztin/Arzt'});

// Alter Save ohne p.dyn lädt, Zustand additiv
T.newLife('Max','Mustermann','m',80,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.dyn;
ok('p.dyn additiv angelegt',!!T.dynEnsure()&&p.dyn.famLegacy===0);

// Übergang mit Kind: Erbe, Stiftung, Immobilien, Stadt, Zeitung, Ruf
p.money=3000000;p.ruf=60;p.fame=40;p.will='gleich';p.cause='im Schlaf';p.cy0=1960;
p.partner={name:'Sara Mustermann',rel:85,mar:true};
p.kids=[kid('Lena',p.age-28,90),kid('Tom',p.age-25,75)];
p.leg={unlocked:true,proj:{klinik:{state:'fertig',left:0}},life:{},found:{capital:1000000,focus:'stadt',years:4,since:70},given:400000,spent:4000000,decideY:p.age};
p.props=[{id:1,t:'haus',d:2,use:'rent',val:400000,paid:300000,cond:80,ten:[],units:1,loan:null}];
const seed0=p.seed,est=T.estate(),share=T.shareOf(0);
p.alive=false;
let h=T.viewDeath();
ok('Todes-Karte Geschichte geht weiter',!bad(h)&&h.includes('Die Geschichte geht weiter')&&h.includes('Als Lena weiterspielen'));
ok('Keine doppelte Erbe-Karte',!h.includes('Erbe und Weiterspielen'));
ok('Grab/Legacy bleibt',h.includes('In Erinnerung an'));
T.dynContinue(0,false);p=T.p;
ok('Als Kind weiterspielen',p.first==='Lena'&&p.alive&&p.age===28);
ok('Generation 2',p.gen===2);
ok('Dieselbe Stadt (Seed)',p.seed===seed0);
ok('Jahr läuft weiter',p.cy0+p.age===1960+80);
ok('Erbe angekommen',p.money>=share-400000&&p.money>500000);
ok('Stiftung läuft weiter',!!(p.leg&&p.leg.found&&p.leg.unlocked));
ok('Immobilie übernommen',(p.props||[]).length>=1);
ok('Familienruf übernommen',p.ruf>10);
ok('Zeitung Generationswechsel',p.cityR&&p.cityR.head.some(x=>/zweite Generation/.test(x.t)));
ok('Dynastie-Legacy summiert',p.dyn&&p.dyn.famLegacy>0);
ok('Stammbaum-Eintrag reich',p.tree.length===1&&p.tree[0].cause==='im Schlaf'&&p.tree[0].died===2040);
ok('Erinnerung an Vater',p.bz&&p.bz.people.papa&&p.bz.people.papa.mem.some(m=>/gestorben/.test(m.t)));
ok('Anderer Elternteil da',!p.parentsGone);

// Stammbaum-Ansicht mit Wertung
h=T.dynTreeHtml();
ok('Stammbaum HTML',!bad(h)&&h.includes('Familien-Dynastie')&&h.includes('Max Mustermann')&&h.includes('Familien-Legacy'));

// Zweite Generation: Lena stirbt, ihr Kind übernimmt (Gen 3 + Meilenstein)
p.age=78;p.cy0=2040-28;p.money=2000000;p.will='gleich';p.cause='Altersschwäche';
p.kids=[kid('Mia',p.age-30,88)];p.alive=false;
T.dynContinue(0,false);p=T.p;
ok('Generation 3',p.gen===3&&p.first==='Mia');
ok('Meilenstein 3 Generationen',!!(p.dyn.miles&&p.dyn.miles.gen3));
ok('Stammbaum 2 Vorfahren',p.tree.length===2);
ok('Legacy wächst weiter',p.dyn.famLegacy>0);

// Kleines Kind: Vorspulen bis 18
T.newLife('Max','Mustermann','m',60,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=500000;p.will='gleich';p.cy0=1980;p.cause='Unfall';
p.kids=[kid('Ben',p.age-5,85)];p.alive=false;
T.dynContinue(0,false);p=T.p;
ok('Kind startet mit 18',p.age===18&&p.first==='Ben');
ok('Vorspulen im Log',p.log.some(l=>/vorgespult/.test(l.t)));
ok('Jahr stimmt nach Vorspulen',p.cy0+p.age===1980+60);

// Testament: alles an ein Kind, übergangenes Kind streitet
T.newLife('Max','Mustermann','m',75,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=1000000;p.will='kid0';p.cy0=1965;p.cause='im Schlaf';
p.kids=[kid('Lena',p.age-30,90),kid('Tom',p.age-27,20)];p.alive=false;
ok('Erbstreit erkannt',T.dynDispute(1)===true&&T.dynDispute(0)===false);
T.dynContinue(1,false);
ok('Streit-Karte statt Übergang',T.p.first==='Max'&&T.p.dyn.dispute===1);
h=T.viewDeath();
ok('Streit-Karte sichtbar',h.includes('Erbstreit'));
T.dynContinue(1,true);p=T.p;
ok('Nach Streit als Tom weiter',p.first==='Tom'&&p.gen===2);

// Ohne Kinder: Erbe eines engen Freundes
T.newLife('Max','Mustermann','m',82,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=800000;p.will='gleich';p.cy0=1958;p.cause='im Schlaf';p.kids=[];
p.fk=[{id:1,n:'Jonas Berger',g:'m',cl:85,tr:'treu',d:0,since:8,met:80,st:{},mem:[]}];
p.alive=false;
ok('Freund-Erbe gefunden',!!T.dynFriendHeir());
h=T.viewDeath();
ok('Freund-Karte auf Todesansicht',h.includes('Als Jonas Berger weiterspielen'));
T.dynContinueFriend();p=T.p;
ok('Als Freund weiter mit Erbe',p.first==='Jonas'&&p.money>500000&&p.gen===2);

// Ohne Kinder und ohne Freund: kein Erbe, kein Absturz
T.newLife('Max','Mustermann','m',82,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.kids=[];p.fk=[];p.alive=false;
h=T.viewDeath();
ok('Ohne Erbe ehrliche Karte',!bad(h)&&h.includes('Kein Kind und kein enger Freund'));

console.log(errs?errs+' Fehler':'dynastie ok');
process.exit(errs?1:0);
