// Prüft Paket 4: Sparplan (Aktie + Hanse-Index, Pause bei leerem Konto), freier Kauf-/Verkaufsbetrag,
// Firmen-Kacheln, Chart-Scrubbing-Markup, Einstand und Kauf-/Crash-Marker. Alte Saves ohne neue Felder laden.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=()=>0;global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(){}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null}),querySelector:()=>null,body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';global.T={applyCfg,newLife,ageUp,act,viewBoerse,sparplanYear,ensureStocks,get p(){return p},setSel:v=>stockSel=v,setDialog:f=>dialog=f};';eval(src);
T.setDialog(()=>{});
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
const yr=()=>{el('modal').classList.remove('on');T.ageUp()};

// Erwachsener, alter Spielstand ohne sparplan/buys
T.newLife('Kim','Berger','w',34,false);T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
let p=T.p;p.money=60000;p.home='wg';p.job={id:'buero',t:'Sachbearbeiter/in',pay:52000,part:false,yrs:4,perf:60};
delete p.sparplan;delete p.buys;
let h=T.viewBoerse();
ok('alter Save: Ansicht ok',!bad(h));ok('Defaults additiv',p.sparplan===null&&JSON.stringify(p.buys)==='{}');
ok('Kacheln in Liste',h.includes('stktile')&&h.includes('>NW<')&&h.includes('>HB<'));
ok('Sparplan-Karte mit Index-Ziel',h.includes('id="sparcard"')&&h.includes('Hanse-Index')&&h.includes('spRange'));
ok('Chart scrubbar',h.includes('class="scrub"')&&h.includes('xtip'));

// Sparplan auf NordWind einrichten
T.act('spziel','nw');T.act('spamt','2000');T.act('spset');
ok('Sparplan gespeichert',p.sparplan&&p.sparplan.id==='nw'&&p.sparplan.amt===2000);
h=T.viewBoerse();ok('Statusanzeige',h.includes('Sparplan: <b>2.000 € / Jahr</b> in <b>NordWind Energie</b>')&&h.includes('nächster Kauf beim Jahreswechsel'));

// Ausführung: kauft zum aktuellen Kurs, schreibt Kaufalter mit
p.px.nw=50;const m0=p.money,n0=p.sh.nw||0;
ok('Sparplan kauft 2000',T.sparplanYear()===2000);
ok('Geld abgebucht',p.money===m0-2000);ok('Stück gutgeschrieben',Math.abs((p.sh.nw-n0)-40)<1e-9);
ok('Einstandskosten',p.cost.nw===2000);ok('Kaufalter notiert',(p.buys.nw||[]).includes(34));
ok('Log-Eintrag',p.log.some(e=>/Sparplan: 2\.000 € in NordWind Energie investiert/.test(e.t)));

// Pause bei leerem Konto und im Gefängnis
p.money=100;const n1=p.sh.nw;
ok('leeres Konto pausiert',T.sparplanYear()===0&&p.money===100&&p.sh.nw===n1);
ok('Pausen-Log',p.log.some(e=>/Sparplan pausiert/.test(e.t)));
p.money=60000;p.prison=1;ok('Gefängnis pausiert',T.sparplanYear()===0&&p.money===60000);p.prison=0;

// Hanse-Index: gleichmäßig auf alle 6
p.sparplan={id:'idx',amt:6000};const sh0={};Object.keys(p.px).forEach(k=>sh0[k]=p.sh[k]||0);const m1=p.money;
ok('Index-Sparplan kauft',T.sparplanYear()===6000&&p.money===m1-6000);
ok('Index verteilt gleichmäßig',['nw','px','hb','bz','rl','ok'].every(k=>Math.abs((p.sh[k]-sh0[k])-1000/p.px[k])<1e-9));

// Jahreswechsel führt Sparplan aus und weist ihn in der Bilanz aus
p.sparplan={id:'nw',amt:2000};p.money=80000;const n2=p.sh.nw;yr();
ok('Jahreswechsel kauft',p.sh.nw>n2);
ok('Bilanz weist Sparplan aus',(p.fin[p.fin.length-1].out||[]).some(x=>x[0]==='Sparplan'&&x[1]===2000));

// Freier Kaufbetrag
p.money=10000;el('buyAmt').value='1234';const c0=p.cost.nw||0;
T.act('buyst','nw:free');
ok('freier Kauf',p.money===10000-1234&&p.cost.nw===c0+1234);
el('buyAmt').value='99999';T.act('buyst','nw:free');
ok('Kauf über Kontostand abgelehnt',p.money===10000-1234);

// Freier Verkaufsbetrag, Hälfte/Alles weiter möglich
el('sellAmt').value='500';const m2=p.money;T.act('sellst','nw:free');
ok('freier Verkauf',p.money===m2+500);
T.act('sellst','nw:half');ok('Hälfte verkauft',p.money>m2+500&&p.sh.nw>0);
T.act('sellst','nw:all');ok('Alles verkauft',p.sh.nw===0);

// Detail: Kachel, Einstand-Färbung, Marker, Stückzahl, Sparplan-Mini
p.money=20000;p.px.nw=60;el('buyAmt').value='3000';T.act('buyst','nw:free'); // 50 Stück, Einstand 60
p.hist.nw=[40,44,20,30,45,60]; // Crash-Jahr 44 -> 20
T.setSel('nw');h=T.viewBoerse();
ok('Detail ok',!bad(h));ok('Detail-Kachel groß',h.includes('stktile lg'));
ok('Einstand im Chart',h.includes('Einstand 60,00 €')&&h.includes('clipPath'));
ok('Crash-Marker',h.includes('cmark crash')&&h.includes('Crash-Jahr'));
ok('Kauf-Marker',h.includes('cmark buy'));
ok('Stückzahl vor Kauf',h.includes('id="buyShares"')&&h.includes('Stück'));
ok('Sparplan-Mini im Detail',h.includes('Sparplan: <b>2.000 € / Jahr</b> in <b>NordWind Energie</b>'));
T.setSel(null);

// Pause bei verpasster Immobilien-Rate (kein Investieren im Verzug)
p.money=50000;p.props=[{id:1,t:'wohnung',d:0,val:200000,paid:200000,cond:80,lvl:1,units:1,rb:1,ten:[],use:'leer',bd:{},jobs:[],loan:{amt:160000,rate:4,left:24,pay:9000,miss:1}}];
ok('Verzug pausiert Sparplan',T.sparplanYear()===0&&p.money===50000);
p.props=[];p.sparplan={id:'nw',amt:-500};
ok('negativer Betrag kauft nichts',T.sparplanYear()===0&&p.money===50000);
p.sparplan={id:'nw',amt:2000};

// Stoppen + Minderjährige
T.act('spstop');ok('Sparplan gestoppt',p.sparplan===null);
T.newLife('Kim','Berger','w',15,false);T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
p=T.p;h=T.viewBoerse();
ok('minderjährig: keine Sparplan-Karte',!h.includes('id="sparcard"')&&!bad(h));
T.act('spset');ok('minderjährig: kein Sparplan',!p.sparplan);

console.log('errors',errs);process.exit(errs?1:0);
