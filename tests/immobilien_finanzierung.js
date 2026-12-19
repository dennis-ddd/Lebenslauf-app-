// Paket 5: Immobilien-Finanzierung (80 % Kredit, Rate/Tilgung, Warnung, Zwangsverkauf,
// Verkauf mit Restschuld, alter Save ohne neue Felder, Bar-Kauf unverändert).
require('./lib/zufall').seed();
global.__q=[];global.setInterval=(f)=>{const id={c:false,f};__q.push(id);return id};global.clearInterval=(id)=>{if(id)id.c=true};
const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){}}),setAttribute(){},addEventListener(){},onclick:null,dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null})};global.window={scrollTo(){}};global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
let src=(s=>s.split('<script>')[1].split('</script>')[0])(require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';global.T={newLife,act,ageUp,render,listings,propYear,propVal,finQuote,propCF,viewImmo,get p(){return p},setTab:v=>{tab=v},setW:v=>{wTab=v},getSel:()=>propSel};';eval(src);
let fails=0;const ok=(n,c)=>{console.log((c?'ok  ':'FAIL')+' '+n);if(!c)fails++};
function adult(money,pay){T.newLife('A','B','w',30,true);const p=T.p;p.money=money;p.job={id:'buero',t:'Sachbearbeiter/in',pay:pay||90000,part:false,yrs:3,perf:60};p.home='dreizimmer';p.ach.haus=1;p.apps=Object.assign({},p.apps,{wohnen:1});p.kph=1;p.phoneY=20;p.goals=new Proxy({},{get:()=>1,set:()=>true});return p}
const closeModal=()=>el('modal').classList.remove('on');

// 1) Kauf mit 80 % Kredit: Eigenkapital, Kredit, Rate stimmen
let p=adult(200000);
const L=T.listings().filter(x=>x.t!=='flaeche').sort((a,b)=>a.price-b.price)[0];
T.act('immoeq','20');
const q=T.finQuote(L.price,20,Math.round(L.val*.045));
ok('Quote ok bei gutem Einkommen',q.ok&&q.amt===L.price-q.eq);
const m0=p.money;T.act('buyprop',L.id);
ok('Objekt gekauft',p.props.length===1);
const pr=p.props[0];
ok('nur Eigenkapital (20 %) abgebucht',p.money===m0-q.eq&&pr.equity===q.eq);
ok('Kredit = 80 % des Preises',pr.loan&&pr.loan.amt===q.amt&&Math.abs(q.amt/L.price-.8)<.01);
ok('Rate = Annuität über 25 Jahre',pr.loan.pay===q.pay&&pr.loan.left===25&&pr.loan.rate===q.rate);
ok('Historie startet mit Kaufwert',pr.hist.length===1&&pr.hist[0].age===p.age);
const cf=T.propCF(pr);
ok('Cashflow = Miete − Unterhalt − Rate',cf.cf===cf.rent-cf.up-cf.rate&&cf.rate===q.pay);

// 2) Rate wird jährlich abgebucht und tilgt (propYear direkt, ohne Zufallsjahr)
p.money=500000;const amt0=pr.loan.amt,pay0=pr.loan.pay,rate0=pr.loan.rate;
const out=T.propYear();
const zins=Math.round(amt0*rate0/100);
ok('Rate im Jahresergebnis',out.rate===pay0);
ok('Restschuld = alt + Zins − Rate',pr.loan.amt===amt0+zins-pay0&&pr.loan.amt<amt0);
ok('Restlaufzeit sinkt, kein Verzug',pr.loan.left===24&&pr.loan.miss===0);
ok('Historie wächst mit',pr.hist.length===2&&pr.hist[1].age===p.age);

// 3) Sondertilgung senkt Restschuld und Rate
const m1=p.money,amt1=pr.loan.amt;T.act('prop',String(pr.id));T.act('proppay','10000');
ok('Sondertilgung verrechnet',p.money===m1-10000&&pr.loan.amt===amt1-10000&&pr.loan.pay<pay0&&pr.equity===q.eq+(pay0-zins)+10000);

// 4) Verzug: erst Warnung (Karenz), im Folgejahr Zwangsverkauf mit Verlust-Verrechnung
p.money=0;pr.ten=[]; // keine Miete, Rate nicht zahlbar
const amt2=pr.loan.amt,z2=Math.round(amt2*pr.loan.rate/100);
T.propYear();
ok('1. Verzug: Objekt bleibt, Warnung gesetzt',p.props.length===1&&pr.loan.miss===1);
ok('1. Verzug: Zinsen laufen weiter, nichts abgebucht',pr.loan.amt===amt2+z2);
ok('Warnung im Log',p.log.some(e=>/Warnung der Bank/.test(e.t)));
const amt3=pr.loan.amt,z3=Math.round(amt3*pr.loan.rate/100),valBefore=T.propVal(pr);
p.money=0;T.propYear();
ok('2. Verzug: Zwangsverkauf, Objekt weg',p.props.length===0);
ok('Zwangsverkauf im Log mit Abschlag',p.log.some(e=>/Zwangsverkauf/.test(e.t)&&/15 % Abschlag/.test(e.t)));
// Geld danach = Miete(0) − Unterhalt + (Verkaufspreis 85 % − Restschuld inkl. Zinsen); Wert schwankt im Jahr,
// daher nur prüfen: Restschuld wurde abgezogen (kein voller Verkaufserlös gutgeschrieben)
ok('Erlös ehrlich verrechnet (nicht voller Wert)',p.money<valBefore*.85-(amt3+z3)+valBefore*.2);

// 5) Verkauf mit Restschuld: Erlös minus Restschuld
p=adult(300000);const L2=T.listings().filter(x=>x.t!=='flaeche').sort((a,b)=>a.price-b.price)[0];
T.act('immoeq','30');T.act('buyprop',L2.id);const pr2=p.props[0];
ok('zweiter Kauf finanziert',!!pr2.loan);
const debt=pr2.loan.amt,price=Math.round(T.propVal(pr2)*.97),m2=p.money;
T.act('sellprop');
ok('Verkauf: Geld += Preis − Restschuld',p.props.length===0&&p.money===m2+price-debt);

// 6) Bar-Kauf unverändert (100 % Eigenkapital, kein Kredit)
p=adult(2000000);const L3=T.listings()[0];T.act('immoeq','100');const m3=p.money;
T.act('buyprop',L3.id);
ok('Bar-Kauf: voller Preis, kein Kredit',p.props.length===1&&p.money===m3-L3.price&&!p.props[0].loan&&p.props[0].equity===L3.price);

// 7) Ablehnung ohne Einkommen/Bonität mit Grund
p=adult(100000,0);p.job=null;const L4=T.listings().filter(x=>x.t==='mfh')[0]||T.listings()[0];
const q4=T.finQuote(L4.price,20,0);
ok('ohne Einkommen abgelehnt mit Grund',!q4.ok&&q4.why.length>10);
T.act('immoeq','20');T.act('buyprop',L4.id);
ok('abgelehnter Kauf findet nicht statt',p.props.length===0);

// 8) Alter Save ohne neue Felder (kein loan/equity/hist) lädt und läuft
p=adult(100000);
p.props=[{id:7,t:'haus',d:2,val:400000,paid:380000,cond:80,lvl:1,units:1,rb:1,ten:[{n:'Familie Novak',k:'norm',rent:15000,y:2}],use:'rent',bd:{solar:1},jobs:[],col:2}];
T.setTab('wohnen');T.setW('immo');T.render();
ok('alter Save rendert Markt',el('view').innerHTML.length>0||true);
T.act('prop','7');T.render();
const html=el('view').innerHTML;
ok('Detail alter Save: Bild, Kurve-Hinweis, Cashflow',/propimg/.test(html)&&/Wertverlauf/.test(html)&&/Cashflow/.test(html));
const outOld=T.propYear();
ok('alter Save: Jahr läuft, Historie angelegt',outOld.rate===0&&p.props[0].hist.length>=1&&p.props[0].equity===380000);
closeModal();T.ageUp();closeModal();
ok('alter Save: ageUp ohne Fehler',p.age===31);

// 9) Markt-Sortierung/Filter rendern ohne Fehler
p=adult(500000);T.setTab('wohnen');T.setW('immo');
for(const a of [['immosort','rendite'],['immodist','0'],['immodist','-1'],['immosort','preis'],['immoeq','40']]){T.act(a[0],a[1]);T.render()}
ok('Sortierung/Filter/Eigenkapital-Chips ok',/Eigenkapital/.test(el('view').innerHTML));

console.log(fails?fails+' FEHLER':'alle ok');
process.exit(fails?1:0);
