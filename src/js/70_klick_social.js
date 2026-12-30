/* ================= Klick Social: wie eine echte Social-Media-App =================
   Additive Schicht über der vorhandenen Klick-App (12_klick.js), Klick 2.0
   (42_klick2.js: Live/Kooperationen/Shitstorm) und dem verbundenen Klick aus
   68_grosses_paket2.js. Nichts davon wird ersetzt oder umgebaut:
   - Feed mit Für-dich / Gefolgt / Reels, tippbare Stories mit Viewer,
     eigene Story erstellen (freiwillig, max. 3 pro Jahr, kein Zwang),
   - Herz / Kommentar / Teilen / Speichern an JEDEM Post und Reel.
     Kommentar- und Teilen-Zahlen stehen nur pro Post an der Karte —
     es gibt bewusst KEINEN Gesamt-Like-Zähler und keine Like-Summe.
   - Freunde/Familie erscheinen in Stories, Gefolgt-Feed und Reels nur,
     wenn man ihnen folgt (vorhandenes p.sm.priv.follow). Creator aus
     Klick 2.0 kann man zusätzlich folgen; ihre Posts/Reels kommen dann
     ebenfalls nur bei „Gefolgt“ bzw. im Für-dich-Feed.
   - Profil: Highlights, Bio-Status, angehefteter Post, Gespeichert,
     Gefolgt verwalten, Creator entdecken. Unten eine App-Navigation
     (Feed / Reels / + Posten / Live / Profil) wie in bekannten Apps.
   - Posten bleibt freiwillig: Der +-Knopf öffnet nur eine Auswahl
     (Story, Moment aus dem Leben über klPostEvent, neuer Post, Reel,
     Live). Kein Auto-Post, kein Post-Slot wird hier verbraucht.
   Zustand additiv in p.kls, alte Saves bekommen Defaults, kaputte Werte
   werden normalisiert und gedeckelt (Save bleibt klein). Casino-Cheat,
   die 24 Orte und alle bestehenden Systeme bleiben unberührt.
   Einbau: in build.py JS_REIHENFOLGE VOR '69_dev_notizen.js' eintragen
   (dort steht die schließende Klammer des Gesamt-Blocks), CSS ans Ende
   von CSS_REIHENFOLGE. */
const KLS_STORY_TY=[['selfie','Selfie','Neuer Tag, neue Story ✨'],['food','Essen','Das musste ich zeigen 🍽️'],
  ['reise','Unterwegs','Grüße von unterwegs 🌍'],['workout','Training','Training erledigt 💪'],
  ['party','Party','Was für eine Nacht 🎉'],['meme','Meme','Musste laut lachen 😂']];
const KLS_BIO=['','✨ Einfach ich','📸 Mein Leben in Bildern','🎬 Creator aus Leidenschaft',
  '🌍 Unterwegs & glücklich','💪 Dranbleiben lohnt sich','❤️ Familie & Freunde zuerst'];
const KLS_COMMENTS=['Stark! 🔥','Wie schön! ❤️','Mehr davon!','Das feier ich 😄','Grüße gehen raus! 👋','Genau mein Ding!'];
const KLS_CREATOR_TY={Fitness:'workout',Tech:'gaming',Comedy:'meme',Kochen:'food',Beauty:'style',Gaming:'gaming'};
const KLS_CREATOR_CAP={Fitness:'Neuer Trainingsplan ist da. Wer macht mit? 💪',Tech:'Dieses Gadget hat mich umgehauen 📱',
  Comedy:'Ich kann nicht mehr 😂 Teil 2 kommt morgen',Kochen:'15 Minuten, ein Topf, null Ausreden 🍝',
  Beauty:'Mein ehrlicher Favorit der Woche ✨',Gaming:'Der Moment, in dem alles kippte 🎮'};
let klsStoryIdx=0;
/* --- Text sicher kürzen: Graphem-genau (Emoji/ZWJ bleiben ganz),
       Steuer- und Bidi-Zeichen raus, lange Namen sprengen kein Layout --- */
function klsGraphemes(s){s=String(s==null?'':s);
  try{if(typeof fasGrapheme==='function')return fasGrapheme(s)}catch(e){}
  try{if(typeof Intl!=='undefined'&&Intl.Segmenter)
    return[...new Intl.Segmenter('de',{granularity:'grapheme'}).segment(s)].map(x=>x.segment)}catch(e){}
  return Array.from(s)}
function klsClean(s,max){const t=String(s==null?'':s)
    .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ')
    .replace(/\s+/g,' ').trim();
  const g=klsGraphemes(t);return g.length>(max||60)?g.slice(0,max||60).join('').trim()+'…':t}
function klsName(s,max){return klsClean(s,max||28)||'Klick'}
function klsFirst(s){return klsName(String(s||'').trim().split(/\s+/)[0]||'',18)}
function klsInitials2(n){const w=klsClean(n,40).split(/\s+/).filter(Boolean);
  const ini=w.slice(0,2).map(x=>klsGraphemes(x)[0]||'').join('');
  return ini?ini.toUpperCase():'K'}
function klsKey(k){return klsClean(k,80).replace(/["'<>]/g,'')||'post'}
/* Vorhandene Helfer edge-case-sicher umhüllen (Emoji-Namen, Riesen-Namen):
   Initialen graphem-genau statt Code-Unit, Handle gedeckelt mit Fallback. */
{const _klInitials=klInitials;
 klInitials=function(n){try{return klsInitials2(n)}catch(e){return _klInitials(n)}};
 const _klHandle=klHandle;
 klHandle=function(x){try{const h=_klHandle(x);
   const clean='@'+klsGraphemes(h.replace(/^@/,'')).slice(0,24).join('').replace(/\.+$/,'');
   return clean.length>1?clean:'@klick'}catch(e){return '@klick'}}}
/* --- Zustand: additiv, normalisiert, gedeckelt --- */
function klsMap(o,max){const out={};if(!o||typeof o!=='object'||Array.isArray(o))return out;
  Object.keys(o).slice(-(max||48)).forEach(k=>{out[klsKey(k)]=o[k]});return out}
function klsEnsure(){if(!p)return null;
  if(!p.kls||typeof p.kls!=='object'||Array.isArray(p.kls))p.kls={};
  const S=p.kls;
  if(!['fuerdich','gefolgt','reels'].includes(S.mode))S.mode='fuerdich';
  S.seen=klsMap(S.seen);S.shares=klsMap(S.shares);S.sharedY=klsMap(S.sharedY,64);
  S.liked=klsMap(S.liked);S.creators=klsMap(S.creators,12);
  const com={};const rawCom=(S.comments&&typeof S.comments==='object'&&!Array.isArray(S.comments))?S.comments:{};
  Object.keys(rawCom).slice(-40).forEach(k=>{if(Array.isArray(rawCom[k]))
    com[klsKey(k)]=rawCom[k].slice(-8).filter(c=>c&&typeof c==='object')
      .map(c=>({h:klsName(c.h,32),t:klsClean(c.t,90),a:+c.a||p.age})).filter(c=>c.t)});
  S.comments=com;
  if(!Array.isArray(S.highlights))S.highlights=[];
  S.highlights=S.highlights.slice(-6).filter(x=>x&&typeof x==='object')
    .map(x=>({ty:KLS_STORY_TY.some(t=>t[0]===x.ty)?x.ty:'selfie',txt:klsClean(x.txt,70),a:+x.a||p.age}));
  if(!Array.isArray(S.hist))S.hist=[];
  S.hist=S.hist.slice(0,10).filter(x=>x&&typeof x==='object')
    .map(x=>({a:+x.a||p.age,t:klsClean(x.t,90)}));
  S.bio=klsClean(S.bio,60);
  S.pinned=(S.pinned==null||S.pinned==='')?null:klsKey(S.pinned);
  if(S.story&&typeof S.story==='object'&&!Array.isArray(S.story)&&isFinite(+S.story.a)){
    S.story={ty:KLS_STORY_TY.some(t=>t[0]===S.story.ty)?S.story.ty:'selfie',
      txt:klsClean(S.story.txt,70),a:Math.round(+S.story.a),
      views:Math.max(0,Math.round(+S.story.views||0)),hearts:Math.max(0,Math.round(+S.story.hearts||0))};
    if(S.story.a!==p.age)S.story=null; /* Story läuft nach dem Jahr ab, Highlight bleibt */
  }else S.story=null;
  if(S.storyY!==p.age){S.storyY=p.age;S.storyN=0}
  if(S.comY!==p.age){S.comY=p.age;S.comN=0;S.comTrust=0}
  S.storyN=clamp(Math.round(+S.storyN||0),0,3);
  S.comN=clamp(Math.round(+S.comN||0),0,12);
  S.comTrust=clamp(Math.round(+S.comTrust||0),0,2);
  return S}
function klsHist(t){const S=klsEnsure();if(S){S.hist.unshift({a:p.age,t:klsClean(t,90)});S.hist=S.hist.slice(0,10)}}
function klsGate(posten){ /* null = ok, sonst Grund */
  if(!p||!p.sm)return 'Erst ein Klick-Konto erstellen (ab 13).';
  if(p.age<13)return 'Klick gibt es ab 13 Jahren.';
  if(posten&&p.prison)return 'Im Gefängnis geht das nicht.';
  return null}
function klsOwnComments(key){const S=klsEnsure();return (S&&S.comments[klsKey(key)])||[]}
function klsShareCount(key){const S=klsEnsure();return Math.max(0,Math.round(+(S&&S.shares[klsKey(key)])||0))}
/* --- Leute & Creator: Freunde/Familie nur, wenn gefolgt --- */
function klsFollowedPeople(){if(!p.sm)return[];
  try{return klPeople().filter(x=>klFollowed(x))}catch(e){return[]}}
function klsCreators(){if(!p.sm||p.age<14||typeof k2Koops!=='function')return[];
  try{return k2Koops()||[]}catch(e){return[]}}
function klsCreatorFollowed(x){const S=klsEnsure();return !!(S&&x&&S.creators[x.h])}
function klsFollowedCreators(){return klsCreators().filter(klsCreatorFollowed)}
function klsCreatorPost(x){const ty=KLS_CREATOR_TY[x.niche]||'selfie';
  const hh=klHash(x.h+':'+p.age+':'+(p.seed||0));
  return {x,ty,key:'creator:'+x.h+':'+p.age,
    cap:KLS_CREATOR_CAP[x.niche]||'Neuer Post ist da ✨',
    likes:Math.max(8,Math.round((x.fol||1000)*(.04+(hh%50)/1000))),
    comments:3+hh%60,when:'diese Woche'}}
function klsCreatorCard(x){const pp=klsCreatorPost(x),S=klsEnsure();
  const liked=!!(S&&S.liked[pp.key]===p.age);
  return '<article class="post kl-post kls-creatorpost"><header>'+
    '<span class="kl-ring sm"><i>'+esc(klsInitials2(x.n))+'</i></span>'+
    '<span class="kl-ph"><b>'+esc(klsName(x.h,32))+'</b><small>'+esc(klsName(x.n))+' · '+esc(klsName(x.niche,20))+' · '+pp.when+'</small></span>'+
    '<span class="kl-dots" aria-hidden="true">•••</span></header>'+
    klSvg(pp.ty,x.h+':'+p.age,'ksc'+klHash(pp.key),'art')+
    '<div class="pbody">'+klActions({key:pp.key,heartAct:'kls_like',heartArg:pp.key,liked,comments:pp.comments})+
    '<div class="likes"><b>'+kfmt(pp.likes+(liked?1:0))+' Likes</b></div>'+
    '<p><b>'+esc(klsName(x.h,32))+'</b> '+esc(pp.cap)+'</p>'+
    '<p class="com"><b>'+esc(FANS[klHash(pp.key)%FANS.length])+'</b> '+esc(COMS[klHash(pp.key+'c')%COMS.length])+'</p>'+
    '</div></article>'}
function klsCreatorFeed(){return klsFollowedCreators().map(klsCreatorCard).join('')}
/* --- Aktionszeile umhüllen: Kommentar wird echter Knopf mit Zähler pro
       Post, Teilen zeigt seine Zahl pro Post. Herz/Speichern wie bisher. --- */
function klsActions(o){const key=klsKey(o.key),saved=klSaved(key);
  const comments=Math.max(0,Math.round(+o.comments||0))+klsOwnComments(key).length;
  const shares=klsShareCount(key);
  const heart=o.heartAct
    ?'<button type="button" class="kl-act" data-a="'+esc(o.heartAct)+'" data-g="'+esc(o.heartArg)+'" aria-label="Herz geben" aria-pressed="'+!!o.liked+'"'+(o.liked&&o.heartAct==='klreact'||p.prison&&o.heartAct==='klreact'?' disabled':'')+'>'+klIc('heart',o.liked)+'</button>'
    :'<span class="kl-act" role="img" aria-label="Fans haben ein Herz gegeben">'+klIc('heart',o.liked)+'</span>';
  return '<div class="kl-actions kls-actions">'+heart+
    '<button type="button" class="kl-act" data-a="kls_comments" data-g="'+esc(key)+'" aria-label="'+comments+' Kommentare ansehen und kommentieren">'+klIc('comment')+'<small>'+kfmt(comments)+'</small></button>'+
    '<button type="button" class="kl-act" data-a="klshare" data-g="'+esc(key)+'" aria-label="Teilen'+(shares?', bisher '+shares+'-mal geteilt':'')+'">'+klIc('share')+(shares?'<small>'+kfmt(shares)+'</small>':'')+'</button>'+
    '<button type="button" class="kl-act kl-save" data-a="klsave" data-g="'+esc(key)+'" aria-label="'+(saved?'Gespeichert':'Speichern')+'" aria-pressed="'+saved+'">'+klIc('save',saved)+'</button></div>'}
{const _klActions=klActions;
 klActions=function(o){try{return klsActions(o)}catch(e){errLog(e,'kls-actions');return _klActions(o)}}}
/* --- Stories: eigene zuerst, dann nur Gefolgte (+ öffentliche Stadt-Accounts) --- */
function klsStoryList(){const S=klsEnsure(),L=[];
  const hl=S&&S.highlights.length?S.highlights[S.highlights.length-1]:null;
  L.push({key:'own',own:true,n:p.first+' '+p.last,handle:p.sm?p.sm.h:'@ich',
    ty:S&&S.story?S.story.ty:hl?hl.ty:'selfie',
    cap:S&&S.story?S.story.txt:hl?hl.txt:'Tippe auf +, um freiwillig eine Story zu erstellen.',
    fresh:!!(S&&S.story),plus:!S||S.storyN<3,views:S&&S.story?S.story.views:0,
    hearts:S&&S.story?S.story.hearts:0});
  klsFollowedPeople().forEach(x=>{const pp=klPersonPost(x);
    L.push({key:'person:'+x.id,person:x,n:x.n,handle:klHandle(x),ty:pp.ty,cap:pp.cap,fresh:pp.fresh})});
  klsFollowedCreators().forEach(x=>{const pp=klsCreatorPost(x);
    L.push({key:'creator:'+x.h,creator:x,n:x.n,handle:x.h,ty:pp.ty,cap:pp.cap,fresh:true})});
  try{(klConnects()||[]).filter(c=>c.ext).slice(0,2).forEach(c=>
    L.push({key:'connect:'+c.key,n:c.ext.name,handle:c.ext.handle,ty:c.ty,cap:c.ext.cap,fresh:true}))}catch(e){}
  return L}
function klsStories(){const S=klsEnsure();
  return '<div class="kl-stories kls-stories" role="list" aria-label="Stories">'+
    klsStoryList().map((s,i)=>{const seen=S&&S.seen[s.key]===p.age;
      const label=s.own?'Deine Story':klsFirst(s.n);
      return '<button type="button" role="listitem" class="kl-story kls-storybtn'+(s.fresh&&!seen?' fresh':'')+(seen?' kls-seen':'')+'" data-a="kls_story" data-g="'+esc(s.key)+'" aria-label="Story von '+esc(klsName(s.n))+(seen?', angesehen':'')+'">'+
      '<span class="kl-ring'+(s.own&&!s.fresh?' own':'')+'"><i>'+(s.own?avatarSvg(p.age,48):esc(klsInitials2(s.n)))+'</i></span>'+
      '<small title="'+esc(klsName(s.n,40))+'">'+esc(label)+'</small>'+
      (s.own&&s.plus?'<em class="plus" aria-hidden="true">+</em>':s.fresh&&!seen?'<em>neu</em>':'')+
      '</button>'}).join('')+'</div>'}
{const _klStories=klStories;
 klStories=function(){try{return klsStories()}catch(e){errLog(e,'kls-stories');return _klStories()}}}
function klsStoryCreate(ty){const S=klsEnsure(),gate=klsGate(true);
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  const T=KLS_STORY_TY.find(t=>t[0]===ty);if(!T)return{ok:false,txt:'Unbekannte Story.'};
  if(S.storyN>=3)return{ok:false,txt:'Drei Stories pro Jahr reichen — sonst wird es Spam.'};
  S.storyN++;
  const views=Math.max(3,Math.round((p.sm.fol||0)*(.08+Math.random()*.1))+R(2,9));
  const hearts=Math.max(0,Math.round(views*(.05+Math.random()*.12)));
  S.story={ty:T[0],txt:T[2],a:p.age,views,hearts};
  S.highlights.push({ty:T[0],txt:T[2],a:p.age});S.highlights=S.highlights.slice(-6);
  delete S.seen.own;
  const gain=S.storyN===1?Math.min(40,Math.round((p.sm.fol||0)*.004)):0;
  if(gain>0)smGain(gain);
  klsHist('Story gepostet: '+T[1]);
  log('Klick-Story: '+T[1]+' — '+kfmt(views)+' Aufrufe, '+kfmt(hearts)+' Herzen an dieser Story.');
  save();render();
  return{ok:true,txt:'Story ist online: '+kfmt(views)+' Aufrufe, '+kfmt(hearts)+' Herzen.',views,hearts,gain}}
function klsStoryHeart(s){const S=klsEnsure();if(!S||!s)return{ok:false,txt:'Keine Story.'};
  const k='story:'+s.key;
  if(S.liked[k]===p.age)return{ok:false,txt:'Herz hast du schon gegeben.'};
  if(klsGate(true))return{ok:false,txt:klsGate(true)};
  S.liked[k]=p.age;
  if(s.person){try{if(typeof bzRel==='function')bzRel(s.person.id,1)}catch(e){}
    try{if(typeof bzRemember==='function')bzRemember(s.person.id,'Du hast auf meine Klick-Story mit einem Herz reagiert',1)}catch(e){}
    save();render();return{ok:true,txt:klsFirst(s.n)+' freut sich über dein Herz. Beziehung +1.'}}
  if(s.creator){try{if(typeof k2KoopMem==='function')k2KoopMem(s.creator,'Herz auf die Story')}catch(e){}}
  save();render();return{ok:true,txt:'Herz ist raus ❤️'}}
function klsStoryOpen(key){const L=klsStoryList(),S=klsEnsure();
  let i=L.findIndex(s=>s.key===key);if(i<0)i=0;
  const s=L[i];if(!s)return{ok:false,txt:'Keine Story.'};
  klsStoryIdx=i;
  if(S)S.seen[s.key]=p.age;
  save();
  const segs=L.map((x,k)=>'<i class="'+(k<i?'done':k===i?'now':'')+'"></i>').join('');
  const liked=S&&S.liked['story:'+s.key]===p.age;
  htmlDialog('<div class="kls-viewer"><div class="kls-segs" aria-hidden="true">'+segs+'</div>'+
    '<div class="kls-vhead"><span class="kl-ring sm"><i>'+(s.own?avatarSvg(p.age,34):esc(klsInitials2(s.n)))+'</i></span>'+
    '<span class="kl-ph"><b title="'+esc(klsName(s.n,40))+'">'+esc(klsName(s.handle,32))+'</b><small>'+esc(klsName(s.n,40))+'</small></span></div>'+
    '<div class="kls-vmedia">'+klSvg(s.ty,s.key+':'+p.age,'ksv'+klHash(s.key+p.age),'art kls-vart')+
    '<p class="kls-vcap">'+esc(klsClean(s.cap,120))+'</p></div>'+
    (s.own&&s.fresh?'<p class="note">'+kfmt(s.views)+' Aufrufe · '+kfmt(s.hearts)+' Herzen an dieser Story</p>':'')+
    '</div>',
    s.own?(S&&S.storyN<3?'Neue Story':'Schließen'):liked?'Weiter':'Herz geben ❤️',
    ()=>{if(s.own){if(S&&S.storyN<3)klsStoryComposer();else render()}
      else{const r=klsStoryHeart(s);toast(r.txt);render()}});
  return{ok:true,story:s}}
function klsStoryComposer(){const S=klsEnsure(),gate=klsGate(true);
  if(gate){toast(gate);return}
  if(S.storyN>=3){toast('Drei Stories pro Jahr reichen.');return}
  dialog('Story erstellen','Freiwillig und ohne Aktion: Was zeigst du heute? ('+S.storyN+'/3 Stories dieses Jahr)',
    KLS_STORY_TY.map(t=>[t[1]+' — '+t[2],()=>{const r=klsStoryCreate(t[0]);toast(r.txt)}])
      .concat([['Doch nicht',null]]))}
/* --- Kommentare pro Post: ansehen, selbst kommentieren (Auswahl statt
       Freitext — kein Spam, keine kaputten Eingaben), Herz am Kommentar --- */
function klsBaseComments(key){key=klsKey(key);const hh=klHash(key+':'+p.age);
  if(key.startsWith('post:')&&p.sm){const id=key.slice(5);
    const po=(p.sm.posts||[]).find(x=>String(x.id)===id||x.cap===id);
    if(po&&Array.isArray(po.com)&&po.com.length)
      return po.com.slice(0,4).map(c=>({h:klsName(c[0],32),t:klsClean(c[1],90)}))}
  return [0,1].map(i=>({h:FANS[(hh+i*3)%FANS.length],t:COMS[(hh>>>(i*3))%COMS.length]}))}
function klsCommentAdd(key,txt){const S=klsEnsure(),gate=klsGate(true);
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  key=klsKey(key);txt=klsClean(txt,90);
  if(!txt)return{ok:false,txt:'Leerer Kommentar.'};
  if(S.comN>=12)return{ok:false,txt:'Genug kommentiert für dieses Jahr — Handy weg, Leben an.'};
  const own=S.comments[key]=S.comments[key]||[];
  if(own.filter(c=>c.a===p.age).length>=3)return{ok:false,txt:'Drei Kommentare an diesem Post reichen.'};
  own.push({h:p.sm.h,t:txt,a:p.age});S.comments[key]=own.slice(-8);S.comN++;
  let extra='';
  if(key.startsWith('person:')){const id=key.slice(7);
    const x=klsFollowedPeople().find(y=>y.id===id);
    if(x&&own.filter(c=>c.a===p.age).length===1){
      try{if(typeof bzRel==='function')bzRel(id,1)}catch(e){}
      extra=' '+klsFirst(x.n)+' freut sich. Beziehung +1.'}}
  else if(key.startsWith('post:')&&S.comTrust<2&&p.sm.trust<100){
    S.comTrust++;p.sm.trust=clamp(p.sm.trust+1,10,100);extra=' Deine Community mag die Antwort.'}
  else if(key.startsWith('creator:')){
    const x=klsCreators().find(c=>key.startsWith('creator:'+c.h));
    if(x)try{if(typeof k2KoopMem==='function')k2KoopMem(x,'Du hast kommentiert')}catch(e){}}
  save();render();
  return{ok:true,txt:'Kommentar ist online.'+extra}}
function klsCommentsOpen(key){key=klsKey(key);
  const base=klsBaseComments(key),own=klsOwnComments(key);
  const rowC=c=>'<p class="kls-com"><span class="kl-pava" aria-hidden="true">'+esc(klsInitials2(c.h.replace(/^@/,'')))+'</span>'+
    '<span class="kls-comt"><b title="'+esc(klsName(c.h,40))+'">'+esc(klsName(c.h,32))+'</b> '+esc(c.t)+'</span></p>';
  htmlDialog('<h2>Kommentare</h2><div class="kls-comlist">'+
    base.map(rowC).join('')+own.map(rowC).join('')+'</div>'+
    '<p class="note">Nur an diesem Post — keine Gesamtzahl, kein Zwang.</p>',
    klsGate(true)?'Schließen':'Kommentieren',
    ()=>{if(klsGate(true))return;
      dialog('Dein Kommentar','Was schreibst du darunter?',
        KLS_COMMENTS.map(t=>[t,()=>{const r=klsCommentAdd(key,t);toast(r.txt);
          if(r.ok)klsCommentsOpen(key)}]).concat([['Doch nicht',null]]))});
  return{ok:true,base:base.length,own:own.length}}
/* --- Teilen pro Post: Link kopieren oder an gefolgte Person schicken.
       Zähler nur an diesem Post, Wirkung einmal pro Post und Jahr. --- */
function klsShare(key,target){const S=klsEnsure(),gate=klsGate(true);
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  key=klsKey(key);
  const person=target?klsFollowedPeople().find(y=>y.id===target):null;
  if(target&&!person)return{ok:false,txt:'Nur an Leute, denen du folgst.'};
  const onceKey=key+'|'+(target||'link');
  if(S.sharedY[onceKey]===p.age)
    return{ok:false,txt:target?'Das hast du dieser Person dieses Jahr schon geschickt.':'Link hast du dieses Jahr schon geteilt.'};
  S.sharedY[onceKey]=p.age;
  const shareN=klsShareCount(key)+1; /* erst zählen: klsEnsure ersetzt die Map */
  S.shares[key]=shareN;
  let txt=key==='profil'?'Link zu deinem Profil kopiert — schick ihn deinen Leuten.'
    :'Link zum Post kopiert — schick ihn deinen Leuten.';
  if(target){const x=person;
    try{if(typeof bzRel==='function')bzRel(target,1)}catch(e){}
    try{if(typeof bzRemember==='function')bzRemember(target,'Du hast mir einen Klick-Post geschickt, der mich gefreut hat',1)}catch(e){}
    txt='An '+klsFirst(x.n)+' geschickt. Beziehung +1.'}
  else if(key.startsWith('post:')){
    const gain=Math.min(30,Math.round((p.sm.fol||0)*.002));
    if(gain>0){smGain(gain);txt+=' +'+gain+' Follower durchs Teilen.'}}
  save();render();return{ok:true,txt,shares:shareN}}
function klsShareSheet(key){key=klsKey(key);
  if(klsGate(true)){toast(klsGate(true));return}
  const people=klsFollowedPeople().slice(0,4);
  dialog(key==='profil'?'Profil teilen':'Post teilen',
    'Teilen zählt nur an diesem Post — es gibt keine Gesamt-Like-Zahl.',
    [['Link kopieren',()=>toast(klsShare(key).txt)]]
    .concat(people.map(x=>['An '+klsName(x.n,32)+' schicken',()=>toast(klsShare(key,x.id).txt)]))
    .concat(people.length?[]:[['Folge erst jemandem, um direkt zu schicken',null]])
    .concat([['Abbrechen',null]]))}
/* --- Herz für Creator-Posts/Reels (toggle, ohne Farm) --- */
function klsLike(key){const S=klsEnsure(),gate=klsGate(true);
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  key=klsKey(key);
  if(S.liked[key]===p.age){delete S.liked[key];save();render();return{ok:true,liked:false,txt:'Herz zurückgenommen.'}}
  S.liked[key]=p.age;
  if(key.startsWith('creator:')){
    const x=klsCreators().find(c=>key.startsWith('creator:'+c.h));
    if(x)try{if(typeof k2KoopMem==='function')k2KoopMem(x,'Herz auf deinen Post')}catch(e){}}
  save();render();return{ok:true,liked:true,txt:'Herz ist raus ❤️'}}
/* --- Creator folgen/entfolgen: erst dann erscheinen ihre Posts --- */
function klsCreatorFollow(handle){const S=klsEnsure(),gate=klsGate(true);
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  const x=klsCreators().find(c=>c.h===handle);
  if(!x)return{ok:false,txt:'Creator nicht gefunden (ab 14).'};
  if(S.creators[x.h]){delete S.creators[x.h];
    if(p.sm.follows)p.sm.follows=Math.max(0,p.sm.follows-1);
    save();render();return{ok:true,followed:false,txt:'Du folgst '+x.h+' nicht mehr. Posts verschwinden aus deinem Feed.'}}
  S.creators[x.h]=1;if(p.sm)p.sm.follows=(p.sm.follows||0)+1;
  klsHist('Folgt jetzt '+x.h);
  save();render();return{ok:true,followed:true,txt:'Du folgst jetzt '+x.h+'. Posts und Reels erscheinen in deinem Feed.'}}
/* --- Reels: eigene + nur gefolgte Leute/Creator, hohe Karten, Viewer --- */
function klsReelList(){const L=[],S=klsEnsure();
  (p.sm&&p.sm.vids||[]).slice(0,4).forEach((v,i)=>{
    L.push({key:'klsreel:own:'+i,own:true,n:p.first+' '+p.last,handle:p.sm.h,ty:v.g,
      cap:v.t,views:v.views||0,comments:3+klHash(v.t)%48,seed:v.g+'|'+v.t+'|'+v.a})});
  klsFollowedCreators().forEach(x=>{const pp=klsCreatorPost(x);
    L.push({key:'klsreel:creator:'+x.h,creator:x,n:x.n,handle:x.h,ty:pp.ty,
      cap:pp.cap,views:Math.round((x.fol||1000)*.22),comments:pp.comments,seed:x.h+':reel:'+p.age})});
  klsFollowedPeople().slice(0,3).forEach(x=>{const pp=klPersonPost(x);
    L.push({key:'klsreel:person:'+x.id,person:x,n:x.n,handle:klHandle(x),ty:pp.ty,
      cap:pp.cap,views:40+klHash(x.id+p.age)%400,comments:2+klHash(x.id)%24,seed:x.id+':reel:'+p.age})});
  return L}
function klsReelCard(r){const S=klsEnsure(),liked=!!(S&&S.liked[r.key]===p.age);
  const heartAct=r.person?'klreact':r.own?null:'kls_like';
  const heartArg=r.person?r.person.id:r.key;
  const personLiked=r.person&&p.sm.priv&&p.sm.priv.react[r.person.id]===p.age;
  return '<article class="post kl-post kls-reelcard"><div class="kls-reelmedia">'+
    klSvg(r.ty,r.seed,'ksr'+klHash(r.key),'art kls-reelart')+
    '<button type="button" class="kls-playbtn" data-a="kls_reel" data-g="'+esc(r.key)+'" aria-label="Reel von '+esc(klsName(r.n))+' ansehen">'+klIc('play',true)+'</button>'+
    '<div class="kls-reelcap"><b title="'+esc(klsName(r.n,40))+'">'+esc(klsName(r.handle,32))+'</b>'+
    '<span>'+esc(klsClean(r.cap,110))+'</span><small>▶ '+kfmt(r.views)+' Aufrufe an diesem Reel</small></div>'+
    '<div class="kls-reelside">'+klActions({key:r.key,heartAct,heartArg,
      liked:r.own?true:personLiked||liked,comments:r.comments})+'</div>'+
    '</div></article>'}
function klsReelsDeck(){const L=klsReelList();
  if(!L.length)return card('Reels','<p class="note">Noch keine Reels. Lade im Kanal ein Video hoch oder folge Leuten und Creatorn — ihre Reels landen dann hier. Alles freiwillig.</p>'+
    '<div class="btns">'+btn('smtab','kanal','Zum Kanal','o')+btn('kls_mode','gefolgt','Leute finden','g')+'</div>');
  return '<div class="kls-reels" aria-label="Reels">'+L.map(klsReelCard).join('')+'</div>'}
function klsReelOpen(key){const r=klsReelList().find(x=>x.key===key);
  if(!r)return{ok:false,txt:'Reel nicht gefunden.'};
  const S=klsEnsure();if(S)S.seen[r.key]=p.age;save();
  htmlDialog('<div class="kls-viewer"><div class="kls-segs" aria-hidden="true"><i class="now"></i></div>'+
    '<div class="kls-vhead"><span class="kl-ring sm"><i>'+(r.own?avatarSvg(p.age,34):esc(klsInitials2(r.n)))+'</i></span>'+
    '<span class="kl-ph"><b>'+esc(klsName(r.handle,32))+'</b><small>'+esc(klsName(r.n,40))+'</small></span></div>'+
    '<div class="kls-vmedia kls-vmedia-tall">'+klSvg(r.ty,r.seed,'ksrv'+klHash(r.key),'art kls-vart')+
    '<span class="kls-vplay" aria-hidden="true">'+klIc('play',true)+'</span>'+
    '<p class="kls-vcap">'+esc(klsClean(r.cap,120))+'</p></div>'+
    '<p class="note">▶ '+kfmt(r.views)+' Aufrufe an diesem Reel · Herz, Kommentar und Teilen stehen an der Karte.</p></div>',
    'Kommentare',()=>klsCommentsOpen(r.key));
  return{ok:true,reel:r}}
/* --- Composer: freiwillig posten, vorhandene Wege verbinden --- */
function klsComposer(){const gate=klsGate(true);
  if(gate){toast(gate);return}
  const S=klsEnsure();
  let moments=[];try{moments=(klConnects()||[]).filter(c=>!c.posted)}catch(e){}
  const opts=[['Story erstellen ('+S.storyN+'/3 dieses Jahr)',()=>klsStoryComposer()]];
  if(moments.length)opts.push(['Moment aus deinem Leben posten',()=>{
    dialog('Aus deinem Leben — posten?','Freiwillig: Erst dein Tipp macht daraus deinen Post.',
      moments.slice(0,5).map(c=>[klsClean(c.label,60),()=>{
        const r=klPostEvent(c.key);if(!r.ok)toast(r.txt||'Geht gerade nicht.')}])
      .concat([['Doch nicht',null]]))}]);
  opts.push(['Neuer Post im Profil',()=>{smTab='profil';render();
    try{const el=document.querySelector('.pgrid');
      if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}}]);
  opts.push(['Reel / Video im Kanal',()=>{smTab='kanal';render()}]);
  if(p.age>=14)opts.push(['Live gehen',()=>{smTab='profil';try{act('k2_open')}catch(e){render()}}]);
  opts.push(['Abbrechen',null]);
  dialog('Posten','Alles freiwillig — nichts wird automatisch gepostet. Likes und Kommentare zählen nur pro Post.',opts)}
/* --- Profil-Extras: Highlights, Bio, Pin, Gespeichert, Gefolgt, Entdecken --- */
function klsPin(key){const S=klsEnsure();if(!S)return{ok:false};
  S.pinned=key?klsKey(key):null;save();render();
  return{ok:true,pinned:S.pinned,txt:S.pinned?'Post angeheftet 📌':'Pin entfernt.'}}
function klsBio(i){const S=klsEnsure();if(!S||KLS_BIO[i]==null)return{ok:false};
  S.bio=KLS_BIO[i];save();render();return{ok:true,bio:S.bio}}
function klsProfileExtras(){const S=klsEnsure();if(!S||!p.sm)return'';
  let h='';
  const highs=S.highlights.slice().reverse();
  const people=klsFollowedPeople();
  if(highs.length||people.length){
    h+='<div class="kls-highlights" aria-label="Highlights">'+
      highs.map(x=>'<button type="button" class="kls-high" data-a="kls_story" data-g="own" aria-label="Highlight '+esc(x.txt)+'">'+
        '<span class="kl-ring sm"><i>'+esc(klsInitials2(x.txt))+'</i></span><small>'+esc(klsClean(x.txt,18))+'</small></button>').join('')+
      people.map(x=>'<button type="button" class="kls-high" data-a="kls_story" data-g="person:'+esc(x.id)+'" aria-label="Story von '+esc(klsName(x.n))+'">'+
        '<span class="kl-ring sm"><i>'+esc(klsInitials2(x.n))+'</i></span><small>'+esc(klsFirst(x.n))+'</small></button>').join('')+
      '</div>'}
  h+='<section class="card kls-profcard"><h2 class="h">Profil wie in der App</h2>'+
    (S.bio?'<p class="kls-bio">'+esc(S.bio)+'</p>':'<p class="note">Noch kein Bio-Status. Wähle einen — jederzeit änderbar.</p>')+
    '<div class="kls-chips" role="group" aria-label="Bio-Status wählen">'+
    KLS_BIO.map((b,i)=>'<button type="button" class="kls-chip" data-a="kls_bio" data-g="'+i+'" aria-pressed="'+(S.bio===b)+'">'+esc(b||'Kein Status')+'</button>').join('')+'</div>';
  const posts=(p.sm.posts||[]).slice(0,5);
  if(posts.length){
    const pinned=posts.find(po=>S.pinned===klsKey('post:'+(po.id!=null?po.id:po.cap)));
    h+='<h3 class="sec">📌 Angehefteter Post</h3>'+
      (pinned?postCard(pinned):'<p class="note">Heft einen Post oben ans Profil, wie bei Instagram.</p>')+
      '<div class="kls-chips">'+posts.map(po=>{const k=klsKey('post:'+(po.id!=null?po.id:po.cap));
        return '<button type="button" class="kls-chip" data-a="kls_pin" data-g="'+esc(S.pinned===k?'':k)+'" aria-pressed="'+(S.pinned===k)+'">'+
        (S.pinned===k?'📌 ':'')+esc(klsClean(po.cap,34))+'</button>'}).join('')+'</div>'}
  const saved=Object.keys((p.sm.priv&&p.sm.priv.saved)||{});
  h+=row('🔖 Gespeichert',saved.length?saved.length+' Post(s) über das Lesezeichen gespeichert':'Tippe aufs Lesezeichen an einem Post, dann steht er hier',
    saved.length?'<span class="chip">'+saved.length+'</span>':'');
  h+='</section>';
  const creators=klsCreators();
  if(people.length||creators.length){
    h+='<section class="card kls-peoplecard"><h2 class="h">Deine Leute & Creator</h2>'+
      '<p class="note">Nur wem du folgst, erscheint in Stories, Gefolgt-Feed und Reels.</p>'+
      people.map(x=>'<div class="row kls-personrow"><span class="kl-pava" aria-hidden="true">'+esc(klsInitials2(x.n))+'</span>'+
        '<div class="t"><b title="'+esc(klsName(x.n,40))+'">'+esc(klsName(x.n,32))+'</b><small>'+esc(klHandle(x))+' · '+esc(klsClean(x.role,40))+'</small></div>'+
        btn('klfollow',x.id,'Gefolgt ✓','g')+'</div>').join('')+
      creators.map(x=>{const f=klsCreatorFollowed(x);
        return '<div class="row kls-personrow"><span class="kl-pava" aria-hidden="true">'+esc(klsInitials2(x.n))+'</span>'+
        '<div class="t"><b title="'+esc(klsName(x.n,40))+'">'+esc(klsName(x.n,32))+'</b><small>'+esc(klsName(x.h,32))+' · '+esc(klsName(x.niche,20))+' · '+kfmt(x.fol)+' Follower</small></div>'+
        btn('kls_creator',x.h,f?'Gefolgt ✓':'Folgen',f?'g':'o')+'</div>'}).join('')+
      '</section>'}
  return h}
/* --- Feed-Modi + App-Navigation unten --- */
function klsModeChips(){const S=klsEnsure(),mode=S?S.mode:'fuerdich';
  return '<div class="kls-modes" role="group" aria-label="Feed-Auswahl">'+
    [['fuerdich','Für dich'],['gefolgt','Gefolgt'],['reels','Reels']].map(m=>
      '<button type="button" class="kls-mode" data-a="kls_mode" data-g="'+m[0]+'" aria-pressed="'+(mode===m[0])+'">'+m[1]+'</button>').join('')+
    '</div>'}
function klsBottomNav(){const S=klsEnsure(),mode=S?S.mode:'fuerdich';
  const live=typeof k2Open!=='undefined'&&k2Open;
  const item=(arg,label,icon,on)=>'<button type="button" class="kls-navbtn'+(on?' on':'')+'" data-a="kls_nav" data-g="'+arg+'" aria-pressed="'+!!on+'" aria-label="'+label+'">'+
    '<span aria-hidden="true">'+icon+'</span><small>'+label+'</small></button>';
  return '<nav class="kls-nav" aria-label="Klick-Navigation">'+
    item('feed','Feed','⌂',smTab==='feed'&&mode!=='reels'&&!live)+
    item('reels','Reels','▶',smTab==='feed'&&mode==='reels'&&!live)+
    '<button type="button" class="kls-navbtn kls-plus" data-a="kls_compose" aria-label="Posten, freiwillig"><span aria-hidden="true">+</span><small>Posten</small></button>'+
    item('live','Live','●',!!live)+
    item('profil','Profil','◎',smTab==='profil'&&!live)+
    '</nav>'}
function klsFeedBody(mode){
  if(mode==='reels')return klsModeChips()+klsReelsDeck();
  if(mode==='gefolgt'){
    const people=klsFollowedPeople(),creators=klsFollowedCreators();
    let h=klsModeChips()+klsStories();
    if(!people.length&&!creators.length)
      h+=card('Noch leer hier','<p class="note">Du folgst noch niemandem. Folge Freunden, Familie oder Creatorn — erst dann erscheinen ihre Posts, Stories und Reels hier.</p>');
    else h+=klPeopleFeed()+klsCreatorFeed();
    try{h+=klSuggest()}catch(e){}
    return h}
  return null /* Für dich: vorhandener Feed bleibt, nur ergänzt */}
HOOK.on('view:app',(h,id)=>{if(id!=='klick'||!p||!p.sm)return undefined;
  try{const S=klsEnsure();if(!S)return undefined;
    const live=typeof k2Open!=='undefined'&&k2Open;
    if(smTab==='feed'&&!live){
      const body=klsFeedBody(S.mode);
      if(body!=null){const i=h.indexOf('<div class="kl-feedhead">');
        const head=i>=0?h.slice(0,i):h;
        return '<div class="kls-wrap kls-mode-'+S.mode+'">'+head+body+klsBottomNav()+'</div>'}
      /* Für dich: Chips vor den Feed-Kopf, Creator-Posts (nur gefolgte)
         vor die Leute-Vorschläge ans Feed-Ende einhängen. */
      let out=h;const i=out.indexOf('<div class="kl-feedhead">');
      if(i>=0)out=out.slice(0,i)+klsModeChips()+out.slice(i);
      const cf=klsCreatorFeed();
      if(cf){const j=out.indexOf('<h3 class="sec">Deine Leute finden</h3>');
        out=j>=0?out.slice(0,j)+cf+out.slice(j):out+cf}
      return '<div class="kls-wrap kls-mode-fuerdich">'+out+klsBottomNav()+'</div>'}
    if(smTab==='profil'&&!live){
      const extras=klsProfileExtras();let out=h;
      const i=out.indexOf('<div class="kl-gridhead">');
      if(extras&&i>=0)out=out.slice(0,i)+extras+out.slice(i);
      else if(extras)out=out+extras;
      return '<div class="kls-wrap">'+out+klsBottomNav()+'</div>'}
    return '<div class="kls-wrap">'+h+klsBottomNav()+'</div>';
  }catch(e){errLog(e,'kls-view')}
  return undefined},72,'klick-social');
HOOK.on('act',(id,arg)=>{try{
  if(id==='klshare'){klsShareSheet(arg);return 1} /* Teilen-Sheet statt nur Toast */
  if(!String(id).startsWith('kls_'))return undefined;
  const S=klsEnsure();if(!S)return 1;
  switch(id){
    case 'kls_mode':if(['fuerdich','gefolgt','reels'].includes(arg)){S.mode=arg;smTab='feed';save();render()}return 1;
    case 'kls_nav':{
      if(arg==='feed'){S.mode='fuerdich';smTab='feed';try{k2Open=false}catch(e){}save();render()}
      else if(arg==='reels'){S.mode='reels';smTab='feed';try{k2Open=false}catch(e){}save();render()}
      else if(arg==='profil'){smTab='profil';try{k2Open=false}catch(e){}render()}
      else if(arg==='live'){smTab='profil';try{act('k2_open')}catch(e){render()}}
      return 1}
    case 'kls_compose':klsComposer();return 1;
    case 'kls_story':{const r=klsStoryOpen(arg);if(!r.ok)toast(r.txt);return 1}
    case 'kls_reel':{const r=klsReelOpen(arg);if(!r.ok)toast(r.txt);return 1}
    case 'kls_comments':klsCommentsOpen(arg);return 1;
    case 'kls_like':{const r=klsLike(arg);if(!r.ok)toast(r.txt);return 1}
    case 'kls_creator':{const r=klsCreatorFollow(arg);toast(r.txt);return 1}
    case 'kls_pin':{const r=klsPin(arg);toast(r.txt);return 1}
    case 'kls_bio':klsBio(+arg);return 1;
  }
 }catch(e){errLog(e,'kls-act')}
 return 1},20,'klick-social');
HOOK.on('prerender',()=>{try{if(p)klsEnsure()}catch(e){errLog(e,'kls-ensure')}},72,'klick-social');
HOOK.on('year',()=>{try{const S=klsEnsure();if(!S)return;
  /* Stories laufen ab, Highlights bleiben. Kein Auto-Post zum Jahreswechsel. */
  if(S.story&&S.story.a<p.age)S.story=null;
  Object.keys(S.seen).forEach(k=>{if(S.seen[k]<p.age-1)delete S.seen[k]});
 }catch(e){errLog(e,'kls-year')}},72,'klick-social');
try{if(typeof window!=='undefined')window.__kls={ensure:klsEnsure,gate:klsGate,
  clean:klsClean,initials:klsInitials2,stories:klsStories,storyList:klsStoryList,
  storyCreate:klsStoryCreate,storyOpen:klsStoryOpen,storyHeart:klsStoryHeart,
  commentsOpen:klsCommentsOpen,commentAdd:klsCommentAdd,ownComments:klsOwnComments,
  share:klsShare,shareSheet:klsShareSheet,shareCount:klsShareCount,like:klsLike,
  creatorFollow:klsCreatorFollow,creatorFeed:klsCreatorFeed,followedPeople:klsFollowedPeople,
  followedCreators:klsFollowedCreators,reelList:klsReelList,reelsDeck:klsReelsDeck,
  reelOpen:klsReelOpen,composer:klsComposer,profileExtras:klsProfileExtras,
  modeChips:klsModeChips,bottomNav:klsBottomNav,pin:klsPin,bio:klsBio,actions:klsActions}}catch(e){errLog(e,'kls-export')}
