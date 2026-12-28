// Scheibe 3: Jahrestage/Wiedersehen/Reparatur im Kalender, harte Caps
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const G=global.window.__gp3;let p=adult(38);
delete p.gp3;ok('Alter Save: p.gp3 additiv',!!G.ensure());
p.partner={name:'Sara',rel:80,mar:true};p.friend='Jonas';
T.bzRemember('freund','Ihr habt zusammen den Stadtlauf geschafft',2);
p.bz.people.freund.mem.forEach(m=>{if(/Stadtlauf/.test(m.t))m.a=p.age-10});
let ann=G.anniversaries();
ok('Jahrestag 10 Jahre erkannt',ann.some(a=>a.x.id==='freund'&&a.years===10));
ok('Karte im Kalender-Stil',G.card().includes('Jahre: Jonas')||G.card().includes('Jonas'));
let r=G.chat('freund');ok('Jahrestag-Chat geht',r.ok);
ok('Cap: zweiter Jahrestag-Chat blockiert',!G.chat('freund').ok);
// Wiedersehen: Freund lange nicht gesehen
p.bz.people.freund.seen=p.age-8;
let reu=G.reunion();ok('Wiedersehen-Kandidat',!!reu);
p.act=6;r=G.meet(reu.id);ok('Wiedersehen-Treffen geht',r.ok);
ok('Cap: zweites Wiedersehen blockiert',!G.meet(reu.id).ok);
// Reparatur: offene Wunde
T.bzRemember('partner','Du hast den Jahrestag vergessen und gelogen',-3);
p.bz.people.partner.mem.forEach(m=>{if(m.v<=-3){m.open=true;m.forgiven=false}});
let w=G.wound();ok('Offene Wunde erkannt',!!w);
p.act=6;p.money=10000;r=G.repair(w.x.id);
ok('Reparatur-Versuch laeuft (Ergebnis offen)',typeof r.ok==='boolean');
ok('Cap: zweite Reparatur blockiert',!G.repair(w.x.id).ok);
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
