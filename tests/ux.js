// Prüft das UX-Paket: Schnell-Aktionen je Lebensphase, Routine-Wiederholung,
// Offen-Liste, Rückgängig-Grenzen, Vorschau-Zahlen, globale Suche mit
// Altersfilter, alter Save ohne p.ux lädt.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewHome,O,uxEnsure,uxQuick,uxOpen,uxPreview,srchFind,get p(){return p},set p(v){p=v}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const life=(age)=>{T.newLife('Kim','Berger','w',age,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});return T.p};

// Alter Save ohne p.ux lädt, Zustand additiv
let p=life(34);delete p.ux;T.uxEnsure();
ok('p.ux additiv angelegt',!!p.ux&&Array.isArray(p.ux.cur)&&Array.isArray(p.ux.last));
let h=T.viewHome();
ok('Startansicht mit Schnell-Aktionen',!bad(h)&&h.includes('Schnell-Aktionen')&&h.includes('Weiter wie letztes Jahr')&&h.includes('Rückgängig'));

// Schnell-Aktionen je Phase
const labels=()=>T.uxQuick().map(q=>q[1]).join('|');
p=life(3);ok('Kiste: Spielen/Familie',/Spielen/.test(labels())&&/Familie/.test(labels())&&!/Arbeiten|Casino/.test(labels()));
p=life(8);ok('Ranzen: Lernen/Spielen',/Lernen/.test(labels())&&!/Arbeiten/.test(labels()));
p=life(15);ok('Jugend: Lernen/Training',/Lernen/.test(labels())&&/Training/.test(labels()));
p=life(34);p.job={id:'buero',t:'Bürokaufmann/-frau',pay:36000,yrs:2,perf:50,rank:1};
ok('Erwachsen: Arbeiten/Training/Suchen',/Arbeiten/.test(labels())&&/Training/.test(labels())&&/Suchen/.test(labels()));
p=life(72);ok('Alter: Arzt/Training/Familie',/Arzt/.test(labels())&&/Familie/.test(labels()));

// Routine: Aktionen aufzeichnen, Jahr wechseln, wiederholen
p=life(34);p.act=6;
T.act('sport');T.act('lesen');
ok('Routine aufgezeichnet',p.ux.cur.length===2);
T.ageUp();
ok('Routine ins Vorjahr übernommen',p.ux.last.length===2&&p.ux.cur.length===0);
const actBefore=p.act;
T.act('ux_routine');
ok('Routine wiederholt (Aktionen verbraucht)',p.act===actBefore-2);

// Offen-Liste
p=life(40);p.wanted=4;p.st.ge=20;p.money=-500;
p.leg={unlocked:true,proj:{},life:{},found:{capital:1000000,focus:'stadt',years:1,since:39},given:0,spent:1000000,decideY:p.age-1};
const open=T.uxOpen();
ok('Offen: Stiftung+Fahndung+Gesundheit',open.some(o=>/Stiftung/.test(o.t))&&open.some(o=>/Fahndung/.test(o.t))&&open.some(o=>/Gesundheit/.test(o.t)));
h=T.viewHome();
ok('Offen-Karte auf Startansicht',h.includes('Offen:'));

// Rückgängig: deterministisch ja, Zufall/Casino/Kriminalität nein
p=life(34);p.money=10000;p.sav=0;
T.act('dep',null);
ok('Einzahlung ausgeführt',p.sav>0);
T.act('ux_undo');p=T.p;
ok('Rückgängig stellt Konto her',p.money===10000&&p.sav===0);
T.act('ux_undo');
ok('Rückgängig nur einmal',p.money===10000);
p.money=10000;T.act('lotto');
const afterLotto=p.money;
T.act('ux_undo');
ok('Kein Rückgängig nach Zufall (Lotto)',p.money===afterLotto);

// Vorschau-Zahlen aus vorhandener Logik
p=life(34);p.money=500000;p.job={id:'buero',t:'Bürokaufmann/-frau',pay:36000,yrs:2,perf:50,rank:1};
let pv=T.uxPreview('quit',null);
ok('Vorschau Kündigung mit Gehalt',!!pv&&JSON.stringify(pv.rows).includes('36.000'));
pv=T.uxPreview('home','reihenhaus');
ok('Vorschau Hauskauf mit Preis/Konto danach',!!pv&&/Konto danach/.test(JSON.stringify(pv.rows))&&/Unterhalt/.test(JSON.stringify(pv.rows)));
p.partner={name:'Lena',rel:80,mar:false};
pv=T.uxPreview('propose',null);
ok('Vorschau Antrag mit Verbindung/Kosten',!!pv&&/80 %/.test(JSON.stringify(pv.rows))&&/8\.000/.test(JSON.stringify(pv.rows)));
pv=T.uxPreview('loan',null);
ok('Vorschau Kredit mit Zinsen',!!pv&&/8 %/.test(JSON.stringify(pv.rows)));

// Suche: findet Sparplan/Stiftung/Casino, Kind findet keine Unterwelt
p=life(34);
ok('Suche findet Sparplan',T.srchFind('Sparplan').some(r=>/Sparplan/.test(r.t)));
ok('Suche findet Casino',T.srchFind('Casino').some(r=>/Casino/.test(r.t)));
p.leg={unlocked:true,proj:{},life:{},found:{capital:1000000,focus:'stadt',years:1,since:33},given:0,spent:0,decideY:p.age};
ok('Suche findet Stiftung',T.srchFind('Stiftung').some(r=>/Stiftung/.test(r.t)));
p=life(8);
ok('Kind findet keine Unterwelt/Anwalt',!T.srchFind('Unterwelt').some(r=>/Unterwelt|Anwalt/.test(r.t))&&!T.srchFind('Anwalt').some(r=>/Anwalt/.test(r.t)));
ok('Kind findet keine Stiftung',!T.srchFind('Stiftung').some(r=>/Stiftung/.test(r.t)));

console.log(errs?errs+' Fehler':'ux ok');
process.exit(errs?1:0);
