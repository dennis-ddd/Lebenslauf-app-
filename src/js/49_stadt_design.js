/* ================= Stadt-Design v7.17: Sonnenuntergang-Miniatur =================
   Übersicht durch Gestaltung: schräg Ansicht A, warme Palette, klare Achsen,
   Fluss mit Brücken, Park als Anker, Viertel unterscheidbar, Landschaftsrand.
   Alle Zusatzdetails sind instanziert (wenige Draw Calls), Detailstufe folgt
   der Grafikqualität. Orte/Seed/Save kommen aus den echten Spieldaten. */
const SD_WICHTIG=['home','casino','makler','bank','boerse','klinik','park'];
function sdPlots(cells,seed){const R=rng(seed*101+17),want=['R','V','C','B','W','H'],out=[];
  want.forEach(z=>{const C=cells.filter(c=>!c.place&&c.zone===z&&!out.includes(c));if(C.length)out.push(C[Math.floor(R()*C.length)])});
  return out}
function sdDraw(){if(!G||!G.root||!G.L||typeof THREE==='undefined')return;
  const q=G.q,det=q.det,half=G.L.ext/2,R=rng(p.seed*71+5);
  const A={box:[],cyl:[],cone:[],sph:[]};
  const put=(k,x,y,z,sx,sy,sz,c,ry)=>A[k].push([x,y,z,sx,sy,sz,c,ry||0]);
  const box=(x,y,z,w,h,d,c,ry)=>put('box',x,y+h/2,z,w,h,d,c,ry);
  const tree=(x,z,s,c)=>{put('cyl',x,.44+.6*s,z,.3*s,1.2*s,.3*s,0x7A5C42);put('sph',x,.44+1.9*s,z,2*s,2.2*s,2*s,c||[0x5E9A52,0x74A95C,0x8FAE4E,0xC9853F][Math.floor(R()*4)],R()*3)};
  /* Landschaftsrand: Felder, Hügel, Wald, Vorstadt, Bauernhof, Windrad */
  const feld=[0xB7C47A,0xD9C27A,0x9DBE6E,0xCBB46E,0xA8C686];
  for(let i=0;i<(det?26:12);i++){const a=R()*Math.PI*2,d=half+34+R()*90,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(z>half+8&&z<half+70)continue;box(x,0,z,26+R()*30,.25,18+R()*24,feld[i%feld.length],R()*.8)}
  for(let i=0;i<(det?70:28);i++){const a=R()*Math.PI*2,d=half+22+R()*105,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(z>half+6&&z<half+64)continue;tree(x,z,.9+R()*1.1)}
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
  box(0,.15,half+46,G.L.ext+24,.3,10,0xCDB894);
  for(let i=0;i<(det?16:8);i++){const x=-half+6+i*(G.L.ext-12)/15,z=half+54+(i%2)*9;
    if(Math.abs(x)<7)continue;box(x,0,z,6,3+R()*5,5,[0xF2E3C8,0xE8CDB0,0xDCE6D6,0xE6D3D3][i%4]);
    put('cone',x,3.8+R()*5,z,7,2,6,0xA85A44,Math.PI/4);tree(x+4.4,z+2,.7)}
  /* Rathaus als Landmarke auf einer freien Innenstadt-Zelle */
  const rc=G.L.cells.filter(c=>!c.place&&c.zone==='C').sort((a,b)=>Math.hypot(a.cx,a.cz)-Math.hypot(b.cx,b.cz))[0];
  if(rc){rc.lm='Rathaus';const X=rc.cx-2.6,Z=rc.cz-2.6;
    box(X,.44,Z,4.6,7,4.2,0xE8DCC2);put('cone',X,8.6,Z,5.4,2.6,5,0x8A4A3A,Math.PI/4);
    box(X+2.8,.44,Z,1.7,12,1.7,0xEFE3C8);put('cone',X+2.8,13.8,Z,2.2,3,2.2,0x3E6E8E,Math.PI/4);
    put('sph',X+2.8,10.6,Z+.9,.9,.9,.18,0xFFF7E0);box(X+2.8,15.4,Z,.12,2,.12,0x6B5A44);
    box(X+3.5,16.1,Z,1.4,.8,.06,0xE4572E)}
  /* Kaufbare Grundstücke: grüne Bauplätze mit Zaun, Baum, Schild */
  sdPlots(G.L.cells,p.seed).forEach(c=>{const X=c.cx,Z=c.cz;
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
    G.sdBikeB.setColorAt(i,col.setHex([0xE4572E,0x2B59C3,0xF2C14E,0x3BB273,0x6E2FA0][i%5]))}
  if(G.sdBikeB.instanceColor)G.sdBikeB.instanceColor.needsUpdate=true;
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
  c.textContent=cityName(p.seed);
  const sub=document.getElementById('sd-sub'),opt=typeof cityOpts==='function'?cityOpts():{};
  let w='';try{const cw=typeof cwState==='function'?cwState():null;if(cw)w=({fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'}[cw.season]||cw.season)+' · '+({sonnig:'Sonnig',bewoelkt:'Bewölkt',regen:'Regen',schnee:'Schnee'}[cw.weather]||cw.weather)}catch(e){}
  sub.textContent=[w,opt.fest?'Stadtfest':'',typeof clockTxt==='function'&&clockOn()?clockTxt():''].filter(Boolean).join(' · ');
  const cv=document.getElementById('sd-map');if(cv&&G&&G.L){const x=cv.getContext('2d');x.clearRect(0,0,112,112);
    x.fillStyle='#EFE3C8';x.fillRect(0,0,112,112);
    const ZC={R:'#E8D8B8',V:'#CBD8B8',G:'#7FAE62',C:'#D8BFA0',B:'#E8C9A0',I:'#B8AA98',H:'#9AB8C8',W:'#E3C99B',T:'#C9C2B8'};
    G.L.cells.forEach(cell=>{x.fillStyle=cell.place==='home'?'#2B59C3':ZC[cell.zone]||'#DDD';
      x.fillRect(8+cell.i*12,8+cell.j*11,10,9)});
    x.fillStyle='#3E7FA6';x.fillRect(0,98,112,14);x.fillStyle='#FFF3C4';
    [.21,.5,.79].forEach(f=>x.fillRect(f*112-2,92,4,18));
    x.fillStyle='#14263B';x.font='700 9px Nunito,sans-serif';x.fillText('Karte · '+cityName(p.seed),6,11)}}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);
  try{sdDraw()}catch(e){errLog(e,'stadt-design')}return r}}
{const _r=render;render=function(){_r();try{sdOverlay();sdOverlaySync()}catch(e){errLog(e,'sd-ov')}}}
{const _act=act;act=function(id,arg){if(id==='sd_over'){if(G){G.goal=new THREE.Vector3(0,0,0);G.dist=128;G.yaw=.78;sel=null;highlight();render()}return}
  return _act(id,arg)}}
/* Fahrräder + Windrad animieren, solange die Stadt läuft */
(function sdAnim(t){if(typeof requestAnimationFrame==='function')requestAnimationFrame(sdAnim);if(!G||!G.run||!G.sdBikes)return;
  const dt=Math.min(.05,(t-(G.sdT||t))/1000);G.sdT=t;const half=G.L.ext/2,o=_m4.o||(_m4.o=new THREE.Object3D()),col=new THREE.Color();
  if(G.sdWind)G.sdWind.rotation.z+=dt*.7;
  G.sdBikes.forEach((b,i)=>{b.x+=b.dir*b.sp*dt;if(b.x>half*.82){b.x=half*.82;b.dir=-1}if(b.x<-half*.82){b.x=-half*.82;b.dir=1}
    o.rotation.set(0,b.dir>0?0:Math.PI,0);o.scale.set(1,1,1);o.position.set(b.x,.95,half+3.2);o.updateMatrix();
    G.sdBikeB.setMatrixAt(i,o.matrix);
    [-.45,.45].forEach((dx,k)=>{o.position.set(b.x+dx*b.dir,.62,half+3.2);o.rotation.set(Math.PI/2,0,0);o.updateMatrix();
      G.sdBikeR.setMatrixAt(i*2+k,o.matrix);G.sdBikeR.setColorAt(i*2+k,col.setHex(0x222831))})});
  G.sdBikeB.instanceMatrix.needsUpdate=true;G.sdBikeR.instanceMatrix.needsUpdate=true;
  if(G.sdBikeR.instanceColor)G.sdBikeR.instanceColor.needsUpdate=true})(0);
try{if(typeof window!=='undefined')window.__stadtDesign={info:()=>G&&G.r?{calls:G.r.info.render.calls,triangles:G.r.info.render.triangles,dist:G.dist,el:G.el,sd:G.sdCount||0,cars:G.cars.length,peds:(G.peds||[]).length}:null,plots:()=>G?sdPlots(G.L.cells,p.seed).length:0}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 49_stadt_design.js. */
}
