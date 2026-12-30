/* Klick-Design (additiv auf 70_klick_social.js, v7.40-Stand):
   Ergänzt nur, was im freigegebenen Design noch fehlte:
   - Für-dich-Mix: Bauen (Bauprojekte), Bürgermeister, Skandal/Shitstorm
     als Karten fremder Accounts (Stadt/Zeitung/Job/Sport/Familie laufen
     schon über klConnects). Herz/Kommentar/Teilen nur pro Post,
     KEIN Gesamt-Like-Zähler.
   - Posten-Auswahl Foto / Text / Live / Umfrage (+ Story/Moment/Reel
     wie bisher). Alles freiwillig, kein Auto-Post, keine neue Währung:
     Geld über klPostPay/sm.earn/p.money wie bei Ereignis-Posts.
   - Preis im Privatleben: Familie/Partner zeigen kann Beziehung kosten
     und bei niedriger Glaubwürdigkeit einen Skandal auslösen.
   - Suche oben (Leute + Creator, Folgen direkt aus der Suche),
     Profil-Geld-Zeile (sm.earn), Reels als Wisch-Deck (scroll-snap)
     mit Weiter/Zurück im Viewer.
   Zustand additiv in p.kld, kaputte Werte normalisiert, gedeckelt.
   Casino-Cheat und 24 Orte unberührt. */
function kldEnsure(){if(!p)return null;
  if(!p.kld||typeof p.kld!=='object'||Array.isArray(p.kld))p.kld={};
  const S=p.kld;
  if(S.pollY!==p.age){S.pollY=p.age;S.pollN=0}
  if(S.textY!==p.age){S.textY=p.age;S.textN=0}
  if(S.famY!==p.age){S.famY=p.age;S.famN=0}
  S.pollN=clamp(Math.round(+S.pollN||0),0,2);
  S.textN=clamp(Math.round(+S.textN||0),0,3);
  S.famN=clamp(Math.round(+S.famN||0),0,4);
  S.poll=(S.poll&&typeof S.poll==='object'&&!Array.isArray(S.poll)&&isFinite(+S.poll.yes))
    ?{q:klsClean(S.poll.q,80),yes:clamp(Math.round(+S.poll.yes),0,100),a:+S.poll.a||p.age}:null;
  return S}
function kldGate(){return typeof klsGate==='function'?klsGate(true):(!p||!p.sm?'Erst ein Klick-Konto erstellen (ab 13).':null)}
/* Eigener Post über vorhandene Struktur (Feed + Profil-Grid), Geld wie
   Ereignis-Posts. Doppeltippen: Zähler wird VOR dem Post erhöht. */
function kldOwnPost(ty,cap,mult){
  const sm=p.sm,hh=klHash(ty+cap+p.age+(p.seed||0));
  const likes=Math.round(sm.fol*.05*(mult||1))+10+hh%25;
  const nf=Math.round(likes*.02),pay=klPostPay(likes);
  const post={ty,cap,likes,nf,a:p.age,viral:false,id:hh,
    com:shuffle(FANS.slice()).slice(0,2).map((f,i)=>[f,COMS[(hh>>>(i*3))%COMS.length]])};
  sm.posts.unshift(post);sm.posts=sm.posts.slice(0,15);sm.nposts++;sm.active=true;
  smGain(nf);
  if(pay>0){p.money+=pay;sm.earn=(sm.earn||0)+pay;if(p.yr)p.yr.social=(p.yr.social||0)+pay}
  return{post,likes,nf,pay}}
function kldResult(titel,r,note){
  htmlDialog('<h2>'+esc(titel)+'</h2>'+(note?'<p class="kl-privnote">'+esc(note)+'</p>':'')+
    postCard(r.post,true)+'<div class="gain"><span><b>'+kfmt(r.likes)+'</b>Likes</span>'+
    '<span><b>+'+kfmt(r.nf)+'</b>Follower</span><span><b>'+eur(r.pay)+'</b>verdient</span></div>'+
    '<p class="note">Likes zählen nur an diesem Post — es gibt keine Gesamt-Like-Zahl.</p>','Weiter')}
/* Preis: Familie/Partner zeigen. Erstes Mal meist Freude, ab dem zweiten
   Mal im Jahr kostet es Beziehung; bei Glaubwürdigkeit unter 40 kann ein
   Skandal daraus werden (vorhandener smStorm). Deterministisch gedeckelt. */
function kldFamilyPrice(){
  const S=kldEnsure();S.famN++;
  const people=typeof klPeople==='function'?klPeople():[];
  const partner=people.find(x=>x.id==='partner'),mama=people.find(x=>x.id==='mama');
  const who=partner||mama;if(!who)return{txt:'',rel:0,scandal:false};
  if(S.famN>=2){
    try{if(typeof bzRel==='function')bzRel(who.id,-2)}catch(e){}
    try{if(typeof bzRemember==='function')bzRemember(who.id,'Du stellst unser Privatleben zu oft auf Klick',-1)}catch(e){}
    let scandal=false;
    if(p.sm&&p.sm.trust<40&&typeof smStorm==='function'){
      scandal=true;smStorm('Skandal: Private Familienbilder auf Klick — die Zeitung fragt nach, Sponsoren werden nervös.')}
    return{rel:-2,scandal,txt:klsFirst(who.n)+' findet das zu viel Öffentlichkeit. Beziehung -2.'+
      (scandal?' Daraus wird ein Skandal.':'')}}
  return{rel:0,scandal:false,txt:''}}
const KLD_TEXTS=[['Gedanke des Tages','Manchmal ist ein ruhiger Tag der beste. 💭'],
  ['Danke an meine Leute','Ohne euch wäre das alles halb so schön. ❤️'],
  ['Neues Kapitel','Heute fängt etwas Neues an. Drückt mir die Daumen! 🍀'],
  ['Familie zeigen','Meine Lieblingsmenschen. Mehr braucht es nicht. ❤️']];
function kldTextPost(i){const S=kldEnsure(),gate=kldGate();
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  const T=KLD_TEXTS[i];if(!T)return{ok:false,txt:'Unbekannter Text.'};
  if(S.textN>=3)return{ok:false,txt:'Drei Text-Posts pro Jahr reichen.'};
  S.textN++; /* vor dem Post: Doppeltippen zählt nicht doppelt */
  const fam=i===3,price=fam?kldFamilyPrice():{txt:''};
  const r=kldOwnPost(fam?'paar':'meme',T[1],fam?1.1:.8);
  log('Klick-Text-Post: '+T[0]+' — '+kfmt(r.likes)+' Likes'+(r.pay?', '+eur(r.pay)+' verdient':'')+'.');
  save();render();kldResult('Gepostet!',r,price.txt);
  return{ok:true,likes:r.likes,pay:r.pay,price}}
const KLD_POLLS=['Was soll ich als Nächstes zeigen: Stadt oder Alltag?',
  'Live heute Abend — seid ihr dabei?','Mehr Familie oder mehr Arbeit im Feed?'];
function kldPoll(i){const S=kldEnsure(),gate=kldGate();
  if(gate||!S)return{ok:false,txt:gate||'Geht gerade nicht.'};
  const q=KLD_POLLS[i];if(!q)return{ok:false,txt:'Unbekannte Umfrage.'};
  if(S.pollN>=2)return{ok:false,txt:'Zwei Umfragen pro Jahr reichen.'};
  S.pollN++;
  const yes=clamp(Math.round(45+(p.sm.trust-50)*.5)+R(-12,12),5,95);
  S.poll={q,yes,a:p.age};
  const r=kldOwnPost('meme','📊 Umfrage: '+q+' — '+yes+' % sagen Ja!',1);
  if(yes>=60){p.sm.trust=clamp(p.sm.trust+2,10,100)}
  else if(yes<35){p.sm.trust=clamp(p.sm.trust-2,10,100)}
  log('Klick-Umfrage: '+yes+' % Ja — '+kfmt(r.likes)+' Likes.');
  save();render();
  kldResult('Umfrage läuft!',r,yes+' % sagen Ja. '+(yes>=60?'Deine Community steht hinter dir. Glaubwürdigkeit +2.':
    yes<35?'Das kam nicht gut an. Glaubwürdigkeit -2.':'Knappes Ergebnis.'));
  return{ok:true,yes,likes:r.likes,pay:r.pay}}
/* Für-dich-Mix: Bauen / Bürgermeister / Skandal als fremde Accounts.
   Nur wenn der Zustand im Leben wirklich da ist — keine Deko-Karten. */
function kldMixCards(){if(!p||!p.sm)return[];
  const L=[],sm=p.sm;
  const mk=(key,handle,name,sub,ty,cap,app,appLabel,mult)=>{
    const hh=klHash(key+':'+p.age+':'+(p.seed||0));
    L.push({key,handle,name,sub,ty,cap,app,appLabel,
      likes:Math.round(sm.fol*.05*(mult||1))+14+hh%36,comments:3+hh%48})};
  try{const bau=(typeof bauEnsure==='function'&&bauEnsure()||{}).bau||[];
    const pr=bau[bau.length-1];
    if(pr&&typeof bauName==='function'){
      const stufe=pr.fertig?'Eröffnung gefeiert':(typeof BAU_STUFEN!=='undefined'?BAU_STUFEN[clamp(pr.stufe-1,0,3)]:'Baustelle');
      mk('mix-bau','@stadtzeitung','Stadtzeitung','Bauen · '+stufe,'reise',
        '🏗️ '+bauName(pr)+': '+stufe+'. '+p.first+' '+p.last+' baut in der Stadt — die Zeitung schaut zu.',
        'stadt','Zur Stadt',1.25)}}catch(e){}
  try{const mayor=typeof gp8Mayor==='function'?gp8Mayor():!!(p.pol&&p.pol.lvl===2);
    if(mayor)mk('mix-rathaus','@rathaus','Rathaus','Bürgermeister · diese Woche','outfit',
      '🏛️ Bürgermeister/in '+p.first+' '+p.last+' im Rathaus: Bürgerstimmung '+(p.pol?p.pol.pop:50)+' %. Was sagt ihr?',
      'stadt','Zum Rathaus',1.3)}catch(e){}
  if(sm.stormY===p.age||sm.trust<35)
    mk('mix-skandal','@stadtzeitung','Stadtzeitung','Skandal · gerade aktuell','meme',
      '🗞️ Wirbel um '+p.first+' '+p.last+': Ein Klick-Post sorgt für Ärger. Sponsoren prüfen ihre Verträge.',
      'news','Zur Zeitung',1.4);
  return L}
function kldMixFeed(){return kldMixCards().map(c=>{
  const liked=p.sm.priv&&p.sm.priv.react&&p.sm.priv.react['connect:'+c.key]===p.age;
  const hh=klHash(c.key+p.age);
  return '<article class="post kl-post kl-connect kld-mix"><header>'+
    '<span class="kl-ring sm"><i>'+esc(klsInitials2(c.name))+'</i></span>'+
    '<span class="kl-ph"><b>'+esc(klsName(c.handle,32))+'</b><small>'+esc(klsName(c.name,32))+' · '+esc(klsClean(c.sub,40))+'</small></span>'+
    '<span class="kl-dots" aria-hidden="true">•••</span></header>'+
    klSvg(c.ty,c.key+':'+p.age,'kld'+hh,'art')+
    '<div class="pbody">'+klActions({key:'connect:'+c.key,heartAct:'kllike',heartArg:c.key,liked,comments:c.comments})+
    '<div class="likes"><b>'+kfmt(c.likes+(liked?1:0))+' Likes</b></div>'+
    '<p><b>'+esc(klsName(c.handle,32))+'</b> '+esc(klsClean(c.cap,160))+'</p>'+
    '<p class="com"><b>'+esc(FANS[hh%FANS.length])+'</b> '+esc(COMS[(hh>>>3)%COMS.length])+'</p>'+
    '<div class="kl-connectbtn"><button class="btn sm g" data-a="goto" data-g="'+esc(c.app)+'">'+esc(c.appLabel)+' →</button></div>'+
    '</div></article>'}).join('')}
/* Suche: Leute + Creator, Folgen direkt hier. Kein Freitext nötig —
   Liste ist die vorhandenen Leute, lang/Emoji-sicher gekürzt. */
function kldSearch(){
  if(kldGate()){toast(kldGate());return}
  const people=typeof klPeople==='function'?klPeople():[];
  const creators=typeof klsCreators==='function'?klsCreators():[];
  const opts=people.map(x=>[(klFollowed(x)?'✓ ':'')+klsName(x.n,32)+' · '+klsClean(x.role,30)+' — '+(klFollowed(x)?'Entfolgen':'Folgen'),
      ()=>{act('klfollow',x.id)}])
    .concat(creators.map(x=>[(klsCreatorFollowed(x)?'✓ ':'')+klsName(x.h,32)+' · '+klsName(x.niche,20)+' — '+(klsCreatorFollowed(x)?'Entfolgen':'Folgen'),
      ()=>{const r=klsCreatorFollow(x.h);toast(r.txt)}]))
    .concat([['Schließen',null]]);
  dialog('🔍 Suche auf Klick','Freunde, Familie und Creator — nur wem du folgst, erscheint in Stories, Gefolgt-Feed und Reels.',opts)}
/* Composer: Foto / Text / Live / Umfrage zuerst, bisherige Wege darunter */
function kldComposer(){const gate=kldGate();
  if(gate){toast(gate);return}
  const S=kldEnsure(),KS=typeof klsEnsure==='function'?klsEnsure():null;
  let moments=[];try{moments=(klConnects()||[]).filter(c=>!c.posted)}catch(e){}
  const opts=[
    ['📸 Foto posten',()=>{smTab='profil';render()}],
    ['✍️ Text posten ('+S.textN+'/3)',()=>{
      dialog('Text posten','Freiwillig. Familie zeigen kann ab dem zweiten Mal Beziehung kosten.',
        KLD_TEXTS.map((t,i)=>[t[0],()=>{const r=kldTextPost(i);if(!r.ok)toast(r.txt)}])
        .concat([['Doch nicht',null]]))}],
    ['📊 Umfrage starten ('+S.pollN+'/2)',()=>{
      dialog('Umfrage','Deine Community stimmt ab — Ergebnis wirkt auf die Glaubwürdigkeit.',
        KLD_POLLS.map((q,i)=>[q,()=>{const r=kldPoll(i);if(!r.ok)toast(r.txt)}])
        .concat([['Doch nicht',null]]))}]];
  if(p.age>=14)opts.push(['🔴 Live gehen',()=>{smTab='profil';try{act('k2_open')}catch(e){render()}}]);
  opts.push(['Story erstellen ('+(KS?KS.storyN:0)+'/3)',()=>klsStoryComposer()]);
  if(moments.length)opts.push(['Moment aus deinem Leben posten',()=>{
    dialog('Aus deinem Leben — posten?','Freiwillig: Erst dein Tipp macht daraus deinen Post.',
      moments.slice(0,5).map(c=>[klsClean(c.label,60),()=>{
        const r=klPostEvent(c.key);if(!r.ok)toast(r.txt||'Geht gerade nicht.')}])
      .concat([['Doch nicht',null]]))}]);
  opts.push(['🎬 Reel / Video im Kanal',()=>{smTab='kanal';render()}]);
  opts.push(['Abbrechen',null]);
  dialog('Posten','Alles freiwillig — nichts wird automatisch gepostet. Likes und Kommentare zählen nur pro Post.',opts)}
/* Reels-Viewer mit Weiter/Zurück (Wischen im Deck per scroll-snap-CSS) */
let kldReelIdx=0;
function kldReelOpen(key){
  const L=typeof klsReelList==='function'?klsReelList():[];
  let i=L.findIndex(x=>x.key===key);if(i<0)i=0;
  const r=L[i];if(!r)return{ok:false,txt:'Reel nicht gefunden.'};
  kldReelIdx=i;
  const S=typeof klsEnsure==='function'?klsEnsure():null;
  if(S)S.seen[r.key]=p.age;save();
  const next=L[i+1],prev=L[i-1];
  htmlDialog('<div class="kls-viewer kld-reelviewer"><div class="kls-segs" aria-hidden="true">'+
    L.map((x,k)=>'<i class="'+(k<i?'done':k===i?'now':'')+'"></i>').join('')+'</div>'+
    '<div class="kls-vhead"><span class="kl-ring sm"><i>'+(r.own?avatarSvg(p.age,34):esc(klsInitials2(r.n)))+'</i></span>'+
    '<span class="kl-ph"><b>'+esc(klsName(r.handle,32))+'</b><small>'+esc(klsName(r.n,40))+'</small></span></div>'+
    '<div class="kls-vmedia kls-vmedia-tall">'+klSvg(r.ty,r.seed,'kldrv'+klHash(r.key),'art kls-vart')+
    '<span class="kls-vplay" aria-hidden="true">'+klIc('play',true)+'</span>'+
    '<p class="kls-vcap">'+esc(klsClean(r.cap,120))+'</p></div>'+
    '<p class="note">▶ '+kfmt(r.views)+' Aufrufe an diesem Reel · '+(i+1)+' von '+L.length+
    (next?' · Weiter fürs nächste Reel':' · Letztes Reel')+'</p>'+
    (prev?'<div class="btns"><button type="button" class="btn g" data-a="kld_reel_prev">← Zurück</button></div>':'')+
    '</div>',
    next?'Weiter ↓':'Kommentare',
    ()=>{if(next)kldReelOpen(next.key);else if(typeof klsCommentsOpen==='function')klsCommentsOpen(r.key)});
  return{ok:true,reel:r,idx:i,total:L.length}}
HOOK.on('view:app',(h,id)=>{if(id!=='klick'||!p||!p.sm)return undefined;
  try{kldEnsure();
    const live=typeof k2Open!=='undefined'&&k2Open;
    if(smTab==='feed'&&!live){
      const mode=(typeof klsEnsure==='function'&&klsEnsure()||{}).mode||'fuerdich';
      let out=h;
      /* Suche oben rechts im Feed-Kopf */
      if(!out.includes('kld_search'))
        out=out.replace('<div class="kl-feedhead">',
          '<div class="kl-feedhead kld-feedhead"><button type="button" class="kld-searchbtn" data-a="kld_search" aria-label="Suche auf Klick">🔍</button>');
      if(mode==='fuerdich'){
        const mix=kldMixFeed();
        if(mix&&!out.includes('kld-mix')){
          const j=out.indexOf('<h3 class="sec">Deine Leute finden</h3>');
          out=j>=0?out.slice(0,j)+mix+out.slice(j):out+mix}}
      return out}
    if(smTab==='profil'&&!live&&!h.includes('kld-money')){
      const earn=Math.max(0,Math.round(p.sm.earn||0));
      const money='<section class="card kld-money"><h2 class="h">💶 Geld aus Klick</h2>'+
        row('Bisher verdient',eur(earn)+' über Posts, Umfragen, Sponsoren und Creator-Fonds')+
        row('Follower',kfmt(p.sm.fol)+' · '+p.sm.nposts+' Posts · Glaubwürdigkeit '+p.sm.trust+' %')+
        '<p class="note">Mehr Follower, mehr Likes pro Post, mehr Geld. Keine Gesamt-Like-Zahl.</p></section>';
      const i=h.indexOf('<div class="kl-gridhead">');
      return i>=0?h.slice(0,i)+money+h.slice(i):h+money}
  }catch(e){errLog(e,'kld-view')}
  return undefined},73,'klick-design');
HOOK.on('act',(id,arg)=>{try{
  if(id==='kls_compose'){kldComposer();return 1} /* vor 70er-Hook (prio 20) */
  if(id==='kls_reel'){const r=kldReelOpen(arg);if(!r.ok)toast(r.txt);return 1}
  if(id==='kld_search'){kldSearch();return 1}
  if(id==='kld_reel_prev'){const L=klsReelList();const r=L[kldReelIdx-1];
    if(r)kldReelOpen(r.key);return 1}
 }catch(e){errLog(e,'kld-act')}
 return undefined},15,'klick-design');
HOOK.on('prerender',()=>{try{if(p)kldEnsure()}catch(e){errLog(e,'kld-ensure')}},73,'klick-design');
try{if(typeof window!=='undefined')window.__kld={ensure:kldEnsure,mixCards:kldMixCards,
  mixFeed:kldMixFeed,composer:kldComposer,textPost:kldTextPost,poll:kldPoll,
  search:kldSearch,reelOpen:kldReelOpen,familyPrice:kldFamilyPrice}}catch(e){errLog(e,'kld-export')}
/* Gesamt-Block-Klammer steht am Ende von 74_zoom_fix.js. */
