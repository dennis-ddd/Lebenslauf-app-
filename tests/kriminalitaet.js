// Prüft den Kriminalitätsweg „Von der Straße zum Ring“: Unterwelt-App nur wenn man drin ist,
// fünf Stufen, Fahndung, krumme Tour mit Vorbereitung, Leute/Gebiete/Anwalt, Ausstieg + Vergangenheit,
// alte Saves ohne p.crime. Plus Simulation: Kriminell-Bot sitzt nicht mehr Jahrzehnte
// (vorher Median 46 Gefängnisjahre, 43 % negativ) und kann positiv enden, Risiko bleibt.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'+
 'global.T={applyCfg,newLife,ageUp,act,viewApp,appVisible,uwEnsure,uwStage,uwChance,uwNextCoup,netWorth,O,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);

// Alter Spielstand ohne p.crime
T.newLife('Kim','Berger','w',30,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;delete p.crime;p.money=80000;
ok('App unsichtbar ohne Einstieg',!T.appVisible('unterwelt'));
T.act('uw_enter');
ok('Einstieg legt p.crime additiv an',p.crime&&p.crime.in&&p.crime.rep===0&&p.crime.stage===1);
ok('App sichtbar wenn drin',T.appVisible('unterwelt'));
let h=T.viewApp('unterwelt');
ok('Unterwelt-Ansicht ok',!bad(h)&&h.includes('NÄCHSTE KRUMME TOUR')&&h.includes('Straßenruf')&&h.includes('uwstars'));
ok('Kacheln vorhanden',h.includes('Krumme Touren')&&h.includes('Leute')&&h.includes('Gebiete')&&h.includes('Anwalt'));
ok('Stufen-Fortschritt',h.includes('Kleinkram')&&h.includes('Einbrecher'));

// Kind: keine Unterwelt-App
T.newLife('Tim','Berger','m',8,false);p=T.p;p.crime={in:true,rep:50,crew:0,terr:[],stage:2};
ok('Keine App in Kiste/Ranzen-Alter',!T.appVisible('unterwelt'));

// Stufen-Logik
T.newLife('Kim','Berger','w',30,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.money=200000;T.act('uw_enter');const c=p.crime;
c.rep=20;ok('Stufe 2 ab Ruf 15',T.uwStage(c)===2);
c.rep=50;ok('Stufe 3 braucht Bande',T.uwStage(c)===2);
T.act('uw_boss');ok('Anführer-Beitritt',!!p.gang&&c.stage===3);
c.rep=100;ok('Stufe 4 braucht Leute',T.uwStage(c)===3);
T.act('uw_hire');ok('Leute anwerben',c.crew===1&&c.stage===4);
T.act('uw_terr','0');ok('Gebiet übernehmen',c.terr.length===1);
c.rep=200;c.crew=4;T.act('uw_terr','1');
ok('Ring-Anführer/in mit Leuten+Gebieten',T.uwStage(c)===5||c.stage===5);
T.act('uw_lawyer','2');ok('Anwalt engagiert',c.lawyer===2);

// Vorbereitung erhöht Chance, Fahndung senkt sie
const cp=T.uwNextCoup();p.wanted=0;c.prep=0;const s0=T.uwChance(cp);
c.prep=2;ok('Vorbereitung hilft',T.uwChance(cp)>s0);
c.prep=0;p.wanted=5;ok('Fahndung schadet',T.uwChance(cp)<s0);p.wanted=0;

// Coup läuft und zählt
const coups0=c.coups;p.act=6;T.act('uw_coup','auto');
ok('Coup ausgeführt',c.coups===coups0+1&&p.crimes>0);

// Schulden blockieren Ausstieg, Tilgung + Ausstieg versteckt App
T.act('uw_loan');ok('Banden-Kredit',c.debt>0);
// Punkt 6: Ausstieg als Geschichte — ohne Geld blockieren Schulden den Ausstieg
const money0=p.money;p.money=0;
T.act('uw_exit');ok('Ausstieg mit Schulden ohne Geld blockiert',c.in&&!c.clean&&c.debt>0);
p.money=500000;T.act('uw_exit');ok('Ausstieg-Geschichte klärt Schulden',c.debt===0);
T.act('uw_exit');
ok('Sauber: App weg, Vergangenheit bleibt',!c.in&&c.clean&&c.past&&!p.gang&&!T.appVisible('unterwelt'));

// Simulation: vernünftiger Kriminell-Bot (vorbereiten, bei Fahndung ruhig, Anwalt, Ausstieg mit 55)
const A=(id,arg)=>{try{T.act(id,arg)}catch(e){errs++;console.log('FEHLER Bot',id,e.message)}};
const L=[],N=40;
for(let r=0;r<N;r++){T.newLife('Test','Person',r%2?'w':'m',0,false);
  T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});const q=T.p;let jail=0,maxStage=0;
  for(let y=0;y<130&&q.alive;y++){const a=q.age;
    if(a>=14&&a<60&&!q.prison&&!(q.crime&&q.crime.clean)){
      A('uw_enter');
      if(q.crime&&q.crime.rep>=25&&!q.gang)A('uw_boss');
      if(q.crime&&q.crime.in){
        if(q.money>40000&&q.crime.lawyer<2)A('uw_lawyer','2');
        if(q.crime.debt>0&&q.money>q.crime.debt)A('uw_debt');
        if((q.wanted||0)<4){const n=(q.wanted||0)>=3?1:2;
          for(let k=0;k<n;k++){if(q.crime.stage>=3)A('uw_prep');A('uw_coup','auto')}}
        if(q.crime.rep>=80&&q.crime.crew<6&&q.money>20000)A('uw_hire');
        if(q.crime.rep>=90&&q.crime.terr.length<3&&q.money>40000)A('uw_terr','auto');
        if(q.dirty>3000)A('uw_wash');
        if(a>=55)A('uw_exit');
      }
    }
    if(a>=18&&!q.job)A('apply','lager');
    if(q.prison)jail++;
    if(q.crime)maxStage=Math.max(maxStage,q.crime.stage||0);
    el('modal').classList.remove('on');
    try{T.ageUp()}catch(e){errs++;console.log('FEHLER Jahr',e.message)}
  }
  L.push({jail,end:T.netWorth(),stage:maxStage});
}
const med=k=>{const v=L.map(x=>x[k]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]};
const neg=Math.round(100*L.filter(x=>x.end<0).length/N);
console.log('Kriminalität-Simulation N='+N+': Gefängnis-Median '+med('jail')+' Jahre, Endvermögen-Median '+med('end')+' €, negativ '+neg+' %, Stufen-Median '+med('stage'));
ok('Gefängnis-Median deutlich unter 10',med('jail')<10);
ok('Positiver Vermögens-Median möglich',med('end')>0);
ok('Risiko bleibt real (nicht alle reich)',neg>=5);
ok('Aufstieg erreichbar',med('stage')>=3);
console.log(errs?('kriminalitaet: '+errs+' Fehler'):'kriminalitaet OK');
process.exit(errs?1:0);
