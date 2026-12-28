// Scheibe 6: Berufskarte, Arbeitsplatz-Ziel, Leute-Chat, Befoerderungs-Moment
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const G=global.window.__gp6;let p=adult(38);
delete p.gp6;ok('Alter Save: p.gp6 additiv',!!G.ensure());
p.job={id:'elektro',t:'Elektriker/in',pay:52000,part:false,yrs:5,perf:75,rank:2};
p.rival={n:'Rene',friend:false};p.chats.chef={msgs:[],un:0};p.chats.rival={msgs:[],un:0};
let goal=G.goal();ok('Arbeitsplatz-Ziel aus Rang/Leistung',/Befoerderung|Beförderung/.test(goal));
let card=G.card();
ok('Berufskarte mit Ziel+Leuten',card.includes('Elektriker')&&card.includes('Arbeitsplatz-Ziel'));
ok('Kein Leistungslohn ausdruecklich',card.includes('nicht um Leistungslohn')||card.includes('kein Leistungslohn')||card.includes('Gehalt bleibt'));
const pay0=p.job.pay;
let r=G.chat('kollege');ok('Kollegen-Chat geht',r.ok);
ok('Cap: Kollegen-Chat 1x/Jahr',!G.chat('kollege').ok);
r=G.chat('rivale');ok('Rivale-Chat geht',r.ok);
ok('Gehalt unveraendert (kein Leistungslohn)',p.job.pay===pay0);
// Befoerderung -> Moment in Warteschlange, max 1 Szene/Jahr
G.checkPromo();p.job.rank=3;
let pr=G.checkPromo();ok('Befoerderung erkannt, Szene eingereiht',!!pr&&pr.scene===true&&p.q.some(q=>q.id==='gp6_promo'));
const ev=T.QEV.gp6_promo({rank:3});
ok('Moment mit 3 Wahlen',!!ev&&ev.o.length===3);
p.age+=1;p.mom=p.mom||{};p.mom.lastY=p.age;p.job.rank=4;
pr=G.checkPromo();ok('Moment respektiert 1 Szene/Jahr',!!pr&&pr.scene===false);
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
