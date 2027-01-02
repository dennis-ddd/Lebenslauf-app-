/* Stadt/Karte v7.45: Label-LOD, Zonen, HUD-Dock, Instancing-Props.
   Bestehende Stadt bleibt: 24 Orte, Bauplatz, Rathaus, Autos, Leute, Fest. */
const STADT_ZONEN=[['Hafen & Goldküste','casino'],['Altstadt & Markt','rathaus'],['Villenviertel & Seeufer','home'],['Büropark & Neubau','boerse'],['Stadtpark','park']];
function stadtLodStufe(d){return d>155?1:d>95?2:3}
function stadtLabelErlaubt(tier,dist,must){const s=stadtLodStufe(dist);return !!must||tier<=s}
/* Nach pinsProject: harte LOD + Bildschirm-Kollision (keine Überlappung) */
{const _pp=pinsProject;pinsProject=function(){_pp.apply(this,arguments);
 try{const el=document.getElementById('pins');if(!el||!G)return;
  try{stadtHud()}catch(e){}
  const seen=[...document.querySelectorAll('#stadt-dock,#stadt-ctl,.rot,.cflt')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
  const cw=document.getElementById('city');if(cw){const cr=cw.getBoundingClientRect();if(cr.width)seen.push({left:cr.left,right:cr.right,top:cr.bottom-64,bottom:cr.bottom})}
  const pins=[...el.querySelectorAll('.pinm')].filter(b=>b.style.display!=='none'&&!b.classList.contains('nolbl'));
  pins.sort((a,b)=>(+(a.dataset.rhtier||3))-(+(b.dataset.rhtier||3)));
  pins.forEach(b=>{const tier=+(b.dataset.rhtier||3),must=b.dataset.rhmust||b.classList.contains('rathaus')||b.classList.contains('home')||b.classList.contains('on');
   if(!stadtLabelErlaubt(tier,G.dist,must)){b.classList.add('nolbl');return}
   const lb=b.querySelector('.plb');if(!lb)return;const r=lb.getBoundingClientRect();
   if(r.width&&seen.some(q=>r.left<q.right+8&&r.right>q.left-8&&r.top<q.bottom+6&&r.bottom>q.top-6))b.classList.add('nolbl');
   else if(r.width)seen.push(r)});
 }catch(e){errLog(e,'stadt-lod')}}}
/* Zonen-Props instanziert: Bojen, Stege, Hügelbäume, Lampenring, Marktstände */
function stadtZonenProps(){if(!G||!G.root||!G.L||G._v745)return;G._v745=1;
 const half=G.L.ext/2,det=G.q&&G.q.det,A={box:[],cyl:[],cone:[],sph:[]};
 const put=(k,x,y,z,sx,sy,sz,c,ry)=>A[k].push([x,y,z,sx,sy,sz,c,ry||0]);
 const box=(x,y,z,w,h,d,c,ry)=>put('box',x,y+h/2,z,w,h,d,c,ry);
 /* Wasser: Bojen + Stege am Fluss/Hafenrand */
 for(let i=0;i<(det?14:8);i++){const x=-half+8+i*(G.L.ext-16)/13,z=half+26+((i%3)-1)*4;
  put('cone',x,1.1,z,1.1,1.8,1.1,i%2?0xE4572E:0xF2C14E);put('sph',x,2.2,z,.45,.45,.45,0xFFF2CF)}
 for(let i=0;i<5;i++){const x=-half+14+i*22;box(x,.35,half+14,2.2,.5,12,0xB08968);box(x,1,half+19,3,.35,2,0x8A6A4F)}
 /* Hügelrand: Bäume + Felsen, keine kahlen Flächen */
 const R=rng(p.seed*131+7);
 for(let i=0;i<(det?90:40);i++){const a=R()*Math.PI*2,d=half+30+R()*85,x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(z>half+8&&z<half+72)continue;
  put('cyl',x,1.1,z,.35,2.2,.35,0x7A5C42);put('cone',x,3.6,z,2.4,4.4,2.4,[0x4E7A45,0x5E9A52,0x74A95C][i%3])}
 for(let i=0;i<(det?24:10);i++){const a=R()*Math.PI*2,d=half+24+R()*70,x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(z>half+8&&z<half+72)continue;put('sph',x,.7,z,2+R()*2,1.2,1.6+R(),0x9AA3A8,R()*3)}
 /* Altstadt-Marktstände + Villen-Hecken + Büro-Neubau-Kran-Props (leicht) */
 for(let i=0;i<8;i++){const x=-18+i*5,z=8+(i%2)*5;box(x,.4,z,3.4,1.1,2.2,0xE8D8B8);put('cone',x,2.4,z,4,1.4,3,[0xE4572E,0xF2C14E,0x3BB273,0x4D96FF][i%4],Math.PI/4)}
 for(let i=0;i<10;i++){box(-half+8+i*4,.3,-half+10,3.2,1,1,0x5E9A52)}
 /* Lampenring Promenade, Abstand zu Schildern (kein Clipping) */
 for(let x=-half+6;x<half;x+=12){put('cyl',x,1.9,half+5.6,.16,3.4,.16,0x3B3550);put('sph',x,3.8,half+5.6,.6,.6,.6,0xFFF2CF)}
 const geo={box:()=>new THREE.BoxGeometry(1,1,1),cyl:()=>new THREE.CylinderGeometry(.5,.5,1,8),
  cone:()=>new THREE.ConeGeometry(.5,1,8),sph:()=>new THREE.SphereGeometry(.5,10,8)};
 let total=0;
 Object.keys(A).forEach(k=>{if(!A[k].length)return;total+=A[k].length;
  const m=new THREE.InstancedMesh(keep(geo[k]()),keep(new THREE.MeshLambertMaterial({color:0xffffff})),A[k].length);
  const o=new THREE.Object3D(),col=new THREE.Color();
  A[k].forEach((v,i)=>{o.position.set(v[0],v[1],v[2]);o.scale.set(v[3],v[4],v[5]);o.rotation.set(0,v[7]||0,0);
   o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.setHex(v[6]))});
  if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;G.root.add(m)});
 G._v745props=total}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);
 try{stadtZonenProps()}catch(e){errLog(e,'stadt-zonen')}return r}}
/* HUD: Handy-Dock getrennt, Controls einheitlich */
function stadtHud(){const cw=document.getElementById('city');if(!cw||tab!=='stadt')return;
 let dock=document.getElementById('stadt-dock');
 if(!dock){dock=document.createElement('div');dock.id='stadt-dock';
  dock.innerHTML='<button data-a="goto" data-g="home" aria-label="Zum Handy">📱 Handy</button>'+
   '<span class="stadt-zonen">'+STADT_ZONEN.map(z=>'<i>'+z[0]+'</i>').join('')+'</span>';
  cw.appendChild(dock)}
 let ctl=document.getElementById('stadt-ctl');
 if(!ctl){ctl=document.createElement('div');ctl.id='stadt-ctl';
  ctl.innerHTML='<button data-a="sd_over">Übersicht</button><button id="stadt-rot" aria-label="Drehen">⟳ Drehen</button><button id="stadt-ctr" aria-label="Zentrieren">◎ Zentrieren</button>';
  cw.appendChild(ctl);
  ctl.querySelector('#stadt-rot').onclick=()=>{if(G)G.yawGoal=(G.yawGoal==null?G.yaw:G.yawGoal)+Math.PI/4};
  ctl.querySelector('#stadt-ctr').onclick=()=>{if(G){G.goal=new THREE.Vector3(0,0,0);G.distGoal=142;G.elGoal=.62}}}
}
{const _r=render;render=function(){_r();try{stadtHud()}catch(e){errLog(e,'stadt-hud')}}}
try{if(typeof window!=='undefined')window.__stadt745={lod:stadtLodStufe,erlaubt:stadtLabelErlaubt,zonen:STADT_ZONEN,props:()=>G?G._v745props||0:0}}catch(e){}
/* Gesamt-Block schließt in 78. */
