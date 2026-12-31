/* v7.46 Stadt-Blatt + Außenrand */
let sheetZu=false,sheetAnim=0;
const RAND=[['wind','🌬 Windpark',-86,-64,'windpark',''],['rast','🛣 Raststätte',88,-58,'goto','shop'],['anleger','⚓ Außen-Anleger',-72,84,'sel','hafen'],['grund','🌱 Rand-Grundstück',84,66,'sel','makler']];
function sheetSet(zu){zu=!!zu;const h=document.getElementById('sheet-handle');
 if(h){h.setAttribute('aria-expanded',String(!zu));
  h.querySelector('span').textContent=zu?'⌃ Stadt & Rathaus':'⌄ Mehr Karte'}
 if(sheetZu===zu)return;sheetZu=zu;document.body.classList.toggle('sheet-zu',zu);
 const els=[document.getElementById('view2'),document.querySelector('.age')].filter(Boolean)
  .map(el=>{const from=el.getBoundingClientRect().height;
   if(zu&&from>2)el._sheetH=from;
   return{el,from,to:zu?0:(el._sheetH||from)}});
 /* rAF: synchron zum Bildaufbau, sonst Flackern. */
 cancelAnimationFrame(sheetAnim);document.body.classList.add('sheet-anim');
 els.forEach(({el})=>{el.style.display='flex';el.style.overflow='hidden'});
 const D=matchMedia('(prefers-reduced-motion: reduce)').matches?0:340,t0=performance.now();
 const step=t=>{const k=D?Math.min(1,Math.max(0,(t-t0)/D)):1,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  els.forEach(({el,from,to})=>{el.style.maxHeight=(from+(to-from)*e)+'px';
   el.style.opacity=String(zu?1-e:e)});
  if(k<1){sheetAnim=requestAnimationFrame(step);return}
  sheetAnim=0;document.body.classList.remove('sheet-anim');
  els.forEach(({el})=>{el.style.maxHeight=zu?'0px':(el.id==='view2'?'34dvh':'140px');
   el.style.opacity=''});
  if(typeof G!=='undefined'&&G)G.ck=null};
 sheetAnim=requestAnimationFrame(step)}
function sheetSwipe(el,istBlatt){if(!el||el._sw)return;el._sw=1;let y0=null,dy=0;
 el.addEventListener('pointerdown',e=>{if(istBlatt&&(el.scrollTop>2||e.target.closest('button,input,select,textarea,a')))return;
  y0=e.clientY;dy=0},{passive:true});
 el.addEventListener('pointermove',e=>{if(y0!=null)dy=e.clientY-y0},{passive:true});
 const end=()=>{if(y0==null)return;el._dy=dy;if(dy>42)sheetSet(true);else if(dy<-42)sheetSet(false);y0=null};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
function stadtSheet(){const map=tab==='stadt'&&cityMode!=='list'&&typeof G!=='undefined'&&!!G;
 document.body.classList.toggle('stadt-map',!!map);if(!map)return;
 let h=document.getElementById('sheet-handle'),v2=document.getElementById('view2');
 if(!h&&v2){h=document.createElement('button');h.id='sheet-handle';h.type='button';
  h.innerHTML='<i></i><span></span>';h.setAttribute('aria-label','Unteres Stadt-Blatt ein- oder ausziehen');
  v2.parentNode.insertBefore(h,v2);sheetSwipe(h,false);
  h.addEventListener('click',()=>{if(Math.abs(h._dy||0)<8)sheetSet(!sheetZu)})}
 sheetSwipe(v2,true);sheetSet(sheetZu)}
{const _r=render;render=function(){_r();try{stadtSheet()}catch(e){errLog(e,'sheet')}}}
/* Weicher Horizont-Fog */
{const _s=skyAt;skyAt=function(nk){_s(nk);try{if(G&&G.scene&&G.scene.fog){
 G.scene.fog.near*=.8;G.scene.fog.far*=1.22}}catch(e){}}}
/* Übergangsring instanziert, kein Kamerawechsel. */
function randProps(){if(!G||!G.root||!G.L||G._v746)return;G._v746=1;
 const half=G.L.ext/2,det=G.q&&G.q.det,A={box:[],cyl:[],cone:[],sph:[]};
 const put=(k,x,y,z,sx,sy,sz,c,ry,rz)=>A[k].push([x,y,z,sx,sy,sz,c,ry||0,rz||0]);
 const R=rng(p.seed*271+13);
 /* Feldwege als Ringsegmente + Speichen nach außen */
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2,d=half+18+(i%3)*7;
  put('box',Math.cos(a)*d,.12,Math.sin(a)*d,13,.22,2.4,0xD8C49A,-a)}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.4;
  put('box',Math.cos(a)*(half+26),.12,Math.sin(a)*(half+26),34,.22,2.8,0xCBB98F,-a)}
 /* Baumgruppen + Hecken im Ring */
 for(let i=0;i<(det?70:34);i++){const a=R()*Math.PI*2,d=half+14+R()*52,x=Math.cos(a)*d,z=Math.sin(a)*d;
  if(z>half+6&&z<half+64&&Math.abs(x)<half)continue;
  put('cyl',x,1.2,z,.4,2.4,.4,0x7A5C42);put('cone',x,4,z,2.8,5,2.8,[0x4E7A45,0x5E9A52,0x86B06A][i%3])}
 /* Brücken-/Straßenabschlüsse an 4 Ausfahrten: Pfosten + Balken */
 [[0,-1],[0,1],[-1,0],[1,0]].forEach(([sx,sz])=>{const x=sx*(half+9),z=sz*(half+9);
  [-3.4,3.4].forEach(o=>put('cyl',x+(sz?o:0),1.6,z+(sx?o:0),.35,3.2,.35,0x8A6A4F));
  put('box',x,3.4,z,sz?8:.6,.6,sz?.6:8,0xB08968)});
 /* Ufersteine Süd */
 for(let i=0;i<16;i++)put('sph',-half+i*(G.L.ext/15),.5,half+9+(i%2)*2,2.4,1.1,1.8,0x9AA3A8,R()*3);
 /* Windpark NW: 3 Anlagen */
 [[-86,-64],[-98,-48],[-74,-80]].forEach(([x,z])=>{put('cyl',x,7,z,.7,14,.7,0xEDF2F5);
  for(let b=0;b<3;b++)put('box',x,14.6,z,.5,7,.18,0xFFFFFF,0,b*Math.PI*2/3)});
 /* Raststätte NO, Anleger SW, Grundstück SO (Zaunpfosten) */
 put('box',88,2,-58,10,4,6,0xF2E6DA);put('box',88,4.6,-58,11,1,7,0xC65B3F);
 put('box',-72,.5,84,3,.6,16,0xB08968);put('box',-72,1.2,90,5,.5,4,0x8A6A4F);
 for(let i=0;i<7;i++){put('cyl',76+i*3,1,60,.22,2,.22,0x8A6A4F);put('cyl',76+i*3,1,72,.22,2,.22,0x8A6A4F)}
 const geo={box:()=>new THREE.BoxGeometry(1,1,1),cyl:()=>new THREE.CylinderGeometry(.5,.5,1,8),
  cone:()=>new THREE.ConeGeometry(.5,1,8),sph:()=>new THREE.SphereGeometry(.5,10,8)};let total=0;
 Object.keys(A).forEach(k=>{total+=A[k].length;
  const m=new THREE.InstancedMesh(keep(geo[k]()),keep(new THREE.MeshLambertMaterial({color:0xffffff})),A[k].length);
  const o=new THREE.Object3D(),col=new THREE.Color();
  A[k].forEach((v,i)=>{o.position.set(v[0],v[1],v[2]);o.scale.set(v[3],v[4],v[5]);
   o.rotation.set(0,v[7],v[8]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.setHex(v[6]))});
  if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;G.root.add(m)});
 G._v746props=total}
{const _b=buildScene;buildScene=function(){const r=_b.apply(this,arguments);
 try{randProps()}catch(e){errLog(e,'rand')}return r}}
/* Windpark-Event statt Geschaefte-Platzhalter. */
function windpark(){if(!p)return;if(p.prison)return toast('Im Gefängnis geht das nicht.');
 const fuehrung=p.windY===p.age,foto=p.windFotoY===p.age;
 const fin=t=>{log('Windpark: '+t);save();render();dialog('🌬 Windpark',t,[['Weiter',null]])};
 const opts=[['Führung ansehen'+(fuehrung?' (dieses Jahr erledigt)':''),()=>{
   if(fuehrung||!spendTime(30))return;p.windY=p.age;add('in',2);add('gl',3);
   fin('Oben auf der Anlage pfeift der Wind. Drei Rotoren liefern Strom für ganz Niederberg.')} ]];
 if(p.sm)opts.push(['Foto für Klick'+(foto?' (dieses Jahr erledigt)':''),()=>{
   if(foto||!spendTime(15))return;p.windFotoY=p.age;smGain(R(50,400));add('gl',2);
   fin('Die Rotoren vor dem Abendhimmel kommen auf Klick gut an.')}]);
 opts.push(['Beteiligung / Geschäft gründen',windBeteiligung]);
 opts.push(['Nur schauen',null]);
 dialog('🌬 Windpark','Drei Anlagen drehen sich über Niederberg und liefern Strom für die Stadt. Betreiber ist NordWind Energie.',opts)}

function windBeteiligung(){const B=p.biz,co=B&&B.co,firm=B&&B.firm;
 let t;
 if(p.age<18)t='Ein eigenes Geschäft geht ab 18 Jahren, NordWind-Aktien ab 16. Führung und Foto gehen schon jetzt.';
 else if(!co)t='Du besitzt noch kein Geschäft und direkt am Windpark gibt es keinen Anteil: Gründe in der Geschäfte-App ein Unternehmen ('+eur(CO_COST)+') und kaufe danach eine Firma wie die Solarfirma ('+eur(FI.solar.cost)+'), oder nimm NordWind-Aktien an der Börse.';
 else if(!firm)t='Dein Unternehmen '+co.name+' steht. Für eine Beteiligung kaufst du eine Firma, zum Beispiel die Solarfirma ('+eur(FI.solar.cost)+'), oder NordWind-Aktien an der Börse.';
 else t='Deine Firma '+firm.name+' läuft schon. Mehr geht über NordWind-Aktien oder eine weitere Firma.';
 const opts=[];
 if(p.age>=18)opts.push([co?'Geschäfte öffnen':'Geschäfte öffnen: Unternehmen gründen',()=>act('goto','geschaefte')]);
 if(p.age>=16)opts.push(['NordWind an der Börse ansehen',()=>act('goto','boerse')]);
 opts.push(['Zurück zum Windpark',windpark],['Schließen',null]);
 dialog('🌬 Windpark-Beteiligung',t,opts)}
{const _a=act;act=function(id,arg){if(id==='windpark'){windpark();return}return _a(id,arg)}}
/* Rand-Pins: Label erst nah/Fokus */
{const _pb=pinsBuild;pinsBuild=function(){const r=_pb.apply(this,arguments);
 try{const el=document.getElementById('pins');if(el&&!el.querySelector('.randpin'))
  RAND.forEach(([id,n,x,z,a,g])=>{const b=document.createElement('button');
   b.className='pinm randpin';b.dataset.a=a;b.dataset.g=g;b.dataset.x=x;b.dataset.z=z;
   b.setAttribute('aria-label',n.replace(/^\S+ /,'')+' öffnen');
   b.innerHTML='<span class="plb">'+n+'</span><span class="ric">'+n.split(' ')[0]+'</span>';
   b.addEventListener('click',()=>sheetSet(false));el.appendChild(b)})}catch(e){errLog(e,'randpin')}return r}}
{const _pp=pinsProject;pinsProject=function(){_pp.apply(this,arguments);
 try{const el=document.getElementById('pins');if(!el||!G)return;
  const w=el.clientWidth,hh=el.clientHeight,v=new THREE.Vector3();
  el.querySelectorAll('.randpin').forEach(b=>{v.set(+b.dataset.x,6,+b.dataset.z).project(G.cam);
   const x=(v.x+1)/2*w,y=(1-v.y)/2*hh,nah=G.dist<125;
   b.style.display=(v.z>=1||x<-20||x>w+20||y<-20||y>hh+20)?'none':'';
   b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
   b.classList.toggle('nolbl',!nah&&document.activeElement!==b)})}catch(e){}}}
try{window.__stadt746={rand:RAND.map(r=>r[1]),props:()=>G?G._v746props||0:0,sheet:()=>sheetZu}}catch(e){}
/* Die schließende Klammer des Gesamt-Blocks. */
}
