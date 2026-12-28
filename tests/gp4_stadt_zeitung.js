// Scheibe 4: Ursache/Wirkung Schlagzeile, Bezirke sichtbar, Cap 1/Jahr
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const G=global.window.__gp4;let p=adult(38);
delete p.gp4;ok('Alter Save: p.gp4 additiv',!!G.ensure());
ok('Ursache Polizei',/Kriminalitaet|Kriminalität/.test(G.cause({t:'Fahndungsplakat: Kim gesucht',k:'polizei'})));
ok('Ursache Ehrung/Stiftung',/gebaut|gestiftet|geehrt/.test(G.cause({t:'Stiftung Berger hilft der Stadt',k:'ehre'})));
ok('Ursache Klick',/Klick/.test(G.cause({t:'Grosser Klick-Post bewegt die Stadt',k:'leute'})));
T.srHeadline('Stiftung Berger hilft der Stadt','Das Geld kommt an.','ehre');
let card=G.card();
ok('Karte zeigt Schlagzeile+Ursache',card.includes('Stiftung Berger')&&card.includes('Ursache'));
ok('Karte zeigt Wirkung/Bezirk',card.includes('Wirkung')&&card.includes('Ansehen'));
ok('Caps erklaert',card.includes('Caps'));
// Bezirks-Schlagzeile nur bei deutlicher Reaktion, max 1/Jahr
p.age+=1;const S=T.srEnsure();S.head=[];
const d=T.lsDistrict(0);d.stolz=50;d.sicherheit=40;d.wohl=40;
let h=G.year();ok('Stolzes Viertel wird Schlagzeile',!!h&&/stolz/.test(h.t));
ok('Ursache/Wirkung im Text',/Ursache:/.test(h.x)&&/Wirkung:/.test(h.x));
ok('Cap: keine zweite im selben Jahr',G.year()===null);
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
