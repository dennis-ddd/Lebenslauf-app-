// Punkte 6 (Ausstieg als Geschichte), 5 (Stadt kippt), 4 (Leute altern)
const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
const X=global.window.__p654;
ok('Modul geladen',!!X);
// --- 6: Ausstieg als Geschichte ---
let p=adult(40);p.money=5000000;
p.crime={in:true,rep:90,crew:2,loyal:70,debt:20000,terr:[4],rival:20,prep:0,coup:null,lawyer:0,clean:false,past:false,coups:10,caught:0,stage:3,quiet:0,warnY:-1,exitY:-1};
p.gang={n:'Testbande',rank:2,rep:90};p.partner={name:'Mara',rel:70,mar:true};p.wanted=2;
// dialog im Harness wählt erste Option: Familie -> Schulden zahlen -> letzter Job -> Abschied
X.exitStart();
ok('Ausstieg abgeschlossen (clean)',p.crime.clean===true&&p.crime.in===false);
ok('Schulden geklärt',p.crime.debt===0);
ok('Bande verlassen',!p.gang);
ok('Gebiete abgegeben',p.crime.terr.length===0);
ok('Grund Familie gespeichert',X.ensure().exit.reason==='familie');
ok('Chat an Partnerin',!!(p.chats.partner&&p.chats.partner.msgs.length));
console.log('Ausstieg: clean',p.crime.clean,'Grund',X.ensure().exit.reason,'letzter Job',X.ensure().exit.lastJob);
// --- 5: Stadt kippt sichtbar ---
p=adult(45);p.money=50000000;
global.window.__bau.start('hotel',1); // Seeviertel Premium
global.window.__bau.start('mfh_bau',1);
p.props=p.props||[];p.props.push({id:'t1',t:'mfh',d:1,val:2000000,cond:90,paid:1800000,units:8,use:'rent',ten:[],bd:{},jobs:[],lvl:1,rb:1,hist:[]});
const scoreSee=X.distScore(1);
p.crime={in:true,rep:90,crew:2,loyal:70,debt:0,terr:[3],rival:20,prep:0,coup:null,lawyer:0,clean:false,past:false,coups:10,caught:0,stage:3,quiet:0,warnY:-1,exitY:-1};
const scoreSued=X.distScore(3);
ok('Bauprojekte heben Viertel (Score > 0)',scoreSee>0);
ok('Krimi-Gebiet drückt Viertel (Score < 0)',scoreSued<0);
console.log('Score Seeviertel',scoreSee.toFixed(2),'Südstadt',scoreSued.toFixed(2));
for(let i=0;i<6;i++){p.age++;global.window.__bau.year();X.distYear()}
const dwSee=p.cityS.dw[1],dwSued=p.cityS.dw[3];
console.log('dw Seeviertel',dwSee,'Südstadt',dwSued,'Bevölkerung See',X.ensure().dist.pop[1],'Süd',X.ensure().dist.pop[3]);
ok('Seeviertel kippt nach oben',dwSee>=.5);
ok('Südstadt kippt nach unten',dwSued<=-.5);
ok('Zeitung meldet Kipppunkt',p.news.some(n=>/kippt/.test(n.t)));
ok('Bevölkerung folgt',X.ensure().dist.pop[1]>100&&X.ensure().dist.pop[3]<100);
ok('Viertel-Karte rendert',/Viertel kippen/.test(X.distCard()));
// --- 4: Leute altern mit dir ---
p=adult(58);p.money=1000000;
p.fk=[{id:'f1',n:'Mara',g:'w',d:2,tr:'treu',from:'Arbeit',since:30,cl:70,met:p.age,st:{mar:1,kids:1,far:0},mem:[]}];
let sickOrMoved=false;
for(let i=0;i<15;i++){p.age++;X.peopleYear();
  if(p.fk[0]&&(p.fk[0].st.sick||p.fk[0].st.far))sickOrMoved=true}
ok('Freundin wird krank oder zieht weg (15 Jahre)',sickOrMoved);
ok('Leute-Karte rendert',/Leute altern/.test(X.peopleCard()));
// neue Leute wenn Kreis leer
p.fk=[];p.fkNew=null;X.ensure().people.newY=-1;let neu=false;
for(let i=0;i<10&&!neu;i++){p.age++;X.peopleYear();if(p.fkNew)neu=true;p.fkNew=null;X.ensure().people.newY=-1}
ok('Neue Leute kommen dazu',neu);
ok('24 Orte erhalten',T.PLACES.length===24);
ok('Casino-Cheat unveraendert',casinoCheat());
finish();
