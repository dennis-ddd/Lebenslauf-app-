/* ================= Handy-Startseite selbst gestalten =================
   Nur Erwachsenen-Smartphone (Stufe phone, hiHome aus
   53_handy_interface.js wird umhüllt, nicht geändert): Seite 1 zeigt
   die Apps, die der Spieler selbst gewählt hat, in seiner Reihenfolge
   — wie Android/Apple. App-Laden (store, bestehender Appstore aus
   32c_appstore.js) steht fest auf Seite 1 und kann nicht entfernt
   werden, damit neue Apps immer erreichbar bleiben. Bearbeiten-Modus
   per Knopf oder langem Druck auf ein Icon: Ziehen (Touch/Maus),
   ‹ ›-Knöpfe als Fallback, Entfernen per −, Hinzufügen aus der Liste
   aller sichtbaren Apps, Standard wiederherstellbar. Neue Apps
   (frisch installiert oder altersbedingt neu sichtbar) erscheinen
   automatisch auf der Startseite, solange Platz ist (max. 12 = 3
   Reihen); ist sie voll, stehen sie mit „Neu“ in der Hinzufügen-Liste.
   Dock (untere Leiste Familie/Chats/Stadt aus 41_vollbild.js), Seite 2
   (Alle Apps/Ordner/Suche) und Seite 3 bleiben unverändert; Dock-Apps
   stehen deshalb nicht doppelt im Raster. Spielzeugkiste, Schulranzen,
   Kinderhandy, Zukunft und klassisches Design bleiben unberührt.
   Save nur additiv: p.hs.start={apps:[…],known:[…]} neben p.hs.wall
   (vfEnsure), alte Saves bekommen die bisherige feste Belegung plus
   App-Laden. Kein neuer Spielwert, keine Aktion kostet etwas. */
const HS_MAX=12;
const HS_DOCK=['familie','chats','stadt']; /* stehen fest im Dock */
const HS_PIN='store'; /* App-Laden: immer auf Seite 1 */
const HS_DEFAULT=['inbox','bildung','jobs','liebe','klick','sport','bank','einst',
  'store','post','leben','kalender'];
const HS_FILL=['freizeit','shop','tagebuch','erfolge','news'];
let hsEdit=false,hsDrag=null,hsPress=null,hsSkipClick=0;
/* Alle Apps, die auf die Startseite dürfen: sichtbar (Alter/installiert),
   ohne Dock-Apps und ohne Kinderwelt-Sparschwein. */
function hsPool(){
  if(!p||!p.alive)return[];
  try{return Object.keys(APP).filter(id=>id!=='spar'&&!HS_DOCK.includes(id)&&visA(id))}
  catch(e){errLog(e,'hs-pool');return[]}}
function hsDefaultApps(pool){
  const out=[];
  const add=id=>{if(pool.includes(id)&&!out.includes(id)&&out.length<HS_MAX)out.push(id)};
  HS_DEFAULT.forEach(add);
  /* Frisch geladene/neue App sichtbar auf Seite 1, ersetzt letzten Standard-Platz */
  pool.filter(id=>p&&p.appSeen&&p.appSeen[id]===0&&!out.includes(id)).forEach(id=>{if(out.length>=HS_MAX)out.pop();out.splice(Math.min(9,out.length),0,id)});
  if(p&&p.homeApp)add(p.homeApp); /* bisheriger Neu-Slot bleibt erhalten */
  HS_FILL.forEach(add);
  pool.forEach(add);
  return out}
/* Zustand lesen/reparieren. Läuft bei jedem Zeichnen von Seite 1 und
   fängt kaputte Saves ab (falsche Typen, Dopplungen, Riesen-Listen,
   unbekannte/gelöschte Apps, Emoji-IDs). Gelöschte Laden-Apps fallen
   raus und gelten beim Neu-Laden wieder als neu. */
function hsEnsure(){
  if(!p||!p.alive)return null;
  const H=typeof vfEnsure==='function'?vfEnsure():(p.hs=p.hs&&typeof p.hs==='object'?p.hs:{});
  if(!H)return null;
  const pool=hsPool();
  let S=H.start;
  if(!S||typeof S!=='object'||Array.isArray(S)||!Array.isArray(S.apps)){
    /* Alter Save / erstes Mal: bisherige Belegung + App-Laden, alles
       Sichtbare gilt als bekannt (kein Neu-Schwall). */
    S=H.start={apps:hsDefaultApps(pool),known:pool.slice()};
    return S}
  const clean=L=>{const out=[];(Array.isArray(L)?L:[]).slice(0,200).forEach(id=>{
    if(typeof id==='string'&&pool.includes(id)&&!out.includes(id))out.push(id)});return out};
  S.apps=clean(S.apps).slice(0,HS_MAX);
  S.known=clean(S.known);
  S.apps.forEach(id=>{if(!S.known.includes(id))S.known.push(id)});
  /* Neue Apps erscheinen von selbst, solange Platz ist. */
  pool.forEach(id=>{
    if(S.known.includes(id))return;
    S.known.push(id);
    if(S.apps.length<HS_MAX&&!S.apps.includes(id))S.apps.push(id)});
  /* App-Laden fest auf Seite 1 (Platz 9 wie im Standard). */
  if(pool.includes(HS_PIN)&&!S.apps.includes(HS_PIN)){
    if(S.apps.length>=HS_MAX)S.apps.pop();
    S.apps.splice(Math.min(8,S.apps.length),0,HS_PIN)}
  return S}
function hsApps(){const S=hsEnsure();return S?S.apps.slice():[]}
function hsSave(){try{save()}catch(e){errLog(e,'hs-save')}}
function hsAdd(id){
  const S=hsEnsure();if(!S)return false;
  if(!hsPool().includes(id)){toast('Diese App ist gerade nicht verfügbar.');return false}
  if(S.apps.includes(id))return true; /* Doppel-Tipp: nichts doppelt */
  if(S.apps.length>=HS_MAX){toast('Startseite voll ('+HS_MAX+' Apps). Entferne erst eine App.');return false}
  S.apps.push(id);
  if(!S.known.includes(id))S.known.push(id);
  hsSave();render();return true}
function hsRemove(id){
  const S=hsEnsure();if(!S)return false;
  if(id===HS_PIN){toast('Der App-Laden bleibt auf der Startseite, damit du neue Apps laden kannst.');return false}
  const i=S.apps.indexOf(id);if(i<0)return false;
  S.apps.splice(i,1); /* known bleibt: kommt nicht von selbst zurück */
  hsSave();render();return true}
function hsMove(id,dir){
  const S=hsEnsure();if(!S)return false;
  const i=S.apps.indexOf(id),j=i+(dir<0?-1:1);
  if(i<0||j<0||j>=S.apps.length)return false; /* Rand: still nichts tun */
  const t=S.apps[i];S.apps[i]=S.apps[j];S.apps[j]=t;
  hsSave();render();return true}
/* Reihenfolge nach dem Ziehen übernehmen: nur vorhandene Apps, fehlende
   behalten ihre alte relative Reihenfolge hinten. */
function hsSetOrder(ids){
  const S=hsEnsure();if(!S)return false;
  const out=[];
  (Array.isArray(ids)?ids:[]).forEach(id=>{
    if(S.apps.includes(id)&&!out.includes(id))out.push(id)});
  S.apps.forEach(id=>{if(!out.includes(id))out.push(id)});
  S.apps=out.slice(0,HS_MAX);
  hsSave();return true}
function hsReset(){
  const S=hsEnsure();if(!S)return false;
  S.apps=hsDefaultApps(hsPool());
  hsSave();render();return true}
function hsTileEdit(id,i,n){
  const name=esc(APP[id][1]);
  return '<div class="hs-tile" data-hsid="'+id+'">'+
    '<div class="hs-drag" aria-label="'+name+' ziehen zum Anordnen">'+uiIc(id)+
    '<span class="hs-name">'+name+'</span></div>'+
    '<div class="hs-ctl">'+
    '<button data-a="hs_move" data-g="'+id+':-1" '+(i===0?'disabled ':'')+
      'aria-label="'+name+' einen Platz nach vorn">‹</button>'+
    (id===HS_PIN
      ?'<span class="hs-pin" title="App-Laden bleibt auf der Startseite" aria-label="App-Laden bleibt auf der Startseite">🔒</span>'
      :'<button class="hs-del" data-a="hs_remove" data-g="'+id+'" aria-label="'+name+' von der Startseite entfernen">−</button>')+
    '<button data-a="hs_move" data-g="'+id+':1" '+(i===n-1?'disabled ':'')+
      'aria-label="'+name+' einen Platz nach hinten">›</button>'+
    '</div></div>'}
function hsGridHtml(){
  const S=hsEnsure();if(!S)return '';
  const apps=S.apps;
  if(!hsEdit){
    return '<div class="apps hi-grid hs-grid" aria-label="Apps auf der Startseite, selbst gewählt">'+
      apps.map(id=>hiAppBtn(id,'hs-app')).join('')+'</div>'+
      '<div class="hs-bar"><button class="hs-citybtn" data-a="goto" data-g="stadt" aria-label="In die Stadt">🏙 Stadt</button>'+
      '<button class="hs-editbtn" data-a="hs_edit">✎ Startseite bearbeiten</button>'+
      '<span class="hs-hint">oder App lange drücken</span></div>'}
  const pool=hsPool(),rest=pool.filter(id=>!apps.includes(id));
  const full=apps.length>=HS_MAX;
  const addList=rest.length
    ?'<div class="hs-addlist">'+rest.map(id=>{
        const nw=p.appSeen&&p.appSeen[id]===0;
        return '<button class="hs-add" data-a="hs_add" data-g="'+id+'"'+(full?' disabled':'')+
          ' aria-label="'+esc(APP[id][1])+' zur Startseite hinzufügen">'+uiIc(id,'sm')+
          '<span>'+esc(APP[id][1])+(nw?' <b class="hs-new">Neu</b>':'')+'</span><b aria-hidden="true">＋</b></button>'}).join('')+'</div>'
    :'<p class="hs-note">Alle Apps sind schon auf der Startseite.</p>';
  return '<div class="hs-bar hs-bar-edit"><b>Startseite bearbeiten</b>'+
    '<span class="hs-hint">Ziehen oder ‹ › tippen · − entfernt</span>'+
    '<button class="hs-done" data-a="hs_done">Fertig</button></div>'+
    '<div class="hs-grid hs-editgrid" aria-label="Startseite anordnen">'+
    apps.map((id,i)=>hsTileEdit(id,i,apps.length)).join('')+'</div>'+
    '<section class="hs-addwrap" aria-label="Apps zur Startseite hinzufügen">'+
    '<h3>Apps hinzufügen <span>'+apps.length+' von '+HS_MAX+'</span></h3>'+
    (full?'<p class="hs-note">Startseite voll. Entferne erst eine App mit −.</p>':'')+addList+
    '<div class="hs-foot"><button class="hs-reset" data-a="hs_reset">Standard wiederherstellen</button>'+
    '<span class="hs-note">Dock unten und App-Laden bleiben fest. Entfernte Apps findest du weiter auf Seite „Alle Apps“.</span></div>'+
    '</section>'}
/* Nur das Raster auf Seite 1 ersetzen; Uhr, Suche, Panel, Seiten 2/3
   und Dock kommen unverändert aus hiHome. Findet sich das Raster
   nicht (anderes Design), bleibt das Original stehen. */
function hsPatch(h){
  if(!p||!p.alive||typeof vfStage!=='function'||vfStage()!=='phone')return h;
  if(typeof h!=='string'||!h.includes('hi-grid'))return h;
  const grid=hsGridHtml();if(!grid)return h;
  const out=h.replace(/<div class="apps hi-grid" aria-label="Apps auf dem Homescreen">[\s\S]*?<\/div>/,
    ()=>grid);
  if(out===h)return h;
  return out.replace('hi-phone','hi-phone hs-phone'+(hsEdit?' hs-editing':''))}
{const _hsHome=hiHome;hiHome=function(){
  const h=_hsHome.apply(this,arguments);
  try{return hsPatch(h)}catch(e){errLog(e,'hs-patch');return h}}}
HOOK.on('act',(id,arg)=>{
  if(id==='goto'||id==='appedit')hsEdit=false; /* Weggehen beendet Bearbeiten */
  if(!id||id.indexOf('hs_')!==0)return undefined;
  try{
    if(!p||!p.alive||typeof vfStage!=='function'||vfStage()!=='phone')return 1;
    if(id==='hs_edit'){hsEdit=true;render()}
    else if(id==='hs_done'){hsEdit=false;hsSave();render()}
    else if(id==='hs_add')hsAdd(arg);
    else if(id==='hs_remove')hsRemove(arg);
    else if(id==='hs_reset')hsReset();
    else if(id==='hs_move'){const m=/^(.+):(-?1)$/.exec(String(arg||''));
      if(m)hsMove(m[1],+m[2])}
  }catch(e){errLog(e,'hs-act')}
  return 1},25,'handy-startseite');
/* Langer Druck auf ein Startseiten-Icon öffnet Bearbeiten (wie
   Android/Apple). Capture + stopPropagation, damit das alte Ziehen
   aus 32j_app_ziehen.js (O.order, Seite „Alle Apps“) hier nicht
   dazwischenfunkt; dort bleibt es unverändert aktiv. Wischen zum
   Seitenwechsel bricht den langen Druck ab. */
function hsPressCancel(){if(hsPress){clearTimeout(hsPress.tm);hsPress=null}}
try{if(document.addEventListener){
  document.addEventListener('pointerdown',e=>{
    try{
      if(!p||!p.alive||tab!=='home'||e.button>0)return;
      const t=e.target;if(!t||!t.closest)return;
      if(hsEdit){
        const tile=t.closest('.hs-tile');
        if(!tile||t.closest('button'))return;
        if(hsDrag)return; /* zweiter Finger: ignorieren */
        hsDrag={el:tile,box:tile.parentNode,x:e.clientX,y:e.clientY,
          id:e.pointerId,on:false,gh:null,dx:0,dy:0};
        return}
      const a=t.closest('.hs-grid .app');
      if(!a||a.disabled)return;
      e.stopPropagation();
      if(hsPress){hsPressCancel();return} /* zweiter Finger bricht ab */
      const d=hsPress={x:e.clientX,y:e.clientY,id:e.pointerId,tm:null};
      d.tm=setTimeout(()=>{if(hsPress!==d)return;hsPress=null;
        hsEdit=true;hsSkipClick=Date.now();
        try{vib(25)}catch(x){}
        render()},450);
    }catch(err){errLog(err,'hs-press')}},true);
  document.addEventListener('pointermove',e=>{
    try{
      if(hsPress&&e.pointerId===hsPress.id){
        if(Math.hypot(e.clientX-hsPress.x,e.clientY-hsPress.y)>10)hsPressCancel();
        return}
      const d=hsDrag;if(!d||e.pointerId!==d.id)return;
      if(!d.on){
        if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=6)return;
        d.on=true;
        const r=d.el.getBoundingClientRect();
        d.dx=d.x-r.left;d.dy=d.y-r.top;
        const gh=d.gh=d.el.cloneNode(true);
        gh.classList.add('hs-ghost');gh.removeAttribute('data-hsid');
        gh.style.width=r.width+'px';
        gh.style.left=(e.clientX-d.dx)+'px';gh.style.top=(e.clientY-d.dy)+'px';
        document.body.appendChild(gh);
        d.el.classList.add('hs-dragsrc');
        document.body.classList.add('hs-dragging');
        try{vib(15)}catch(x){}}
      e.preventDefault();
      d.gh.style.left=(e.clientX-d.dx)+'px';
      d.gh.style.top=(e.clientY-d.dy)+'px';
      const under=document.elementFromPoint(e.clientX,e.clientY);
      const o=under&&under.closest?under.closest('.hs-tile'):null;
      if(o&&o!==d.el&&o.parentNode===d.box){
        const L=[...d.box.children],i=L.indexOf(d.el),j=L.indexOf(o);
        d.box.insertBefore(d.el,j>i?o.nextSibling:o)}
    }catch(err){errLog(err,'hs-drag')}}, {passive:false,capture:true});
  const hsDragEnd=e=>{
    try{
      if(hsPress&&e.pointerId===hsPress.id)hsPressCancel();
      const d=hsDrag;if(!d||e.pointerId!==d.id)return;
      hsDrag=null;
      if(!d.on)return;
      if(d.gh&&d.gh.remove)d.gh.remove();
      d.el.classList.remove('hs-dragsrc');
      if(document.body)document.body.classList.remove('hs-dragging');
      hsSkipClick=Date.now();
      const ids=[...d.box.querySelectorAll('.hs-tile')].map(x=>x.dataset.hsid);
      hsSetOrder(ids);render();
    }catch(err){errLog(err,'hs-dragend')}};
  document.addEventListener('pointerup',hsDragEnd,true);
  document.addEventListener('pointercancel',hsDragEnd,true);
  document.addEventListener('touchmove',e=>{
    if(hsDrag&&hsDrag.on)e.preventDefault()},{passive:false});
  /* Klick nach langem Druck/Ziehen nicht als App-Öffnen werten. */
  document.addEventListener('click',e=>{
    if(Date.now()-hsSkipClick<450&&e.target&&e.target.closest&&
       e.target.closest('.hs-grid,.hs-editgrid,.hs-tile')){
      e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('contextmenu',e=>{
    if(e.target&&e.target.closest&&e.target.closest('.hs-grid,.hs-editgrid'))
      e.preventDefault()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&hsEdit){hsEdit=false;render()}});
}}catch(e){errLog(e,'hs-gesture')}
try{if(typeof window!=='undefined')window.__hsStart={
  ensure:hsEnsure,apps:hsApps,add:hsAdd,remove:hsRemove,move:hsMove,
  setOrder:hsSetOrder,reset:hsReset,grid:hsGridHtml,patch:hsPatch,
  pool:hsPool,max:HS_MAX,edit:()=>hsEdit,
  setEdit:v=>{hsEdit=!!v;render()}}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer: schließt hier (Ende von 71_handy_startseite.js).
   Beim Einhängen die schließende Klammer am Ende von 69_dev_notizen.js
   entfernen und '71_handy_startseite.js' ans Ende von JS_REIHENFOLGE
   in build.py setzen (nach 70_…, falls vorhanden). */
