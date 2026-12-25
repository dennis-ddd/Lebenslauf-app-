/* ================= Lebendige Stadt: Jahreszeiten, Wetter, Wolken, Vögel, Fahnen =================
   Nur Optik, kein Gameplay/Save. Jahreszeit und Wetter sind deterministisch:
   gleicher Stadt-Seed + gleiches Spieljahr = gleiches Wetter. Die Jahreszeit
   wandert pro Spieljahr weiter (Frühling → Sommer → Herbst → Winter),
   der Seed bestimmt nur den Startpunkt.
   Test-Haken (beeinflusst das normale Spiel nicht):
     window.__stadtWetter = {season:'herbst', weather:'regen'}
     oder localStorage 'lebenslauf.wetter' = '{"season":"winter","weather":"schnee"}'
   season: fruehling|sommer|herbst|winter · weather: sonnig|bewoelkt|regen|schnee */
const CW_SEASONS=['fruehling','sommer','herbst','winter'];
const CW_SEASON_N={fruehling:'Frühling',sommer:'Sommer',herbst:'Herbst',winter:'Winter'};
const CW_WX_N={sonnig:'Sonnig',bewoelkt:'Bewölkt',regen:'Regen',schnee:'Schnee'};
/* Reduzierte Bewegung: OS-Einstellung ODER In-Game-Schalter (lessMotion) */
const cwReduced=()=>{try{return (typeof lessMotion==='function'&&lessMotion())||matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function cwOverride(){try{if(typeof window!=='undefined'&&window.__stadtWetter)return window.__stadtWetter;
  const s=localStorage.getItem('lebenslauf.wetter');return s?JSON.parse(s):null}catch(e){return null}}
function cwState(){const ov=cwOverride()||{},year=typeof yearNow==='function'?yearNow():1990+(p?p.age:30),seed=p?p.seed:1;
  let si=((year+((seed%4)+4))%4+4)%4;if(CW_SEASONS.includes(ov.season))si=CW_SEASONS.indexOf(ov.season);
  const season=CW_SEASONS[si],roll=rng(seed*131+year*17+si*7)();let weather;
  if(season==='winter')weather=roll<.42?'schnee':roll<.72?'bewoelkt':'sonnig';
  else if(season==='sommer')weather=roll<.62?'sonnig':roll<.86?'bewoelkt':'regen';
  else weather=roll<.4?'sonnig':roll<.68?'bewoelkt':'regen';
  if(['sonnig','bewoelkt','regen','schnee'].includes(ov.weather))weather=ov.weather;
  return {season,weather,year,key:season+'|'+weather+'|'+year}}
const _cwC={a:null,b:null};
function cwMix(hex,target,k){_cwC.a=_cwC.a||new THREE.Color();_cwC.b=_cwC.b||new THREE.Color();
  return _cwC.a.setHex(hex).lerp(_cwC.b.setHex(target),k)}
/* Baumkronen je Jahreszeit umfärben (Basis-Farben werden beim Bauen gesichert) */
function cwRecolor(kind,season){const im=G.im&&G.im[kind],base=G.cwBase&&G.cwBase[kind];if(!im||!base||!im.instanceColor)return;
  const pal=[0xD97B2F,0xC24E2E,0xE3A93C,0xA85B2A],arr=im.instanceColor.array,n=im.count;
  for(let i=0;i<n;i++){const r=base[i*3]*255<<16|base[i*3+1]*255<<8|base[i*3+2]*255;let c;
    if(kind==='cone')c=season==='winter'?cwMix(r,0xE4EEF2,.38):season==='herbst'?cwMix(r,0x6B7A3A,.22):season==='fruehling'?cwMix(r,0x7FBF6A,.18):cwMix(r,0x2F6B3E,.15);
    else if(season==='fruehling')c=i%5===2?cwMix(r,0xF2B8C6,.6):cwMix(r,0x8FD07A,.45);
    else if(season==='sommer')c=cwMix(r,0x3E8F4C,.28);
    else if(season==='herbst')c=cwMix(r,pal[i%4],.82);
    else c=cwMix(r,0xDCE8EC,.58);
    arr[i*3]=c.r;arr[i*3+1]=c.g;arr[i*3+2]=c.b}
  im.instanceColor.needsUpdate=true}
function cwApply(){if(!G||!G.cw)return;const st=cwState();G.cw.st=st;G.cwKey=st.key;
  cwRecolor('crown',st.season);cwRecolor('cone',st.season);
  const ground={fruehling:0x7FB069,sommer:0x93B87C,herbst:0x8A9A5E,winter:0xDDE6EA}[st.season];
  if(G.cw.groundM)G.cw.groundM.color.setHex(ground);
  if(G.cw.roadM)G.cw.roadM.color.setHex(st.weather==='regen'?0x323842:st.season==='winter'?0x6A7280:0x4B515E);
  if(G.water)G.water.color.setHex(st.season==='winter'?0x7FA8BC:st.weather==='regen'?0x245E7A:0x2B7FA8);
  if(G.cw.snowRoof)G.cw.snowRoof.visible=st.season==='winter';
  if(G.cw.snowGround)G.cw.snowGround.visible=st.season==='winter';
  const rm=cwReduced();
  if(G.cw.rain)G.cw.rain.visible=st.weather==='regen'&&!rm;
  if(G.cw.pts){const show=!rm&&(st.weather==='schnee'||st.season==='herbst'||st.season==='fruehling');
    G.cw.pts.visible=show;
    if(show){const col=st.weather==='schnee'?[1,1,1]:st.season==='herbst'?[0.85,0.5,0.2]:[0.98,0.78,0.85];
      const a=G.cw.pts.geometry.attributes.color;for(let i=0;i<a.count;i++){const v=.85+((i*37)%10)/40;a.setXYZ(i,col[0]*v,col[1]*v,col[2]*v)}a.needsUpdate=true}}
  if(G.cw.clouds){G.cw.clouds.count=st.weather==='sonnig'?Math.floor(G.cw.cloudN*.35):G.cw.cloudN;
    G.cw.cloudM.color.setHex(st.weather==='regen'?0x8A94A6:st.weather==='bewoelkt'?0xC3CAD6:0xFFFFFF);
    G.cw.cloudM.opacity=st.weather==='sonnig'?.55:.88}
  if(G.cw.birds)G.cw.birds.visible=!rm&&st.weather==='sonnig';
  if(G.cw.umb)G.cw.umb.visible=st.weather==='regen'&&!!G.pedB;
  const chip=document.getElementById('cwetter');
  if(chip)chip.textContent=CW_SEASON_N[st.season]+' · '+CW_WX_N[st.weather]}
function cwBuild(){if(!G||!G.scene||!G.root||typeof THREE==='undefined')return;
  const q=G.q,root=G.root,ext=G.L.ext,half=ext/2,R=rng(p.seed*53+7),o=new THREE.Object3D(),col=new THREE.Color();
  G.cw={};G.cwBase={};
  ['crown','cone'].forEach(k=>{const im=G.im&&G.im[k];if(im&&im.instanceColor)G.cwBase[k]=Float32Array.from(im.instanceColor.array)});
  /* Boden- und Straßen-Material über die Geometrie-Größe finden */
  root.children.forEach(m=>{if(!m.geometry||!m.geometry.parameters)return;const w=m.geometry.parameters.width;
    if(w===900&&m.material&&m.material.color)G.cw.groundM=m.material;
    if(Math.abs(w-ext)<.01&&m.material&&m.material.color)G.cw.roadM=m.material});
  /* Schnee: Dächer + Boden-Tönung (nur Winter sichtbar) */
  {const lots=[];G.L.cells.forEach(c=>c.lots.forEach(l=>{if(l.h>1.2)lots.push(l)}));
    const im=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1,1,1)),keep(new THREE.MeshLambertMaterial({color:0xF4F8FA})),Math.max(1,lots.length));
    lots.forEach((l,i)=>{o.rotation.set(0,0,0);o.position.set(l.x,.44+l.h+.09,l.z);o.scale.set(l.w*.98,.3,l.d*.98);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
    im.visible=false;root.add(im);G.cw.snowRoof=im;
    const sg=new THREE.Mesh(keep(new THREE.PlaneGeometry(ext,ext)),keep(new THREE.MeshLambertMaterial({color:0xEDF3F6,transparent:true,opacity:.78})));
    sg.rotation.x=-Math.PI/2;sg.position.y=.47;sg.visible=false;sg.renderOrder=1;root.add(sg);G.cw.snowGround=sg}
  /* Regen als Linien, Schnee/Blätter/Blüten als Punkte */
  const nP=q.det?(G.qn==='high'?1600:900):350;
  {const pos=new Float32Array(nP*6);for(let i=0;i<nP;i++){const x=(R()-.5)*170,y=R()*55,z=(R()-.5)*170;
      pos.set([x,y,z,x+.35,y+1.5,z],i*6)}
    const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const rain=new THREE.LineSegments(g,keep(new THREE.LineBasicMaterial({color:0xB9CFE8,transparent:true,opacity:.78})));
    rain.frustumCulled=false;rain.visible=false;root.add(rain);G.cw.rain=rain;G.cw.rainN=nP}
  {const n=Math.floor(nP*.55),pos=new Float32Array(n*3),cols=new Float32Array(n*3);
    for(let i=0;i<n;i++)pos.set([(R()-.5)*170,R()*48,(R()-.5)*170],i*3);
    const g=keep(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.BufferAttribute(cols,3));
    const pts=new THREE.Points(g,keep(new THREE.PointsMaterial({size:.55,vertexColors:true,transparent:true,opacity:.9,depthWrite:false})));
    pts.frustumCulled=false;pts.visible=false;root.add(pts);G.cw.pts=pts}
  /* Wolken: instanzierte, flache Kugeln, ziehen langsam */
  {const nC=q.det?36:18,im=new THREE.InstancedMesh(keep(new THREE.IcosahedronGeometry(1,1)),
      keep(new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.42})),nC);
    G.cw.cloudData=[];for(let i=0;i<nC;i++){const cl=Math.floor(i/3);
      G.cw.cloudData.push({x:(R()-.5)*300,y:88+R()*18,z:(R()-.5)*300,sx:4+R()*6,sy:1+R()*.8,sz:2.4+R()*2.4,sp:.7+R()*.8,off:(i%3-1)*5,cl})}
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;root.add(im);
    G.cw.cloudData.forEach((c,i)=>{o.rotation.set(0,0,0);o.position.set(c.x+c.off,c.y,c.z);o.scale.set(c.sx,c.sy,c.sz);o.updateMatrix();im.setMatrixAt(i,o.matrix)});
    im.instanceMatrix.needsUpdate=true;
    G.cw.clouds=im;G.cw.cloudM=im.material;G.cw.cloudN=nC}
  /* Vögel: zwei Flügel pro Vogel, kreisen über der Stadt */
  if(q.det){const nB=8,im=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1.7,.08,.5)),
      keep(new THREE.MeshBasicMaterial({color:0x2A3040})),nB*2);
    G.cw.birdData=[];for(let i=0;i<nB;i++)G.cw.birdData.push({r:38+R()*34,h:34+R()*15,sp:(.05+R()*.04)*(R()<.5?1:-1),ph:R()*6.28});
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;root.add(im);G.cw.birds=im}
  /* Regenschirme für die Fußgänger */
  if(G.peds&&G.peds.length){const n=G.peds.length,im=new THREE.InstancedMesh(keep(new THREE.ConeGeometry(.75,.4,8)),
      keep(new THREE.MeshLambertMaterial({color:0xffffff})),n),UC=[0xE4572E,0x2B59C3,0xF2C14E,0x3BB273,0x7768AE,0x222831];
    for(let i=0;i<n;i++)im.setColorAt(i,col.setHex(UC[i%UC.length]));
    if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.visible=false;root.add(im);G.cw.umb=im}
  /* Fahnen: eigene Gebäude (Gold), Zuhause (Blau), Arbeitsplatz (Orange) */
  {const spots=[];G.L.cells.forEach(c=>{(c.own||[]).forEach(ow=>{const l=c.lots[ow.li];if(l)spots.push({x:l.x,z:l.z,y:.44+l.h,c:0xF2C14E})});
      if(c.place==='home')spots.push({x:c.cx,z:c.cz,y:c.top,c:0x2B59C3});
      if(p.job&&(c.place==='buero'||c.place==='jva'))spots.push({x:c.cx,z:c.cz,y:c.top,c:0xE4572E})});
    if(spots.length){const pole=new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(.07,.07,3.4,5)),
        keep(new THREE.MeshLambertMaterial({color:0xE8E8E8})),spots.length);
      const flag=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(2.4,1.3,.07)),
        keep(new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x222222})),spots.length);
      spots.forEach((s,i)=>{o.rotation.set(0,0,0);o.scale.set(1,1,1);o.position.set(s.x,s.y+1.7,s.z);o.updateMatrix();pole.setMatrixAt(i,o.matrix);
        flag.setColorAt(i,col.setHex(s.c))});
      if(flag.instanceColor)flag.instanceColor.needsUpdate=true;
      flag.instanceMatrix.setUsage(THREE.DynamicDrawUsage);flag.frustumCulled=false;
      root.add(pole,flag);G.cw.flags=flag;G.cw.flagSpots=spots}}
  cwApply()}
/* Himmel/Licht je Wetter und Jahreszeit tönen (nach skyAt) */
const _cwSky=skyAt;
skyAt=function(nk){_cwSky(nk);if(!G||!G.cw||!G.cw.st)return;const st=G.cw.st;
  const grey=st.weather==='regen'?.55:st.weather==='bewoelkt'?.3:st.weather==='schnee'?.22:0;
  if(grey>0&&nk<.85){G.skyU.top.value.lerp(_cwC.b.setHex(0x77879C),grey*(1-nk));
    G.skyU.hor.value.lerp(_cwC.b.setHex(0xA9B4C2),grey*(1-nk));G.scene.fog.color.copy(G.skyU.hor.value)}
  const tint={fruehling:0xEAF6FF,sommer:0xFFF3D6,herbst:0xFFD9A8,winter:0xDCE9F5}[st.season];
  G.sun.color.lerp(_cwC.b.setHex(tint),.35);
  G.sun.intensity*=(st.weather==='regen'?.45:st.weather==='bewoelkt'?.65:st.weather==='schnee'?.7:1);
  G.hemi.intensity*=(st.weather==='regen'?.8:1);
  const f=G.q.fog,k=st.weather==='regen'?.55:st.weather==='schnee'?.7:st.weather==='bewoelkt'?.85:1;
  G.scene.fog.near=f[0]*k;G.scene.fog.far=f[1]*k};
/* Animation der Wetter-Objekte (vor dem eigentlichen Loop) */
const _cwLoop=loop;let _cwLt=0,_cwCheck=0;
loop=function(t){if(G&&G.run&&G.cw&&!document.hidden){const dt=Math.min(.06,(t-(_cwLt||t))/1000);_cwLt=t;
    if(t-_cwCheck>900){_cwCheck=t;if(cwState().key!==G.cwKey)cwApply()}
    const st=G.cw.st,rm=cwReduced(),o=_m4.o||(_m4.o=new THREE.Object3D());
    if(G.cw.rain&&G.cw.rain.visible){const a=G.cw.rain.geometry.attributes.position,arr=a.array;
      for(let i=0;i<G.cw.rainN;i++){let y=arr[i*6+1]-40*dt,x=arr[i*6]+7*dt;if(y<0){y=55;x=(Math.random()-.5)*170}
        if(x>88)x=-88;arr[i*6]=x;arr[i*6+1]=y;arr[i*6+3]=x+.35;arr[i*6+4]=y+1.5}
      a.needsUpdate=true}
    if(G.cw.pts&&G.cw.pts.visible){const a=G.cw.pts.geometry.attributes.position,arr=a.array,
        fall=st.weather==='schnee'?2.2:st.season==='herbst'?3.2:1.6;
      for(let i=0;i<a.count;i++){let y=arr[i*3+1]-fall*dt;if(y<0)y=48;
        arr[i*3+1]=y;arr[i*3]+=Math.sin(t/700+i)*dt*1.6;arr[i*3+2]+=Math.cos(t/900+i*1.3)*dt*1.2}
      a.needsUpdate=true}
    if(G.cw.clouds&&!rm){G.cw.cloudData.forEach((c,i)=>{c.x+=c.sp*dt;if(c.x>170)c.x=-170;
        o.rotation.set(0,0,0);o.position.set(c.x+c.off,c.y,c.z);o.scale.set(c.sx,c.sy,c.sz);o.updateMatrix();
        G.cw.clouds.setMatrixAt(i,o.matrix)});G.cw.clouds.instanceMatrix.needsUpdate=true}
    if(G.cw.birds&&G.cw.birds.visible){G.cw.birdData.forEach((b,i)=>{const a=t/1000*b.sp*6+b.ph,
        x=Math.cos(a)*b.r,z=Math.sin(a)*b.r,y=b.h+Math.sin(t/600+i)*1.2,fl=Math.sin(t/110+i*2)*.55,ry=-a+(b.sp>0?0:Math.PI);
        for(let w=0;w<2;w++){o.position.set(x,y,z);o.rotation.set(0,ry,w?fl:-fl);o.scale.set(1,1,1);
          o.translateX(w?.85:-.85);o.updateMatrix();G.cw.birds.setMatrixAt(i*2+w,o.matrix)}});
      G.cw.birds.instanceMatrix.needsUpdate=true}
    if(G.cw.umb&&G.cw.umb.visible&&G.peds){const hs=BS/2-.45;G.peds.forEach((u,i)=>{const s=Math.floor(u.t),f=u.t-s,aa=-hs+f*2*hs;let x,z;
        if(s===0){x=aa;z=-hs}else if(s===1){x=hs;z=aa}else if(s===2){x=-aa;z=hs}else{x=-hs;z=-aa}
        o.rotation.set(.12,0,.08);o.scale.set(1,1,1);o.position.set(u.x+x,2.15,u.z+z);o.updateMatrix();
        G.cw.umb.setMatrixAt(i,o.matrix)});G.cw.umb.instanceMatrix.needsUpdate=true}
    if(G.cw.flags){const pulse=rm?1:1+Math.sin(t/420)*.07;
      G.cw.flagSpots.forEach((s,i)=>{o.rotation.set(0,rm?0:Math.sin(t/900+i)*.25,0);o.scale.set(pulse,1,1);
        o.position.set(s.x+1.22*pulse,s.y+2.8,s.z);o.updateMatrix();G.cw.flags.setMatrixAt(i,o.matrix)});
      G.cw.flags.instanceMatrix.needsUpdate=true}}
  _cwLoop(t)};
const _cwBuild=buildScene;
buildScene=function(){_cwBuild();try{cwBuild()}catch(e){errLog(e,'stadtwetter')}};
/* Chip „Jahreszeit · Wetter“ in der Stadt-Oberfläche */
const _cwPins=pinsProject;
pinsProject=function(){_cwPins();const city=document.getElementById('city');if(!city)return;
  let chip=document.getElementById('cwetter');
  if(!chip){chip=document.createElement('div');chip.id='cwetter';chip.className='ctime';
    chip.style.bottom='54px';chip.style.fontSize='12px';city.appendChild(chip);cwApply()}};
