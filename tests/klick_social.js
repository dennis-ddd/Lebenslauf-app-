// Prüft Klick Social (70_klick_social.js): Feed-Modi Für dich/Gefolgt/Reels,
// tippbare Stories + eigene Story, Herz/Kommentar/Teilen pro Post (kein
// Gesamt-Like), Freunde/Familie und Creator nur wenn gefolgt, Profil-
// Highlights/Bio/Pin, App-Navigation, freiwillig posten, alter/kaputter
// Save, Alters-/Knast-Gate, lange Emoji-Namen, Cheat + 24 Orte unberührt.
// Läuft vor UND nach dem Einhängen in build.py: Ist das Modul noch nicht
// im gebauten index.html, wird es hier in denselben Scope injiziert.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=f=>{try{f()}catch(e){}return 0};global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],scrollTop:0,addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(c,f){f?this.s.add(c):this.s.delete(c)}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null,style:{},classList:{add(){},remove(){}}}),querySelector:()=>null,querySelectorAll:()=>[],body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};global.navigator={};
const fs=require('fs'),path=require('path');
let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
const modulPfad=path.join(__dirname,'..','src','js','70_klick_social.js');
const modulSrc=fs.readFileSync(modulPfad,'utf8');
const cssDatei=fs.readdirSync(path.join(__dirname,'..','src','css')).find(f=>f.endsWith('_klick_social.css'));
const cssSrc=cssDatei?fs.readFileSync(path.join(__dirname,'..','src','css',cssDatei),'utf8'):'';
src=src.replace(/^\{/,'').replace(/\}\s*$/,'');
if(!src.includes('function klsEnsure'))src+='\n'+modulSrc+'\n';
src+=';htmlDialog=function(h,l,then){global.__dlg=h;global.__dlgLabel=l;global.__dlgThen=then};'+
 'dialog=function(t,x,opts){global.__dlgTitel=t;global.__opts=opts};toast=function(t){global.__toast=t};'+
 'global.T={applyCfg,newLife,act,viewApp,O,PLACES,klPeople,klHandle,klInitials,k2Koops,'+
 'setSm:t=>smTab=t,get smTab(){return smTab},get p(){return p}};';
eval(src);
T.O.mini='skip';
const K=global.window.__kls;
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const bad=h=>/undefined|NaN|\[object/.test(h);
function mk(age,fol){T.newLife('Kim','Berger','w',age,false);
  T.applyCfg({act:6,clock:false,ev:'aus',big:false,wealth:'normal'});
  const p=T.p;p.money=50000;p.apps=Object.assign({},p.apps,{klick:1,zeitung:1});
  p.act=6;p.q=[];p.items=['handy','laptop'];
  if(age>=13){T.act('smjoin');if(p.sm)p.sm.fol=fol}
  return p}

ok('Modul geladen (window.__kls)',!!K&&typeof K.ensure==='function');
ok('CSS-Datei vorhanden + Edge-Case-Regeln',!!cssDatei&&/min-height:44px/.test(cssSrc)&&
  /overflow-wrap:anywhere/.test(cssSrc)&&/prefers-reduced-motion/.test(cssSrc)&&/margin-inline/.test(cssSrc));
ok('Kein Gesamt-Like im Modul (kein sm.likes-Zugriff)',!/sm\.likes/.test(modulSrc));
ok('24 Orte unberührt',T.PLACES.length===24);
ok('Casino-Cheat unberührt',/Casino Goldküste/.test(fs.readFileSync(path.join(__dirname,'..','src','js','06_casino.js'),'utf8')));

/* Alter + kaputter Save */
let p=mk(30,45000);delete p.kls;
let S=K.ensure();
ok('p.kls additiv angelegt',!!S&&S.mode==='fuerdich'&&S.story===null&&Array.isArray(S.highlights));
p.kls={mode:'kaputt',comments:{a:'kein-array',b:[{h:'<b>x</b>',t:'Hallo'}]},shares:'x',highlights:'x',bio:123,story:{ty:'x',a:'x'}};
S=K.ensure();
ok('Kaputter Save normalisiert',S.mode==='fuerdich'&&Array.isArray(S.comments.b)&&!S.comments.a&&
  typeof S.shares==='object'&&Array.isArray(S.highlights)&&S.story===null);
ok('Save JSON-Rundreise',JSON.parse(JSON.stringify(p.kls)).mode==='fuerdich');
p.kls=null;S=K.ensure();

/* Eigener Post + Reel, Partner/Freund vorhanden, aber noch niemand gefolgt */
p.partner={name:'Sara',rel:75,mar:false};
p.sm.posts=[{ty:'selfie',cap:'MeinEinmaligerPost #selfie',likes:123,nf:2,a:30,viral:false,id:4242,com:[['@fan1','Toll!']]}];
p.sm.nposts=1;p.sm.vids=[{g:'vlog',t:'Mein Reel Titel',a:30,views:999,ns:3}];
T.setSm('feed');let h=T.viewApp('klick');
ok('Feed: Modi + Stories-Knöpfe + App-Navigation',!bad(h)&&h.includes('kls-modes')&&h.includes('Für dich')&&
  h.includes('Gefolgt')&&h.includes('kls-storybtn')&&h.includes('kls-nav')&&h.includes('data-a="kls_compose"'));
ok('Feed: Herz/Kommentar/Teilen/Speichern pro Post',h.includes('data-a="kls_comments"')&&
  h.includes('data-a="klshare"')&&h.includes('data-a="klsave"')&&h.includes('123 Likes'));
ok('Kein Gesamt-Like im Feed',!/Gesamt-Likes|Likes gesamt|Alle Likes/i.test(h));
ok('Freund/Familie ohne Folgen nicht in Stories',!K.storyList().some(s=>s.key.startsWith('person:')));
ok('Creator ohne Folgen nicht im Feed',!h.includes('kls-creatorpost'));

/* Gefolgt-Modus: erst leer, nach Folgen erscheinen Leute */
T.act('kls_mode','gefolgt');h=T.viewApp('klick');
ok('Gefolgt leer ohne Folgen + eigener Post draußen',h.includes('kls-mode-gefolgt')&&
  h.includes('Noch leer hier')&&!h.includes('MeinEinmaligerPost'));
T.act('klfollow','freund');T.act('klfollow','partner');
ok('Nach Folgen: Stories der Leute da',K.storyList().some(s=>s.key==='person:freund')&&
  K.storyList().some(s=>s.key==='person:partner'));
h=T.viewApp('klick');
ok('Gefolgt-Feed zeigt Leute-Posts',h.includes('kl-ppost')&&!h.includes('MeinEinmaligerPost'));

/* Creator folgen -> Post/Story/Reel, entfolgen -> weg */
let r=K.creatorFollow('@fitlena');
ok('Creator folgen',r.ok&&r.followed&&K.followedCreators().length===1);
T.act('kls_mode','fuerdich');h=T.viewApp('klick');
ok('Creator-Post im Für-dich-Feed',h.includes('kls-creatorpost')&&h.includes('@fitlena'));
ok('Creator-Story + Creator-Reel',K.storyList().some(s=>s.key==='creator:@fitlena')&&
  K.reelList().some(x=>x.key==='klsreel:creator:@fitlena'));
r=K.like('creator:@fitlena:30');
ok('Herz am Creator-Post + Toggle',r.ok&&r.liked&&K.like('creator:@fitlena:30').liked===false);

/* Eigene Story: freiwillig, max. 3/Jahr, Zahlen nur an dieser Story */
const postsVor=p.sm.posts.length;
r=K.storyCreate('selfie');
ok('Story erstellt mit Aufrufen/Herzen',r.ok&&r.views>0&&r.hearts>=0&&K.ensure().story.ty==='selfie');
ok('Story ist kein Auto-Post',p.sm.posts.length===postsVor);
K.storyCreate('food');K.storyCreate('reise');
ok('Vierte Story blockiert (Doppel-Submit-sicher)',!K.storyCreate('meme').ok&&K.ensure().storyN===3);
ok('Highlight gespeichert',K.ensure().highlights.length===3);
r=K.storyOpen('own');
ok('Story-Viewer mit Zahlen dieser Story',r.ok&&/Aufrufe/.test(global.__dlg)&&/Herzen an dieser Story/.test(global.__dlg));
r=K.storyOpen('person:freund');
ok('Story-Viewer Freund + Herz-Knopf',r.ok&&global.__dlgLabel.includes('Herz'));
global.__dlgThen(); /* Herz geben */
ok('Story-Herz wirkt + einmalig',K.ensure().liked['story:person:freund']===30&&!K.storyHeart(r.story).ok);

/* Kommentare pro Post */
r=K.commentAdd('person:freund','Stark! 🔥');
ok('Kommentar an Leute-Post',r.ok&&K.ownComments('person:freund').length===1);
K.commentAdd('person:freund','Mehr davon!');K.commentAdd('person:freund','Wie schön! ❤️');
ok('Vierter Kommentar am selben Post blockiert',!K.commentAdd('person:freund','Nochmal').ok);
ok('Kommentar-Knopf zählt pro Post',K.actions({key:'person:freund',comments:4,liked:false}).includes('>7</small>'));
r=K.commentsOpen('post:4242');
ok('Kommentar-Sheet mit Fan-Kommentar',r.ok&&global.__dlg.includes('Toll!')&&global.__dlgLabel==='Kommentieren');
const trustVor=p.sm.trust;
ok('Antwort an eigene Community',K.commentAdd('post:4242','Danke euch! ❤️').ok&&p.sm.trust>=trustVor);

/* Teilen pro Post: Link, an Gefolgte, nicht an Ungefolgte, einmalig */
r=K.share('post:4242');
ok('Teilen zählt nur an diesem Post',r.ok&&r.shares===1&&K.shareCount('post:4242')===1);
ok('Doppel-Teilen blockiert',!K.share('post:4242').ok&&K.shareCount('post:4242')===1);
ok('An gefolgten Freund schicken',K.share('post:4242','freund').ok&&K.shareCount('post:4242')===2);
ok('An Ungefolgte blockiert, Zähler unverändert',!K.share('post:4242','mama').ok&&K.shareCount('post:4242')===2);
T.act('klshare','post:4242');
ok('Teilen-Sheet statt nur Toast',global.__dlgTitel==='Post teilen'&&
  global.__opts.some(o=>/Link kopieren/.test(o[0]))&&global.__opts.some(o=>/schicken/.test(o[0])));

/* Reels-Modus + Viewer */
T.act('kls_mode','reels');h=T.viewApp('klick');
ok('Reels-Deck mit hohen Karten',h.includes('kls-reels')&&h.includes('kls-reelcard')&&
  h.includes('data-a="kls_reel"')&&h.includes('Aufrufe an diesem Reel'));
ok('Reels: eigene + gefolgte Leute/Creator',K.reelList().some(x=>x.own)&&
  K.reelList().some(x=>x.person)&&K.reelList().some(x=>x.creator));
r=K.reelOpen(K.reelList()[0].key);
ok('Reel-Viewer',r.ok&&global.__dlg.includes('kls-vmedia-tall'));

/* Composer: Auswahl, kein Auto-Post */
const postsVor2=p.sm.posts.length;
K.composer();
ok('Composer freiwillig mit Auswahl',global.__dlgTitel==='Posten'&&
  global.__opts.some(o=>/Story erstellen/.test(o[0]))&&global.__opts.some(o=>/Neuer Post/.test(o[0]))&&
  p.sm.posts.length===postsVor2);

/* Profil: Highlights, Bio, Pin, Leute/Creator verwalten */
K.bio(1);K.pin('post:4242');
T.act('kls_nav','profil');h=T.viewApp('klick');
ok('Profil-Extras vor Grid + Navigation',!bad(h)&&h.includes('kls-highlights')&&
  h.includes('Einfach ich')&&h.includes('Angehefteter Post')&&h.includes('Deine Leute & Creator')&&
  h.indexOf('kls-profcard')<h.indexOf('kl-gridhead')&&h.includes('kls-nav'));
ok('Entfolgen entfernt Creator-Posts',K.creatorFollow('@fitlena').followed===false&&K.creatorFeed()==='');

/* Edge Cases: lange Emoji-Namen, XSS, Initialen */
const emojiName='👨‍👩‍👧‍👦'.repeat(30)+' AlexanderDerGroße';
const clean=K.clean(emojiName,10);
ok('Graphem-Kürzung zerreißt kein Emoji',clean.endsWith('…')&&
  !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(clean));
ok('Initialen emoji-sicher',!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(K.initials(emojiName+' Test')));
ok('Handle gedeckelt/Fallback',T.klHandle({n:emojiName}).length<=26&&T.klHandle({n:'👨‍👩‍👧‍👦'})==='@klick');
p.partner.name='<script>alert(1)</script>'+'X'.repeat(80);
h=K.profileExtras();
ok('Langer XSS-Name escaped + gekürzt',!h.includes('<script>')&&h.includes('&lt;script&gt;'));

/* Story läuft im nächsten Jahr ab, Highlight bleibt */
p.age++;K.ensure();
ok('Story abgelaufen, Highlight bleibt',K.ensure().story===null&&K.ensure().highlights.length===3&&K.ensure().storyN===0);

/* Knast: ansehen ja, posten/kommentieren/teilen nein */
p.prison=1;
ok('Knast-Gate',!K.storyCreate('selfie').ok&&!K.commentAdd('post:4242','Hi').ok&&!K.share('post:4242').ok);
T.setSm('feed');h=T.viewApp('klick');
ok('Knast: Feed rendert trotzdem',!bad(h)&&h.includes('kls-nav'));
p.prison=0;

/* Alter: 12 kein Konto/Navi, 13 Konto+Story, Creator erst ab 14 */
p=mk(12,0);T.setSm('feed');h=T.viewApp('klick');
ok('12: kein Konto, keine Social-Navi',!p.sm&&!h.includes('kls-nav')&&!!K.gate());
p=mk(13,800);
ok('13: Story ja, Creator noch nicht',K.storyCreate('selfie').ok&&K.followedCreators().length===0&&
  !K.creatorFollow('@fitlena').ok);

console.log(errs?('errors '+errs):'errors 0');
process.exit(errs?1:0);
