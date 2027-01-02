/* ================= Stadt-Design v7.18: Sonnenuntergang-Miniatur =================
   Übersicht durch Gestaltung: schräg Ansicht A, warme Palette, klare Achsen,
   Fluss mit Brücken, Park als Anker, Viertel unterscheidbar, Landschaftsrand.
   Alle Zusatzdetails sind instanziert (wenige Draw Calls), Detailstufe folgt
   der Grafikqualität. Orte/Seed/Save kommen aus den echten Spieldaten. */
const SD_WICHTIG=['home','casino','makler','bank','boerse','klinik','park'];
function sdRathaus(cells){return cells.filter(c=>!c.place&&!c.sd&&c.zone==='C')
  .sort((a,b)=>Math.hypot(a.cx,a.cz)-Math.hypot(b.cx,b.cz))[0]||null}
function sdPlots(cells,seed){const R=rng(seed*101+17),want=['R','V','C','B','W','H'],out=[];
  const frei=c=>!c.place&&!c.lm&&!(c.own&&c.own.length)&&(!c.sd||c.sd==='plot')&&!out.includes(c);
  want.forEach(z=>{const C=cells.filter(c=>frei(c)&&c.zone===z);if(C.length)out.push(C[Math.floor(R()*C.length)])});
  return out}
/* Kamera A: diagonal von Südost (Fluss vorn). Kamera D: steil von Süden,
   Straßen achsparallel. Beides relativ zur Seed-Drehung/Spiegelung. */
function sdYawA(L){const q=L.W(1,1);return Math.atan2(q[0],q[1])}
function sdYawD(L){const q=L.W(0,1);return Math.atan2(q[0],q[1])}
function sdFitDist(){const cv=document.getElementById('cv'),w=cv?cv.clientWidth:412,h=cv?cv.clientHeight:560;
  const asp=Math.max(.45,w/Math.max(1,h)),ext=G&&G.L?G.L.ext:116;
  return clamp((ext*.52)/(Math.tan(.3927)*asp),150,205)}
function sdCam(art){if(!G||!G.L)return;sel=null;G.goal=new THREE.Vector3(0,0,0);
  if(art==='2d'){G.yawGoal=sdYawD(G.L);G.elGoal=1.02;G.distGoal=sdFitDist()}
  else if(art==='over'){G.yawGoal=sdYawA(G.L);G.elGoal=.62;G.distGoal=sdFitDist()}
  else{G.yawGoal=sdYawA(G.L);G.elGoal=.62;G.distGoal=142}
  highlight()}
/* Umland: lückenloser Flickenteppich, Wald, Dörfer, Landstraßen, Hügelrand, zweites Flussufer */
function sdUmland(box,put,tree,half,R,det){
  const T=18,E=half+126,C=[0xB9BE6A,0xDDB964,0x8FB45C,0xC7A45A,0x9CBF6B,0x8A6F4C];
  const haus=(x,z,i)=>{box(x,.3,z,4.2,2.6,3.4,[0xF4E4C6,0xEBC9A8,0xF6F1E6][i%3]);put('cone',x,4,z,5.4,2.2,4.6,[0xB5523A,0x8E3F33,0x5E5A66][i%3],Math.PI/4);box(x,.3,z+1.72,.8,1.4,.08,0x6B4A35)};
  let n=0;
  for(let x=-E;x<E;x+=T)for(let z=-E;z<E+36;z+=T){
    const cx=x+T/2,cz=z+T/2;
    if(cz>half-9&&cz<half+79)continue; /* Fluss */
    if(Math.abs(cx)<half+10&&Math.abs(cz)<half+10)continue; /* Stadt */
    if(Math.abs(cx)<T/2+3||Math.abs(cz)<T/2+3)continue; /* Straßenkorridore */
    const a=R(),y=.14+R()*.06;
    if(a<.22){box(cx,0,cz,T,y,T,0x5F8A4A);for(let k=0;k<(det?7:3);k++)tree(cx+(R()-.5)*14,cz+(R()-.5)*14,1+R()*.7,[0x3E6F42,0x4F8248,0x68904A][k%3])}
    else if(a<.31){box(cx,0,cz,T,y,T,0x93B565);for(let i=0;i<3;i++)haus(cx-5+i*5,cz+(i%2?4:-3),n+i);
      if(n++%4===0){box(cx,.3,cz+5,2.4,8,2.4,0xEFE6D2);put('cone',cx,10.4,cz+5,3.4,4.4,3.4,0x4E5D6C,Math.PI/4)}}
    else{const c=C[Math.floor(R()*C.length)];box(cx,0,cz,T-.7,y,T-.7,c);
      if(det)for(let k=-2;k<=2;k++)box(cx+k*3.2,y,cz,.5,.07,T-2,c-0x141008);
      if(a>.8){box(cx,0,cz-T/2,T-2,.9,.8,0x527A3E);if(det)for(let k=0;k<3;k++)put('cyl',cx-4+k*3,y+.6,cz+4,1.4,1.2,1.4,0xE6C56E)}}
  }
  const strasse=(x,z,w,d)=>{box(x,0,z,w,.3,d,0x6E6862);const q=w>d,l=q?w:d;for(let v=-l/2+3;v<l/2;v+=6)box(x+(q?v:0),.3,z+(q?0:v),q?2:.2,.03,q?.2:2,0xF1EBDD)};
  const len=E-half;
  strasse(0,-half-len/2,4,len);strasse(-half-len/2,0,len,4);strasse(half+len/2,0,len,4);strasse(0,half+95,4,52);
  for(let x=-E;x<=E;x+=24)put('sph',x,0,-E-6,34+R()*14,20+R()*16,24,[0x5E8452,0x6F955B,0x7E9F68][Math.floor(R()*3)]);
}
function sdDraw(){if(!G||!G.root||!G.L||typeof THREE==='undefined')return;
  const q=G.q,det=q.det,half=G.L.ext/2,R=rng(p.seed*71+5);
  const A={box:[],cyl:[],cone:[],sph:[]};
  const put=(k,x,y,z,sx,sy,sz,c,ry)=>A[k].push([x,y,z,sx,sy,sz,c,ry||0]);
  const box=(x,y,z,w,h,d,c,ry)=>put('box',x,y+h/2,z,w,h,d,c,ry);
  const tree=(x,z,s,c)=>{put('cyl',x,.44+.6*s,z,.3*s,1.2*s,.3*s,0x7A5C42);put('sph',x,.44+1.9*s,z,2*s,2.2*s,2*s,c||[0x5E9A52,0x74A95C,0x8FAE4E,0xC9853F][Math.floor(R()*4)],R()*3)};
  /* Landschaftsrand: Felder, Hügel, Wald, Vorstadt, Bauernhof, Windrad */
  sdUmland(box,put,tree,half,R,det);
  [[-half-26,-half-18],[half+24,-half-24],[-half-30,10],[half+30,-6]].forEach(([x,z])=>{
    put('sph',x,0,z,42,7,30,0x7FAE62,R())});
  for(let i=0;i<(det?14:6);i++){const side=i%2?1:-1,x=side*(half+14+R()*26),z=-half+R()*G.L.ext;
    box(x,0,z,5,3,4,[0xF2E3C8,0xEAD8BE,0xE6EEF2][i%3]);put('cone',x,4.4,z,6,2.4,5,0xB5563F,Math.PI/4);tree(x+4,z+3,.8)}
  {const x=-half-34,z=-half+18;box(x,0,z,9,4,6,0xB5563F);put('cone',x,5.6,z,10,3,7,0x7A3B2E,Math.PI/4);
   put('cyl',x+7,3.5,z,3,7,3,0xD8D2C4);put('cone',x+7,8,z,3.6,2,3.6,0x8A8F99);
   for(let i=0;i<5;i++)put('cyl',x-8+i*3,.8,z+8,1.6,1.6,1.6,0xE8C97A)}
  G.sdWind=new THREE.Group();
  {const x=half+38,z=-half+8;put('cyl',x,9,z,.7,18,.7,0xF4F4F4);G.sdWind.position.set(x,18.4,z);
   for(let i=0;i<3;i++){const b=new THREE.Mesh(keep(new THREE.BoxGeometry(.45,7,.12)),mat(0xF8F8F8));
     b.position.y=3.2;const h=new THREE.Group();h.rotation.z=i*Math.PI*2/3;h.add(b);G.sdWind.add(h)}G.root.add(G.sdWind)}
  /* Flussachse: Promenade, drei Brücken, bebautes Südufer */
  box(0,.18,half+3.4,G.L.ext+18,.36,4.6,0xD9C6A3);
  for(let x=-half;x<=half;x+=7){put('cyl',x,1.8,half+4.8,.14,3.2,.14,0x3B3550);put('sph',x,3.55,half+4.8,.55,.55,.55,0xFFF2CF);
    if(det&&R()<.7)tree(x+3,half+2.4,.65)}
  [-.58,0,.58].forEach((f,bi)=>{const x=f*G.L.ext;box(x,.35,half+22,5.2,.7,42,0xC9B79A);
    box(x,.72,half+22,3.6,.08,42,0x5A5350);
    for(let z=half+4;z<half+42;z+=6){put('cyl',x-2.4,1.6,z,.16,2.6,.16,0x6B5A44);put('cyl',x+2.4,1.6,z,.16,2.6,.16,0x6B5A44);
      put('sph',x-2.4,3.05,z,.42,.42,.42,0xFFF2CF);put('sph',x+2.4,3.05,z,.42,.42,.42,0xFFF2CF)}
    if(bi===1){put('cyl',x-3,5,half+14,.35,10,.35,0xE8E2D0);put('cyl',x+3,5,half+14,.35,10,.35,0xE8E2D0);
      put('cyl',x-3,5,half+30,.35,10,.35,0xE8E2D0);put('cyl',x+3,5,half+30,.35,10,.35,0xE8E2D0)}});
  box(0,.12,half+56,G.L.ext+34,.35,26,0x9DBE7E);box(0,.3,half+46,G.L.ext+24,.3,10,0xCDB894);
  for(let i=0;i<(det?16:8);i++){const x=-half+6+i*(G.L.ext-12)/15,z=half+54+(i%2)*9;
    if(Math.abs(x)<7)continue;box(x,.3,z,6,3+R()*5,5,[0xF2E3C8,0xE8CDB0,0xDCE6D6,0xE6D3D3][i%4]);
    put('cone',x,3.8+R()*5,z,7,2,6,0xA85A44,Math.PI/4);tree(x+4.4,z+2,.7)}
  /* Rathaus als Landmarke auf einer freien Innenstadt-Zelle */
  const rc=G.L.cells.find(c=>c.sd==='rathaus')||sdRathaus(G.L.cells);
  if(rc){rc.lm='Rathaus';const X=rc.cx-2.6,Z=rc.cz-2.6;
    box(X,.44,Z,4.6,7,4.2,0xE8DCC2);put('cone',X,8.6,Z,5.4,2.6,5,0x8A4A3A,Math.PI/4);
    box(X+2.8,.44,Z,1.7,12,1.7,0xEFE3C8);put('cone',X+2.8,13.8,Z,2.2,3,2.2,0x3E6E8E,Math.PI/4);
    put('sph',X+2.8,10.6,Z+.9,.9,.9,.18,0xFFF7E0);box(X+2.8,15.4,Z,.12,2,.12,0x6B5A44);
    box(X+3.5,16.1,Z,1.4,.8,.06,0xE4572E);
    /* Rathaus-Ausbau: Säulenportal, Stufengiebel, Balkon, Turmuhr, Glockenstube, Glasfoyer */
    for(const s of[-1.15,-.72,.72,1.15])put('cyl',X+s,1.85,Z+2.85,.24,2.8,.24,0xF6F0E2);
    box(X,3.25,Z+2.6,2.9,.32,.9,0xD9CDB4);box(X,3.57,Z+2.98,2.5,.5,.08,0x3D3A40);
    for(let i=0;i<3;i++)box(X,7.4+i*.45,Z+2.05,3-i*.95,.45,.35,0xE8DCC2);
    put('sph',X,9,Z+2.05,.3,.3,.3,0xD9B13B);
    for(const y of[9.5,12.3])box(X+2.8,y,Z,2,.22,2,0xC5B7A2);
    for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]]){const cx=X+2.8+a*.88,cz=Z+b*.88;
      put('sph',cx,10.6,cz,a?.12:1,1,b?.12:1,0xFFF7E0);
      box(cx+a*.08,10.55,cz+b*.08,.07,.42,.07,0x2E2A28);
      box(cx,11.35,cz,a?.08:.55,.85,b?.08:.55,0x33303A)}
    put('sph',X+2.8,15.35,Z,.4,.4,.4,0xD9B13B);
    for(const s of[-1,1]){box(X+s*1.9,.44,Z+2.6,.7,.5,.5,0x8F8472);put('sph',X+s*1.9,1.15,Z+2.6,.7,.55,.5,0xC8476A);
      box(X+s*.95,4.3,Z+2.35,.5,1.5,.05,s<0?0xC0392B:0xF4F0E6)}
    box(X-2.9,.44,Z+.6,1.1,2.3,2.6,0x8FC3D6);box(X-2.9,2.74,Z+.6,1.35,.16,2.85,0x4E5D6C);
    
    // Rathaus: Sockel, Fensterachsen, Gesimse und Portal.
    box(X,.44,Z,4.8,.48,4.4,0xA99D89);
    for(let floor=0;floor<3;floor++){
      const y=1.35+floor*1.85;
      for(let j=0;j<3;j++){
        const x=X-1.45+j*1.45;
        box(x,y,Z+2.13,.86,1.18,.12,0xF4E9D4);
        box(x,y+.13,Z+2.21,.64,.92,.07,0x40596A);
        box(x,y+.56,Z+2.26,.66,.05,.04,0xE7DCC8);
        box(x,y-.07,Z+2.22,1.02,.12,.28,0xC5B7A2);
      }
      box(X,y+1.35,Z,4.85,.13,4.4,0xE8DCC2);
    }
    box(X,.5,Z+2.3,1.15,1.75,.15,0x544235);
    box(X,2.25,Z+2.4,1.55,.18,.55,0xC5B7A2);
    box(X,.45,Z+2.65,1.65,.16,.7,0xB9B0A1);
    // Rathaus: Seitenfassaden, Pilaster und Dachgauben.
    for(const side of [-1,1]){
      for(let floor=0;floor<3;floor++) for(let j=0;j<3;j++){
        const y=1.35+floor*1.85, z=Z-1.3+j*1.3;
        box(X+side*2.33,y,z,.12,1.18,.86,0xF4E9D4);
        box(X+side*2.41,y+.13,z,.07,.92,.64,0x40596A);
        box(X+side*2.46,y+.56,z,.04,.05,.66,0xE7DCC8);
        box(X+side*2.42,y-.07,z,.28,.12,1.02,0xC5B7A2);
      }
      box(X+side*2.1,.9,Z+2.18,.24,6.3,.22,0xD2C3AA);
      box(X+side*2.1,7.15,Z+2.18,.4,.22,.32,0xF4E9D4);
      box(X+side*.95,7.7,Z+1.35,.8,.8,.6,0xE8DCC2);
      box(X+side*.95,7.9,Z+1.67,.48,.48,.06,0x40596A);
      put('cone',X+side*.95,8.65,Z+1.35,1.05,.55,.85,0x8A4A3A,Math.PI/4);
    }
    // Eingangstreppe, Portal und Stadtwappen.
    for(let i=0;i<3;i++) box(X,.44+i*.10,Z+2.85-i*.13,1.9-i*.14,.10,.9-i*.15,0xB9B0A1);
    for(const side of [-1,1]){
      box(X+side*.68,.74,Z+2.42,.19,1.55,.22,0xE8DCC2);
      box(X+side*.68,2.18,Z+2.42,.3,.16,.3,0xC5B7A2);
    }
    box(X,2.48,Z+2.4,.65,.48,.15,0xB69A58);
    box(X,2.56,Z+2.49,.38,.28,.05,0xA83E35);
    // Uhrmarkierungen und Turmgesimse.
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(X+2.8+Math.sin(a)*.32,10.6+Math.cos(a)*.32,Z+1.04,.07,.07,.04,0x35312D);
    }
    box(X+2.8,11.65,Z,1.95,.2,1.95,0xD2C3AA);
    box(X+2.8,12.25,Z,2.05,.18,2.05,0xE8DCC2);
    // Zeiger auf der Uhr und Schallöffnungen am Turm.
    box(X+2.8,10.6,Z+1.01,.07,.38,.04,0x35312D);
    box(X+2.94,10.6,Z+1.02,.3,.06,.04,0x35312D);
    for(const side of [-1,1]){
      box(X+2.8+side*.4,8.5,Z+.88,.22,.85,.07,0x514E49);
    }
  }
  /* Kaufbare Grundstücke: grüne Bauplätze mit Zaun, Baum, Schild */
  G.L.cells.filter(c=>c.sd==='plot').forEach(c=>{const X=c.cx,Z=c.cz;
    box(X,.46,Z,BS-1.2,.07,BS-1.2,0x86B96E);
    [[0,-4.2,BS-1,.18],[0,4.2,BS-1,.18],[-4.2,0,.18,BS-1],[4.2,0,.18,BS-1]].forEach(([a,b,w,d])=>box(X+a,.5,Z+b,w,.75,d,0xF4EFE2));
    tree(X-2.8,Z-2.6,.85);box(X+2.7,.5,Z+3.4,.14,1.7,.14,0x6B5A44);box(X+2.7,1.9,Z+3.4,2.1,1.05,.12,0xFFF3C4);
    put('sph',X+2.7,2.45,Z+3.48,.42,.42,.1,0x3BB273)});
  /* Detail/leben je Zelle, instanziert */
  G.L.cells.forEach(c=>{const X=c.cx,Z=c.cz,pl=c.place;
    c.lots.forEach(l=>{const top=.44+l.h;
      if(det&&l.h>5&&R()<.75)put('cyl',l.x+l.w*.28,top+.75,l.z-l.d*.22,1.15,1.5,1.15,0xB8B2A6);
      if(det&&R()<.6)box(l.x-l.w*.3,top,l.z+l.d*.25,1.1,.65,1.1,0xC9C2B4);
      if(det&&l.h>9&&R()<.5){put('cyl',l.x,top+2.2,l.z,.09,4.4,.09,0x8A8F99);put('sph',l.x,top+4.5,l.z,.28,.28,.28,0xFF5A4F)}
      if(det&&l.h<7&&R()<.55){box(l.x+l.w*.3,top,l.z-.8,.55,1.5,.55,0xA85A44)}
      if((c.zone==='B'||pl==='mall'||pl==='kiosk'||pl==='casino')&&det){
        box(l.x,.44+2.15,l.z+l.d/2+.55,Math.min(l.w,6),.14,1.15,pl==='casino'?0x6E2FA0:[0xE4572E,0x3BB273,0xF2C14E,0x2B59C3][Math.floor(R()*4)]);
        box(l.x,.44+.75,l.z+l.d/2+.06,Math.min(l.w*.82,5),1.5,.1,0xFFE2A6)}
      if(det&&l.h>4&&l.h<15&&R()<.5)for(let k=0;k<3;k++)
        box(l.x-l.w/2+1+k*(l.w-2)/2,.44+l.h*.45,l.z+l.d/2+.35,1.15,.14,.7,0xD8CFB8)});
    if(det&&(c.zone==='B'||pl==='park'||pl==='casino'))for(let k=0;k<3;k++){const x=X-3+k*3,z=Z+4.1;
      put('cyl',x,1.15,z,.08,1.5,.08,0x6B5A44);put('cone',x,2.05,z,1.9,.55,1.9,[0xE4572E,0xF2C14E,0x3BB273][k]);
      put('cyl',x,.72,z,1.05,.12,1.05,0xF4EFE2)}
    if(det&&R()<.65){box(X+4.35,.44,Z-4.35,.22,2.5,.22,0x3B3550);
      put('sph',X+4.35,3.15,Z-4.35,.34,.34,.34,0xE5484D);put('sph',X+4.35,2.72,Z-4.35,.34,.34,.34,0xF2C14E);
      put('sph',X+4.35,2.29,Z-4.35,.34,.34,.34,0x3BB273)}
    if(det&&R()<.5)box(X-4.35,.44,Z+4.35,1.5,.32,.45,0x8A6A4A);
    if(det&&R()<.4)for(let k=0;k<4;k++)put('sph',X-3.6+k*.55,.72,Z-4.45,.42,.42,.42,[0xE88EB3,0xF2C14E,0xE4572E,0xFFFFFF][k]);
    if(pl==='park'){put('cyl',X-2.7,.5,Z+2.7,2.7,.14,2.7,0x56B8E0);box(X-2.7,.56,Z+2.7,3.1,.16,.75,0xC9B79A);
      for(let k=0;k<10;k++)put('sph',X-4+R()*8,.62,Z-4+R()*8,.35,.3,.35,0x8FCB7A)}
    if(pl==='casino'){box(X,.44+c.lots[0].h+.15,Z,5.6,.55,.3,0x6E2FA0);
      for(let k=0;k<8;k++)put('sph',X-2.6+k*.75,.44+c.lots[0].h+.48,Z+.2,.3,.3,.3,k%2?0xFFD93D:0xFF6BD6)}
    if(pl==='home'){for(let k=0;k<6;k++)box(X-4+k*1.6,.44,Z+4.45,1.25,.75,.28,0x3E7A45);
      box(X,.44,Z+3.2,1.15,.05,2.6,0xD8CFB8)}
  });
  /* Feste verteilt: Park + Rathausplatz + Promenade, nicht vermehrt */
  const opt=typeof cityOpts==='function'?cityOpts():{};
  if(opt.fest){const spots=[];const pc=G.L.cells.find(c=>c.place==='park');if(pc)spots.push([pc.cx,pc.cz]);
    if(rc)spots.push([rc.cx+2.4,rc.cz+3]);spots.push([-half*.35,half+3.4]);
    spots.forEach(([X,Z],si)=>{for(let k=0;k<4;k++){const x=X-3.6+k*2.4;
      box(x,.44,Z+2.8,1.9,1.25,1.25,0xF4EFE2);put('cone',x,2.25,Z+2.8,2.4,.8,1.8,[0xE4572E,0xF2C14E,0x3BB273,0x6E2FA0][(k+si)%4],Math.PI/4)}
      for(let k=0;k<10;k++)put('sph',X-4.5+k,3.1+Math.sin(k)*.25,Z+4.4,.26,.26,.26,[0xFF6B6B,0xFFD93D,0x6BCB77,0x4D96FF][k%4])})}
  /* Zusätzliche Straßenraum-Details, nur auf freien Randflächen der Zellen. */
  if(det){
    G.L.cells.forEach(c=>{
      if(c.sd||c.place||c.zone==='H'||c.zone==='W'||c.zone==='I')return;
      const x=c.cx,z=c.cz;
      // Einfassung und bepflanzte Kübel an der Grundstücksecke.
      if(c.zone==='C'||c.zone==='B'||c.zone==='T'){
        for(const s of [-1,1]){
          box(x+s*4.05,.44,z+4.05,.58,.42,.58,0xAAA397);
          put('sph',x+s*4.05,1.05,z+4.05,.68,.58,.68,0x618C55);
        }
        // Straßenablauf am Rand, mit einzelnen Gitterstäben.
        box(x+3.4,.445,z-4.45,.65,.025,.32,0x50565A);
        for(let i=0;i<4;i++)box(x+3.16+i*.15,.473,z-4.45,.045,.018,.27,0xA0A5A5);
      }
      if(c.zone==='G'){
        // Parkbank mit Rückenlehne und Metallfüßen.
        const bx=x+3,bz=z+3;
        box(bx,.88,bz,1.5,.12,.48,0x987653);
        box(bx,1.12,bz-.2,1.5,.38,.09,0x987653);
        for(const s of [-1,1])box(bx+s*.52,.44,bz,.12,.44,.38,0x515C60);
        for(let j=0;j<5;j++)put('sph',x-3+j*.45,.68,z+3.5,.35,.32,.35,[0xE8B653,0xE88C9E,0xF4E6CB][j%3]);
      }
    });
    if(rc){
      // Rathaus: seitliche Laternen, Treppenstufen und Fahnenmasten.
      const x=rc.cx-2.6,z=rc.cz-2.6;
      for(const s of [-1,1]){
        box(x+s*1.25,.44,z+2.55,.18,2.4,.18,0x535A5C);
        put('sph',x+s*1.25,2.92,z+2.55,.35,.42,.35,0xF4D59A);
      }
      box(x,.44,z+2.95,2.05,.12,.6,0xB9B0A1);
    }
  }
  /* Instanzen erzeugen: 4 Draw Calls für alle Zusatzdetails */
  const GEO={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,9),
    cone:new THREE.ConeGeometry(.5,1,8),sph:new THREE.IcosahedronGeometry(.5,1)};
  const lam=keep(new THREE.MeshLambertMaterial({color:0xffffff})),o=new THREE.Object3D(),col=new THREE.Color();
  G.sdCount=0;Object.keys(A).forEach(k=>{const L=A[k];if(!L.length)return;G.sdCount+=L.length;
    const im=new THREE.InstancedMesh(keep(GEO[k]),lam,L.length);
    L.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[7],0);o.scale.set(a[3],a[4],a[5]);
      o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,col.setHex(a[6]))});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;G.root.add(im)});
  /* Fahrräder auf der Promenade, Wendepunkte an den Brücken */
  G.sdBikes=[];const nb=det?5:2;
  G.sdBikeB=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1.15,.12,.3)),lam,nb);
  G.sdBikeR=new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(.34,.34,.09,10)),lam,nb*2);
  for(let i=0;i<nb;i++){G.sdBikes.push({x:(R()-.5)*G.L.ext*.8,dir:i%2?1:-1,sp:2.6+R()*1.4});
    G.sdBikeB.setColorAt(i,col.setHex([0xE4572E,0x2B59C3,0xF2C14E,0x3BB273,0x6E2FA0][i%5]));
    G.sdBikeR.setColorAt(i*2,col.setHex(0x222831));G.sdBikeR.setColorAt(i*2+1,col.setHex(0x222831))}
  if(G.sdBikeB.instanceColor)G.sdBikeB.instanceColor.needsUpdate=true;
  if(G.sdBikeR.instanceColor)G.sdBikeR.instanceColor.needsUpdate=true;
  [G.sdBikeB,G.sdBikeR].forEach(m=>{m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;G.root.add(m)});
  pinsBuild();sdOverlay()}
function sdOverlay(){const cw=document.getElementById('city');if(!cw||document.getElementById('sdov'))return;
  const d=document.createElement('div');d.id='sdov';d.innerHTML=
   '<div class="sd-sign"><b id="sd-city"></b><small id="sd-sub"></small></div>'+
   '<div class="sd-compass" aria-hidden="true"><i></i><span>N</span></div>'+
   '<canvas id="sd-map" width="112" height="112" aria-label="Minikarte"></canvas>'+
   '<button class="sd-over" data-a="sd_over">Übersicht</button>';
  cw.appendChild(d);sdOverlaySync()}
function sdOverlaySync(){const c=document.getElementById('sd-city');if(!c||!p)return;
  const opt=typeof cityOpts==='function'?cityOpts():{};let w='';
  try{const cw=typeof cwState==='function'?cwState():null;if(cw)w=({fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'}[cw.season]||cw.season)+' · '+({sonnig:'Sonnig',bewoelkt:'Bewölkt',regen:'Regen',schnee:'Schnee'}[cw.weather]||cw.weather)}catch(e){}
  const sub=[w,opt.fest?'Stadtfest':'',typeof clockTxt==='function'&&clockOn()?clockTxt():''].filter(Boolean).join(' · ');
  const key=[p.seed,sub,cityMode,sel||''].join('|');
  document.body.classList.toggle('sd-2d',cityMode==='2d');
  if(sdOverlaySync._k===key)return;sdOverlaySync._k=key;
  c.textContent=cityName(p.seed);
  const se=document.getElementById('sd-sub');if(se)se.textContent=sub;
  const cv=document.getElementById('sd-map');
  if(cv&&G&&G.L&&cityMode==='2d'){const x=cv.getContext('2d'),ext=G.L.ext,half=ext/2,span=ext+72;
    const px=(wx,wz)=>[56+wx/span*112,50+wz/span*112];
    x.clearRect(0,0,112,112);x.fillStyle='#DCE8C8';x.fillRect(0,0,112,112);
    const ZC={R:'#E8D8B8',V:'#CBD8B8',G:'#7FAE62',C:'#D8BFA0',B:'#E8C9A0',I:'#B8AA98',H:'#9AB8C8',W:'#E3C99B',T:'#C9C2B8'};
    /* Fluss als Band in Weltkoordinaten (Seed-Drehung/Spiegelung korrekt) */
    x.strokeStyle='#3E7FA6';x.lineWidth=13;x.beginPath();
    [[-half-24,half+22],[half+24,half+22]].forEach(([lx,lz],i)=>{const q=G.L.W(lx,lz),pt=px(q[0],q[1]);i?x.lineTo(pt[0],pt[1]):x.moveTo(pt[0],pt[1])});x.stroke();
    G.L.cells.forEach(cell=>{const pt=px(cell.x,cell.z);
      x.fillStyle=cell.place==='home'?'#2B59C3':cell.sd==='plot'?'#3BB273':cell.sd==='rathaus'?'#E4572E':ZC[cell.zone]||'#DDD';
      x.fillRect(pt[0]-4,pt[1]-4,8,8)});
    const tp=px(G.tgt.x,G.tgt.z);x.strokeStyle='#14263B';x.lineWidth=1.6;
    x.beginPath();x.arc(tp[0],tp[1],5,0,7);x.stroke();
    x.fillStyle='#14263B';x.font='700 9px Nunito,sans-serif';x.fillText('Karte · '+cityName(p.seed),6,11)}}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);
  try{sdDraw()}catch(e){errLog(e,'stadt-design')}return r}}
{const _r=render;render=function(){_r();try{sdOverlay();sdOverlaySync()}catch(e){errLog(e,'sd-ov')}}}
{const _act=act;act=function(id,arg){
  if(id==='sd_over'){sdCam('over');render();return}
  const r=_act(id,arg);
  if(id==='mode'&&(arg==='2d'||arg==='3d')){sdCam(arg);render();sdOverlaySync._k=null;sdOverlaySync()}
  return r}}
/* Fahrräder + Windrad + Kompass: läuft in der Haupt-Schleife (loop),
   keine zweite rAF-Schleife und keine Arbeit außerhalb der Stadt. */
function sdTick(t,dt){if(!G||!G.run||!G.sdBikes)return;
  const half=G.L.ext/2,o=_m4.o||(_m4.o=new THREE.Object3D());
  const nd=document.querySelector('.sd-compass i');
  if(nd&&G.L){const q=G.L.W(0,-1),north=Math.atan2(q[0],q[1]),deg=(north-G.yaw-Math.PI)*180/Math.PI;
    if(Math.abs((sdTick._d||0)-deg)>.5){sdTick._d=deg;nd.style.transform='rotate('+deg.toFixed(1)+'deg)'}}
  if(G.sdWind)G.sdWind.rotation.z+=dt*.7;
  G.sdBikes.forEach((b,i)=>{b.x+=b.dir*b.sp*dt;if(b.x>half*.82){b.x=half*.82;b.dir=-1}if(b.x<-half*.82){b.x=-half*.82;b.dir=1}
    o.rotation.set(0,b.dir>0?0:Math.PI,0);o.scale.set(1,1,1);o.position.set(b.x,.95,half+3.2);o.updateMatrix();
    G.sdBikeB.setMatrixAt(i,o.matrix);
    [-.45,.45].forEach((dx,k)=>{o.position.set(b.x+dx*b.dir,.62,half+3.2);o.rotation.set(Math.PI/2,0,0);o.updateMatrix();
      G.sdBikeR.setMatrixAt(i*2+k,o.matrix)})});
  G.sdBikeB.instanceMatrix.needsUpdate=true;G.sdBikeR.instanceMatrix.needsUpdate=true}
try{if(typeof window!=='undefined')window.__stadtDesign={info:()=>G&&G.r?{calls:G.r.info.render.calls,triangles:G.r.info.render.triangles,dist:G.dist,el:G.el,sd:G.sdCount||0,cars:G.cars.length,peds:(G.peds||[]).length,nk:G.nk,sun:G.sun?G.sun.intensity:null,hemi:G.hemi?G.hemi.intensity:null,skyTop:G.skyU?G.skyU.top.value.getHexString():null,skyHor:G.skyU?G.skyU.hor.value.getHexString():null,cam:G.cam.position.toArray(),tgt:G.tgt.toArray(),rootScale:G.root?G.root.scale.toArray():null,rootRot:G.root?G.root.rotation.y:null,children:G.scene?G.scene.children.length:0,programs:G.r.info.programs?G.r.info.programs.length:0,clear:G.r.getClearColor?G.r.getClearColor(new THREE.Color()).getHexString():null,hemiCol:G.hemi?G.hemi.color.getHexString()+'/'+G.hemi.groundColor.getHexString()+' vis='+G.hemi.visible+' parent='+(G.hemi.parent===G.scene):null,sunCol:G.sun?G.sun.color.getHexString()+' vis='+G.sun.visible+' parent='+(G.sun.parent===G.scene)+' pos='+G.sun.position.toArray().map(x=>Math.round(x)):null,groundMat:G.root&&G.root.children[0]?{vc:G.root.children[0].material.vertexColors,fog:G.root.children[0].material.fog,side:G.root.children[0].material.side,transparent:G.root.children[0].material.transparent,opacity:G.root.children[0].material.opacity}:null}:null,plots:()=>G?G.L.cells.filter(c=>c.sd==='plot').length:0,yaw:()=>G?G.yaw:null,mode:()=>cityMode}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 49_stadt_design.js. */
/* Gesamt-Block geht in 50_leute_stadt.js weiter. */
