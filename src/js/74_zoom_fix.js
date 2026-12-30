/* Zoom-Fix Stadt (Dennis Handy, Grafik Hoch): Pinch drehte gleichzeitig,
   Zoom war nicht am Finger-Mittelpunkt verankert, Labels feste Größe,
   Hoch zu schwer (Pixelratio 2 + Label-Kollision bei jeder Bewegung). */
(function(){
  /* Hoch leichter: 1.6 statt 2 Pixelratio (~36% weniger Pixel), weniger Leben */
  if(typeof GQ!=='undefined'&&GQ.high){GQ.high.pr=1.6;GQ.high.ped=44;GQ.high.cars=16}
  const pinScale=d=>Math.max(.72,Math.min(1.1,88/Math.max(20,d)));
  const panK=(dist,h)=>{const hh=Math.max(320,h||800);return 2*dist*Math.tan(22.5*Math.PI/180)/hh};
  /* Neue Zeiger-Steuerung: ersetzt bindPointers (wird erst bei initThree gerufen) */
  bindPointers=function(el){
    el.style.touchAction='none';
    let pinch=null;
    el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}
      G.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(G.ptr.size===2){const[a,b]=[...G.ptr.values()];
        pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,rot:0,ang:Math.atan2(b.y-a.y,b.x-a.x),goal:G.distGoal!=null?G.distGoal:G.dist};
        G.down=Object.assign(G.down||{},{mv:99})}
      else if(G.ptr.size===1)G.down={x:e.clientX,y:e.clientY,t:performance.now(),mv:0}});
    el.addEventListener('pointermove',e=>{const o=G.ptr.get(e.pointerId);if(!o)return;
      o.x=e.clientX;o.y=e.clientY;
      if(G.ptr.size===2&&pinch){const[a,b]=[...G.ptr.values()];
        const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
        if(d>24&&pinch.d>24){pinch.goal=clamp(pinch.goal*pinch.d/d,14,205);G.distGoal=pinch.goal}
        /* Mittelpunkt-Bewegung = Schwenken, damit Zoom am Finger bleibt */
        const dx=mx-pinch.mx,dy=my-pinch.my,k=panK(G.dist,el.clientHeight),sy=Math.sin(G.yaw),cy=Math.cos(G.yaw),lim=G.L.ext/2;
        G.tgt.x=clamp(G.tgt.x-(cy*dx+sy*dy)*k,-lim,lim);
        G.tgt.z=clamp(G.tgt.z-(-sy*dx+cy*dy)*k,-lim,lim);G.goal=null;
        /* Drehen nur bei deutlicher Drehung, nicht bei jedem Pinch-Wackler */
        const ang=Math.atan2(b.y-a.y,b.x-a.x);let da=ang-pinch.ang;
        while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
        pinch.rot+=da;pinch.ang=ang;
        if(Math.abs(pinch.rot)>.18&&cityMode!=='2d'){G.yaw-=(pinch.rot-(pinch.rot>0?.18:-.18));pinch.rot=pinch.rot>0?.18:-.18;G.yawGoal=null}
        pinch.d=d;pinch.mx=mx;pinch.my=my;return}
      if(G.ptr.size!==1)return;
      const dx=e.movementX!=null&&e.pointerType==='mouse'?e.movementX:0;
      /* Bewegung aus gespeicherter Position (movementX fehlt bei Touch) */
      const px=o.px==null?e.clientX:o.px,py=o.py==null?e.clientY:o.py;
      const ddx=e.clientX-px,ddy=e.clientY-py;o.px=e.clientX;o.py=e.clientY;
      if(G.down)G.down.mv+=Math.abs(ddx)+Math.abs(ddy);
      const k=panK(G.dist,el.clientHeight),sy=Math.sin(G.yaw),cy=Math.cos(G.yaw),lim=G.L.ext/2;
      G.tgt.x=clamp(G.tgt.x-(cy*ddx+sy*ddy)*k,-lim,lim);
      G.tgt.z=clamp(G.tgt.z-(-sy*ddx+cy*ddy)*k,-lim,lim);G.goal=null});
    const up=e=>{if(!G.ptr.has(e.pointerId))return;G.ptr.delete(e.pointerId);
      if(G.ptr.size<2)pinch=null;
      if(!G.ptr.size&&G.down&&G.down.mv<10&&performance.now()-G.down.t<500){
        const rc=el.getBoundingClientRect();
        G.ray.setFromCamera({x:(e.clientX-rc.left)/rc.width*2-1,y:-(e.clientY-rc.top)/rc.height*2+1},G.cam);
        const h=G.ray.intersectObjects(G.pick,false)[0];if(h)selectPlace(h.object.userData.place)}
      if(!G.ptr.size)G.down=null;G.ck=null};
    el.addEventListener('pointerup',up);
    el.addEventListener('pointercancel',e=>{G.ptr.delete(e.pointerId);pinch=null;G.down=null;G.ck=null});
    el.addEventListener('wheel',e=>{e.preventDefault();
      const base=G.distGoal!=null?G.distGoal:G.dist;
      G.distGoal=clamp(base*Math.exp(Math.sign(e.deltaY)*.12),14,205)},{passive:false});
  };
  /* Pins: Skalierung mit Zoom + Kollision nicht bei jedem Frame während Pinch */
  const _pp=pinsProject;let lastPin=0;
  pinsProject=function(){
    const el=document.getElementById('pins');
    if(el&&typeof G!=='undefined'&&G){
      el.style.setProperty('--pinS',pinScale(G.dist).toFixed(3));
      const busy=G.ptr&&G.ptr.size===2,now=performance.now();
      if(busy&&now-lastPin<90)return; /* Endstand nach Loslassen via G.ck=null */
      lastPin=now}
    return _pp.apply(this,arguments)};
  if(typeof window!=='undefined')window.__zoom={pinScale,panK};
})();
}
