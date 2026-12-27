/* ================= v7.25: Handy wie richtiges Interface =================
   Nur Erwachsenen-Smartphone (Stufe phone): Homescreen mit großer
   Uhrzeit, Wellen-Verlauf, Suchleiste, App-Icons mit Badges und Dock.
   Pop-Panel zum Runterziehen mit Schnell-Aktionen, Heute wichtig,
   Glück/Gesundheit/Aktionen und Weiter wie letztes Jahr/+1 Jahr.
   Spielzeugkiste, Schulranzen, Kinderhandy und Zukunft bleiben
   unverändert. Alle Apps/Ordner/Funktionen bleiben erreichbar
   (Seite 2: Neu & installiert, Favoriten, Ordner, alle Apps, Suche,
   Widgets, Anordnen, Hintergrund; Seite 3: Ziele/Lebenslinie).
   v7.33: feste Plätze + Neu-Slot statt Dock, benannte Seiten-Punkte,
   Richtungs-Wache bei der Panel-Geste. Save nur additiv (p.homeApp). */
let hiPanel=false;
function hiAppBtn(id,extra){
  if(!APP[id]||!visA(id))return '';
  const lock=p.prison&&!PRISON_APPS.includes(id),b=badgeOf(id),nw=p.appSeen&&p.appSeen[id]===0;
  return '<button class="app hi-app hi-app-'+id+(nw?' newapp':'')+(extra?' '+extra:'')+'" data-a="goto" data-g="'+id+'"'+
    (lock?' disabled':'')+' aria-label="'+esc(APP[id][1])+(nw?', neu installiert':'')+'">'+
    uiIc(id).replace('</span>',(!lock?(nw?'<span class="badge nb">Neu</span>':b?badgeTxt(id,b):''):'')+'</span>')+
    '<span class="hi-appname">'+esc(APP[id][1])+'</span></button>'}
function hiDateTxt(){
  const seasons=['Frühling','Sommer','Herbst','Winter'];
  const s=typeof seasonIdx==='function'?seasons[seasonIdx()]||'':'';
  return (s?s+' · ':'')+esc(cityName(p.seed))+' · '+vfYear()}
function hiQuickTiles(){
  const Q=uxQuick();
  let h=Q.map(([ico,lbl],i)=>'<button class="hi-q" data-a="ux_quick" data-g="'+i+'">'+
    '<span class="hi-bubble" aria-hidden="true">'+ico+'</span>'+lbl+'</button>').join('');
  const extra=[['🎓','Ausbildung','bildung'],['📸','Klick','klick'],['🏙️','Stadt','stadt']];
  h+=extra.filter(x=>x[2]==='stadt'||visA(x[2])).map(([ico,lbl,id])=>
    '<button class="hi-q" data-a="goto" data-g="'+id+'"><span class="hi-bubble" aria-hidden="true">'+
    ico+'</span>'+lbl+'</button>').join('');
  h+='<button class="hi-q" data-a="ux_undo"'+(typeof UX_UNDO!=='undefined'&&UX_UNDO?'':' disabled')+
    '><span class="hi-bubble" aria-hidden="true">↩︎</span>Rückgängig</button>';
  return h}
function hiPanelHtml(){
  if(!hiPanel)return '';
  const F=typeof feed==='function'?feed():[];
  const U=uxEnsure(),open=uxOpen();
  const actTxt=unl()&&p.act>0?'∞':p.act;
  const unreadN=typeof unread==='function'?unread():0;
  return '<section class="hi-panel" aria-label="Schnell-Panel">'+
    '<div class="hi-pstatus"><span>Lebenslauf · '+esc(cityName(p.seed))+'</span><span>5G · '+vfBattery()+'</span></div>'+
    '<div class="hi-ptime"><b>'+vfClock()+'</b><span>'+hiDateTxt()+'</span>'+
    '<button class="hi-pgear" data-a="goto" data-g="einst" aria-label="Einstellungen">⚙️</button></div>'+
    '<div class="hi-tiles">'+
    '<button class="hi-tile on" data-a="goto" data-g="leben"><span class="hi-bubble">⚡</span><span><b>'+actTxt+' Aktionen</b><small>heute übrig</small></span></button>'+
    '<button class="hi-tile" data-a="goto" data-g="leben"><span class="hi-bubble">😊</span><span><b>Glück '+p.st.gl+'</b><small>'+(p.st.gl>=70?'gut':p.st.gl>=40?'stabil':'niedrig')+'</small></span></button>'+
    '<button class="hi-tile" data-a="goto" data-g="leben"><span class="hi-bubble">❤️</span><span><b>Gesundheit '+p.st.ge+'</b><small>'+(p.st.ge>=70?'gut':p.st.ge>=40?'stabil':'niedrig')+'</small></span></button>'+
    '<button class="hi-tile'+(unreadN?' on':'')+'" data-a="goto" data-g="chats"><span class="hi-bubble">💬</span><span><b>'+unreadN+' Nachrichten</b><small>ungelesen</small></span></button>'+
    '</div>'+
    '<div class="hi-quick"><h3>Schnell-Aktionen</h3><div class="hi-qgrid">'+hiQuickTiles()+'</div></div>'+
    '<div class="hi-sliders">'+
    '<div class="hi-slider"><i style="width:'+clamp(p.st.gl,0,100)+'%"></i><span><b>😊 Glück</b><b>'+p.st.gl+'</b></span></div>'+
    '<div class="hi-slider"><i style="width:'+clamp(p.st.ge,0,100)+'%"></i><span><b>❤️ Gesundheit</b><b>'+p.st.ge+'</b></span></div></div>'+
    '<div class="hi-news"><h3>Heute wichtig</h3>'+
    (F.length?F.slice(0,2).map(x=>'<button class="hi-newsi" data-a="goto" data-g="'+x.app+'">'+
      uiIc(x.app==='inbox'?'inbox':x.app,'sm')+'<span>'+esc(x.t)+'</span></button>').join('')
      :'<p>Alles erledigt.</p>')+
    (open.length?'<p class="hi-open">⚠️ Offen: '+open.slice(0,2).map(o=>esc(o.t)).join(' · ')+'</p>':'')+
    '</div>'+
    '<div class="hi-media"><button data-a="ux_routine"'+(U.last.length&&p.act>0?'':' disabled')+
    '>▶ Weiter wie letztes Jahr</button><button data-a="hi_age">＋1 Jahr</button></div>'+
    '<button class="hi-handle" data-a="hi_panel" data-g="zu" aria-label="Panel hochziehen und schließen"></button>'+
    '</section>'}
function hiHome(){
  const fav=favApps();
  const isNew=id=>p.appSeen&&p.appSeen[id]===0;
  /* v7.33 Homescreen stabil: Seite 1 hat feste Plätze. Reihen 1-2 sind die
     festen Apps (Einstellungen immer dabei), Reihe 3 beginnt mit einem festen
     Slot für die zuletzt installierte/neue App, dann Post/Leben/Kalender.
     Kein Dock mehr (Familie/Chats/Stadt stehen in der unteren Leiste).
     Der Slot verdrängt keine feste App und die App bleibt nach dem ersten
     Öffnen an derselben Stelle — nur das Neu-Schild geht weg. p.homeApp
     merkt sich die Slot-App additiv im Save (alte Saves: wird hier gesetzt,
     neue App übernimmt den Slot, solange sie ungesehen ist). */
  let main=['inbox','bildung','jobs','liebe','klick','sport','bank','einst'].filter(id=>visA(id));
  ['freizeit','shop','tagebuch','erfolge','news'].forEach(id=>{if(main.length<8&&visA(id)&&!main.includes(id))main.push(id)});
  const row3=['post','leben','kalender'].filter(id=>visA(id)&&!main.includes(id));
  ['freizeit','shop','tagebuch','erfolge'].forEach(id=>{if(row3.length<3&&visA(id)&&!main.includes(id)&&!row3.includes(id))row3.push(id)});
  const fixed=[...main,...row3],barApps=['familie','chats','stadt'];
  const candidates=Object.keys(APP).filter(id=>visA(id)&&!fixed.includes(id)&&!barApps.includes(id)&&
    (isNew(id)||(typeof OPT!=='undefined'&&OPT[id]&&appInst(id))||id===p.homeApp));
  const unseen=candidates.filter(isNew);
  if(unseen.length&&!unseen.includes(p.homeApp))p.homeApp=unseen[0];
  if(!candidates.includes(p.homeApp))p.homeApp=candidates[0]||null;
  const slot=p.homeApp||(visA('store')&&!fixed.includes('store')?'store':null);
  const grid=[...main,...(slot?[slot]:[]),...row3];
  const h=clockOn()?Math.floor((p.clock||420)/60)%24:9;
  const greet=h<11?'Guten Morgen':h<18?'Guten Tag':'Guten Abend';
  const page1='<div class="hi-waves" aria-hidden="true"></div>'+
    '<button class="hi-pull" data-a="hi_panel" data-g="auf" aria-label="Schnell-Panel runterziehen">⌄ Runterziehen: Schnell-Aktionen</button>'+
    '<section class="hi-clock"><div class="hi-time">'+vfClock()+'</div>'+
    '<div class="hi-date">'+hiDateTxt()+'</div>'+
    '<div class="hi-greet">'+greet+', '+esc(p.first)+' · '+p.age+' Jahre · '+eur(p.money)+
    (p.prison?' · Gefängnis':'')+'</div></section>'+
    '<button class="hi-search" data-a="srch"><span>Apps, Orte, Leute suchen</span><span aria-hidden="true">⌕</span></button>'+
    '<div class="apps hi-grid" aria-label="Apps auf dem Homescreen">'+grid.map(id=>hiAppBtn(id)).join('')+'</div>';
  /* v7.33: „Weitere Apps“ + „Alle Apps“ sind eine Seite. Installierte/neue
     Apps stehen oben einmal, darunter Favoriten (ohne die oben gezeigten),
     Ordner und alle übrigen Apps — keine App zweimal auf dieser Seite
     (versteckte Suchtreffer und Widgets ausgenommen). */
  const favShown=fav.filter(id=>!candidates.includes(id));
  const allIds=orderedApps().map(a=>a[0]).filter(id=>visA(id)&&!candidates.includes(id));
  if(APP.inbox&&visA('inbox')&&!candidates.includes('inbox')&&!allIds.includes('inbox'))allIds.push('inbox');
  const page2=(typeof ls2AusbildungCard==='function'?ls2AusbildungCard():'')+
    (editApps?'<div class="hsec hsx">Alle Apps</div>'+vfAllApps('phone')
    :(candidates.length?'<div class="hsec">Neu &amp; installiert</div><div class="apps hi-grid hi-installed">'+
        candidates.map(id=>hiAppBtn(id)).join('')+'</div>':'')+
      (favShown.length?'<div class="hsec">Favoriten</div><div class="apps fav">'+favShown.map(uiAppBtn).join('')+'</div>':'')+
      '<div class="hsec">Ordner</div><div class="folds">'+vfFolderBtns()+'</div>'+
      '<div class="hsec hsx">Alle Apps<span class="hsxb">'+
      '<button class="lnk srbtn" data-a="srch" aria-label="Suchen">'+
      '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button></span></div>'+
      appSearchHtml(true)+homeWidgets()+
      '<div class="apps hi-allapps">'+allIds.map(id=>hiAppBtn(id)).join('')+'</div>'+
      '<div class="phb">'+btn('appedit',null,'Apps anordnen','g')+vfWallBtn('phone')+'</div>');
  const page3=vfExtras()||'<div class="today vftoday"><div class="tdi none"><span>Hier landen Ziele, Lebenslinie und Erinnerungen.</span></div></div>';
  const pageNames=['Start','Alle Apps','Ziele'];
  const dots='<div class="vf-dots hi-dots" role="tablist" aria-label="Homescreen-Seite wählen">'+
    pageNames.map((n,i)=>'<button data-a="vf_page" data-g="'+i+'" aria-label="Seite '+(i+1)+' von 3: '+n+'" aria-selected="'+(i===0)+'"><span>'+n+'</span></button>').join('')+'</div>';
  return '<section class="phone vf vf-phone hi-phone ph'+phoneTier()+(phoneOld()?' old':'')+(curFrame()?' frm':'')+
    '" style="background:linear-gradient(180deg,#fffaf5 0,#ffd7e6 55%,#bdeaff 100%);--wall:'+vfWall('phone')+(curFrame()?';--frame:'+(curFrame()[0]==='#'?'linear-gradient('+curFrame()+','+curFrame()+')':curFrame()):'')+'">'+
    vfStatus('phone')+dayBar()+
    '<div class="vf-pages" aria-label="Homescreen-Seiten, seitlich wischen für nächste Seite">'+
    '<div class="vf-page hi-page" data-vfpage="0">'+page1+'</div>'+
    '<div class="vf-page hi-page" data-vfpage="1">'+page2+'</div>'+
    '<div class="vf-page" data-vfpage="2">'+page3+'</div></div>'+dots+
    vfFolderSheet()+hiPanelHtml()+'</section>'}
{const _hiHome=viewHome;viewHome=function(){
  if(!p||!p.alive||O.homeClassic)return _hiHome.apply(this,arguments);
  try{if(vfStage()==='phone')return hiHome()}catch(e){errLog(e,'hi-home')}
  return _hiHome.apply(this,arguments)}}
{const _hiAct=act;act=function(id,arg){
  if(id==='hi_panel'){hiPanel=arg!=='zu';render();return}
  if(id==='hi_age'){hiPanel=false;if(typeof ageUp==='function')ageUp();return}
  if(id==='goto'||id==='ux_quick'||id==='ux_routine')hiPanel=false;
  return _hiAct.apply(this,arguments)}}
/* Runterziehen öffnet, Hochziehen schließt (nur Erwachsenen-Handy). */
try{if(document.addEventListener){
  let hiY=null,hiX=null,hiFromPanel=false,hiPanelTop=0;
  document.addEventListener('touchstart',e=>{
    const t=e.touches&&e.touches[0];if(!t||!p||tab!=='home'){hiY=null;hiX=null;return}
    const phone=e.target&&e.target.closest?e.target.closest('.hi-phone'):null;
    if(!phone){hiY=null;hiX=null;return}
    const panel=e.target.closest?e.target.closest('.hi-panel'):null;
    hiFromPanel=!!panel;hiPanelTop=panel?panel.scrollTop:0;
    const page=e.target.closest?e.target.closest('.vf-page'):null;
    const pageScrolled=page&&page.scrollTop>2;
    hiY=(!hiPanel&&t.clientY<150&&!pageScrolled)||hiFromPanel?t.clientY:null;
    hiX=hiY==null?null:t.clientX;
  },{passive:true});
  document.addEventListener('touchend',e=>{
    if(hiY==null)return;
    const t=e.changedTouches&&e.changedTouches[0],y0=hiY,x0=hiX,fromPanel=hiFromPanel,panelTop=hiPanelTop;
    hiY=null;hiX=null;hiFromPanel=false;
    if(!t)return;
    const dy=t.clientY-y0,dx=x0==null?0:t.clientX-x0;
    /* v7.33 Richtungs-Wache: Panel nur, wenn senkrecht dominiert —
       seitliches Wischen mit Runter-Drift wechselt die Seite. */
    if(Math.abs(dy)<=Math.abs(dx))return;
    if(!fromPanel&&!hiPanel&&dy>55)act('hi_panel','auf');
    else if(fromPanel&&hiPanel&&panelTop<=2&&dy<-55)act('hi_panel','zu');
  },{passive:true});
}}catch(e){errLog(e,'hi-gesture')}
try{if(typeof window!=='undefined')window.__handyInterface={
  panel:()=>hiPanel,setPanel:v=>{hiPanel=!!v;render()}}}catch(e){errLog(e)}

/* v7.27: App-Öffnungs-Animation wie richtiges Handy.
   Klick wird in Capture-Phase vermessen (Icon-Position), nach dem
   Render zoomt ein Icon-Klon zur Vollfläche, App darunter wächst
   aus derselben Ecke. Nur transform/opacity, ca. 320ms. */
let hiZoomFrom=null,hiZoomBusy=false;
function hiZoomCapture(e){
  try{
    if(!p||!p.alive||lessMotion()||hiZoomBusy)return;
    const b=e.target&&e.target.closest?e.target.closest('[data-a="goto"]'):null;
    if(!b||b.disabled)return;
    const id=b.dataset&&b.dataset.g;
    if(!id||id==='home'||id==='stadt'||!APP[id])return;
    if(tab!=='home'&&!hiPanel)return;
    if(typeof vfStage==='function'&&vfStage()!=='phone')return;
    const ic=b.querySelector?b.querySelector('.ic,.hi-bubble'):null;
    const r=(ic||b).getBoundingClientRect();
    if(!r||r.width<8)return;
    hiZoomFrom={id,x:r.left,y:r.top,w:r.width,h:r.height,
      html:ic?ic.outerHTML:'',bg:ic?getComputedStyle(ic).backgroundImage+'|'+getComputedStyle(ic).backgroundColor:''};
  }catch(err){hiZoomFrom=null}
}
try{if(document.addEventListener)document.addEventListener('click',hiZoomCapture,true)}catch(e){errLog(e,'hi-zoom-cap')}
function hiZoomPlay(from){
  try{
    if(!from||lessMotion()||!document.body||!document.createElement)return;
    const view=document.getElementById('view');if(!view)return;
    const vr=view.getBoundingClientRect();
    const o=document.createElement('div');o.className='hi-app-zoom';o.setAttribute('aria-hidden','true');
    o.innerHTML=from.html||'';
    const bg=String(from.bg||'').split('|');
    o.style.left=from.x+'px';o.style.top=from.y+'px';
    o.style.width=from.w+'px';o.style.height=from.h+'px';
    if(bg[0]&&bg[0]!=='none')o.style.backgroundImage=bg[0];
    if(bg[1])o.style.backgroundColor=bg[1];
    document.body.appendChild(o);hiZoomBusy=true;
    document.body.style.setProperty('--hi-ox',(from.x+from.w/2-vr.left)+'px');
    document.body.style.setProperty('--hi-oy',(from.y+from.h/2-vr.top)+'px');
    document.body.classList.remove('hi-app-opening');void document.body.offsetWidth;
    document.body.classList.add('hi-app-opening');
    const dx=vr.left-from.x,dy=vr.top-from.y,sx=vr.width/from.w,sy=vr.height/from.h;
    if(o.animate)o.animate([
      {transform:'translate(0,0) scale(1,1)',borderRadius:'18px',opacity:1},
      {transform:'translate('+dx*.72+'px,'+dy*.72+'px) scale('+(1+(sx-1)*.72)+','+(1+(sy-1)*.72)+')',borderRadius:'6px / 3px',opacity:.55,offset:.72},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',borderRadius:'4px / 2px',opacity:0}
    ],{duration:320,easing:'cubic-bezier(.2,.85,.25,1)',fill:'forwards'});
    setTimeout(()=>{o.remove();hiZoomBusy=false;
      if(document.body)document.body.classList.remove('hi-app-opening')},350);
  }catch(err){hiZoomBusy=false;errLog(err,'hi-zoom')}
}
{const _hiZoomAct=act;act=function(id,arg){
  const from=(id==='goto'&&hiZoomFrom&&hiZoomFrom.id===arg)?hiZoomFrom:null;
  hiZoomFrom=null;
  const r=_hiZoomAct.apply(this,arguments);
  if(from&&tab===arg)hiZoomPlay(from);
  if(id==='goto'&&arg==='home'&&!lessMotion()&&document.body){
    document.body.classList.remove('hi-app-closing');void document.body.offsetWidth;
    document.body.classList.add('hi-app-closing');
    setTimeout(()=>document.body&&document.body.classList.remove('hi-app-closing'),320);
  }
  return r}}
try{if(typeof window!=='undefined')window.__handyInterface=Object.assign(window.__handyInterface||{},{zoom:()=>hiZoomBusy})}catch(e){errLog(e)}

/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 54_momente.js. */
