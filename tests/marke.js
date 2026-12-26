// Prüft v7.15 Abgrenzungs-/Marken-Paket: Startbildschirm „Stadt bei
// Sonnenuntergang“, Umbenennungen (Westhafen, SV Hafenblick, Hype
// Management, App-Laden, Bande/Anführer/in/Leute/krumme Touren/Dachfirma),
// alte Spielstände und dass außer Nordhafen keine Stadt sich ändert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

// --- Statisch: Beschreibung, Manifest, README, CSS ---
const shell=fs.readFileSync(path.join(root,'src/shell.html'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
const css=fs.readFileSync(path.join(root,'src/css/zzzzzzzzzz_marke.css'),'utf8');
ok('Titel Familiengeschichte',shell.includes('<title>Lebenslauf – Eine Familiengeschichte</title>'));
ok('Manifest-Name Familiengeschichte',manifest.name==='Lebenslauf – Eine Familiengeschichte');
ok('Beschreibung zugespitzt',manifest.description.includes('Menschen mit Gedächtnis')
  &&manifest.description.includes('Stadtzeitung')&&manifest.description.includes('Spielzeugkiste')
  &&shell.includes('Deine Leute vergessen nichts'));
ok('README zugespitzt',readme.startsWith('# Lebenslauf – Eine Familiengeschichte')
  &&readme.includes('Deine Leute vergessen nichts')&&readme.includes('App-Laden')&&readme.includes('krummen Touren'));
ok('Marken-CSS Sonnenuntergang + kleine Höhen',css.includes('.marke{')&&css.includes('@media (max-height:860px)')
  &&html.includes('.marke-sky'));
// Sichtbare Alt-Begriffe weg (Update-Historie in 29_updates.js bleibt Geschichte)
const jsDir=path.join(root,'src/js');
const sichtbareAlt=/\b(Gang|Boss|Crew|Coup|Coups|Holding|App Store|Hype Agency|SC Nordhafen)\b/;
const treffer=fs.readdirSync(jsDir).filter(f=>f.endsWith('.js')&&f!=='29_updates.js')
  .filter(f=>sichtbareAlt.test(fs.readFileSync(path.join(jsDir,f),'utf8')));
ok('Keine sichtbaren Alt-Begriffe in Modulen ('+treffer.join(',')+')',treffer.length===0);
const namenTxt=fs.readFileSync(path.join(root,'inhalte/namen.txt'),'utf8');
ok('namen.txt: Banden-Abschnitt + SV Hafenblick',namenTxt.includes('[Banden]')&&namenTxt.includes('SV Hafenblick')&&!namenTxt.includes('Nordhafen'));
ok('Casino-Cheat erhalten',fs.readFileSync(path.join(jsDir,'06_casino.js'),'utf8').includes('data-a="cheat"')
  &&html.includes('Casino Goldküste'));

let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'
 +'global.T={applyCfg,newLife,act,viewApp,CHANGES,APP,cityName,rng,CITYA,CITYB,PROCLUBS,AGN,GR,UW_STAGES,markeBrandHtml,markeSkyline,markeCity,HOOK,get p(){return p},set p(v){p=v}};';eval(src);
ok('Version 7.27.1 oben in CHANGES',T.CHANGES[0].v==='7.27.1');

// --- Stadtgenerator: nur Nordhafen -> Westhafen, alles andere gleich ---
let west=0,nord=0,anders=0;
for(let seed=0;seed<60000;seed++){const r=T.rng(seed+7);
  const alt=T.CITYA[Math.floor(r()*T.CITYA.length)]+T.CITYB[Math.floor(r()*T.CITYB.length)];
  const neu=T.cityName(seed);
  if(neu==='Nordhafen')nord++;if(neu==='Westhafen')west++;
  if(alt!==neu&&!(alt==='Nordhafen'&&neu==='Westhafen'))anders++}
ok('Generator erzeugt kein Nordhafen',nord===0);
ok('Generator erzeugt Westhafen',west>100);
ok('Außer Nordhafen ändert sich keine Stadt',anders===0);

// --- Namen ---
ok('SV Hafenblick statt SC Nordhafen',T.PROCLUBS.includes('SV Hafenblick')&&!T.PROCLUBS.includes('SC Nordhafen'));
ok('Hype Management statt Hype Agency',T.AGN.includes('Hype Management')&&!T.AGN.includes('Hype Agency'));
ok('App-Laden statt App Store',T.APP.store[1]==='App-Laden');
ok('Banden-Stufen eingedeutscht',T.GR[4]==='Anführer/in'&&T.UW_STAGES[3]==='Eigene Leute'&&T.UW_STAGES[4]==='Ring-Anführer/in');

// --- Start-Marke ohne und mit aktivem Leben ---
let h=T.markeBrandHtml(null);
ok('Marke ohne Leben: Baum/Titel/Slogan/Skyline',h.includes('marke-tree')&&h.includes('Lebenslauf')
  &&h.includes('Eine Familiengeschichte')&&h.includes('Deine Leute vergessen nichts.')&&h.includes('marke-sky'));
ok('Marke ohne Leben: Altersstufen-Chips',h.includes('Spielzeugkiste')&&h.includes('Schulranzen')&&h.includes('Kinderhandy'));
T.newLife('Kim','Berger','w',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;p.cityN='Nordhafen';p.cityNS=p.seed;
p.leg={unlocked:true,proj:{stadion:{state:'fertig'},theater:{state:'bau'}},life:{},found:null,given:0,spent:0,decideY:-1};
h=T.markeBrandHtml(p);
ok('Marke mit Leben: Stadt Westhafen + Jahreszeit',h.includes('Westhafen')&&/Frühling|Sommer|Herbst|Winter/.test(h));
ok('Marke mit Leben: Großprojekte fertig + Baustelle',h.includes('Fußballclub &amp; Stadion')||h.includes('Fußballclub & Stadion'));
ok('Marke mit Leben: Baustellen-Chip',h.includes('🏗️')&&h.includes('Theater'));
ok('Skyline deterministisch je Seed',T.markeSkyline(p)===T.markeSkyline(p));
ok('markeCity bildet Nordhafen ab',T.markeCity(p)==='Westhafen');

// --- Alter Spielstand: gespeicherte Alt-Namen migrieren, Rest bleibt ---
p.spo={s:'fussball',lvl:3,sk:80,inj:0,fans:1000,club:'SC Nordhafen',done:false};
p.sm={fol:50000,agency:{n:'Hype Agency',shady:false}};
const geldVor=p.money,alterVor=p.age;
T.HOOK.emit('prerender');
ok('Alt-Save: Stadt migriert',p.cityN==='Westhafen');
ok('Alt-Save: Verein migriert',p.spo.club==='SV Hafenblick');
ok('Alt-Save: Agentur migriert',p.sm.agency.n==='Hype Management');
ok('Alt-Save: Geld/Alter unverändert',p.money===geldVor&&p.age===alterVor);

// --- Unterwelt- und App-Laden-Ansicht mit neuen Begriffen ---
p.money=200000;T.act('uw_enter');p.crime.rep=100;T.act('uw_boss');T.act('uw_hire');
h=T.viewApp('unterwelt');
ok('Unterwelt neue Begriffe',h.includes('NÄCHSTE KRUMME TOUR')&&h.includes('Krumme Touren')&&h.includes('Leute')
  &&!/\b(Crew|Coups|Boss)\b/.test(h));
p.apps={};h=T.viewApp('store');
ok('App-Laden Ansicht',h.includes('App im App-Laden suchen')&&!h.includes('App Store'));

console.log(errs?errs+' Fehler':'marke ok');
process.exit(errs?1:0);
