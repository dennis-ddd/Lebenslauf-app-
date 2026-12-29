/* ================= Name auf der Fassade + Lage-/Feature-Preise =================
   Dennis (Bilder mit blauen Markierungen): Name direkt auf dem Gebäude wie
   Werbetafel oder Neonschrift, variierend — nicht nur schwebendes Schild.
   Lage und Feature-Auswahl preislich eingestuft: Mitte und weiter oben in
   der Stadt teurer, außen/Südufer günstiger.
   Nur Bestehendes verbunden: Bauart/Namen (v7.36), Bauplatz-Tippen (v7.37),
   DIST-Lagepreise, eigene Gebäude in der 3D-Stadt.
   Additiv im Save: pr.fassade / bau.fassade / p.biz.frontFassaden[k]
   = {art,groesse,licht,anim}. Alte Saves ohne Feld: Standard nach Bauart,
   kostenlos. Kein Save-Break, kein neues System. */
const FAS_ART=[
 {id:'holz',n:'Holzschild',pr:0,d:'Warm, handgemacht — passt zu Klassisch/Fachwerk'},
 {id:'werbetafel',n:'Werbetafel',pr:8000,d:'Große Tafel an der Fassade, von weitem lesbar'},
 {id:'glas',n:'Glas & Licht',pr:15000,d:'Dunkles Glas, helle Schrift, moderner Look'},
 {id:'gold',n:'Goldbuchstaben',pr:25000,d:'Schwarz und Gold, wie ein teures Hotel'},
 {id:'neon',n:'Neonschrift',pr:35000,d:'Leuchtende Röhren-Schrift an der Wand'},
 {id:'dach',n:'Dach-Werbetafel',pr:50000,d:'Riesige Tafel auf dem Dach, sieht die ganze Straße'}];
/* Mittel ist die inklusive Standardgröße (0 €): Standardschild kostet
   wirklich nichts, nur darüber wird es teurer. Faktoren etwas größer als
   v7.38, damit der Name auch aus der Stadt-Übersicht lesbar ist. */
const FAS_GROESSE=[
 {id:'klein',n:'Klein',pr:0,f:.66},{id:'mittel',n:'Mittel',pr:0,f:.94},
 {id:'gross',n:'Groß',pr:8000,f:1.18},{id:'riesig',n:'Riesig',pr:26000,f:1.5}];
const FAS_LICHT=[
 {id:'aus',n:'Kein Licht',pr:0},{id:'warm',n:'Warmlicht',pr:6000},
 {id:'neonlicht',n:'Neon-Glühen',pr:18000}];
const FAS_ANIM=[
 {id:'keine',n:'Still',pr:0},{id:'pulsieren',n:'Pulsieren',pr:10000},
 {id:'laufschrift',n:'Laufschrift',pr:22000},{id:'farbwechsel',n:'Farbwechsel',pr:30000}];
const FAS_FELDER=[['art','Schildart',FAS_ART],['groesse','Größe',FAS_GROESSE],
 ['licht','Licht',FAS_LICHT],['anim','Animation',FAS_ANIM]];
const fasFind=(liste,id)=>liste.find(x=>x.id===id)||liste[0];
/* Standard-Schild folgt der Bauart (kostenlos, alte Saves sehen sofort gut aus) */
function fasStandard(stil){const art={klassisch:'holz',modern:'glas',fachwerk:'holz',
  ziegel:'werbetafel',gruen:'holz',neon:'neon'}[stil]||'holz';
  return{art,groesse:'mittel',licht:art==='neon'?'neonlicht':'aus',anim:'keine'}}
function fasNorm(cfg,stil){const s=fasStandard(stil);if(!cfg||typeof cfg!=='object')return s;
  return{art:fasFind(FAS_ART,cfg.art).id,groesse:fasFind(FAS_GROESSE,cfg.groesse).id,
    licht:fasFind(FAS_LICHT,cfg.licht).id,anim:fasFind(FAS_ANIM,cfg.anim).id}}
/* Namen graphem-sicher kürzen: Emoji/ZWJ/Familien-Emoji nie zerschneiden */
function fasGrapheme(s){s=String(s||'');
  try{if(typeof Intl!=='undefined'&&Intl.Segmenter)
    return[...new Intl.Segmenter('de',{granularity:'grapheme'}).segment(s)].map(x=>x.segment)}
  catch(e){}
  return Array.from(s)}
function fasNameClean(s,max){const t=String(s||'').replace(/[\u0000-\u001f\u007f]/g,' ')
  .replace(/\s+/g,' ').trim();return fasGrapheme(t).slice(0,max||28).join('').trim()}
/* Lage-Faktor: DIST-Viertel × Position. Mitte teuer, oben (Norden, j klein)
   teurer, außen und Südufer (j=9) günstig. */
function fasPosFaktor(i,j){if(j===9)return .5;
  const norm=Math.hypot(i-3.5,j-3.5)/4.95;         /* 0 Mitte … 1 Ecke */
  const mitte=1.45-.65*norm,oben=1.22-(j/7)*.44;   /* oben 1,22 … unten ,78 */
  return mitte*oben/1.1}
function fasLageFaktor(info){if(!info)return 1;
  const d=info.dist==null?2:info.dist,v=DIST[d]?DIST[d][1]:1;
  if(info.i==null||info.j==null)return v;
  return v*fasPosFaktor(info.i,info.j)}
function fasBasis(cfg){cfg=fasNorm(cfg);
  return fasFind(FAS_ART,cfg.art).pr+fasFind(FAS_GROESSE,cfg.groesse).pr+
    fasFind(FAS_LICHT,cfg.licht).pr+fasFind(FAS_ANIM,cfg.anim).pr}
function fasPreis(cfg,info){return Math.round(fasBasis(cfg)*fasLageFaktor(info)/100)*100}
function fasDelta(alt,neu,info){return Math.max(0,fasPreis(neu,info)-fasPreis(alt,info))}
function fasLageTxt(info){if(!info)return'';
  if(info.j===9)return'Hinterm Fluss · günstigste Lage';
  /* Ohne Zelle (z. B. nächstes Bauprojekt) zählt nur das Viertel. */
  const f=(info.i==null||info.j==null)?fasLageFaktor(info):fasPosFaktor(info.i,info.j);
  return f>=1.18?'Mitte/oben · Premiumlage':f>=.95?'Gute Lage':f>=.75?'Normale Lage':'Außen · günstig'}
/* Lage-Faktor lesbar: ×1,61 / ×0,57 (deutsches Komma) */
function fasFaktorTxt(info){return '×'+fasLageFaktor(info).toFixed(2).replace('.',',')}
/* Preis-Aufschlüsselung in einem Satz: Basis × Lage = Auswahl, jetziges
   Schild wird angerechnet, nur die Differenz ist der Aufpreis. */
function fasPreisTxt(alt,cur,info,altLabel){
  const basis=fasBasis(cur),gesamt=fasPreis(cur,info),altWert=fasPreis(alt,info),
    delta=Math.max(0,gesamt-altWert);
  return 'Auswahl '+eur(basis)+' × Lage '+fasFaktorTxt(info)+' = <b>'+eur(gesamt)+
    '</b> · '+(altLabel||'dein jetziges Schild zählt')+' '+eur(altWert)+' · '+
    (delta?'Aufpreis <b>'+eur(delta)+'</b>'
      :gesamt<altWert?'Aufpreis <b>0 €</b> (günstiger geht, aber kein Geld zurück)'
      :'Aufpreis <b>0 €</b>')}
/* Lange Namen zweizeilig, nach gemessener Breite ausgewogen statt nach
   Zeichenzahl (misst über die übergebene Messfunktion). */
function fasZeilen(txt,mess){
  const woerter=txt.split(' ');
  if(woerter.length<2||fasGrapheme(txt).length<=13)return[txt];
  let best=null,bestW=1e18;
  for(let k=1;k<woerter.length;k++){
    const a=woerter.slice(0,k).join(' '),b=woerter.slice(k).join(' ');
    const w=Math.max(mess(a),mess(b));
    if(w<bestW){bestW=w;best=[a,b]}}
  return best||[txt]}
/* Name IMMER passend (Dennis): erst Zeilen ausbalancieren, Schrift
   schrumpfen, ein langes Wort graphem-sicher auf 2 Zeilen brechen und
   erst als letzte Rettung mit … kürzen — nie über die Tafel hinaus,
   nie Emoji/ZWJ zerschneiden. mess(txt,fs) misst echte Pixelbreite. */
function fasTextFit(txt,mess,maxW,startFs,minFs,maxFs2){
  minFs=minFs||20;let fs=startFs;
  let zeilen=fasZeilen(txt,z=>mess(z,100));
  if(zeilen.length>1)fs=Math.min(fs,maxFs2||86);
  const passt=()=>zeilen.every(z=>mess(z,fs)<=maxW);
  while(fs>minFs&&!passt())fs-=2;
  if(!passt()&&zeilen.length===1){
    const g=fasGrapheme(zeilen[0]);
    if(g.length>4){let best=null,bestW=1e18;
      for(let k=2;k<g.length-1;k++){const a=g.slice(0,k).join(''),
        b=g.slice(k).join(''),w=Math.max(mess(a,100),mess(b,100));
        if(w<bestW){bestW=w;best=[a,b]}}
      if(best){zeilen=best;fs=Math.min(fs,maxFs2||86);
        while(fs>minFs&&!passt())fs-=2}}}
  if(!passt())zeilen=zeilen.map(z=>{let g=fasGrapheme(z);
    while(g.length>1&&mess(g.join('')+'…',fs)>maxW)g.pop();
    return g.join('')+'…'});
  return{zeilen,fs}}
/* Konfiguration eines eigenen Gebäudes lesen (Save oder Standard) */
function fasVonOwn(o){if(!o)return fasStandard();
  if(o.id&&String(o.id).startsWith('f_'))return fasNorm(
    ((p.biz||{}).frontFassaden||{})[String(o.id).slice(2)],o.stil);
  if(o.id&&String(o.id)[0]==='p'){const pr=(p.props||[]).find(x=>'p'+x.id===o.id);
    if(pr)return fasNorm(pr.fassade,pr.stil||o.stil)}
  if(o.kind==='legacy'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===o.id);
    if(pr)return fasNorm(pr.fassade,pr.stil||o.stil)}
  return fasNorm(o.fassade,o.stil)}
function fasSetzen(kind,id,cfg){cfg=fasNorm(cfg);
  if(kind==='prop'){const pr=(p.props||[]).find(x=>String(x.id)===String(id));
    if(pr)pr.fassade=cfg;return cfg}
  if(kind==='bau'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===id);
    if(pr)pr.fassade=cfg;return cfg}
  if(kind==='front'){p.biz.frontFassaden=p.biz.frontFassaden||{};
    p.biz.frontFassaden[id]=cfg;return cfg}
  return cfg}
function fasAktuell(kind,id,stil){
  if(kind==='prop'){const pr=(p.props||[]).find(x=>String(x.id)===String(id));
    return fasNorm(pr&&pr.fassade,(pr&&pr.stil)||stil)}
  if(kind==='bau'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===id);
    return fasNorm(pr&&pr.fassade,(pr&&pr.stil)||stil)}
  if(kind==='front')return fasNorm(((p.biz||{}).frontFassaden||{})[id],
    ((p.biz||{}).frontStile||{})[id]||stil);
  return fasStandard(stil)}
function fasInfoVon(kind,id){
  let zelle=null,dist=2;
  if(kind==='prop'){const pr=(p.props||[]).find(x=>String(x.id)===String(id));
    if(pr){zelle=pr.zelle;dist=pr.d}}
  if(kind==='bau'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===id);
    if(pr){zelle=pr.zelle;dist=pr.d}}
  if(kind==='front'){zelle=((p.biz||{}).frontZellen||{})[id];
    const o=ownList().find(x=>x.id==='f_'+id);if(o&&o.dist!=null)dist=o.dist}
  const z=zelle&&typeof bpParse==='function'?bpParse(zelle):null;
  return z?{i:z.i,j:z.j,dist:z.j===9?6:dist}:{dist}}
/* ownList/cityOpts: Fassade mitgeben, Szene bei Änderung neu bauen */
{const _ol=ownList;ownList=function(){const L=_ol();try{
  L.forEach(o=>{o.fassade=fasVonOwn(o)});
 }catch(e){errLog(e,'fas-own')}return L}}
{const _co=cityOpts;cityOpts=function(){const o=_co();try{
  /* Kompakter Schlüssel statt JSON je Gebäude (cityOpts läuft oft) */
  o.key+='|fas:'+ownList().map(x=>{const f=x.fassade||{};
    return x.id+':'+f.art+'/'+f.groesse+'/'+f.licht+'/'+f.anim}).join(',');
 }catch(e){errLog(e)}return o}}
/* ---------- 3D: Name als Tafel direkt auf der Fassade ----------
   Performance: eine geteilte Einheits-Geometrie für alle Tafeln (Skalierung
   je Mesh), geteilte Rahmen-/Pfosten-/Glow-Materialien, Textur-Cache je
   Name+Config innerhalb der Szene, Auflösung nach Größe (klein 512,
   mittel 768, groß/riesig/Dach 1024). Rahmen ist in die Textur gebacken
   statt eigenes Mesh; Glow nur auf der Hauptfläche statt auf jeder Seite. */
let fasTexCache={},fasGeo=null,fasStats={tex:0,mesh:0,gebaeude:0};
function fasShared(){
  if(fasGeo)return fasGeo;
  fasGeo={plane:keep(new THREE.PlaneGeometry(1,1)),
    post:keep(new THREE.CylinderGeometry(.09,.09,1.5,6)),
    postMat:keep(new THREE.MeshLambertMaterial({color:0x3A3F4A})),
    glowWarm:keep(new THREE.MeshBasicMaterial({color:0xFFD27A,transparent:true,
      opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending})),
    glowNeon:keep(new THREE.MeshBasicMaterial({color:0xFF6BD6,transparent:true,
      opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending}))};
  return fasGeo}
function fasTexture(name,cfg,stil){
  const res=cfg.art==='dach'||cfg.groesse==='gross'||cfg.groesse==='riesig'?1024
    :cfg.groesse==='mittel'?768:512;
  const key=name+'|'+cfg.art+'|'+cfg.licht+'|'+cfg.anim+'|'+stil+'|'+res;
  if(fasTexCache[key])return fasTexCache[key];
  fasStats.tex++;
  const c=document.createElement('canvas');c.width=res;c.height=Math.round(res*224/1024);
  const x=c.getContext('2d');x.scale(res/1024,res/1024);
  const art=cfg.art;
  const stilCol='#'+(stilOf(stil).schild>>>0).toString(16).padStart(6,'0');
  const pal={holz:{bg:'#5E4028',bg2:'#7D5838',fg:'#FFF6DE',rand:'#3E2A18',font:'Georgia,serif',ls:'1px'},
    werbetafel:{bg:'#F6C453',bg2:'#F9D976',fg:'#211D16',rand:'#C0392B',font:'Nunito,system-ui,sans-serif',ls:'0px',caps:1},
    glas:{bg:'#0E2236',bg2:'#1D3E5C',fg:'#D8F4FF',rand:'#7FD6FF',font:'Nunito,system-ui,sans-serif',ls:'3px'},
    gold:{bg:'#141419',bg2:'#26262F',fg:'#F2C14E',rand:'#C9A227',font:'Georgia,serif',ls:'7px',caps:1},
    neon:{bg:'#170C2C',bg2:'#241344',fg:'#FFD7F4',rand:'#FF6BD6',font:'Nunito,system-ui,sans-serif',ls:'2px'},
    dach:{bg:'#E9C46A',bg2:'#F4D47C',fg:'#211D16',rand:'#8A6A2A',font:'Nunito,system-ui,sans-serif',ls:'0px',caps:1}}[art];
  const g=x.createLinearGradient(0,0,0,224);g.addColorStop(0,pal.bg2);g.addColorStop(1,pal.bg);
  x.fillStyle=g;x.fillRect(0,0,1024,224);
  /* Design-Varianz je Schildart */
  if(art==='holz'){x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=3;
    [56,112,168].forEach(y=>{x.beginPath();x.moveTo(0,y);x.lineTo(1024,y);x.stroke()});
    x.strokeStyle='rgba(255,240,210,.14)';x.lineWidth=2;
    [59,115,171].forEach(y=>{x.beginPath();x.moveTo(0,y);x.lineTo(1024,y);x.stroke()})}
  if(art==='glas'){x.fillStyle='rgba(255,255,255,.14)';x.beginPath();
    x.moveTo(120,224);x.lineTo(430,0);x.lineTo(610,0);x.lineTo(300,224);x.fill()}
  if(art==='dach'){x.fillStyle='#C0392B';x.fillRect(0,196,1024,28)}
  if(art==='werbetafel'){x.fillStyle=pal.rand;x.fillRect(0,0,1024,16);x.fillRect(0,208,1024,16)}
  /* Gebackener Rahmen mit Schattenkante: Tafel sitzt auf der Wand */
  x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=18;x.strokeRect(9,9,1006,206);
  x.strokeStyle=pal.rand;x.lineWidth=art==='neon'?7:11;
  if(art==='neon'||cfg.licht==='neonlicht'){x.shadowColor=pal.rand;x.shadowBlur=24}
  x.strokeRect(16,16,992,192);x.shadowBlur=0;
  if(art==='gold'||art==='glas'||art==='neon'){x.strokeStyle=pal.rand;
    x.globalAlpha=.55;x.lineWidth=3;x.strokeRect(30,30,964,164);x.globalAlpha=1}
  if(art==='werbetafel'||art==='dach'||art==='holz'){x.fillStyle='rgba(0,0,0,.5)';
    [[38,38],[986,38],[38,186],[986,186]].forEach(([a,b])=>{
      x.beginPath();x.arc(a,b,9,0,7);x.fill();
      x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.arc(a-3,b-3,3,0,7);x.fill();
      x.fillStyle='rgba(0,0,0,.5)'})}
  /* Text: Schrift wächst bis sie die Tafel füllt (kurze Namen groß),
     lange Namen zweizeilig ausgewogen, dann schrumpft sie bis es passt. */
  let txt=fasNameClean(name,28)||'Ohne Name';
  if(pal.caps)txt=txt.toUpperCase();
  try{x.letterSpacing=pal.ls}catch(e){}
  const setzen=fs=>{x.font='800 '+fs+'px '+pal.font};
  /* letterSpacing zählt in measureText nicht überall mit: pro Graphem
     dazurechnen, sonst läuft Gold/Glas mit weiter Laufweite über. */
  const ls=parseFloat(pal.ls)||0;
  const mess=(z,fs)=>{setzen(fs);
    return x.measureText(z).width+ls*fasGrapheme(z).length};
  const startFs=fasZeilen(txt,z=>mess(z,100)).length>1?86:148;
  const fit=fasTextFit(txt,mess,900,startFs,20);
  const zeilen=fit.zeilen,fs=fit.fs;setzen(fs);
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  const ys=zeilen.length>1?[64,160]:[116];
  zeilen.forEach((z,k)=>{
    /* Dunkle Outline unter jeder Schrift = Kontrast auf jeder Fassade */
    x.strokeStyle=art==='werbetafel'||art==='dach'?'rgba(255,248,225,.85)':'rgba(0,0,0,.72)';
    x.lineWidth=Math.max(5,fs/11);x.strokeText(z,512,ys[k]);
    if(art==='neon'||cfg.licht==='neonlicht'){x.shadowColor='#FF6BD6';x.shadowBlur=26}
    if(art==='gold'){const gg=x.createLinearGradient(0,ys[k]-fs/2,0,ys[k]+fs/2);
      gg.addColorStop(0,'#FFEFC0');gg.addColorStop(.55,'#F2C14E');gg.addColorStop(1,'#C9930A');
      x.fillStyle=gg}
    else if(art==='neon'){x.fillStyle='#FFF0FA'}  /* weißer Neon-Kern */
    else x.fillStyle=pal.fg;
    x.fillText(z,512,ys[k]);x.shadowBlur=0});
  try{x.letterSpacing='0px'}catch(e){}
  /* Bauart-Farbpunkt unten rechts: Stil bleibt erkennbar */
  x.fillStyle=stilCol;x.beginPath();x.arc(968,178,17,0,7);x.fill();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=4;x.stroke();
  const t=keep(new THREE.CanvasTexture(c));
  if(cfg.anim==='laufschrift')t.wrapS=THREE.RepeatWrapping;
  if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;
  /* Schräge Fassaden: hohe Anisotropie hält Schrift im Zoom scharf */
  try{t.anisotropy=Math.min(8,G.r.capabilities.getMaxAnisotropy())}catch(e){t.anisotropy=4}
  const eintrag={tex:t,mat:keep(new THREE.MeshBasicMaterial({map:t}))};
  fasTexCache[key]=eintrag;return eintrag}
/* Stadt-Root spiegelt je Seed (root.scale.x=sx, rotation.y=th in
   16_stadt_3d.js): Text im Root wird bei sx=-1 spiegelverkehrt und eine
   einseitige Dachtafel zeigt von hinten gar nichts (Dennis-Bilder Kotladen/
   Furz). Schilder daher szenenfest: Position über L.W, Drehung aus der
   transformierten Wand-Normalen — nie gespiegelt lesbar.
   Dennis: max. 2 Seiten, nicht alle. Kamera steht lokal in Richtung
   (1,1) (sdYawA), also Front [0,1] + die ihr zugewandte Seite [1,0] —
   die Straßenecke, die man sieht. Rückseite/andere Seite: kein Schild. */
function fasPhi(th,sx,nx,nz){
  return Math.atan2(sx*nx*Math.cos(th)+nz*Math.sin(th),
    -sx*nx*Math.sin(th)+nz*Math.cos(th))}
function fasSeiten(){return[[0,1],[1,0]]}
function fasTafel(o,lot,cfg,L){
  const name=fasNameClean(String(o.n||'').replace(/^🏗️ /,''),28);
  if(!name)return[];
  const S=fasShared(),eintrag=fasTexture(name,cfg,o.stil);
  const gr=fasFind(FAS_GROESSE,cfg.groesse).f;
  const th=L?L.th||0:0,sx=L?L.sx||1:1,W=L&&L.W?L.W:(x,z)=>[x,z];
  const gruppe=new THREE.Group();let haupt=null;
  const flaeche=(breite,hoehe,lx,y,lz,nx,nz)=>{
    const m=new THREE.Mesh(S.plane,eintrag.mat);
    m.scale.set(breite,hoehe,1);m.renderOrder=4;
    const q=W(lx,lz);m.position.set(q[0],y,q[1]);
    m.rotation.y=fasPhi(th,sx,nx,nz);fasStats.mesh++;gruppe.add(m);return m};
  if(cfg.art==='dach'){
    /* Dach-Werbetafel beidseitig lesbar (zwei Flächen Rücken an Rücken),
       plus Fassaden-Zeile an max. 2 Wänden (Front + Kamera-Seite) */
    const bw=Math.max(4.8,lot.w*1.3*gr),bh=bw*224/1024,top=.44+lot.h;
    haupt=flaeche(bw,bh,lot.x,top+bh/2+1.15,lot.z+.04,0,1);
    flaeche(bw,bh,lot.x,top+bh/2+1.15,lot.z-.04,0,-1);
    [-bw*.32,bw*.32].forEach(dx=>{const pf=new THREE.Mesh(S.post,S.postMat);
      const q=W(lot.x+dx,lot.z);pf.position.set(q[0],top+.55,q[1]);
      gruppe.add(pf);fasStats.mesh++});
    const w=Math.max(2.4,lot.w*gr)*.78,h=w*224/1024;
    const y=.44+Math.min(lot.h*.8,lot.h-.7);
    fasSeiten().forEach(([nx,nz])=>{
      const breit=(nz?lot.w:lot.d)*gr*.78;
      flaeche(Math.max(2,breit),Math.max(2,breit)*224/1024,
        lot.x+nx*(lot.w/2+.07),y,lot.z+nz*(lot.d/2+.07),nx,nz)});
  }else{
    const w=Math.max(2.4,lot.w*gr),h=w*224/1024;
    const y=.44+Math.max(1.6,Math.min(lot.h*.82,lot.h-h/2-.25));
    fasSeiten().forEach(([nx,nz],k)=>{
      const breit=Math.max(2.2,(nz?lot.w:lot.d)*gr);
      const m=flaeche(breit,breit*224/1024,
        lot.x+nx*(lot.w/2+.07),y,lot.z+nz*(lot.d/2+.07),nx,nz);
      if(k===0)haupt=m});
  }
  if(cfg.licht!=='aus'&&haupt){
    const gl=new THREE.Mesh(S.plane,
      cfg.licht==='neonlicht'?S.glowNeon:S.glowWarm);
    gl.scale.set(haupt.scale.x*1.22,haupt.scale.y*1.9,1);
    gl.position.copy(haupt.position);gl.rotation.copy(haupt.rotation);
    gl.translateZ(-.03);gl.renderOrder=3;gruppe.add(gl);fasStats.mesh++}
  const qw=W(lot.x,lot.z);
  gruppe.userData.fas={mat:eintrag.mat,tex:eintrag.tex,cfg,x:qw[0],z:qw[1]};
  fasStats.gebaeude++;
  return[gruppe]}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);try{
  if(G&&G.root&&G.L&&typeof THREE!=='undefined'){
    /* Schwebendes Pin-Schild der eigenen Gebäude entfernen — Name steht
       jetzt auf der Fassade. (Nur direkte Sprite-Kinder = v7.36-Schild.) */
    [...G.root.children].forEach(ch=>{if(ch.isSprite)G.root.remove(ch)});
    fasTexCache={};fasGeo=null;fasStats={tex:0,mesh:0,gebaeude:0};
    G.fasAnim=[];
    /* Eigene Gebäude einmal indizieren statt je Gebäude alle Zellen suchen */
    const index=new Map();
    G.L.cells.forEach(c=>(c.own||[]).forEach(e=>index.set(e.id,{c,e})));
    ownList().forEach(o=>{const treffer=index.get(o.id);if(!treffer)return;
      const lot=treffer.c.lots[treffer.e.li];if(!lot)return;
      const cfg=fasVonOwn(o);
      fasTafel(o,lot,cfg,G.L).forEach(gr=>{(G.scene||G.root).add(gr);
        if(cfg.anim!=='keine')G.fasAnim.push(gr.userData.fas)})})}
 }catch(e){errLog(e,'fas-szene')}return r}}
/* Animation nur für sichtbare Schilder (nahe am Kamera-Ziel), max. ~30 fps.
   In der Übersicht (dist groß) ist fast alles sichtbar, im Zoom nur das
   Umfeld des Ziels — ferne Schilder kosten dann keine Tick-Arbeit. */
function fasSichtbar(a,tgt,dist){
  const dx=a.x-tgt.x,dz=a.z-tgt.z,reich=dist*1.15+30;
  return dx*dx+dz*dz<reich*reich}
if(typeof sdTick==='function'){const _tick=sdTick;let fasLast=0;
  sdTick=function(t,dt){
  const r=_tick(t,dt);try{
    if(G&&G.fasAnim&&G.fasAnim.length&&t-fasLast>=33){fasLast=t;
      G.fasAnim.forEach(a=>{
        if(!fasSichtbar(a,G.tgt,G.dist))return;
        if(a.cfg.anim==='pulsieren'){const s=.88+.12*Math.sin(t/280);
          a.mat.color.setScalar(s)}
        else if(a.cfg.anim==='farbwechsel'){
          a.mat.color.setHSL((t/6000)%1,.45,.72)}
        else if(a.cfg.anim==='laufschrift'&&a.tex){
          a.tex.offset.x=-((t/5200)%1)}})}
  }catch(e){errLog(e,'fas-anim')}return r}}
/* ---------- Preise in Kauf-Flüssen ---------- */
/* Bauplatz-Tippen: Lage-Position + Feature-Auswahl im Preis */
let fasBauWahl=fasStandard('klassisch'),fasSkipBauCharge=false;
{const _pr=bpPreis;bpPreis=function(w,info){const pr=_pr(w,info);try{
  const pos=fasPosFaktor(info.i,info.j);
  const cfg=fasNorm(w.fassade||fasStandard(w.stil),w.stil);
  if(w.art==='prop'||w.art==='front'){
    const altPreis=pr.price,basis=Math.round(altPreis*pos/1000)*1000;
    /* Nur Aufpreis über dem inklusiven Standardschild der Bauart */
    const feat=fasDelta(fasStandard(w.stil),cfg,info);
    pr.price=basis+feat;
    /* Eigenkapital-Anteil folgt der Lage, Schild wird bar dazugezahlt */
    pr.faellig=Math.round(pr.faellig*(altPreis?basis/altPreis:1))+feat;
    if(pr.val!=null)pr.val=Math.round(pr.val*pos/1000)*1000;
    pr.txt=eur(pr.price)+' · '+fasLageTxt(info)+
      (feat?' · Schild-Aufpreis '+eur(feat):' · Standardschild inklusive');
    pr.fasFeat=feat;pr.fasPos=pos}
  else if(w.art==='bau'){
    const total=Math.round(pr.price*pos/1000)*1000,
      feat=fasDelta(fasStandard(w.stil),cfg,info);
    pr.price=total+feat;pr.rate=Math.round(total/BAU_STUFEN.length);
    pr.faellig=pr.rate+feat;pr.fasFeat=feat;pr.fasPos=pos;
    pr.txt=eur(pr.price)+' gesamt · erste Rate '+eur(pr.rate)+
      (feat?' + Schild-Aufpreis '+eur(feat):' · Standardschild inklusive')+
      ' · '+fasLageTxt(info)}
  else{ /* Umziehen: Lagewechsel des Schilds kann Aufpreis kosten */
    const alt=fasAktuell(w.art==='moveProp'?'prop':w.art==='moveFront'?'front':'bau',
      w.art==='moveFront'?w.k:w.id,w.stil);
    const delta=fasDelta(alt,cfg,info);
    pr.price=delta;pr.faellig=delta;pr.fasFeat=delta;
    pr.txt=delta?'Platz ändern + Schild-Aufpreis '+eur(delta)+' ('+fasLageTxt(info)+')'
      :'Platz ändern ist kostenlos · '+fasLageTxt(info)}
 }catch(e){errLog(e,'fas-bppreis')}return pr}}
{const _best=bpBestaetigen;bpBestaetigen=function(){
  const w=bpWahl?Object.assign({},bpWahl):null;
  /* Erwarteter Betrag mit Lage-Position + Schild; Original bucht den
     unskalierten Basisbetrag ab, Differenz wird hier ausgeglichen. */
  let erwartet=null;try{if(w&&w.zelle){const z=bpParse(w.zelle);
    erwartet=bpPreis(w,bpZelleInfo(z.i,z.j,w.ownId))}}catch(e){errLog(e)}
  const geldVor=p.money;
  fasSkipBauCharge=true;
  let r;try{r=_best()}finally{fasSkipBauCharge=false}
  try{if(r&&erwartet){const bezahlt=geldVor-p.money;
    p.money-=(erwartet.faellig-bezahlt);
    if(w.art==='prop'&&r&&typeof r==='object'){
      if(erwartet.val!=null)r.val=erwartet.val;r.paid=erwartet.price}
  }}catch(e){errLog(e,'fas-bpausgleich')}
  try{if(r&&w){const cfg=fasNorm(w.fassade||fasStandard(w.stil),w.stil);
    if(w.art==='prop'||w.art==='moveProp')fasSetzen('prop',r.id||w.id,cfg);
    else if(w.art==='front'||w.art==='moveFront')fasSetzen('front',w.k,cfg);
    else if(w.art==='bau'||w.art==='moveBau')fasSetzen('bau',r.id||w.id,cfg);
    if(typeof save==='function')save()}}catch(e){errLog(e,'fas-bpconfirm')}
  return r}}
{const _start=bpStart;bpStart=function(w){const r=_start(w);try{
  if(r&&bpWahl&&!bpWahl.fassade)
    bpWahl.fassade=fasAktuell(
      w.art==='moveProp'?'prop':w.art==='moveFront'?'front':w.art==='moveBau'?'bau':'neu',
      w.art==='moveFront'||w.art==='front'?w.k:w.id,w.stil);
 }catch(e){errLog(e,'fas-bpstart')}return r}}
/* Bauprojekt ohne Karte: Auswahl gilt fürs nächste, Aufpreis bei Start */
{const _bs2=bauStart;bauStart=function(typId,d){const pr=_bs2(typId,d);try{
  if(pr&&!fasSkipBauCharge){const cfg=fasNorm(fasBauWahl,bauStilWahl);
    const feat=fasDelta(fasStandard(bauStilWahl),cfg,{dist:d});
    if(feat>0&&p.money>=feat){p.money-=feat;pr.fassade=cfg;
      log('🪧 Fassaden-Schild für '+bauAnzeige(pr)+': '+eur(feat)+' ('+fasLageTxt({dist:d})+').')}
    else if(feat>0){pr.fassade=fasStandard(bauStilWahl);
      toast('Schild-Aufpreis '+eur(feat)+' nicht gedeckt — Standardschild steht.')}
    else pr.fassade=cfg}
 }catch(e){errLog(e,'fas-baustart')}return pr}}
/* Namen beim Tippen graphem-sicher lesen */
{const _nl=bpNameLesen;bpNameLesen=function(){const n=_nl();
  if(bpWahl)bpWahl.name=fasNameClean(bpWahl.name,28);return bpWahl?bpWahl.name:n}}
/* ---------- UI: Auswahl mit Preisen ----------
   Kompakt im 2-Spalten-Raster, hoher Kontrast (kein blasses .note-Grau),
   gewählte Option invertiert + ✓. Jeder Knopf zeigt den echten Aufpreis
   für die ganze Auswahl gegenüber dem jetzigen/inklusiven Schild —
   nicht den Listenpreis, der an dieser Lage gar nicht anfällt.
   Inline-Styles statt neuer CSS-Datei: nichts am Build ändern. */
const fasSel={};
const FAS_NOTE='color:inherit;opacity:.92;font-size:14px;line-height:1.45';
function fasBtns(actPrefix,cur,info,alt){
  return FAS_FELDER.map(([feld,label,liste])=>
   '<p style="margin:10px 0 4px;font-weight:800">'+label+'</p>'+
   '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'+
   liste.map(o=>{const probe=Object.assign({},cur,{[feld]:o.id});
     const delta=fasDelta(alt,probe,info),sel=cur[feld]===o.id;
     return '<button class="amt" data-a="'+actPrefix+feld+'" data-g="'+o.id+
       '" aria-pressed="'+sel+'" style="min-height:54px;text-align:left;'+
       'padding:8px 10px;line-height:1.25;white-space:normal;overflow-wrap:anywhere'+
       (sel?';background:#FFD27A;color:#26221C;border:3px solid #26221C;font-weight:900':'')+
       '">'+(sel?'✓ ':'')+o.n+
       '<span style="display:block;font-size:13px;font-weight:700;opacity:.85">'+
       (sel?'gewählt':delta?'+'+eur(delta)+' Aufpreis'
         :fasPreis(probe,info)<fasPreis(alt,info)?'günstiger · 0 €':'0 € Aufpreis')+
       '</span></button>'}).join('')+'</div>'+
   (feld==='art'?'<p class="note" style="margin:4px 0 0;'+FAS_NOTE+'">'+
     esc(fasFind(FAS_ART,cur.art).d)+'</p>':'')).join('')}
function fasCard(kind,id,stil){
  const info=fasInfoVon(kind,id),alt=fasAktuell(kind,id,stil);
  const key=kind+':'+id,cur=fasNorm(fasSel[key]||alt,stil);
  const delta=fasDelta(alt,cur,info);
  return '<section class="card"><b>🪧 Name auf der Fassade</b>'+
   '<p class="note" style="margin:4px 0;'+FAS_NOTE+'">Der Name steht direkt auf dem Gebäude — Werbetafel, Holz, Glas, Gold, Neon oder Dach-Tafel.<br>'+
   '📍 <b>'+esc(fasLageTxt(info))+'</b> · Lage-Faktor <b>'+fasFaktorTxt(info)+
   '</b> (Mitte/oben teurer, außen günstiger).<br>'+fasPreisTxt(alt,cur,info)+'.</p>'+
   fasBtns('fas_set:'+kind+':'+id+':',cur,info,alt)+
   '<div class="btns" style="margin-top:10px">'+
   btn('fas_apply:'+kind,id,delta?'Schild anbringen ('+eur(delta)+')':'Schild übernehmen',
     'o',p.money<delta||!!p.prison)+'</div></section>'}
{const _vp=viewProp;viewProp=function(pr,lock){let h=_vp(pr,lock);try{
  h+=fasCard('prop',pr.id,pr.stil)}catch(e){errLog(e,'fas-viewprop')}return h}}
{const _bc=bauCard;bauCard=function(){let h=_bc();try{
  const info={dist:0},alt=fasStandard(bauStilWahl);
  h+='<section class="card"><b>🪧 Fassaden-Schild fürs nächste Bauprojekt</b>'+
   '<p class="note" style="margin:4px 0;'+FAS_NOTE+'">Name direkt auf der Fassade statt schwebend. '+
   'Standardschild inklusive, nur der Aufpreis darüber kostet. Preis folgt der Lage beim Start: Mitte/oben teuer, außen/Südufer günstig.<br>'+
   'Beispiel Altstadt: '+fasPreisTxt(alt,fasNorm(fasBauWahl,bauStilWahl),info,
     'inklusives Standardschild zählt')+'.</p>'+
   fasBtns('fas_next:',fasNorm(fasBauWahl,bauStilWahl),info,alt)+'</section>';
  const L=bauEnsure();
  if(L&&L.bau.length)h+=L.bau.map(pr=>fasCard('bau',pr.id,pr.stil)).join('');
 }catch(e){errLog(e,'fas-baucard')}return h}}
{const _br=bizRaw;bizRaw=function(){let h=_br();try{const B=p.biz;
  if(B&&B.fronts&&B.fronts.length)
    h+=B.fronts.map(k=>fasCard('front',k,(B.frontStile||{})[k])).join('');
 }catch(e){errLog(e,'fas-biz')}return h}}
/* Bauplatz-Overlay: Feature-Auswahl direkt bei der Bestätigung */
{const _ov=bpOverlayHtml;bpOverlayHtml=function(){let h=_ov();try{
  if(bpWahl&&bpWahl.zelle){const z=bpParse(bpWahl.zelle),
      info=bpZelleInfo(z.i,z.j,bpWahl.ownId);
    const alt=fasAktuell(bpWahl.art==='moveProp'?'prop':
      bpWahl.art==='moveFront'?'front':bpWahl.art==='moveBau'?'bau':'neu',
      bpWahl.art==='moveFront'||bpWahl.art==='front'?bpWahl.k:bpWahl.id,bpWahl.stil);
    const cur=fasNorm(bpWahl.fassade||alt,bpWahl.stil);
    const box='<div style="border-top:1px solid #E5E0D8;margin-top:10px;padding-top:8px">'+
      '<b>🪧 Name auf der Fassade</b><p class="note" style="margin:4px 0;'+FAS_NOTE+'">'+
      '📍 <b>'+esc(fasLageTxt(info))+'</b> · Lage-Faktor <b>'+fasFaktorTxt(info)+'</b><br>'+
      fasPreisTxt(alt,cur,info,
        bpWahl.art.startsWith('move')?'dein jetziges Schild zählt'
          :'inklusives Standardschild zählt')+
      ' — Aufpreis steht schon im Gesamtpreis oben.</p>'+
      fasBtns('fas_bp:',cur,info,alt)+'</div>';
    /* vor die Bestätigen-Knöpfe einfügen (letztes btns im Overlay) */
    const idx=h.lastIndexOf('<div class="btns">');
    h=idx>=0?h.slice(0,idx)+box+h.slice(idx):h+box}
 }catch(e){errLog(e,'fas-overlay')}return h}}
HOOK.on('act',(id,arg)=>{
  if(id.startsWith('fas_set:')){const teile=id.split(':');
    const kind=teile[1],bid=teile.slice(2,-1).join(':'),feld=teile[teile.length-1];
    const key=kind+':'+bid;
    fasSel[key]=fasNorm(Object.assign({},fasSel[key]||fasAktuell(kind,bid),{[feld]:arg}));
    render();return 1}
  if(id.startsWith('fas_apply:')){const kind=id.slice(10),bid=arg;
    const info=fasInfoVon(kind,bid),alt=fasAktuell(kind,bid);
    const neu=fasNorm(fasSel[kind+':'+bid]||alt);
    const delta=fasDelta(alt,neu,info);
    if(p.prison){toast('Im Gefängnis geht das nicht.');return 1}
    if(p.money<delta){toast('Dir fehlen '+eur(delta-p.money)+' für dieses Schild.');return 1}
    p.money-=delta;fasSetzen(kind,bid,neu);delete fasSel[kind+':'+bid];
    if(delta>=20000&&typeof addRuf==='function')addRuf(1);
    toast(delta?'🪧 Neues Fassaden-Schild hängt ('+eur(delta)+'). In der Stadt zoomen und lesen.'
      :'🪧 Fassaden-Schild übernommen. In der Stadt zoomen und lesen.');
    if(typeof save==='function')save();render();return 1}
  if(id.startsWith('fas_next:')){const feld=id.slice(9);
    fasBauWahl=fasNorm(Object.assign({},fasBauWahl,{[feld]:arg}));render();return 1}
  if(id.startsWith('fas_bp:')){const feld=id.slice(7);
    if(bpWahl){bpNameLesen();
      bpWahl.fassade=fasNorm(Object.assign({},
        bpWahl.fassade||fasStandard(bpWahl.stil),{[feld]:arg}));render()}
    return 1}
  return undefined},44,'fassade-preise');
try{if(typeof window!=='undefined')window.__fas={
  art:FAS_ART,groesse:FAS_GROESSE,licht:FAS_LICHT,anim:FAS_ANIM,
  standard:fasStandard,norm:fasNorm,preis:fasPreis,delta:fasDelta,basis:fasBasis,
  posFaktor:fasPosFaktor,lageFaktor:fasLageFaktor,lageTxt:fasLageTxt,
  nameClean:fasNameClean,grapheme:fasGrapheme,aktuell:fasAktuell,
  setzen:fasSetzen,infoVon:fasInfoVon,card:fasCard,btns:fasBtns,
  faktorTxt:fasFaktorTxt,preisTxt:fasPreisTxt,
  sichtbar:fasSichtbar,phi:fasPhi,seiten:fasSeiten,textFit:fasTextFit,zeilen:fasZeilen,stats:()=>Object.assign({},fasStats),
  texturBild:(name,cfg,stil)=>fasTexture(name,fasNorm(cfg,stil),stil).tex.image.toDataURL(),
  next:()=>fasBauWahl,bpStart,bpPreis,bpOverlay:bpOverlayHtml,bpBestaetigen,ver:APPVER,places:PLACES,own:()=>ownList(),
  layout:(seed,opt)=>layout(seed,opt),opts:()=>cityOpts()}}catch(e){errLog(e)}
/* Gesamt-Block schließt in 68_grosses_paket2.js */
