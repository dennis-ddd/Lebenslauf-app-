// Scheibe 5: Trainingspartner, Publikum, Verletzung -> Klinikum + Sorge-Chat
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const G=global.window.__gp5;let p=adult(30);
delete p.gp5;ok('Alter Save: p.gp5 additiv',!!G.ensure());
p.partner={name:'Sara',rel:80,mar:true};p.friend='Jonas';p.act=6;
let r=G.choose('freund');ok('Trainingspartner waehlbar',r.ok);
const form0=p.sk.form;r=G.train();
ok('Zusammen trainieren geht',r.ok&&p.sk.form>form0);
ok('Cap: zweites Training blockiert',!G.train().ok);
r=G.watch('freund');ok('Publikum einladen geht',r.ok);
let th=G.thank();ok('Publikum dankt mit Chat',!!th&&th.chat===true);
ok('Cap: Publikum nur einmal',G.thank()===null);
// Verletzung -> Klinikum + Sorge-Chat
p.spo={s:'fussball',lvl:1,sk:50,inj:1,fans:100,club:'TSV Test',done:false};
ok('Verletzung erkannt',G.injured());
ok('Training bei Verletzung blockiert',!G.train().ok);
p.act=6;const ge0=p.st.ge;r=G.klinik();
ok('Klinikum geht, Gesundheit steigt',r.ok&&p.st.ge>ge0);
ok('Sorge-Chat angekommen',!!r.sorge);
ok('Cap: zweites Klinikum blockiert',!G.klinik().ok);
ok('Karte zeigt Caps',G.card().includes('Caps'));
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
