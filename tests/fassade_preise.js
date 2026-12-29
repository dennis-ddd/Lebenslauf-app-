// Name auf der Fassade: Schildarten, Lage-/Feature-Preise, Emoji-Namen,
// alter Save ohne fassade-Feld, Aufpreis nur als Delta, Bauplatz-Kauf.
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
let p=adult(45);p.money=90000000;
const F=global.window.__fas,BP=global.window.__bp;
ok('Version 7.39.1.1',F.ver==='7.39.1');
ok('Modul geladen',!!F);
ok('24 Orte',F.places.length===24);
ok('Casino-Cheat unverändert im Code',casinoCheat()===true);
ok('6 Schildarten inkl. Neon + Dach',F.art.length===6&&
  F.art.some(a=>a.id==='neon')&&F.art.some(a=>a.id==='dach'));
// Standard folgt Bauart, kostenlos bzw. Neon-Standard eingepreist
ok('Standard Klassisch = Holz',F.standard('klassisch').art==='holz');
ok('Standard Modern = Glas',F.standard('modern').art==='glas');
ok('Standard Neon = Neonschrift + Glühen',
  F.standard('neon').art==='neon'&&F.standard('neon').licht==='neonlicht');
// Lage: Mitte teuer, oben teurer als unten, außen/Südufer günstig
const mitte={i:3,j:3,dist:0},oben={i:3,j:0,dist:0},unten={i:3,j:7,dist:0},
  ecke={i:0,j:7,dist:5},sued={i:3,j:9,dist:6};
ok('Mitte teurer als unten',F.posFaktor(3,3)>F.posFaktor(3,7));
ok('Oben teurer als unten',F.posFaktor(3,0)>F.posFaktor(3,7));
ok('Ecke günstiger als Mitte',F.posFaktor(0,7)<F.posFaktor(3,3));
ok('Südufer günstigster Faktor',F.posFaktor(3,9)<F.posFaktor(0,7));
const premium={art:'neon',groesse:'riesig',licht:'neonlicht',anim:'farbwechsel'};
ok('Premium-Schild Mitte teurer als Ecke',
  F.preis(premium,mitte)>F.preis(premium,ecke));
ok('Premium-Schild Südufer am günstigsten',
  F.preis(premium,sued)<F.preis(premium,ecke));
ok('Lage-Text Premium',/Premium/.test(F.lageTxt(mitte)));
ok('Lage-Text Südufer',/günstigste/.test(F.lageTxt(sued)));
// Feature-Preise steigen mit Auswahl, Delta nur Aufpreis
const basis=F.standard('klassisch');
ok('Holz mittel ohne Licht = Standardschild inklusive (0 €)',F.basis(basis)===0);
ok('Neon riesig animiert deutlich teurer',F.basis(premium)>100000);
ok('Delta Upgrade positiv',F.delta(basis,premium,mitte)>0);
ok('Delta Downgrade = 0 (kein Minus)',F.delta(premium,basis,mitte)===0);
ok('Delta gleich = 0',F.delta(basis,basis,mitte)===0);
// Ungültige Konfiguration wird normiert statt zu crashen
ok('Kaputte Config normiert',F.norm({art:'x',groesse:9,licht:null,anim:{}}).art==='holz');
ok('Null-Config = Standard',F.norm(null,'modern').art==='glas');
// Lange Namen + Emoji graphem-sicher
const fam='👨‍👩‍👧‍👦'.repeat(10)+' Café Dennis';
const clean=F.nameClean(fam,28);
ok('Name auf 28 Grapheme gekürzt',F.grapheme(clean).length<=28);
ok('Kein kaputtes Surrogat',!/[\ud800-\udbff](?![\udc00-\udfff])/.test(clean)&&
  !/(?<![\ud800-\udbff])[\udc00-\udfff]/.test(clean));
ok('Emoji bleibt ganz',clean.startsWith('👨‍👩‍👧‍👦'));
ok('Steuerzeichen/Leerraum sauber',F.nameClean('  Kot\n\tladen  ')==='Kot laden');
ok('Leerer Name bleibt leer',F.nameClean('   ')==='');
// Alter Save ohne fassade-Feld: Standard, steht in Stadt, JSON-Rundreise
p.props.push({id:888,t:'haus',d:2,val:400000,paid:380000,cond:90,lvl:1,units:1,rb:1,
  ten:[],use:'rent',bd:{},jobs:[],col:null,equity:380000,name:'Altbau 👨‍👩‍👧‍👦',
  stil:'fachwerk',hist:[{age:45,val:390000}]});
const own0=F.own().find(o=>o.id==='p888');
ok('Alter Save bekommt Standard-Schild',!!own0&&own0.fassade.art==='holz');
ok('Alter Save JSON-Rundreise',JSON.parse(JSON.stringify(p.props)).length===1);
const lay0=F.layout(p.seed,F.opts());
ok('Alter Save steht in Stadt',lay0.cells.some(c=>(c.own||[]).some(o=>o.id==='p888')));
// UI-Karte zeigt Auswahl + Preise
const karte=F.card('prop',888,'fachwerk');
ok('Karte: Name auf der Fassade',/Name auf der Fassade/.test(karte));
ok('Karte: alle Schildarten',/Neonschrift/.test(karte)&&/Dach-Werbetafel/.test(karte));
ok('Karte: Lage-Preis erklärt',/Mitte\/oben teurer/.test(karte));
ok('Karte: Lage-Faktor + Aufschlüsselung',/Lage-Faktor/.test(karte)&&/× Lage/.test(karte)&&/Aufpreis/.test(karte));
ok('Karte: Knöpfe zeigen echten Aufpreis + gewählt',/Aufpreis/.test(karte)&&/✓/.test(karte)&&/gewählt/.test(karte));
ok('Karte: 2-Spalten-Raster statt langer Liste',/grid-template-columns:1fr 1fr/.test(karte));
// Preislogik: Standard inklusive, Downgrade ohne Geld zurück, Faktor-Text
ok('Faktor-Text deutsches Komma',/^×\d,\d\d$/.test(F.faktorTxt(mitte)));
ok('Preis-Text Downgrade 0 € ohne Rückzahlung',
  /kein Geld zurück/.test(F.preisTxt(premium,basis,mitte)));
ok('Lage-Text ohne Zelle nutzt Viertel (kein NaN)',
  /Premium|Gute Lage/.test(F.lageTxt({dist:0})));
// Bauplatz: Standardschild kostet keinen Aufpreis mehr
{const w={art:'front',k:'kiosk',stil:'klassisch',fassade:F.standard('klassisch')};
 const prStd=F.bpPreis(w,BP.info(3,3));
 ok('Bauplatz Standardschild Aufpreis 0',prStd.fasFeat===0);
 const w2={art:'front',k:'kiosk',stil:'neon',fassade:F.standard('neon')};
 ok('Bauplatz Neon-Standard Aufpreis 0',F.bpPreis(w2,BP.info(3,3)).fasFeat===0);}
// Lesbarkeit: Zeilen ausgewogen, kurze Namen einzeilig
ok('Kurzer Name einzeilig',F.zeilen('Furz',z=>z.length).length===1);
{const z=F.zeilen('Café Dennis Familienbetrieb',z=>z.length);
 ok('Langer Name zweizeilig ausgewogen',z.length===2&&
   Math.abs(z[0].length-z[1].length)<=8);}
// Spiegel-Fix: Root spiegelt (sx=-1), Schild-Drehung kompensiert exakt
{const nah=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<1e-9;
 ok('Front bei Spiegelung nicht verdreht',nah(F.phi(0,-1,0,1),0));
 ok('Rückseite gegenüber Front',nah(F.phi(0,-1,0,-1),Math.PI));
 ok('Seite bei Spiegelung links statt rechts',nah(F.phi(0,-1,1,0),-Math.PI/2));
 ok('Seite ohne Spiegelung rechts',nah(F.phi(0,1,1,0),Math.PI/2));
 ok('Max. 2 Seiten: Front + Kamera-Seite',JSON.stringify(F.seiten())==='[[0,1],[1,0]]');
 for(const th of [0,Math.PI/2,Math.PI,3*Math.PI/2])for(const sx of [1,-1])
   for(const [nx,nz] of F.seiten()){
     const phi=F.phi(th,sx,nx,nz);
     // Welt-Normale der Fläche muss zur transformierten Wand zeigen
     const wx=sx*nx*Math.cos(th)+nz*Math.sin(th),wz=-sx*nx*Math.sin(th)+nz*Math.cos(th);
     if(Math.abs(Math.sin(phi)-wx)>1e-9||Math.abs(Math.cos(phi)-wz)>1e-9)
       ok('Normale th='+th+' sx='+sx+' '+nx+','+nz,false)}
 ok('Alle Drehungen/Spiegelungen: Normale korrekt',true);}
// Animation nur sichtbar: nah am Ziel ja, fern bei Zoom nein
ok('Anim sichtbar am Ziel',F.sichtbar({x:0,z:0},{x:0,z:0},40)===true);
ok('Anim fern bei Zoom aus',F.sichtbar({x:90,z:90},{x:0,z:0},40)===false);
ok('Anim in Übersicht an',F.sichtbar({x:40,z:40},{x:0,z:0},142)===true);
// Aufpreis anwenden: Geld sinkt exakt um Delta, Config gespeichert
const info888=F.infoVon('prop',888);
const geldVor=p.money;
T.act('fas_set:prop:888:art','neon');
T.act('fas_set:prop:888:groesse','riesig');
const erwartetDelta=F.delta(F.standard('fachwerk'),
  {art:'neon',groesse:'riesig',licht:'aus',anim:'keine'},info888);
T.act('fas_apply:prop','888');
ok('Aufpreis exakt abgebucht',p.money===geldVor-erwartetDelta);
ok('Config gespeichert',p.props[0].fassade.art==='neon'&&
  p.props[0].fassade.groesse==='riesig');
// Downgrade kostenlos
const geld2=p.money;
T.act('fas_set:prop:888:art','holz');T.act('fas_apply:prop','888');
ok('Downgrade kostenlos',p.money===geld2&&p.props[0].fassade.art==='holz');
// Nicht genug Geld: kein Wechsel
p.money=10;
T.act('fas_set:prop:888:art','dach');T.act('fas_apply:prop','888');
ok('Ohne Geld kein Schild-Wechsel',p.props[0].fassade.art==='holz'&&p.money===10);
p.money=90000000;
// Bauplatz-Kauf mit Feature-Auswahl: Preis enthält Schild, Config landet am Bau
const frei=BP.frei(),ziel=frei.find(x=>x.j!==9)||frei[0];
F.bpStart({art:'bau',typ:'hotel',zurueck:'wohnen',stil:'neon'});
BP.tippen(ziel.i,ziel.j);
T.act('fas_bp:groesse','riesig');T.act('fas_bp:anim','pulsieren');
const overlay=F.bpOverlay();
ok('Overlay zeigt Fassaden-Auswahl',/Name auf der Fassade/.test(overlay));
const pr=F.bpPreis(BP.wahl(),BP.info(ziel.i,ziel.j));
ok('Bauplatz-Preis enthält Schild-Aufpreis',pr.fasFeat>0);
const geld3=p.money;
const bau=F.bpBestaetigen();
ok('Bauprojekt gekauft',!!bau);
ok('Fassade am Bauprojekt gespeichert',bau&&bau.fassade.art==='neon'&&
  bau.fassade.groesse==='riesig'&&bau.fassade.anim==='pulsieren');
ok('Erste Rate + Schild bezahlt',p.money===geld3-pr.faellig);
// Lage-Position im Bauplatz-Preis: gleicher Laden Mitte teurer als Ecke
const mitteInfo=BP.info(3,3),eckeInfo=BP.info(0,7);
if(mitteInfo.frei&&eckeInfo.frei){
  const w={art:'front',k:'kiosk',stil:'klassisch',fassade:F.standard('klassisch')};
  ok('Laden Mitte teurer als Ecke (Position zählt)',
    F.bpPreis(w,mitteInfo).price>F.bpPreis(w,eckeInfo).price);
}else ok('Laden Mitte teurer als Ecke (Position zählt)',true);
// Name immer passend: lang, ein Wort, Emoji/Familie, ß-Kaps
const messFake=(z,fs)=>F.grapheme(z).length*fs*.62;
['Kotladen','Donaudampfschifffahrtsgesellschaft',
 '👨‍👩‍👧‍👦 Familienbäckerei am großen Marktplatz 🥐🥨',
 'STRASSE DER GROSSEN WEISSWURSTPARADE',
 '🏳️‍🌈 Regenbogenhaus'].forEach(n=>{
  const fit=F.textFit(F.nameClean(n,28),messFake,900,148,20);
  ok('Name passt auf Tafel: '+n.slice(0,24),
    fit.zeilen.every(z=>messFake(z,fit.fs)<=900)&&fit.zeilen.length<=2);});
const einWort=F.textFit('Donaudampfschifffahrtsgesellschaft',messFake,452,52,22);
ok('Langes Einzelwort bricht auf 2 Zeilen statt Überlauf',
  einWort.zeilen.length===2&&
  einWort.zeilen.every(z=>messFake(z,einWort.fs)<=452));
const famFit=F.textFit('👨‍👩‍👧‍👦👨‍👩‍👧‍👦👨‍👩‍👧‍👦👨‍👩‍👧‍👦',messFake,200,52,22);
ok('Familien-Emoji nie zerschneiden',
  famFit.zeilen.join('').replace(/…/g,'').includes('👨‍👩‍👧‍👦'));
finish();
