// Bauplatz auf der Karte tippen: freie/belegte Zellen, Lagepreis,
// Bestätigung, Abbrechen, alter Save, Name/Stil an exakter Zelle.
const {T,ok,finish,adult,casinoCheat,els}=require('./lib/gp_harness');
let p=adult(45);p.money=90000000;
const BP=global.window.__bp;
ok('Version 7.39.1.1',BP.ver==='7.39.1');
ok('Modul geladen',!!BP);
ok('24 Orte',BP.places.length===24);
ok('Casino-Cheat unverändert im Code',casinoCheat()===true);
// Freie Zellen inkl. Südufer
const frei=BP.frei();
ok('Viele freie Zellen',frei.length>=15);
ok('Südufer-Zellen frei',frei.some(x=>x.j===9&&x.dist===6));
// Belegte/ungültige Zellen ablehnen
const lay0=BP.layout(p.seed,BP.opts());
const ort=lay0.cells.find(c=>c.place);
ok('Ort-Zelle nicht frei',!!ort&&!BP.info(ort.i,ort.j).frei&&/steht schon/.test(BP.info(ort.i,ort.j).grund));
const park=lay0.cells.find(c=>c.zone==='G'&&!c.place);
if(park)ok('Park nicht frei',!BP.info(park.i,park.j).frei);
const plot=lay0.cells.find(c=>c.sd==='plot');
if(plot)ok('Kauf-Grundstück reserviert',!BP.info(plot.i,plot.j).frei&&/Reserviert/.test(BP.info(plot.i,plot.j).grund));
ok('Straße abgelehnt',/Straße/.test(BP.punktZuZelle(7,0).fehler||''));
ok('Fluss abgelehnt',/Fluss/.test(BP.punktZuZelle(0,60).fehler||''));
ok('Außerhalb abgelehnt',!!BP.punktZuZelle(-200,0).fehler);
// Welt<->Stadt-Koordinaten (Seed-Drehung/Spiegelung) exakt umkehrbar
{const L=lay0,w=L.W(21,-35),back=BP.weltZuLokal(w[0],w[1],L);
 ok('Koordinaten-Rundreise',Math.abs(back[0]-21)<1e-9&&Math.abs(back[1]+35)<1e-9)}
// Lagepreis folgt Viertel: Laden + Bauprojekt Zentrum teuer, Südufer billig
const suedInfo=BP.info(3,9);
const zentrum=frei.find(x=>x.dist===0)||frei[0];
const frontW={art:'front',k:'kiosk'};
ok('Laden Südufer billiger als Zentrum',
  BP.preis(frontW,suedInfo).price<BP.preis(frontW,zentrum).price);
const bauW={art:'bau',typ:'hotel'};
ok('Hotel Südufer billiger als Zentrum',
  BP.preis(bauW,suedInfo).price<BP.preis(bauW,zentrum).price);
// Alter Save ohne zelle-Feld: lädt/platziert wie bisher (automatisch)
p.props.push({id:777,t:'haus',d:2,val:400000,paid:380000,cond:90,lvl:1,units:1,rb:1,
  ten:[],use:'rent',bd:{},jobs:[],col:null,equity:380000,hist:[{age:45,val:390000}]});
const altLay=BP.layout(p.seed,BP.opts());
ok('Alter Save ohne Platz-Feld steht in Stadt',
  altLay.cells.some(c=>(c.own||[]).some(o=>o.id==='p777')));
ok('Alter Save JSON-Rundreise',JSON.parse(JSON.stringify(p.props)).length===1);
// Abbrechen mitten im Fluss: nichts gekauft, Geld unverändert
const listings=global.window.__indiv.listings();
const angebot=listings[0];
const geldVor=p.money,propsVor=p.props.length;
BP.start({art:'prop',id:angebot.id,t:angebot.t,d0:angebot.d,price0:angebot.price,
  val0:angebot.val,cond:angebot.cond,occ:angebot.occ,zurueck:'wohnen'});
const ziel=frei.find(x=>x.j!==9&&x.dist!==angebot.d)||frei[0];
ok('Tippen wählt nur, kauft nicht',BP.tippen(ziel.i,ziel.j).frei&&p.props.length===propsVor&&p.money===geldVor);
ok('Overlay zeigt Bestätigung mit Preis',/Hier\?/.test(BP.overlay())&&/Preis nach Lage/.test(BP.overlay()));
BP.abbrechen(null,'test');
ok('Abbrechen: kein Kauf',p.props.length===propsVor&&p.money===geldVor&&!BP.wahl());
// Ungültiger Tipp während Wahl: Auswahl bleibt leer, Grund verständlich
BP.start({art:'front',k:'kiosk',zurueck:'geschaefte'});
p.biz.co={name:'Test GmbH',a:30};
const falsch=BP.tippen(ort.i,ort.j);
ok('Belegte Zelle beim Tippen abgelehnt',!falsch.frei&&!BP.wahl().zelle);
BP.abbrechen(null,'test');
// Immobilien-Kauf exakt: Name (sehr lang -> 28), Stil, Zelle, Preis nach Viertel
BP.start({art:'prop',id:angebot.id,t:angebot.t,d0:angebot.d,price0:angebot.price,
  val0:angebot.val,cond:angebot.cond,occ:angebot.occ,zurueck:'wohnen',stil:'neon'});
BP.tippen(ziel.i,ziel.j);
const erwartet=global.window.__fas.bpPreis(BP.wahl(),BP.info(ziel.i,ziel.j));
document.getElementById('bpName').value='Café Dennis am allerbesten Platz der ganzen Stadt!!';
const np=global.window.__fas.bpBestaetigen();
ok('Immobilie gekauft',!!np&&p.props.includes(np));
ok('Exakte Zelle gespeichert',np&&np.zelle===ziel.key&&np.platz==='karte');
ok('Bezirk folgt Zelle',np&&np.d===ziel.dist);
ok('Preis folgt Viertel',np&&np.paid===erwartet.price);
ok('Langer Name auf 28 gekürzt',np&&np.name.length===28);
ok('Stil gespeichert',np&&np.stil==='neon');
const lay1=BP.layout(p.seed,BP.opts());
const zelle1=lay1.cells.find(c=>(c.own||[]).some(o=>o.id==='p'+np.id));
ok('Gebäude steht exakt auf angetippter Zelle',!!zelle1&&zelle1.i===ziel.i&&zelle1.j===ziel.j);
ok('Name in ownList (Schild)',BP.own().some(o=>o.id==='p'+np.id&&o.n===np.name&&o.zelle===ziel.key));
{const e=zelle1.own.find(o=>o.id==='p'+np.id);
 ok('Bauart-Farbe am Lot',zelle1.lots[e.li].col===0x3B3550)}
// Doppelte Belegung derselben Zelle verhindern
BP.start({art:'front',k:'kiosk',zurueck:'geschaefte'});
const doppelt=BP.tippen(ziel.i,ziel.j);
ok('Doppelte Zelle abgelehnt',!doppelt.frei&&!BP.wahl().zelle);
BP.wahl().zelle=ziel.key; // manipulierter Zustand: Bestätigung muss trotzdem stoppen
const frontsVor=p.biz.fronts.length;
ok('Bestätigung stoppt Doppelbelegung',BP.bestaetigen()===null&&p.biz.fronts.length===frontsVor);
BP.abbrechen(null,'test');
// Laden-Kauf am Südufer exakt + Lagepreis
BP.start({art:'front',k:'kiosk',zurueck:'geschaefte',stil:'ziegel'});
BP.tippen(3,9);
document.getElementById('bpName').value='Kiosk Südufer';
const frontPreis=global.window.__fas.bpPreis(BP.wahl(),suedInfo).price,geld2=p.money;
ok('Laden gekauft',global.window.__fas.bpBestaetigen()==='kiosk'&&p.biz.fronts.includes('kiosk'));
ok('Laden-Zelle + Name + Stil',p.biz.frontZellen.kiosk==='3,9'&&
  p.biz.frontNames.kiosk==='Kiosk Südufer'&&p.biz.frontStile.kiosk==='ziegel');
ok('Laden Lagepreis abgebucht',geld2-p.money===frontPreis);
const lay2=BP.layout(p.seed,BP.opts());
const suedZelle=lay2.cells.find(c=>(c.own||[]).some(o=>o.id==='f_kiosk'));
ok('Laden steht am Südufer',!!suedZelle&&suedZelle.j===9&&suedZelle.cz>lay2.ext/2+40);
// Bauprojekt per Karte: Preis nach Viertel, exakte Zelle
const bauZiel=BP.frei().find(x=>x.j!==9&&x.dist===3)||BP.frei()[0];
BP.start({art:'bau',typ:'hotel',zurueck:'wohnen',stil:'modern'});
BP.tippen(bauZiel.i,bauZiel.j);
document.getElementById('bpName').value='Hotel Dennis';
const bau=BP.bestaetigen();
ok('Bauprojekt gestartet',!!bau&&bau.zelle===bauZiel.key&&bau.d===bauZiel.dist);
ok('Bauprojekt Name/Stil',bau&&bau.name==='Hotel Dennis'&&bau.stil==='modern');
const lay3=BP.layout(p.seed,BP.opts());
ok('Bauprojekt exakt auf Zelle',lay3.cells.some(c=>c.i===bauZiel.i&&c.j===bauZiel.j&&
  (c.own||[]).some(o=>o.id===bau.id)));
// Bestehendes Gebäude (alter Save) auf Karte umsetzen
BP.start({art:'moveProp',id:777,ownId:'p777',name:'',stil:'gruen',zurueck:'wohnen'});
BP.tippen(5,9);
document.getElementById('bpName').value='Haus am Fluss';
const moved=BP.bestaetigen();
ok('Umzug ans Südufer',!!moved&&moved.zelle==='5,9'&&moved.d===6&&moved.name==='Haus am Fluss');
// Keine zwei eigenen Gebäude auf derselben Zelle im Layout
const lay4=BP.layout(p.seed,BP.opts());
const zellen=lay4.cells.filter(c=>(c.own||[]).length).map(c=>c.i+','+c.j);
ok('Keine doppelte Zelle im Layout',new Set(zellen).size===zellen.length);
finish();
