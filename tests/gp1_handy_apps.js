// Scheibe 1: Heute wichtig -> direkt ans Ziel (Chat/Kalender/Bank/Klick)
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const G=global.window.__gp1;let p=adult(38);
delete p.gp1;ok('Alter Save: p.gp1 additiv',!!G.ensure()&&p.gp1.openY===-99);
p.chats.mama={msgs:[{t:'Hallo?',me:false,a:p.age}],un:2};p.money=-500;
p.partner={name:'Sara',rel:80,mar:true};
let items=G.items();
ok('Chat-Tiefenlink',items.some(x=>x.deep==='chat:mama'));
ok('Bank-Minus-Tiefenlink',items.some(x=>x.deep==='bank:minus'));
ok('Kalender-Geburtstag-Tiefenlink',items.some(x=>x.deep.startsWith('kal:bd:')));
ok('Max 4 Eintraege',items.length<=4);
ok('Karte mit Oeffnen-Knoepfen',G.card().includes('gp1_open')&&G.card().includes('Heute wichtig'));
let r=G.open('chat:mama');ok('Chat oeffnet genau diese Person',r.ok&&T.chatSel==='mama');
r=G.open('bank:minus');ok('Bank oeffnet mit Grund',r.ok&&r.grund==='minus');
ok('Bank-Karte erklaert Grund',T.viewApp('bank').includes('Direkt aus'));
r=G.open('kal:bd:mama');ok('Kalender oeffnet',r.ok&&r.app==='kalender');
ok('Kalender-Karte erklaert',T.viewApp('kalender').includes('Direkt aus'));
p.chats={};p.money=1000;p.terms=[];p.cal=[];T.people().forEach(([id])=>p.grat[id]=p.age);
p.apps=p.apps||{};p.apps.klick=1;p.sm={h:'@kim',fol:5000,follows:10,nposts:3,posts:[],vids:[],deals:[{b:'Firma X',pr:'Produkt',pay:500}],nf:0,priv:{react:{},follow:{},saved:{},posted:{}},spon:[],trust:80};
items=G.items();ok('Klick-Deal-Tiefenlink',items.some(x=>x.deep==='klick:deals'));
r=G.open('klick:deals');ok('Klick Business-Reiter',r.ok&&T.smTab==='biz');
// Kindheit: keine Karte in Kiste/Ranzen (Lebensphasen nicht flatten)
p=adult(5);p.chats.mama={msgs:[],un:3};
ok('Keine Karte in Spielzeugkiste',G.card()==='');
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
