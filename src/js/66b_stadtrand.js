/* ================= Stadtrand D+A: weiche Welt statt Spielbrett =================
   Dennis: Straßenecken sehen nach Spielbrett aus. Lösung als Paket D+A
   (Konzept vorschau-fassade/stadtrand-konzept.png):
   D Felder/Wald-Ring, abgerundete Ecken, Asphalt -> Schotter -> Gras.
   A Drei geschwungene Landstraßen mit Ortsschildern zu fernen Dörfern,
     Straßen laufen aus statt abgeschnitten zu enden.
   Dazu Auen/Schilf an den Fluss-Ecken im Süden (Südufer/Brücken bleiben).
   Nur Optik: keine Stadtfunktion, kein Ort, kein Save-Feld, kein Preis.
   Performance: alles Flache in EINER vertex-farbigen Geometrie, Bäume/
   Hecken/Häuser instanziert (wenige Draw Calls, Lowpoly, keine Lichter,
   keine Schatten für den Rand). Detailstufe folgt der Grafikqualität.
   Läuft als Wrapper nach sdDraw() (49) und vor der Fassade (67), damit
   Fassaden-Schilder unverändert obenauf sitzen. */
const SR_VILLAGES=[
  {n:'Lindenau',x:-90,z:-98,haeuser:7,kirche:1},
  {n:'Auenfeld',x:94,z:-94,haeuser:7,kirche:1},
  {n:'Birkenfeld',x:-124,z:46,haeuser:4,kirche:0}];
const SR_ROAD_DEF=[
  {n:'Lindenau',schild:'↖ Lindenau',sx:-36,sz:-61.5,ry:0,
   p:[[-28,-53],[-37,-71],[-61,-87],[-84,-95]]},
  {n:'Auenfeld',schild:'Auenfeld ↗',sx:36,sz:-61.5,ry:0,
   p:[[28,-53],[41,-73],[67,-87],[88,-92]]},
  {n:'Birkenfeld',schild:'← Birkenfeld',sx:-61.5,sz:8.5,ry:Math.PI/2,
   p:[[-53,15],[-75,18],[-97,29],[-117,42]]}];
function srBezier(p,t){const u=1-t;
  return [u*u*u*p[0][0]+3*u*u*t*p[1][0]+3*u*t*t*p[2][0]+t*t*t*p[3][0],
          u*u*u*p[0][1]+3*u*u*t*p[1][1]+3*u*t*t*p[2][1]+t*t*t*p[3][1]]}
function srRoads(){return SR_ROAD_DEF.map(d=>{const pts=[];
  for(let i=0;i<=28;i++)pts.push(srBezier(d.p,i/28));
  return Object.assign({},d,{pts})})}
function srDistSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],
  L2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/L2,0,1);
  return Math.hypot(x-(a[0]+dx*t),z-(a[1]+dz*t))}
function srRoadDist(x,z,roads){let m=1e9;
  (roads||srRoads()).forEach(r=>{for(let i=0;i<r.pts.length-1;i++)
    m=Math.min(m,srDistSeg(x,z,r.pts[i],r.pts[i+1]))});return m}
function srVillageDist(x,z){return Math.min(...SR_VILLAGES.map(v=>Math.hypot(x-v.x,z-v.z)))}
/* Punkt in abgerundetem Quadrat (Halbkante half, Eckenradius r) */
function srInRounded(x,z,half,r){const ax=Math.abs(x),az=Math.abs(z);
  if(ax>half||az>half)return false;
  const cx=half-r,cz=half-r;
  if(ax<=cx||az<=cz)return true;
  return Math.hypot(ax-cx,az-cz)<=r}
/* Squircle-Ringpunkt: folgt der quadratischen Stadt, ohne Ecke zu sein */
function srSquircle(R,a){const c=Math.cos(a),s=Math.sin(a),
  d=Math.pow(Math.pow(Math.abs(c),10)+Math.pow(Math.abs(s),10),-.1);
  return [R*d*c,R*d*s]}
const SR_FELD={fruehling:[0xA8C686,0xC9D98A,0x8FBC6E,0xD9C27A,0xB7C47A,0x9DBE6E],
  sommer:[0xB7C47A,0xD9C27A,0x9DBE6E,0xCBB46E,0xA8C686,0xE0C98A],
  herbst:[0xC9A86A,0xD9B96A,0xA89A5E,0xB98A4E,0xCBB46E,0x9A8A52],
  winter:[0xDDE6EA,0xCFDCE2,0xE6EDF0,0xC4D2D8,0xD8E2E6,0xBFCED6]};
function srFields(seed,det,season){const R=rng(seed*97+13),roads=srRoads(),
  pal=SR_FELD[season]||SR_FELD.sommer,out=[],seg=det?28:22;
  [[66,88],[88,115]].forEach(([r0,r1],ring)=>{
    for(let i=0;i<seg;i++){const a0=i/seg*Math.PI*2+(ring?Math.PI/seg:0),
      a1=(i+1)/seg*Math.PI*2+(ring?Math.PI/seg:0),am=(a0+a1)/2,
      jr=()=> (R()-.5)*5,
      pts=[srSquircle(r0+jr(),a0),srSquircle(r0+jr(),a1),
           srSquircle(r1+jr(),a1),srSquircle(r1+jr(),a0)],
      cx=pts.reduce((s,p)=>s+p[0],0)/4,cz=pts.reduce((s,p)=>s+p[1],0)/4;
      if(pts.some(p=>p[1]>57))continue;              /* Süden ist Fluss */
      if(srRoadDist(cx,cz,roads)<16)continue;        /* Straße frei halten */
      if(srVillageDist(cx,cz)<19)continue;           /* Dorf frei halten */
      if(R()<.12)continue;                           /* Graslücken */
      out.push({pts,cx,cz,ring,col:pal[Math.floor(R()*pal.length)]})}});
  return out}
function srTrees(seed,det){const R=rng(seed*61+7),roads=srRoads(),out=[],
  ziel=det?165:78;
  const frei=(x,z)=>!srInRounded(x,z,64,17)&&z<56&&
    srRoadDist(x,z,roads)>5.2&&srVillageDist(x,z)>10.5;
  const add=(x,z,s)=>{if(out.length<ziel&&frei(x,z))
    out.push({x,z,s:s*(0.85+R()*.7),pine:R()<.45,
      col:[0x4E9455,0x63A85C,0x3E7A45,0x74B464,0x5E9A52][Math.floor(R()*5)],
      ry:R()*Math.PI*2})};
  /* Waldgürtel an den Ecken + Westwald am Straßenende */
  [[-76,-76,26],[76,-76,26],[-80,42,22],[80,38,22],[-112,34,20],
   [-40,-84,18],[44,-86,18],[0,-92,16]].forEach(([cx,cz,rad])=>{
    const n=det?22:11;
    for(let i=0;i<n;i++){const a=R()*Math.PI*2,d=Math.sqrt(R())*rad;
      add(cx+Math.cos(a)*d,cz+Math.sin(a)*d,1.05)}});
  /* Einzelbäume/Heckenbäume im Felder-Ring + Dorf-Ringe */
  for(let i=0;i<(det?260:130)&&out.length<ziel;i++){
    const a=R()*Math.PI*2,p=srSquircle(70+R()*48,a);add(p[0],p[1],.9)}
  SR_VILLAGES.forEach(v=>{for(let i=0;i<(det?12:6);i++){
    const a=R()*Math.PI*2,d=11+R()*7;
    add(v.x+Math.cos(a)*d,v.z+Math.sin(a)*d,1)}});
  return out}
function srHouses(){const out=[];
  SR_VILLAGES.forEach((v,vi)=>{const R=rng(4000+vi*131);
    for(let i=0;i<v.haeuser;i++){const a=i/v.haeuser*Math.PI*2+R()*.5,
      d=i?6.5+R()*4.5:0;
      out.push({x:v.x+Math.cos(a)*d,z:v.z+Math.sin(a)*d*.8,
        w:4+R()*2.2,d:3.4+R()*1.4,h:2.6+R()*1.3,ry:(R()-.5)*.7,
        col:[0xF2E3C8,0xEDE3D0,0xE6EEF2,0xF2E6DA][i%4],
        roof:[0xB5563F,0x7A3B2E,0xA85A44][i%3],dorf:v.n})}
    if(v.kirche)out.push({x:v.x+3.5,z:v.z-3,w:2.1,d:2.1,h:8.5,ry:0,
      col:0xE8E2D0,roof:0x334155,kirche:1,dorf:v.n})});
  return out}
/* Geschlossene Fahr-Schleife je Landstraße: raus auf der rechten Spur,
   Wendebogen am Dorf, zurück auf der anderen Spur, Bogen an der Kreuzung.
   So fährt das Auto raus/rein statt am Stadtrand zu wenden/zu verschwinden. */
function srLoop(road){const pts=road.pts,off=.95,side=(p,q,s)=>{
    const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1;
    return [p[0]-dz/L*off*s,p[1]+dx/L*off*s]};
  const out=pts.map((p,i)=>side(p,pts[Math.min(i+1,pts.length-1)],1)),
    back=pts.slice().reverse().map((p,i,arr)=>
      side(p,arr[Math.min(i+1,arr.length-1)],1)),
    arc=(c,a,b)=>{const r=[];for(let i=1;i<6;i++){const t=i/6;
      r.push([a[0]+(b[0]-a[0])*t+Math.sin(t*Math.PI)*(c[0]-(a[0]+b[0])/2)*.9,
              a[1]+(b[1]-a[1])*t+Math.sin(t*Math.PI)*(c[1]-(a[1]+b[1])/2)*.9])}
      return r},
    end=pts[pts.length-1],start=pts[0],
    loop=out.concat(arc([end[0]+(end[0]-pts[pts.length-3][0])*.14,
      end[1]+(end[1]-pts[pts.length-3][1])*.14],out[out.length-1],back[0]),
      back,arc([start[0]-(pts[2][0]-start[0])*.14,
      start[1]-(pts[2][1]-start[1])*.14],back[back.length-1],out[0]));
  let total=0;const cum=[0];
  for(let i=1;i<=loop.length;i++){const a=loop[i-1],b=loop[i%loop.length];
    total+=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(total)}
  return {pts:loop,cum,total}}
function srLoopPos(loop,dist){const d=((dist%loop.total)+loop.total)%loop.total;
  let i=1;while(i<loop.cum.length-1&&loop.cum[i]<d)i++;
  const a=loop.pts[i-1],b=loop.pts[i%loop.pts.length],
    seg=(loop.cum[i]-loop.cum[i-1])||1,t=(d-loop.cum[i-1])/seg,
    x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
  return {x,z,ry:Math.atan2(-(b[1]-a[1]),b[0]-a[0])}}
function srSeasonCol(hex,season,kind){if(typeof THREE==='undefined')return hex;
  const c=new THREE.Color(hex);
  if(season==='herbst'&&kind==='crown')c.lerp(new THREE.Color(0xC9853F),.55);
  else if(season==='winter')c.lerp(new THREE.Color(0xDCE8EC),kind==='crown'?.45:.3);
  else if(season==='fruehling'&&kind==='crown')c.lerp(new THREE.Color(0x8FD07A),.3);
  return c.getHex()}
function srDraw(){if(!G||!G.root||!G.L||typeof THREE==='undefined')return;
  const q=G.q,det=!!q.det,half=G.L.ext/2,roads=srRoads(),
    season=(typeof cwState==='function'?cwState().season:'sommer'),
    R=rng(p.seed*43+3);
  /* --- Flache Welt in einer Geometrie (Felder, Ringe, Straßen) --- */
  const pos=[],colA=[],nor=[],cc=new THREE.Color();
  const tri=(a,b,c,y,hex)=>{cc.setHex(hex);
    [a,c,b].forEach(p=>{pos.push(p[0],y,p[1]);nor.push(0,1,0);
      colA.push(cc.r,cc.g,cc.b)})};
  const quad=(a,b,c,d,y,hex)=>{tri(a,b,c,y,hex);tri(a,c,d,y,hex)};
  const fan=(pts,y,hex)=>{const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,
      cz=pts.reduce((s,p)=>s+p[1],0)/pts.length;
    pts.forEach((p,i)=>tri([cx,cz],p,pts[(i+1)%pts.length],y,hex))};
  const roundedPts=(h,r)=>{const pts=[],seg=7;
    [[h-r,-(h-r),-Math.PI/2],[h-r,h-r,0],[-(h-r),h-r,Math.PI/2],
     [-(h-r),-(h-r),Math.PI]].forEach(([cx,cz,a0])=>{
      for(let i=0;i<=seg;i++){const a=a0+i/seg*Math.PI/2;
        pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}});return pts};
  const ribbon=(pts,w0,w1,y,hex)=>{for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],
        L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,
        wa=(w0+(w1-w0)*i/(pts.length-1))/2,
        wb=(w0+(w1-w0)*(i+1)/(pts.length-1))/2;
      quad([a[0]+nx*wa,a[1]+nz*wa],[a[0]-nx*wa,a[1]-nz*wa],
           [b[0]-nx*wb,b[1]-nz*wb],[b[0]+nx*wb,b[1]+nz*wb],y,hex)}};
  /* Asphalt -> Schotter -> Gras: Ringe unter/um die Stadtplatte */
  fan(roundedPts(half+9,19),.01,srSeasonCol(0x86A860,season,'grass'));
  fan(roundedPts(half+4.5,15),.018,srSeasonCol(0xB8A88F,season,'gravel'));
  /* Felder-Ring mit Hecken-Kanten (Büsche kommen instanziert dazu) */
  const fields=srFields(p.seed,det,season),hedges=[];
  /* Punktreihenfolge umgekehrt: sonst zeigt die Feld-Normale nach unten
     und das Feld wirkt wie eine dunkle Wand (Vorschau geprüft). */
  fields.forEach((f,i)=>{quad(f.pts[0],f.pts[3],f.pts[2],f.pts[1],
      .022+(i%3)*.004,f.col);
    if(det&&i%2===0)for(let k=0;k<3;k++){const t=.2+k*.3;
      hedges.push([f.pts[0][0]+(f.pts[1][0]-f.pts[0][0])*t,
                   f.pts[0][1]+(f.pts[1][1]-f.pts[0][1])*t])}});
  /* Auen-Inseln an den Fluss-Ecken (über dem Wasser, neben den Brücken) */
  [[-92,66],[92,66],[-78,74],[80,75]].forEach(([x,z],i)=>{
    fan([[x-13,z-4],[x+11,z-5],[x+14,z+3],[x+2,z+6],[x-12,z+4]],
      .075,srSeasonCol(i%2?0x7FAE62:0x8FBC6E,season,'grass'))});
  /* Landstraßen: Schotter-Schulter, Asphalt, Mittelstriche */
  const roadCol=season==='winter'?0x6A7280:0x4B515E;
  roads.forEach(r=>{ribbon(r.pts,6.6,5.4,.033,
      srSeasonCol(0xB8A88F,season,'gravel'));
    ribbon(r.pts,4.5,3.7,.045,roadCol);
    let acc=0;
    for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],
        L=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=L;
      if(acc<7||i%2)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,
        nx=-dz*.09,nz=dx*.09;
      quad([a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],
           [a[0]+dx*1.4-nx,a[1]+dz*1.4-nz],[a[0]+dx*1.4+nx,a[1]+dz*1.4+nz],
           .058,0xF2F2F2)}});
  const flatGeo=keep(new THREE.BufferGeometry());
  flatGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  flatGeo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  flatGeo.setAttribute('color',new THREE.Float32BufferAttribute(colA,3));
  const flat=new THREE.Mesh(flatGeo,keep(new THREE.MeshLambertMaterial(
    {vertexColors:true,side:THREE.DoubleSide})));
  /* Kein Schatten-Empfang: außerhalb der Schatten-Kamera (Stadtbereich)
     würden Felder sonst als dunkle Wand erscheinen (Vorschau geprüft). */
  flat.receiveShadow=false;flat.frustumCulled=false;G.root.add(flat);
  /* --- Stadtplatte selbst abrunden (Ecken weg vom Spielbrett) --- */
  const plateGeo=()=>{const pts=roundedPts(half,11),pp=[],nn=[];
    pts.forEach((pt,i)=>{const n=pts[(i+1)%pts.length];
      pp.push(0,0,0,pt[0],pt[1],0,n[0],n[1],0);
      nn.push(0,0,1,0,0,1,0,0,1)});
    const g=keep(new THREE.BufferGeometry());
    g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));
    return g};
  G.root.children.forEach(m=>{if(m.geometry&&m.geometry.parameters&&
      Math.abs(m.geometry.parameters.width-G.L.ext)<.01&&
      Math.abs(m.position.y-.03)<.01)m.geometry=plateGeo()});
  if(G.cw&&G.cw.snowGround)G.cw.snowGround.geometry=plateGeo();
  /* Markierungen/Lampen außerhalb der gerundeten Platte verstecken */
  const hideOutside=(im,half2,r2)=>{if(!im)return 0;let n=0;
    const m4=new THREE.Matrix4(),v=new THREE.Vector3(),
      qt=new THREE.Quaternion(),sv=new THREE.Vector3();
    for(let i=0;i<im.count;i++){im.getMatrixAt(i,m4);
      m4.decompose(v,qt,sv);
      if(!srInRounded(v.x,v.z,half2,r2)){sv.set(0,0,0);
        m4.compose(v,qt,sv);im.setMatrixAt(i,m4);n++}}
    if(n)im.instanceMatrix.needsUpdate=true;return n};
  let cleared=hideOutside(G.im&&G.im.mark,half+.3,11.3)+
    hideOutside(G.im&&G.im.lpole,half+4.5,15)+
    hideOutside(G.im&&G.im.lhead,half+4.5,15)+
    hideOutside(G.im&&G.im.lglow,half+4.5,15);
  /* Bestehenden Landschaftsrand (49) aus Straßen-/Dorf-Korridoren räumen,
     damit keine Feldplatte/Haus/Hügel auf der Landstraße steht. */
  const known=new Set([].concat(Object.values(G.im||{}),
    [G.carB,G.carC,G.carL,G.pedB,G.pedH,G.pedL,G.sdBikeB,G.sdBikeR],
    G.cw?[G.cw.snowRoof,G.cw.umb,G.cw.birds,G.cw.clouds,G.cw.flags]:[]));
  G.root.children.filter(m=>m.isInstancedMesh&&!known.has(m)&&
      m.instanceMatrix.usage!==THREE.DynamicDrawUsage).forEach(im=>{
    const m4=new THREE.Matrix4(),v=new THREE.Vector3(),
      qt=new THREE.Quaternion(),sv=new THREE.Vector3();let n=0;
    for(let i=0;i<im.count;i++){im.getMatrixAt(i,m4);
      m4.decompose(v,qt,sv);
      if(sv.x===0||v.y>14)continue;
      if(Math.abs(v.x)<=60&&Math.abs(v.z)<=60)continue;   /* Stadt */
      if(v.z>98)continue;                                  /* Südufer */
      if(v.z>58&&Math.abs(v.x)<76){                        /* Promenade/Brücken */
        /* Promenaden-Platte endet sonst eckig über der gerundeten Ecke */
        if(Math.abs(sv.x)>100&&Math.abs(sv.y)<1){sv.x=G.L.ext-8;
          m4.compose(v,qt,sv);im.setMatrixAt(i,m4);n++}
        continue}
      const big=Math.max(Math.abs(sv.x),Math.abs(sv.z)),
        rd=srRoadDist(v.x,v.z,roads),vd=srVillageDist(v.x,v.z),
        slab=big>14&&Math.abs(sv.y)<1,hill=big>25&&Math.abs(sv.y)>4,
        weg=slab?(rd<12+big*.32||vd<20+big*.3)
          :hill?(rd<20||vd<28):(rd<5.5+big*.25||vd<11);
      if(weg){sv.set(0,0,0);m4.compose(v,qt,sv);
        im.setMatrixAt(i,m4);n++}}
    if(n){im.instanceMatrix.needsUpdate=true;cleared+=n}});
  /* --- Instanzierte Lowpoly-Details --- */
  const sph=[],cone=[],trunk=[],boxL=[],roof=[],glow=[];
  const trees=srTrees(p.seed,det);
  trees.forEach(t=>{trunk.push([t.x,.6*t.s,t.z,.3*t.s,1.2*t.s,.3*t.s,0x7A5C42,0]);
    if(t.pine){cone.push([t.x,1.1*t.s+1.3*t.s,t.z,2*t.s,3.4*t.s,2*t.s,
        srSeasonCol(0x3C7A4E,season,'crown'),t.ry])}
    else sph.push([t.x,1.1*t.s+1.05*t.s,t.z,2.2*t.s,2.4*t.s,2.2*t.s,
        srSeasonCol(t.col,season,'crown'),t.ry])});
  hedges.forEach(([x,z])=>sph.push([x,.55,z,1.7+R(),1.1,1.5+R(),
    srSeasonCol(0x3E7A45,season,'crown'),R()*3]));
  /* Keine eigenen Hügel: flache Icosahedron-Facetten wirkten wie eine
     dunkle Klippe (Vorschau geprüft). Horizont machen Felder/Wald/Nebel. */
  /* Schilf an den Auen */
  [[-92,66],[92,66],[-78,74],[80,75]].forEach(([x,z])=>{
    for(let i=0;i<(det?14:7);i++)cone.push([x+(R()-.5)*20,.7,z+(R()-.5)*7,
      .5,1.5,.5,srSeasonCol(0x6DAE5F,season,'crown'),R()*3])});
  /* Dörfer: Häuser, Kirche, warme Fenster (kein echtes Licht) */
  const houses=srHouses();
  houses.forEach(hs=>{boxL.push([hs.x,hs.h/2,hs.z,hs.w,hs.h,hs.d,hs.col,hs.ry]);
    roof.push([hs.x,hs.h+(hs.kirche?2.2:.85),hs.z,
      hs.w*1.25,hs.kirche?4.4:1.7,hs.d*1.25,hs.roof,Math.PI/4+hs.ry]);
    if(!hs.kirche)for(let k=-1;k<=1;k+=2)
      glow.push([hs.x+k*hs.w*.24,hs.h*.55,hs.z+hs.d/2+.06,
        .55,.7,.08,0xFFE2A6,hs.ry])});
  /* Ortsschilder: Pfosten + gelbe Tafel (Text als eigene kleine Fläche) */
  roads.forEach(r=>{boxL.push([r.sx,2.25,r.sz,7,1.7,.18,0xF2C14E,r.ry]);
    [-2.6,2.6].forEach(dx=>trunk.push([
      r.sx+Math.cos(r.ry)*dx,.8,r.sz-Math.sin(r.ry)*dx,
      .16,1.6,.16,0x6B5A44,0]))});
  /* Leitpfosten mit Reflektoren entlang der Landstraßen */
  if(det)roads.forEach(r=>{for(let i=4;i<r.pts.length-2;i+=4){
    const a=r.pts[i],b=r.pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],
      L=Math.hypot(dx,dz)||1,nx=-dz/L*3.1,nz=dx/L*3.1;
    [1,-1].forEach(s=>{trunk.push([a[0]+nx*s,.45,a[1]+nz*s,
        .14,.9,.14,0xF4F4F4,0]);
      glow.push([a[0]+nx*s,.82,a[1]+nz*s,.2,.22,.2,
        s>0?0xFFFFFF:0xE5484D,0])})}});
  const lam=keep(new THREE.MeshLambertMaterial({color:0xffffff})),
    o=new THREE.Object3D(),col=new THREE.Color();
  const makeIM=(geo,list,material)=>{if(!list.length)return null;
    const im=new THREE.InstancedMesh(keep(geo),material||lam,list.length);
    list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);
      o.rotation.set(0,a[7]||0,0);o.scale.set(a[3],a[4],a[5]);
      o.updateMatrix();im.setMatrixAt(i,o.matrix);
      im.setColorAt(i,col.setHex(a[6]))});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.frustumCulled=false;G.root.add(im);return im};
  makeIM(new THREE.IcosahedronGeometry(.5,0),sph);
  makeIM(new THREE.ConeGeometry(.5,1,7),cone);
  makeIM(new THREE.CylinderGeometry(.5,.5,1,5),trunk);
  makeIM(new THREE.BoxGeometry(1,1,1),boxL);
  makeIM(new THREE.ConeGeometry(.5,1,4),roof);
  makeIM(new THREE.BoxGeometry(1,1,1),glow,
    keep(new THREE.MeshBasicMaterial({color:0xffffff})));
  /* Schild-Text (3 kleine Canvas-Flächen, keine Sprites/UI-Pins) */
  roads.forEach(r=>{const c=document.createElement('canvas');
    c.width=512;c.height=128;const x=c.getContext('2d');
    x.fillStyle='#F2C14E';x.fillRect(0,0,512,128);
    x.strokeStyle='#26221C';x.lineWidth=10;x.strokeRect(6,6,500,116);
    x.fillStyle='#26221C';x.font='800 58px Nunito, system-ui, sans-serif';
    x.textAlign='center';x.textBaseline='middle';
    x.fillText(r.schild,256,68);
    const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(6.9,1.62)),
      keep(new THREE.MeshBasicMaterial(
        {map:keep(new THREE.CanvasTexture(c))})));
    m.position.set(r.sx+Math.sin(r.ry)*.12,2.25,r.sz+Math.cos(r.ry)*.12);
    m.rotation.y=r.ry;G.root.add(m)});
  /* Je Landstraße fährt ein bestehendes Auto raus zum Dorf und zurück */
  G.srCars=[];
  if(G.carB&&G.cars&&G.cars.length>=4){
    const n=det?3:2;
    for(let i=0;i<n;i++)G.srCars.push({idx:G.cars.length-1-i,
      loop:srLoop(roads[i]),dist:i*37+11,sp:7.5+i*.8,n:roads[i].n})}
  G.sr={fields:fields.length,trees:trees.length,houses:houses.length,
    hedges:hedges.length,cleared,season,
    instances:sph.length+cone.length+trunk.length+boxL.length+
      roof.length+glow.length,
    tris:Math.round(pos.length/9),cars:G.srCars.length};
  if(G.q.sh)G.r.shadowMap.needsUpdate=true}
function srTickCars(dt){if(!G||!G.srCars||!G.carB)return;
  const o=_m4.o||(_m4.o=new THREE.Object3D());
  G.srCars.forEach(c=>{c.dist+=c.sp*dt;
    const p=srLoopPos(c.loop,c.dist);
    o.rotation.set(0,p.ry,0);o.scale.set(1,1,1);
    o.position.set(p.x,0,p.z);o.updateMatrix();
    G.carB.setMatrixAt(c.idx,o.matrix);
    o.position.y=1.15;o.translateX(-.15);o.updateMatrix();
    G.carC.setMatrixAt(c.idx,o.matrix);
    const on=G.nk>.35;
    o.position.set(p.x,.6,p.z);o.translateX(1.17);
    o.scale.set(on?.08:0,on?.18:0,on?.25:0);o.translateZ(-.35);
    o.updateMatrix();G.carL.setMatrixAt(c.idx*2,o.matrix);
    o.translateZ(.7);o.updateMatrix();
    G.carL.setMatrixAt(c.idx*2+1,o.matrix)});
  G.carB.instanceMatrix.needsUpdate=true;
  G.carC.instanceMatrix.needsUpdate=true;
  G.carL.instanceMatrix.needsUpdate=true}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);
  try{srDraw()}catch(e){errLog(e,'stadtrand')}return r}}
if(typeof sdTick==='function'){const _tick=sdTick;
  sdTick=function(t,dt){_tick(t,dt);
    try{srTickCars(dt)}catch(e){errLog(e,'stadtrand-autos')}}}
try{if(typeof window!=='undefined')window.__stadtrand={
  roads:srRoads,fields:srFields,trees:srTrees,houses:srHouses,
  villages:SR_VILLAGES,roadDist:srRoadDist,inRounded:srInRounded,
  loop:srLoop,loopPos:srLoopPos,places:PLACES,ver:APPVER,
  info:()=>G&&G.sr?Object.assign({},G.sr,
    {calls:G.r?G.r.info.render.calls:0,
     triangles:G.r?G.r.info.render.triangles:0,
     srCars:(G.srCars||[]).map(c=>({n:c.n,idx:c.idx,
       pos:srLoopPos(c.loop,c.dist)}))}):null,
  kamera:(x,z,dist,el)=>{if(!G||!G.L)return false;
    const w=G.L.W(x,z);G.goal=null;G.tgt.set(w[0],0,w[1]);
    G.dist=dist||120;G.distGoal=null;
    G.el=G.elGoal=el==null?.62:el;return true}}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer: jetzt Ende von 67_fassade_preise.js. */
