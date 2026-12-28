// Großprojekte: mehrere Bauprojekte, Stufen, Zeitung, Lagepreise
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const B=global.window.__bau;let p=adult(45);p.money=50000000;
ok('Modul geladen',!!B);
const hotel=B.typen.find(x=>x.id==='hotel');
ok('Lage: Randbezirk billiger als Zentrum',B.kosten(hotel,3)<B.kosten(hotel,0));
ok('Lage: Premium teuerster',B.kosten(hotel,1)>B.kosten(hotel,0));
console.log('Hotel Südstadt',B.kosten(hotel,3),'Altstadt',B.kosten(hotel,0),'Seeviertel',B.kosten(hotel,1));
const a=B.start('hotel',1),b=B.start('mfh_bau',3);
ok('Mehrere Projekte gleichzeitig',!!a&&!!b&&B.ensure().bau.length===2);
ok('Zeitung Baubeginn',p.news.some(n=>/Baubeginn/.test(n.t)));
for(let i=0;i<3;i++){p.age++;B.year()}
ok('Projekte fertig nach Stufen',a.fertig&&b.fertig);
ok('Zeitung Eröffnung',p.news.some(n=>/Eröffnung/.test(n.t)));
ok('Zeitung Baufortschritt',p.news.some(n=>/Baufortschritt/.test(n.t)));
const before=p.money;p.age++;B.year();
ok('Fertige Projekte bringen Einnahmen',p.money>before);
ok('Projekte in p.leg (Kinder erben)',Array.isArray(p.leg.bau)&&p.leg.bau.length===2);
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
