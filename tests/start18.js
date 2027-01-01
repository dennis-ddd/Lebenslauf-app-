// Prüft v7.16 Erste Minuten: Startauswahl (Mit 18 empfohlen / Von Anfang
// an / Überrasch mich), Rückblende, Vergangenheit beim 18er-Start (Eltern,
// bester Freund, erste Liebe, Erinnerungen, offene Geschichte), sechs
// Meilensteine an echten Übergängen und dass alte Saves keine
// Rückwärts-Dialoge bekommen.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>null,insertAdjacentHTML(){},appendChild(){},setAttribute(){},dataset:{},value:'',remove(){}})}
global.document={getElementById:el,addEventListener(){},createElement:()=>el('x'+Math.random()),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'src/js/48_start.js'),'utf8');
const css=fs.readFileSync(path.join(root,'src/css/zzzzzzzzzzz_start.css'),'utf8');
ok('Start-CSS Overlay + Auswahl',css.includes('.st-ov{')&&css.includes('.st1-wegs')&&css.includes('.st1-sheet')&&html.includes('.st-rbi'));
ok('Spielablauf-Sheet deckend + Scroll-Hinweis',html.includes('.st1-sheet{background:light-dark(#FFF9F2,#211638)')&&html.includes('st1-scrollhint')&&js.includes('stScrollHint')&&html.includes('touch-action:pan-y'));
ok('Casino-Cheat erhalten',fs.readFileSync(path.join(root,'src/js/06_casino.js'),'utf8').includes('data-a="cheat"')&&html.includes('Casino Goldküste'));
ok('Build-Listen enthalten neues Modul',fs.readFileSync(path.join(root,'src/manifest.json'),'utf8').includes('"48_start.js"'));

let src=(s=>s.split('<script>')[1].split('</script>')[0])(html).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){if(then)then()};dialog=function(t,x,opts){if(opts&&opts.length&&opts[0][1])opts[0][1]()};toast=function(){};'
 +'global.T={applyCfg,newLife,act,CHANGES,HOOK,stEnsure,stSeedPast,stCheck,stChoiceHtml,stFirstDecision,ST_MS,bzPeople,get p(){return p},set p(v){p=v},get form(){return form}};';eval(src);
ok('Version oben in CHANGES',/^7\.\d+(\.\d+)?$/.test(T.CHANGES[0].v));
ok('Standard-Start ist 18 (empfohlen)',T.form.a===18&&T.form.weg==='erwachsen');
let h=T.stChoiceHtml();
ok('Startauswahl: drei Wege nebeneinander',h.includes('Mit 18 starten')&&h.includes('Von Anfang an')
  &&h.includes('Überrasch mich')&&h.includes('Empfohlen')&&h.includes('st1-wegs'));
ok('Startauswahl Erwachsen ohne Alterszeile',!h.includes('data-as='));
ok('Sechs Meilensteine definiert',T.ST_MS.length===6
  &&['smartphone','job','achtzehn','wohnung','liebe','zeitung'].every(id=>T.ST_MS.some(m=>m.id===id)));

// --- 18er-Start: Vergangenheit ist da ---
T.newLife('Max','Berger','m',18,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
let p=T.p;
ok('18er-Start: p.start additiv',p.start&&p.start.weg==='erwachsen'&&p.start.past===true);
ok('18er-Start: vergangene Meilensteine erledigt',p.start.ms.smartphone===16&&p.start.ms.job===17&&p.start.ms.achtzehn===18);
ok('18er-Start: offene Meilensteine warten',!p.start.ms.wohnung&&!p.start.ms.liebe&&!p.start.ms.zeitung);
const leute=T.bzPeople();
ok('18er-Start: Eltern + Freund + erste Liebe als Personen',
  ['mama','papa','freund','ex1'].every(id=>leute.some(x=>x.id===id)));
ok('18er-Start: erste Liebe hat Namen + Erinnerungen',
  !!(p.bz.people.ex1&&p.bz.people.ex1.name&&p.bz.people.ex1.mem.length>=2));
ok('18er-Start: Erinnerungen mit Vergangenheit',p.bz.people.mama.mem.some(m=>m.a===4)
  &&p.bz.people.freund.mem.some(m=>m.a===6));
ok('18er-Start: offene Geschichte (Versprechen) wartet',
  p.chain&&p.chain.open.some(e=>e.id==='versprechen'&&e.seedAge===8&&e.retAge>=20&&e.retAge<=22));
ok('18er-Start: Chats von Freund + Mama',!!(p.chats.freund&&p.chats.freund.msgs.length&&p.chats.mama&&p.chats.mama.msgs.length));
ok('Erste Entscheidung angeboten',T.stFirstDecision()===true);
ok('18er-Start: Smartphone in der Tasche (kein Kinderhandy)',p.items.includes('handy'));
ok('18er-Start: Beziehungen warm',p.rel.mama>=70&&p.rel.freund>=70);

// --- Meilensteine an echten Übergängen ---
p.home='wg';T.stCheck();
ok('Meilenstein Wohnung beim Auszug',p.start.ms.wohnung===18);
p.partner={name:'Lena Krüger',rel:60};T.stCheck();
ok('Meilenstein Liebe bei erster Beziehung',p.start.ms.liebe===18);
p.age=21;T.stCheck();
ok('Meilenstein Zeitung spätestens mit 21',p.start.ms.zeitung===21
  &&p.cityR&&p.cityR.head.length>=1);
const msVor=JSON.stringify(p.start.ms);T.stCheck();
ok('Meilensteine feuern nur einmal',JSON.stringify(p.start.ms)===msVor);

// --- Kindheits-Start: Meilensteine kommen mit dem Alter ---
T.newLife('Mia','Berger','w',0,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;
ok('Kindheit: Weg + keine Vergangenheit geseedet',p.start.weg==='kindheit'&&!p.start.past);
ok('Kindheit: noch keine Meilensteine',Object.keys(p.start.ms).length===0);
p.cy0=1993;p.age=16;T.stCheck();
ok('Kindheit: Smartphone-Meilenstein mit 16 (2009)',p.start.ms.smartphone===16&&!p.start.ms.achtzehn&&p.items.includes('handy'));
p.job={id:'cafe',t:'Café-Aushilfe',pay:4800,part:true};p.age=17;T.stCheck();
ok('Kindheit: Job-Meilenstein beim ersten Job',p.start.ms.job===17);
p.age=18;T.stCheck();
ok('Kindheit: Volljährig-Meilenstein mit 18',p.start.ms.achtzehn===18);

// --- Altes Save: kein Rückwärts-Dialog, Zukunft bleibt aktiv ---
T.newLife('Kim','Berger','w',40,false);T.applyCfg({act:6,clock:true,ev:'normal',big:true,wealth:'normal'});
p=T.p;p.items=['handy'];delete p.start;p.home='einzimmer';p.partner={name:'Paul Sommer',rel:70};
p.cityR={head:[{a:39,y:2029,t:'Alt',x:'',k:'stadt'}]};
T.stEnsure();
ok('Alt-Save: Erreichtes still erledigt',p.start.ms.smartphone&&p.start.ms.achtzehn
  &&p.start.ms.wohnung&&p.start.ms.liebe&&p.start.ms.zeitung);
const altMs=JSON.stringify(p.start.ms);T.stCheck();
ok('Alt-Save: Check löst nichts rückwärts aus',JSON.stringify(p.start.ms)===altMs);
T.newLife('Lea','Berger','w',15,false);p=T.p;p.cy0=1994;delete p.start;T.stEnsure();
ok('Alt-Save jung: künftige Meilensteine aktiv',!p.start.ms.smartphone&&!p.start.ms.achtzehn);
p.age=16;T.stCheck();
ok('Alt-Save jung: Smartphone feuert mit 16 und gibt Handy',p.start.ms.smartphone===16&&p.items.includes('handy'));

// --- Save-Roundtrip ---
const kopie=JSON.parse(JSON.stringify(p));
ok('Save-Roundtrip: p.start bleibt erhalten',kopie.start&&kopie.start.ms.smartphone===16);

console.log(errs?errs+' Fehler':'start18 ok');
process.exit(errs?1:0);
