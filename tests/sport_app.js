// Prüft Sport-App (v7.20): eigene App mit vorhandenen Aktivitäten
// (Training, Joggen, Fitnessstudio, Verein, Turniere), Sport-Karriere
// nur als Anzeige, Freizeit ohne Sport-Tab.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';htmlDialog=function(h,l,then){global.__dlg=h;if(then)then()};dialog=function(t,x,opts){global.__opts=opts};toast=function(){};'+
 'global.T={applyCfg,newLife,act,viewApp,appVisible,APPS,FOLD,O,bestPost,setSm:t=>smTab=t,get p(){return p}};';eval(src);
T.O.mini='skip';
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};const bad=h=>/undefined|NaN|\[object/.test(h);
function mk(age){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=80000;p.act=6;p.q=[];p.items=['handy','laptop'];
  p.apps=Object.assign({},p.apps,{wege:1,klick:1});return p}

// App registriert, Ordner, Alters-Gate
ok('Sport-App in APPS',T.APPS.some(a=>a[0]==='sport'&&a[1]==='Sport'));
ok('Sport im Freizeit-Ordner',T.FOLD.find(f=>f[0]==='freizeit')[3].includes('sport'));
let p=mk(5);ok('5 Jahre: Sport-App noch nicht sichtbar',!T.appVisible('sport'));
p=mk(20);ok('20 Jahre: Sport-App sichtbar',T.appVisible('sport'));

// Vorhandene Aktivitäten gebündelt
let h=T.viewApp('sport');
ok('Sport-App rendert sauber',!bad(h));
['Fitnessstudio','Studio Basic','Studio Premium','Trainingsschwerpunkt','Verein','Fußballverein','Boxclub','Lauftreff','Turniere','Stadtlauf','Boxabend','Marathon','Training','Joggen','Form von 100','Kampf von 100'].forEach(t=>ok('Sport enthält '+t,h.includes(t)));
ok('Ohne Karriere: Hinweis + Weg zur Karriere-App',h.includes('Sport-Karriere')&&h.includes('data-g="wege"'));

// Freizeit hat keinen Sport-Tab mehr, Rest bleibt
h=T.viewApp('freizeit');
ok('Freizeit ohne Sport-Tab',!h.includes('data-g="sport"')&&h.includes('Aktiv')&&h.includes('Gesundheit'));

// Karriere nur anzeigen
p.spo={s:'fussball',lvl:2,club:'FC Teststadt',sk:70,fans:12000,inj:0,ex:false,done:false};
p.job={id:'sport',t:'Profi (Fußball)',pay:90000,part:false,yrs:2,perf:70};
h=T.viewApp('sport');
ok('Karriere angezeigt',h.includes('Fußball · Profi 2. Liga')&&h.includes('FC Teststadt')&&h.includes('Können')&&h.includes('Fans'));
ok('Karriere nur Anzeige, kein Training-Knopf der Karriere',!h.includes('data-a="sp_train"')&&!h.includes('data-a="sp_game"'));

// Aktionen funktionieren weiter über die Sport-App-Knöpfe
p.act=6;const f0=p.sk.form;T.act('jog');
ok('Joggen wirkt',p.sk.form>=f0);
T.act('club','lauf');ok('Verein beitreten wirkt',p.clubs.includes('lauf'));
T.act('gym','basic');ok('Studio abschließen wirkt',p.gym==='basic'&&p.gymU>0);
T.act('train');ok('Training wirkt',p.gymU===2);


// Klick modern + Privatleben (lokal v7.21, ohne Karriereleiter)
p=mk(24);T.act('smjoin');p.sm.fol=20000;p.sm.likes=5000;p.sm.nposts=3;
p.sm.posts=[{ty:'selfie',cap:'Hallo #selfie',likes:900,nf:50,a:24,viral:false,com:[],id:1}];
T.setSm('profil');h=T.viewApp('klick');
ok('Klick Profil sauber',!bad(h));
ok('Keine Karriereleiter mehr',!h.includes('Jobzweig')&&!h.includes('kl-career'));
ok('Privatleben-Karte',h.includes('Privatleben auf Klick'));
ok('Profil vor Heute',h.indexOf('kl-prof')<h.indexOf('Heute auf Klick'));
ok('Heute auf Klick + beste Wahl',h.includes('Heute auf Klick')&&h.includes('Beste Wahl jetzt')&&!!T.bestPost());
ok('Profil-Zahlen wie Instagram',h.includes('<small>Posts</small>')&&h.includes('<small>Follower</small>')&&h.includes('<small>Gefolgt</small>')&&h.indexOf('<small>Posts</small>')<h.indexOf('<small>Follower</small>'));
ok('Profil-Grid mit eigenem Post',h.includes('kl-grid')&&h.includes('kl-tile')&&h.includes('900'));
T.setSm('feed');h=T.viewApp('klick');
ok('Feed ohne Summen im Kopf',!h.includes('Likes gesamt')&&!h.includes('Dein Feed')&&!h.includes('Bester Post')&&!h.includes('5.000'));
ok('Likes + Kommentare pro Post',h.includes('<b>900 Likes</b>')&&h.includes('kl-actions')&&h.includes('Kommentare'));
ok('Aktions-Icons Herz/Kommentar/Teilen/Speichern',h.includes('data-a="klshare"')&&h.includes('data-a="klsave"')&&h.includes('kl-ic'));
ok('Ohne Folgen: keine Leute-Posts, nur eigene Story + Vorschläge',!h.includes('kl-ppost')&&!h.includes('klreact')&&h.includes('Deine Story')&&h.includes('Deine Leute finden')&&h.includes('data-a="klfollow"'));
T.act('klfollow','freund');h=T.viewApp('klick');
ok('Nach Folgen: Stories + Leute-Posts',h.includes('kl-stories')&&h.includes('kl-ppost')&&h.includes('klreact'));
T.act('klfollow','freund');h=T.viewApp('klick');
ok('Entfolgen entfernt aus Feed',!h.includes('kl-ppost'));
// Connects an vorhandene Systeme: Stadtfest, Zeitung, Sport, Karriere, Casino
p.fest={a:p.age,season:'sommer',weather:'sonne',titel:'Stadtfest',ort:'Altstadt',banner:'Stadtfest auf dem Marktplatz',done:0};
p.news=[{a:p.age,t:'Kim Berger räumt ab',cat:'lokal',x:'Die Stadt staunt.',me:1}];
p.spo={s:'fussball',lvl:2,sk:70,fans:12000,inj:0,ex:false,done:false,club:'FC Teststadt'};
p.job={id:'koch',t:'Koch/Köchin',pay:40000,part:false,yrs:3,perf:60};
p.yr.casino=2500;
h=T.viewApp('klick');
ok('Connect Stadtfest + Zeitung',h.includes('Stadtfest auf dem Marktplatz')&&h.includes('@stadtzeitung')&&h.includes('Kim Berger räumt ab'));
ok('Connect Sport + Story-Bubbles',h.includes('FC Teststadt')&&h.includes('kl-story connect'));
ok('Connect-Karten führen in vorhandene Apps',h.includes('data-g="stadt"')&&h.includes('data-g="news"')&&h.includes('data-g="sport"'));
ok('Posten-Vorschläge freiwillig im Feed',h.includes('Aus deinem Leben')&&h.includes('data-a="klpost"')&&h.includes('verdienen'));
ok('Kleiner Posten-Button in Quell-Apps',T.viewApp('sport').includes('Auf Klick posten')&&T.viewApp('stadt').includes('data-a="klpost"')&&T.viewApp('news').includes('data-a="klpost"'));
delete p.fest;p.news=[];delete p.spo;p.job={id:'koch',t:'Koch/Köchin',pay:40000,part:false,yrs:3,perf:60};
h=T.viewApp('klick');
ok('Karriere + Casino nur als Vorschlag, kein Auto-Post',h.includes('3 Jahre als Koch/Köchin')&&h.includes('Casino-Gewinn (Spielgeld)')&&!h.includes('Großer Abend im Casino'));
ok('Posten-Button in Karriere + Casino',T.viewApp('wege').includes('data-g="job"')&&T.viewApp('casino').includes('data-g="casino"'));
// Freiwillig posten: eigener Post + Geld über vorhandenes Einkommen
const m0=p.money,e0=p.sm.earn,y0=p.yr.social||0,n0=p.sm.posts.length;
T.act('klpost','casino');
ok('Ereignis-Post entsteht erst per Knopf',p.sm.posts.length===n0+1&&p.sm.posts[0].cap.includes('Spielgeld gewonnen'));
ok('Geld über Klick-Einkommen',p.sm.earn>e0&&p.yr.social===y0+(p.sm.earn-e0)&&p.money>=m0+(p.sm.earn-e0));
const m1=p.money;T.act('klpost','casino');
ok('Kein Doppel-Posten / kein Doppel-Geld',p.money===m1&&p.sm.posts.length===n0+1);
h=T.viewApp('klick');
ok('Gepostetes Ereignis nicht mehr vorgeschlagen',!h.includes('data-g="casino"'));
// Ehrlich klein vs. Reichweite: gleiche Formel, mehr Follower = mehr Geld
const payKlein=(()=>{const f=p.sm.fol;p.sm.fol=200;const v=T.viewApp('klick');p.sm.fol=f;return v})();
ok('Vorschlag zeigt Verdienst-Schätzung',/ca\. [\d.]+ € verdienen/.test(h));
T.act('klsave','post:1');ok('Speichern wirkt',!!p.sm.priv.saved['post:1']);
T.act('klsave','post:1');ok('Speichern rückgängig',!p.sm.priv.saved['post:1']);
p.yr.casino=0;p.job=null;
T.act('klfollow','freund');
const rel0=p.rel.freund;T.act('klreact','freund');ok('Reagieren stärkt Beziehung',p.rel.freund===Math.min(100,rel0+2));
T.act('klreact','freund');ok('Reagieren nur einmal pro Jahr',p.rel.freund===Math.min(100,rel0+2));
T.setSm('biz');h=T.viewApp('klick');
ok('Business auf einen Blick',h.includes('Business auf einen Blick')&&!bad(h));

console.log(errs?errs+' Fehler':'sport_app ok');
process.exit(errs?1:0);
