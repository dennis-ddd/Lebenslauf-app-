// v7.46.5: Fehler aus dem Pruefbericht (PDF 01.01.2027)
// Stadt-Viertel, Charakter-Karte, Klick-Direktlink, Smartphone-Moment, Momente.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll(sel){if(!String(sel).includes('data-o'))return[];if(this._h!==this.innerHTML){this._h=this.innerHTML;const n=(this.innerHTML.match(/data-o=/g)||[]).length;this._b=Array.from({length:n},(_,i)=>({dataset:{o:String(i)},onclick:null,focus(){}}))}return this._b},querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){global.__dlg={t,x,opts};if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,act,showEvent,E,PLACES,O,viewApp,DIST,LEB_DIST,lebEnsure,momCan,momClassify,momEnsure,stCheck,stEnsure,phoneTier,yearNow,QEV,avatarSvg,get p(){return p},get smTab(){return smTab}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
function adult(age){T.newLife('Kim','Berger','w',age||38,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});return T.p}

// 1. Stadt: 7 Viertel, Karten fallen nicht mehr weg
let p=adult(38);p.items=['handy'];p.money=90000;
ok('DIST hat 7 Viertel',T.DIST.length===7&&T.DIST[6][0]==='Hinterm Fluss');
ok('LEB_DIST hat 7 Eintraege',T.LEB_DIST.length===7&&!!T.LEB_DIST[6].char);
delete p.stadtL;let S=T.lebEnsure();
ok('Nachbar in jedem Viertel inkl. Hinterm Fluss',S.nachbarn.length===7&&new Set(S.nachbarn.map(n=>n.dist)).size===7);
// Alt-Save mit nur 6 Nachbarn wird ergaenzt
S.nachbarn=S.nachbarn.filter(n=>n.dist<6);S=T.lebEnsure();
ok('Alt-Save: 7. Nachbar ergaenzt',S.nachbarn.length===7&&S.nachbarn.some(n=>n.dist===6));
let h=T.viewApp('stadt');
ok('Stadt-Karten da (Viertel/Nachbarn/Feste)',h.includes('Viertel mit Charakter')&&h.includes('Hinterm Fluss')&&h.includes('Nachbarn mit Namen')&&h.includes('Feste'));

// 2. Charakter & Kleidung erscheint (Sara zoepfe), ungueltige Frisur faellt nicht um
h=T.viewApp('freizeit');
ok('Charakter-Karte in Freizeit',h.includes('Charakter &amp; Kleidung')||h.includes('Charakter & Kleidung'));
ok('Alle 6 Vorlagen da', ['Mia','Jonas','Sara','Karl','Lena','Deniz'].every(n=>h.includes(n)));
ok('Avatar mit falscher Frisur wirft nicht',(()=>{try{return T.avatarSvg(30,76,p,{top:'designer',hs:'zopf',hc:'schwarz',acc:[]}).includes('<svg')}catch(e){return false}})());

// 3. Direktlink Sponsor-Angebote -> Business, normaler Klick-Start -> Feed
p.sm={h:'@kim',fol:5000,follows:10,nposts:3,posts:[],vids:[],deals:[{b:'Firma X',pr:'Produkt',pay:500}],nf:0,priv:{react:{},follow:{},saved:{},posted:{}},spon:[],trust:80};
let r=global.window.__gp1.open('klick:deals');
ok('Direktlink landet in Business',r.ok&&T.smTab==='biz');
T.act('goto','home');T.act('goto','klick');
ok('Normaler Klick-Start landet im Feed',T.smTab==='feed');

// 4. Smartphone: ein Moment, Epoche, gibt Handy wirklich
p=adult(16);p.items=[];p.cy0=1990;delete p.start;T.stEnsure();
ok('Tasten-Epoche 2006: noch kein Smartphone-Moment',!p.start.ms.smartphone);
T.stCheck();ok('Mit 16 in 2006 kein Moment, kein Handy',!p.start.ms.smartphone&&T.phoneTier()===0);
p.age=19; // 2009
T.stCheck();
ok('2009: Moment feuert und gibt Handy',p.start.ms.smartphone===19&&p.items.includes('handy')&&T.phoneTier()===1);
const ms1=JSON.stringify(p.start.ms);T.stCheck();
ok('Smartphone-Moment nur einmal',JSON.stringify(p.start.ms)===ms1&&p.items.filter(i=>i==='handy').length===1);
// Handy schon gekauft: kein zweiter Moment
p=adult(17);p.items=['handy'];p.cy0=2000;delete p.start;T.stEnsure();T.stCheck();
ok('Handy schon da: Moment still erledigt',!!p.start.ms.smartphone);
// Alt-Save erwachsen ohne Handy: Moment holt Handy nach
p=adult(40);p.items=[];delete p.start;T.stEnsure();
ok('Alt-Save ohne Handy nicht still erledigt',!p.start.ms.smartphone);
T.stCheck();ok('Alt-Save bekommt Handy',p.items.includes('handy'));

// 5. Kleine Momente: Normal-Dialog markiert gesehen, keine Wiederholung
p=adult(38);p.items=['handy'];p.partner={name:'Sara',rel:80,mar:true};
delete p.mom;T.momEnsure();p.mom.lastY=p.age; // Szene dieses Jahr schon verbraucht
ok('Szene dieses Jahr blockt',!T.momCan('wiedersehen'));
T.showEvent(T.E('Wiedersehen mit Lena','Nach Jahren steht Lena vor dir.',()=>true,
 [['Zeit nehmen',()=>'Drei Stunden wie zehn Minuten.'],['Weitergehen',()=>'Ein Nicken.']]));
els['dlg']._b[0].onclick(); // Antwort im Normal-Dialog anklicken
ok('Normal-Dialog markiert gesehen',p.mom.seen.wiedersehen===1);
p.age+=5;p.mom.lastY=-99;
ok('Derselbe Moment kommt nicht als Szene wieder',!T.momCan('wiedersehen'));
ok('Anderer Moment geht noch',T.momCan('versoehnung'));

// Unveraendert
ok('24 Orte erhalten',T.PLACES.length===24);
const casino=fs.readFileSync(path.join(__dirname,'..','src/js/06_casino.js'),'utf8');
ok('Casino-Cheat unveraendert',/Casino Goldküste/.test(casino)&&/p\.cheat/.test(casino));
console.log(errs?errs+' FEHLER':'ALLE TESTS GRUEN fehler_v7465');process.exit(errs?1:0);
