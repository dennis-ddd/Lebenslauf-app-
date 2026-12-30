// Individualität: Bauart, Namen, Südufer, Ansehen, Install
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
let p=adult(45);p.money=80000000;
ok('Version 7.40.1.1',global.window.__indiv.ver==='7.40.1');
ok('Modul geladen',!!global.window.__indiv);
ok('6 Bauarten',global.window.__indiv.stile.length===6);
ok('5 Bauplätze',global.window.__indiv.plaetze.length===5);
ok('Bezirk hinterm Fluss',global.window.__indiv.dist.length===7&&/Fluss/.test(global.window.__indiv.dist[6][0]));
const L=global.window.__indiv.listings();
ok('Neue Immobilienarten auf Markt',L.some(x=>['reihenhaus','tinyhaus','loft','cafehaus','halle','bauernhof'].includes(x.t)));
ok('Südufer-Grundstücke auf Markt',L.filter(x=>x.t==='flaeche'&&x.d===6).length>=2);
ok('Südufer günstig',global.window.__indiv.dist[6][1]<global.window.__indiv.dist[0][1]);
// Laden benennen
p.biz.co={name:'Test GmbH',a:30};p.biz.fronts=['kiosk'];p.biz.frontNames={kiosk:'Dennis Kiosk Ecke'};
ok('Ladenname',global.window.__indiv.frontName('kiosk')==='Dennis Kiosk Ecke');
ok('Ladenname in ownList',global.window.__indiv.own().some(o=>o.n==='Dennis Kiosk Ecke'));
// Immobilie benennen + Stil + Südufer
p.props.push({id:999,t:'cafehaus',d:6,val:600000,paid:500000,cond:90,lvl:1,units:2,rb:1,ten:[],use:'rent',bd:{},jobs:[],col:null,equity:500000,name:'Café Dennis',stil:'neon',platz:'sued',hist:[{age:45,val:550000}]});
ok('Immobilienname',global.window.__indiv.propName(p.props[0])==='Café Dennis');
const own=global.window.__indiv.own().find(o=>o.id==='p999');
ok('Stil in ownList',own&&own.stil==='neon'&&own.dist===6);
// Layout Südufer-Zelle
const lay=global.window.__indiv.layout(p.seed,global.window.__indiv.opts());
const sued=lay.cells.find(c=>(c.own||[]).some(o=>o.id==='p999'));
ok('Südufer-Zelle hinterm Fluss',!!sued&&sued.cz>lay.ext/2+40);
// Bauprojekt mit Stil/Platz
const B=global.window.__bau;const pr=B.start('hotel',6);
ok('Bauprojekt hinterm Fluss',!!pr&&pr.d===6);
pr.name='Hotel Dennis';pr.stil='fachwerk';
ok('Bauprojekt-Name in ownList',global.window.__indiv.own().some(o=>/Hotel Dennis/.test(o.n)));
ok('24 Orte',global.window.__indiv.places.length===24);
casinoCheat();
finish();
