/* ================= v7.9: Echtes Handy im Vollbild =================
   Kein Webseiten-Rahmen mehr: Statusleiste, Begrüßung, Werte-Chips,
   Heute-Widget, Homescreen-Seiten zum Wischen, Ordner in der Mitte
   und Dock unten (Kontakte, Chats, +1 Jahr, Stadt). Apps öffnen sich
   im Handy mit Zurück-Knopf und Wisch-Geste vom linken Rand.
   Altersstufen bleiben eigenständig: Spielzeugkiste und Schulranzen
   als Gegenstand im Vollbild, Kinderhandy klobig mit Speicherbalken
   und Schlössern, Smartphone und Zukunfts-Glas wie entworfen.
   Hintergrundwahl je Stufe additiv im Save (p.hs.wall), alte Saves
   laden unverändert. Nur Darstellung und Handling, keine Balance. */
const VF_WALLS={
  kiste:[['Holz','linear-gradient(180deg,#F7D9A8,#EFB978)'],['Regenbogen','linear-gradient(160deg,#F6A6B2,#F9D976 45%,#9FD8C9)'],['Wiese','linear-gradient(170deg,#BFE8C8,#7FC98F 55%,#F7D9A8)'],['Sterne','linear-gradient(170deg,#2B2A5E,#5B4B9E 55%,#F2B33D)']],
  ranzen:[['Blauer Stoff','linear-gradient(165deg,#2E5E8C,#1E4066)'],['Stundenplan','linear-gradient(165deg,#FFF3D6,#F2B33D 55%,#2E5E8C)'],['Fußball','linear-gradient(165deg,#1E7A4C,#14503A 55%,#2E5E8C)'],['Weltraum','linear-gradient(165deg,#141B3D,#3B2E7A 55%,#1E4066)']],
  kinder:[['Nokia-Blau','linear-gradient(180deg,#16233A,#101826)'],['Tiefsee','linear-gradient(180deg,#0E2A33,#08141C)'],['Lila Display','linear-gradient(180deg,#241A3D,#120E24)'],['Grau','linear-gradient(180deg,#2A2F3A,#171B22)']],
  phone:null, /* = WALLS, Freischaltung wie bisher über Handy/Sammlung */
  future:[['Glas','radial-gradient(90% 60% at 10% 0%,rgba(127,231,255,.5),transparent 60%),radial-gradient(80% 50% at 100% 40%,rgba(180,156,255,.45),transparent 60%),linear-gradient(180deg,#0B2236,#120E2E)'],
    ['Aurora','radial-gradient(120% 60% at 0% 0%,rgba(123,75,224,.55),transparent 60%),radial-gradient(90% 50% at 100% 40%,rgba(19,179,166,.4),transparent 60%),rgba(14,8,28,.9)'],
    ['Neon','linear-gradient(160deg,#120C2E,#E5407A 55%,#2BD1E6)'],['Marmor','linear-gradient(160deg,#5A6275,#2A2F3A 50%,#7C8396)']]};
function vfStage(){
  const m=typeof kidMode==='function'?kidMode():null;
  if(m)return m;
  if(typeof eraOf==='function'&&eraOf()==='glass')return 'future';
  if(phoneTier()===0)return 'kinder';
  return 'phone'}
function vfEnsure(){
  if(!p)return null;
  if(!p.hs||typeof p.hs!=='object')p.hs={};
  if(!p.hs.wall||typeof p.hs.wall!=='object')p.hs.wall={};
  return p.hs}
function vfWallList(stage){return stage==='phone'?WALLS:(VF_WALLS[stage]||WALLS)}
function vfWallIdx(stage){
  const H=vfEnsure(),L=vfWallList(stage);
  let i=H&&H.wall[stage]!=null?+H.wall[stage]:(stage==='phone'?(O.wall||0):0);
  if(!(i>=0&&i<L.length))i=0;
  if(stage==='phone'&&!wallUsable(i))i=0;
  return i}
function vfWall(stage){const L=vfWallList(stage);return L[vfWallIdx(stage)][1]}
/* Zusatz-Apps in die Ordner aufnehmen, damit alles erreichbar bleibt */
try{
  if(typeof INBOXA!=='undefined'&&!APP.inbox)APP.inbox=INBOXA;
  const vfFoldAdd=(fid,id)=>{const f=FOLD.find(x=>x[0]===fid);if(f&&APP[id]&&!f[3].includes(id))f[3].push(id)};
  vfFoldAdd('social','zeitung');vfFoldAdd('geld','vermaechtnis');
  vfFoldAdd('freizeit','unterwelt');vfFoldAdd('system','inbox');
}catch(e){errLog(e,'vf-fold')}
const vfClock=()=>typeof clockTxt==='function'?clockTxt():'07:00';
const vfYear=()=>{try{return typeof yearNow==='function'?yearNow():''}catch(e){return ''}};
function vfBattery(){
  if(phoneOld())return 'Akku 9 %';
  const base=[62,78,86,94][phoneTier()]||78;
  const used=clockOn()?Math.max(0,Math.min(45,Math.round(((p.clock||420)-420)/20))):0;
  return 'Akku '+Math.max(8,base-used)+' %'}
function vfStatus(stage){
  const kid=stage==='kiste'||stage==='ranzen';
  const left=kid?(stage==='kiste'?'🧸 Spielzeugkiste':'🎒 Schulranzen')
    :'<b>'+vfClock()+'</b><span class="vfyr">'+vfYear()+'</span>';
  const mid=kid?esc(p.first)+' · '+p.age+' Jahre'
    :(stage==='kinder'?esc(cityName(p.seed)):'<i class="vfnotch" aria-hidden="true"></i>');
  const right=kid?eur(p.money)
    :(stage==='kinder'?'Netz':'5G')+' · '+vfBattery();
  return '<div class="vfstatus" aria-label="Statusleiste"><span class="vfs-l">'+left+'</span>'+
    '<span class="vfs-m">'+mid+'</span><span class="vfs-r">'+right+'</span></div>'+
    (stage==='kinder'?'<div class="vfstore" aria-label="Speicher fast voll"><span>Speicher 14 von 16 MB voll</span><i><b style="width:87%"></b></i></div>':'')}
function vfGreet(stage){
  const h=clockOn()?Math.floor((p.clock||420)/60)%24:9;
  const g=p.age<6?'Hallo':h<11?'Guten Morgen':h<18?'Guten Tag':'Guten Abend';
  const sub=stage==='kiste'?'Tippe auf etwas, um damit zu spielen.'
    :stage==='ranzen'?'Alles Wichtige steckt in deinem Ranzen.'
    :p.age+' Jahre · '+esc(cityName(p.seed))+' · '+eur(p.money)+(p.prison?' · Gefängnis':'');
  return '<div class="vfgreet"><small>'+sub+'</small><h1>'+g+', '+esc(p.first)+'</h1></div>'}
function vfChips(){
  const actTxt=unl()&&p.act>0?'∞ Aktionen':p.act===1?'1 Aktion':p.act+' Aktionen';
  return '<div class="vfchips" aria-label="Deine Werte">'+
    '<button data-a="goto" data-g="leben">😊 Glück <b>'+p.st.gl+'</b></button>'+
    '<button data-a="goto" data-g="leben">❤️ Gesundheit <b>'+p.st.ge+'</b></button>'+
    '<span>⚡ <b>'+actTxt+'</b> übrig</span></div>'}
function vfToday(){
  const F=typeof feed==='function'?feed():[];
  const last=p.log.filter(e=>!e.t.startsWith('Jahresbilanz')).slice(-1)[0];
  return '<div class="today vftoday"><div class="tdh"><b>Heute wichtig</b>'+
    (F.length>3?'<button class="lnk" data-a="goto" data-g="inbox">Alle '+F.length+'</button>':'')+'</div>'+
    (F.length?F.slice(0,3).map(x=>'<button class="tdi" data-a="goto" data-g="'+x.app+'">'+
      uiIc(x.app==='inbox'?'inbox':x.app,'sm')+'<span>'+esc(x.t)+'</span>'+svgI('<path d="M9 6l6 6-6 6"/>')+'</button>').join('')
      :'<div class="tdi none">'+svgI('<path d="M5 12l5 5 9-10"/>')+'<span>Alles erledigt.'+
        (last?' Zuletzt: '+esc(last.t):'')+'</span></div>')+'</div>'}
function vfExtras(){
  let h='';
  try{h+=fastCard()+fsCard()}catch(e){errLog(e,'vf-fast')}
  try{h+=pzCard()}catch(e){errLog(e,'vf-ziele')}
  try{const L=lifeLine();if(L)h+=L.replace('<section class="card llc">','<div class="llc in">').replace(/<\/section>$/,'</div>')}catch(e){errLog(e,'vf-linie')}
  return h}
function vfFolderBtns(){
  return FOLD.map(([fid,n,c,ids])=>{
    const L=ids.filter(visA);if(!L.length)return '';
    const b=L.reduce((s,id)=>{const x=badgeOf(id);return s+(typeof x==='number'?x:x?1:0)},0);
    return '<button class="fold" data-a="hfold" data-g="'+fid+'" aria-label="Ordner '+n+'">'+
      '<span class="fic">'+L.slice(0,4).map(id=>uiIc(id,'mini')).join('')+
      (b?'<span class="badge dot"></span>':'')+'</span><b>'+n+'</b><small>'+L.length+' App'+(L.length>1?'s':'')+'</small></button>'}).join('')}
function vfFolderSheet(){
  if(!homeF)return '';
  const f=FOLD.find(x=>x[0]===homeF);if(!f)return '';
  const L=f[3].filter(visA);
  return '<div class="fsheet" role="dialog" aria-modal="true" aria-label="Ordner '+f[1]+'">'+
    '<div class="fsh"><b>'+f[1]+'</b><button class="xbtn" data-a="hfold" data-g="" aria-label="Ordner schließen">×</button></div>'+
    '<div class="apps">'+L.map(uiAppBtn).join('')+'</div></div>'}
function vfLockedApps(stage){
  if(stage!=='kinder')return '';
  const ids=['klick','casino','bank','boerse','geschaefte','strasse'].filter(id=>APP[id]&&!visA(id));
  if(!ids.length)return '';
  return '<div class="hsec">Noch gesperrt</div><div class="apps vflocked">'+ids.map(id=>
    '<button class="app" disabled aria-label="'+esc(APP[id][1])+' gesperrt">'+
    uiIc(id).replace('</span>','<span class="vflock" aria-hidden="true">🔒</span></span>')+APP[id][1]+'</button>').join('')+'</div>'}
function vfAllApps(stage){
  const ids=orderedApps().map(a=>a[0]).filter(id=>visA(id));
  if(APP.inbox&&!ids.includes('inbox'))ids.push('inbox');
  if(editApps){
    return '<div class="apps edit">'+orderedApps().filter(a=>appVisible(a[0])).map(([id,n,c,ic,bg])=>
      '<button class="app'+(swapSel===id?' pick':'')+'" data-appname="'+esc(n.toLowerCase())+
      '" data-a="appswap" data-g="'+id+'"><span class="ic" style="background:'+(bg||hex(c))+'">'+
      '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg></span>'+n+'</button>').join('')+'</div>'+
      '<div class="phb"><span class="note">'+(swapSel?'Tippe auf den neuen Platz':'App antippen, dann den neuen Platz')+
      '</span>'+btn('appreset',null,'Zurücksetzen','g')+btn('appedit',null,'Fertig','o')+'</div>'}
  return '<div class="apps">'+ids.map(uiAppBtn).join('')+'</div>'+vfLockedApps(stage)}
function vfWallBtn(stage){
  return '<button class="vfwallbtn" data-a="vf_walls">🎨 Hintergrund ändern</button>'}
function vfPhoneHome(stage){
  const fav=favApps();
  const page1=vfGreet(stage)+vfChips()+vfToday()+
    (p.prison?'<p class="pnote">Du sitzt noch '+p.prison+' Jahr(e) im Gefängnis. Einige Apps sind gesperrt.</p>':'')+
    uxQuickHtml()+
    (fav.length?'<div class="hsec">Favoriten</div><div class="apps fav">'+fav.map(uiAppBtn).join('')+'</div>':'')+
    '<div class="hsec">Ordner</div><div class="folds">'+vfFolderBtns()+'</div>';
  const page2='<div class="hsec hsx">Alle Apps<span class="hsxb">'+
    '<button class="lnk srbtn" data-a="srch" aria-label="Suchen">'+
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>'+
    '<button class="lnk" data-a="goto" data-g="einst">Einstellungen</button></span></div>'+
    appSearchHtml(true)+recentHtml()+homeWidgets()+vfAllApps(stage)+
    '<div class="phb">'+btn('appedit',null,'Apps anordnen','g')+vfWallBtn(stage)+'</div>';
  const page3=vfExtras()||'<div class="today vftoday"><div class="tdi none"><span>Hier landen Ziele, Lebenslinie und Erinnerungen.</span></div></div>';
  return '<section class="phone vf vf-'+stage+' ph'+phoneTier()+(phoneOld()?' old':'')+(curFrame()?' frm':'')+
    '" style="--wall:'+vfWall(stage)+(curFrame()?';--frame:'+(curFrame()[0]==='#'?'linear-gradient('+curFrame()+','+curFrame()+')':curFrame()):'')+'">'+
    vfStatus(stage)+dayBar()+
    '<div class="vf-pages" aria-label="Homescreen-Seiten">'+
    '<div class="vf-page" data-vfpage="0">'+page1+'</div>'+
    '<div class="vf-page" data-vfpage="1">'+page2+'</div>'+
    '<div class="vf-page" data-vfpage="2">'+page3+'</div></div>'+
    '<div class="vf-dots" role="tablist" aria-label="Seite wählen">'+
    [0,1,2].map(i=>'<button data-a="vf_page" data-g="'+i+'" aria-label="Seite '+(i+1)+'" aria-selected="'+(i===0)+'"></button>').join('')+'</div>'+
    vfFolderSheet()+'</section>'}
function vfKidHome(stage){
  ensSpar();
  const T=KIDT[stage].filter(t=>t[2]==='spar'||appVisible(t[2])),used=T.map(t=>t[2]);
  const more=orderedApps().filter(a=>appVisible(a[0])&&!used.includes(a[0])&&!(p.prison&&!PRISON_APPS.includes(a[0])));
  const day=['Mo','Di','Mi','Do','Fr'],dn=(p.age+(p.seed||0))%5;
  const last=p.log.filter(e=>!e.t.startsWith('Jahresbilanz')).slice(-1)[0];
  const hero='<div class="kwhero">'+kimg(stage)+'<div class="kwht"><b>'+(stage==='kiste'?'Spielzeugkiste':'Schulranzen')+'</b>'+
    '<span>'+(stage==='kiste'?'Tippe auf etwas, um damit zu spielen.':'Alles, was später das Handy kann. Mit 10 bis 12 gibt es dein erstes Handy.')+'</span>'+
    '<button class="kwchip" data-a="goto" data-g="spar">'+kimg('sparschwein')+eur(p.money)+'</button></div></div>';
  const page1=(stage==='ranzen'?'<div class="kwplan" aria-label="Stundenplan">'+day.map((d,i)=>'<span'+(i===dn?' class="now"':'')+'>'+d+'</span>').join('')+'</div>':'')+
    vfGreet(stage)+hero+vfChips()+
    (last?'<button class="news" data-a="goto" data-g="leben"><small>Neuigkeit · Alter '+last.a+'</small>'+esc(last.t)+'</button>':'')+
    uxQuickHtml()+
    '<div class="kwgrid">'+T.map(([img,n,id])=>{const b=id==='spar'?0:badgeOf(id);
      return '<button class="kwi" data-a="goto" data-g="'+id+'">'+kimg(img)+'<span>'+n+'</span>'+(b?'<i class="kwb">'+b+'</i>':'')+'</button>'}).join('')+'</div>'+
    (stage==='ranzen'?'<div class="kwpocket">Vordertasche: '+eur(p.money)+'</div>':'');
  const page2='<div class="hsec">Mehr</div>'+
    (more.length?'<div class="kwmore"><div>'+more.map(([id,n,c,ic,bg])=>{const b=badgeOf(id);
      return '<button class="kwm" data-a="goto" data-g="'+id+'" aria-label="'+esc(n)+'"><span class="ic" style="background:'+(bg||hex(c))+'">'+
      '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg>'+(b?badgeTxt(id,b):'')+'</span><em>'+n+'</em></button>'}).join('')+'</div></div>'
      :'<p class="note">Hier ist noch nichts weiter drin.</p>')+
    '<div class="phb">'+vfWallBtn(stage)+'</div>';
  const page3=vfExtras()||'<div class="today vftoday"><div class="tdi none"><span>Hier landen deine Ziele und Erinnerungen.</span></div></div>';
  return '<section class="phone kidw vf vf-'+stage+' '+stage+'" style="--wall:'+vfWall(stage)+'">'+
    vfStatus(stage)+
    '<div class="vf-pages" aria-label="Seiten">'+
    '<div class="vf-page" data-vfpage="0">'+page1+'</div>'+
    '<div class="vf-page" data-vfpage="1">'+page2+'</div>'+
    '<div class="vf-page" data-vfpage="2">'+page3+'</div></div>'+
    '<div class="vf-dots" role="tablist" aria-label="Seite wählen">'+
    [0,1,2].map(i=>'<button data-a="vf_page" data-g="'+i+'" aria-label="Seite '+(i+1)+'" aria-selected="'+(i===0)+'"></button>').join('')+'</div>'+
    '</section>'}
{const _vh=viewHome;viewHome=function(){
  if(!p||!p.alive)return _vh();
  try{
    const stage=vfStage();
    if(O.homeClassic){
      return _vh().replace('<section class="phone','<section class="phone vf vf-classic vf-'+stage);
    }
    return (stage==='kiste'||stage==='ranzen')?vfKidHome(stage):vfPhoneHome(stage);
  }catch(e){errLog(e,'vf-home');return _vh()}}}
/* ---------- Hintergrundwahl (additiv im Save) ---------- */
function vfWallCard(){
  if(!p||!p.alive)return '';
  const stage=vfStage(),L=vfWallList(stage),cur=vfWallIdx(stage);
  const stageName={kiste:'Spielzeugkiste',ranzen:'Schulranzen',kinder:'Kinderhandy',phone:'Smartphone',future:'Zukunfts-Handy'}[stage];
  return '<section class="card"><h2 class="h">Homescreen-Hintergrund</h2>'+
    '<p class="note" style="margin-bottom:8px">Für deine Stufe: '+stageName+'. Die Wahl wird im Spielstand gespeichert.</p>'+
    '<div class="walls vfwalls">'+L.map((w,i)=>{
      const locked=stage==='phone'&&!wallUsable(i);
      return '<button class="wall" data-a="vf_wall" data-g="'+stage+':'+i+'" aria-pressed="'+(cur===i)+
        '" aria-label="'+esc(w[0])+(locked?' (gesperrt)':'')+'" title="'+esc(w[0])+'" style="background:'+w[1]+'"'+
        (locked?' disabled':'')+'>'+(locked?'🔒':'<span>'+esc(w[0])+'</span>')+'</button>'}).join('')+'</div></section>'}
{const _ve=viewEinst;viewEinst=function(){
  let h=_ve();
  try{
    if(typeof ETITLE!=='undefined'){ETITLE['Homescreen-Hintergrund']='look';ETITLE['Handy-Hintergrund']='look'}
    h=h.replace('<h2 class="h">Hintergrund</h2>','<h2 class="h">Handy-Hintergrund</h2>');
    if(typeof einTab!=='undefined'&&einTab!=='look')return h;
    return h+vfWallCard();
  }catch(e){errLog(e,'vf-einst');return h}}}
/* ---------- Aktionen, Animationen, Gesten ---------- */
let vfAnim='';
{const f=act;act=function(id,arg){
  if(id==='vf_page'){
    try{const pages=document.querySelector('.vf-pages');
      if(pages)pages.scrollTo({left:(+arg||0)*pages.clientWidth,behavior:lessMotion()?'auto':'smooth'});
    }catch(e){errLog(e,'vf-page')}
    return}
  if(id==='vf_walls'){
    try{if(typeof einTab!=='undefined')einTab='look'}catch(e){}
    tab='einst';render();return}
  if(id==='vf_wall'){
    try{const [stage,idx]=String(arg||'').split(':'),i=+idx,L=vfWallList(stage);
      if(L&&i>=0&&i<L.length&&!(stage==='phone'&&!wallUsable(i))){
        vfEnsure().wall[stage]=i;
        if(stage==='phone'){O.wall=i;saveO()}
        save();render();toast('Hintergrund: '+L[i][0])}
    }catch(e){errLog(e,'vf-wall')}
    return}
  if(id==='goto'&&arg&&arg!=='home')vfAnim='app';
  if(id==='goto'&&arg==='home')vfAnim='home';
  if(id==='hfold'&&arg)vfAnim='folder';
  return f(id,arg)}}
{const _au=ageUp;ageUp=function(){
  const before=p?p.age:null;
  const r=_au.apply(this,arguments);
  try{if(p&&before!=null&&p.age>before&&!noDom()&&!lessMotion()){
    document.body.classList.remove('vf-yearing');void document.body.offsetWidth;
    document.body.classList.add('vf-yearing');
    setTimeout(()=>document.body.classList.remove('vf-yearing'),750);
  }}catch(e){errLog(e,'vf-year')}
  return r}}
if(document.addEventListener){
  let vfTx=null,vfTy=null;
  document.addEventListener('touchstart',e=>{
    const t=e.touches&&e.touches[0];
    if(t&&t.clientX<28){vfTx=t.clientX;vfTy=t.clientY}else{vfTx=null}
  },{passive:true});
  document.addEventListener('touchend',e=>{
    if(vfTx==null)return;
    const t=e.changedTouches&&e.changedTouches[0],x0=vfTx;vfTx=null;
    if(!t||!p||!p.alive)return;
    const dx=t.clientX-x0;
    if(dx<70||Math.abs(t.clientY-(vfTy||0))>70)return;
    try{
      if(typeof homeF!=='undefined'&&homeF){act('hfold','');return}
      if(tab==='chats'&&typeof chatSel!=='undefined'&&chatSel){act('chat','');return}
      if(tab&&tab!=='home')act('goto','home');
    }catch(err){errLog(err,'vf-back')}
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||!p||!p.alive)return;
    try{
      const m=document.getElementById('modal');
      if(m&&m.classList.contains('on'))return;
      if(typeof homeF!=='undefined'&&homeF)return; /* Ordner schließt 39b_handy */
      if(tab&&tab!=='home')act('goto','home');
    }catch(err){errLog(err,'vf-esc')}});
}
/* ---------- Shell: kein Webseiten-Kopf, Dock unten ---------- */
const VF_ICON={
  kontakte:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3.4 2.5-5.6 5.5-5.6s5.5 2.2 5.5 5.6"/><path d="M16 5.5a3.2 3.2 0 0 1 0 5.6M17.5 14.7c1.9.7 3 2.4 3 5.3"/>',
  chats:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'};
function vfDock(){
  if(!document.querySelectorAll)return;
  const bar=document.querySelector('.age.tbar');if(!bar)return;
  const btns=[...bar.querySelectorAll('.tbb')];
  if(btns.length<4)return;
  btns.forEach(b=>{if(!b.dataset.vfOrig)b.dataset.vfOrig=b.dataset.g});
  const byOrig=g=>btns.find(b=>b.dataset.vfOrig===g);
  const home=tab==='home';
  bar.classList.toggle('vf-dock',home);
  const setBtn=(b,g,ic,label)=>{
    if(!b)return;
    if(b.dataset.g!==g||b.dataset.vflabel!==label){
      b.dataset.g=g;b.dataset.vflabel=label;
      b.innerHTML=svgI(ic)+'<span>'+label+'</span>';
    }};
  const mid=bar.querySelector('.tbup');
  if(home){
    const stage=vfStage();
    const kontakte=byOrig('home'),stadt=byOrig('stadt'),chats=byOrig('leben'),inbox=byOrig('inbox');
    setBtn(kontakte,'familie',VF_ICON.kontakte,'Kontakte');
    setBtn(chats,'chats',VF_ICON.chats,stage==='kiste'||stage==='ranzen'?'Funkgerät':'Chats');
    if(inbox)inbox.style.display='none';
    if(stadt)stadt.style.display=(typeof appVisible==='function'&&!appVisible('stadt'))?'none':'';
    /* Reihenfolge: Kontakte, Chats, +1 Jahr, Stadt */
    if(kontakte)bar.appendChild(kontakte);
    if(chats)bar.appendChild(chats);
    if(mid)bar.appendChild(mid);
    if(stadt)bar.appendChild(stadt);
    if(inbox)bar.appendChild(inbox);
  }else{
    btns.forEach(b=>{b.style.display=''});
    const handy=byOrig('home'),stadt=byOrig('stadt'),ich=byOrig('leben'),inbox=byOrig('inbox');
    setBtn(handy,'home',IC.phone,'Handy');
    setBtn(stadt,'stadt',IC.map,'Stadt');
    setBtn(ich,'leben',IC.user,'Ich');
    if(handy)bar.appendChild(handy);
    if(stadt)bar.appendChild(stadt);
    if(mid)bar.appendChild(mid);
    if(ich)bar.appendChild(ich);
    if(inbox)bar.appendChild(inbox);
  }
}
function vfPagesWire(){
  const pages=document.querySelector?document.querySelector('.vf-pages'):null;
  if(!pages||pages._vfWire)return;
  pages._vfWire=1;
  const dots=[...document.querySelectorAll('.vf-dots button')];
  const upd=()=>{
    const i=Math.max(0,Math.min(dots.length-1,Math.round(pages.scrollLeft/Math.max(1,pages.clientWidth))));
    dots.forEach((d,k)=>d.setAttribute('aria-selected',k===i?'true':'false'))};
  pages.addEventListener('scroll',()=>{try{upd()}catch(e){}},{passive:true});
  if(typeof editApps!=='undefined'&&editApps)pages.scrollLeft=pages.clientWidth;
  upd();
}
{const _r=render;render=function(){
  const r=_r.apply(this,arguments);
  try{
    if(document.body&&document.body.classList){
      const on=!!(p&&p.alive);
      document.body.classList.toggle('vf-on',on);
      document.body.classList.toggle('vf-home',on&&tab==='home');
      document.body.classList.toggle('vf-app',on&&tab!=='home'&&tab!=='stadt');
      document.body.classList.toggle('vf-city',on&&tab==='stadt');
      ['kiste','ranzen','kinder','phone','future'].forEach(s=>
        document.body.classList.toggle('vf-stage-'+s,on&&vfStage()===s));
      if(vfAnim&&!lessMotion()){
        document.body.classList.remove('vf-anim-app','vf-anim-home','vf-anim-folder');
        void document.body.offsetWidth;
        document.body.classList.add('vf-anim-'+vfAnim);
        setTimeout(()=>document.body.classList.remove('vf-anim-'+vfAnim),420);
      }
      vfAnim='';
    }
    vfDock();vfPagesWire();
    /* Statusleiste auch in Apps (im Handy, kein Webseiten-Kopf) */
    if(p&&p.alive&&tab!=='home'&&tab!=='stadt'&&document.querySelector){
      const view=document.getElementById('view');
      if(view&&!view.querySelector('.vfstatus')){
        const stage=vfStage();
        view.insertAdjacentHTML('afterbegin',
          '<div class="vf-appstatus" style="--wall:'+vfWall(stage)+'">'+vfStatus(stage)+'</div>');
      }
    }
  }catch(e){errLog(e,'vf-render')}
  return r}}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 41_vollbild.js. */
}
