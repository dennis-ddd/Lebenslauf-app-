/* ================= Bauplatz auf der Karte tippen =================
   Dennis nach v7.36: „Pushen tippen danach“ — statt nur grober Wunschlage
   den genauen Platz direkt auf der Stadtkarte antippen.
   Nur Bestehendes verbunden: Stadt-Layout (8×8 Zellen + Südufer-Zeile),
   Lagepreise über DIST, Immobilien-/Laden-/Bauprojekt-Kauf, Name/Stil/Schild
   aus v7.36, „In der Stadt ansehen“. Wunschlage/Automatik bleiben als
   Rückfallweg in den bisherigen Ansichten unverändert bestehen.
   Additiv im Save: pr.zelle='i,j' (Immobilie/Bauprojekt),
   p.biz.frontZellen[k]='i,j' (Laden). Alte Saves ohne Feld laden wie bisher
   (automatische Platzierung). Kein neues System, kein Save-Break. */
let bpWahl=null,bpMsg='';
const bpKey=(i,j)=>i+','+j;
function bpParse(z){const m=/^([0-7]),([0-7]|9)$/.exec(String(z||''));return m?{i:+m[1],j:+m[2]}:null}
function bpSuedCx(i){return (i-(NB-1)/2)*PIT}
function bpBelegt(exceptId){const m={};
  (p.props||[]).forEach(pr=>{if(pr.zelle&&bpParse(pr.zelle)&&'p'+pr.id!==exceptId)m[pr.zelle]='p'+pr.id});
  ((p.leg||{}).bau||[]).forEach(pr=>{if(pr.zelle&&bpParse(pr.zelle)&&pr.id!==exceptId)m[pr.zelle]=pr.id});
  const B=p.biz||{};Object.keys(B.frontZellen||{}).forEach(k=>{
    if(B.frontZellen[k]&&bpParse(B.frontZellen[k])&&'f_'+k!==exceptId)m[B.frontZellen[k]]='f_'+k});
  return m}
/* Zelle prüfen: frei nur ohne Ort (24 Orte), ohne Rathaus/Kauf-Grundstück,
   ohne Park/Bahnhof und ohne eigenes Gebäude. Grund immer verständlich. */
function bpZelleInfo(i,j,exceptId){
  const key=bpKey(i,j),belegt=bpBelegt(exceptId);
  if(j===9){const info={i,j,key,dist:6,zone:'S',zn:'Hinterm Fluss',cx:bpSuedCx(i),cz:NB*PIT/2+58,frei:true,grund:''};
    if(belegt[key]){info.frei=false;info.grund='Hier steht schon eins deiner Gebäude.'}
    return info}
  const L=layout(p.seed,cityOpts());
  const c=L.cells.find(x=>x.i===i&&x.j===j);
  if(!c)return{i,j,key,dist:2,zone:'?',zn:'Außerhalb',frei:false,grund:'Das ist außerhalb der Stadt.'};
  const info={i,j,key,dist:c.dist,zone:c.zone,zn:c.zn,cx:c.cx,cz:c.cz,frei:true,grund:''};
  if(c.place){info.frei=false;info.grund='Hier steht schon: '+((PL[c.place]||{}).n||c.place)+'. Orte kannst du nicht überbauen.'}
  else if(c.sd==='rathaus'){info.frei=false;info.grund='Hier steht das Rathaus. Da geht kein Bauplatz.'}
  else if(c.sd==='plot'){info.frei=false;info.grund='Reserviertes Kauf-Grundstück der Stadt. Tippe eine grün markierte freie Zelle an.'}
  else if(c.zone==='G'){info.frei=false;info.grund='Das ist Park. Im Park wird nicht gebaut.'}
  else if(c.zone==='T'){info.frei=false;info.grund='Das ist der Bahnhof. Da geht kein Bauplatz.'}
  else if(belegt[key]){info.frei=false;info.grund='Hier steht schon eins deiner Gebäude. Doppelt geht nicht.'}
  else if((c.own||[]).some(o=>o.id!==exceptId)){info.frei=false;
    info.grund='Hier steht schon: '+(c.own.find(o=>o.id!==exceptId)||{}).n+'.'}
  else if(!c.lots.length){info.frei=false;info.grund='Hier ist kein Bauplatz frei.'}
  return info}
function bpFreieZellen(exceptId){const out=[];
  for(let j=0;j<NB;j++)for(let i=0;i<NB;i++){const x=bpZelleInfo(i,j,exceptId);if(x.frei)out.push(x)}
  for(let i=0;i<NB;i++){const x=bpZelleInfo(i,9,exceptId);if(x.frei)out.push(x)}
  return out}
/* Punkt in Stadt-Koordinaten (cx,cz) -> Zelle oder Grund (Straße/Fluss/außen) */
function bpPunktZuZelle(cx,cz){const half=NB*PIT/2;
  if(cz>half+40){const i=Math.round(cx/PIT+(NB-1)/2);
    if(i<0||i>=NB||Math.abs(cx-bpSuedCx(i))>BS/2+1)return{fehler:'Das ist hinterm Fluss, aber kein freier Platz. Tippe eine grüne Zelle am Südufer an.'};
    return{i,j:9}}
  if(cz>half-1)return{fehler:'Das ist der Fluss. Bauen geht nur auf den grünen Zellen — oder hinterm Fluss am Südufer.'};
  const i=Math.round(cx/PIT+(NB-1)/2),j=Math.round(cz/PIT+(NB-1)/2);
  if(i<0||i>=NB||j<0||j>=NB)return{fehler:'Das ist außerhalb der Stadt. Tippe eine grüne Zelle an.'};
  const dx=Math.abs(cx-(i-(NB-1)/2)*PIT),dz=Math.abs(cz-(j-(NB-1)/2)*PIT);
  if(dx>BS/2||dz>BS/2)return{fehler:'Das ist die Straße. Tippe mitten auf eine grün markierte Zelle.'};
  return{i,j}}
/* Welt (Three.js, gedreht/gespiegelt) zurück in Stadt-Koordinaten */
function bpWeltZuLokal(X,Z,L){const cs=Math.cos(L.th),sn=Math.sin(L.th);
  return[L.sx*cs*X-L.sx*sn*Z,sn*X+cs*Z]}
function bpTitel(w){if(!w)return'';
  if(w.art==='prop')return PT[w.t].n+' kaufen';
  if(w.art==='front')return FR[w.k].n+' kaufen';
  if(w.art==='bau')return bauTyp(w.typ).n;
  return (w.name||'Gebäude')+' – Platz ändern'}
/* Lagepreis folgt der angetippten Zelle (bestehende DIST-Faktoren) */
function bpPreis(w,info){const f=DIST[info.dist][1];
  if(w.art==='prop'){const price=Math.round(w.price0*f/DIST[w.d0][1]/1000)*1000;
    const val=Math.round(w.val0*f/DIST[w.d0][1]/1000)*1000;
    const q=finQuote(price,immoEq,rentEstOf(w.t,val,w.cond));
    return{price,val,q,faellig:q.eq,txt:eur(price)+(q.amt?' · Eigenkapital '+eur(q.eq)+' · Rate '+eur(q.pay)+'/Jahr':' · bar')}}
  if(w.art==='front'){const price=Math.round(FR[w.k].cost*f/1000)*1000;
    return{price,faellig:price,txt:eur(price)+' (Lage '+DIST[info.dist][0]+' ×'+String(f).replace('.',',')+')'}}
  if(w.art==='bau'){const total=bauKosten(bauTyp(w.typ),info.dist),rate=Math.round(total/BAU_STUFEN.length);
    return{price:total,rate,faellig:rate,txt:eur(total)+' gesamt · erste Rate '+eur(rate)}}
  return{price:0,faellig:0,txt:'Platz ändern ist kostenlos'}}
function bpKann(w,info){const pr=bpPreis(w,info);
  if(p.prison)return{ok:false,grund:'Im Gefängnis geht das nicht.',preis:pr};
  if(w.art==='prop'&&pr.q.amt>0&&!pr.q.ok)return{ok:false,grund:pr.q.why,preis:pr};
  if(p.money<pr.faellig)return{ok:false,grund:'Dir fehlen '+eur(pr.faellig-p.money)+'.',preis:pr};
  return{ok:true,grund:'',preis:pr}}
function bpStart(w){try{
  if(p.age<18||p.prison){toast(p.prison?'Im Gefängnis geht das nicht.':'Das geht erst ab 18.');return null}
  bpWahl=Object.assign({zelle:null,stil:bauStilWahl||'klassisch',name:''},w);bpMsg='';
  tab='stadt';cityMode='3d';sel=null;render();
  toast('Grüne Zellen sind frei. Kurz tippen = Platz wählen, Ziehen = Kamera.');
  return bpWahl}catch(e){errLog(e,'bp-start');return null}}
function bpAbbrechen(ziel,txt){const zurueck=bpWahl&&bpWahl.zurueck;bpWahl=null;bpMsg='';
  tab=ziel||zurueck||'wohnen';render();if(txt)toast(txt)}
/* Tipp auf eine Zelle: nur Auswahl + Bestätigung, kauft noch nichts. */
function bpTippen(i,j){if(!bpWahl)return null;
  const info=bpZelleInfo(i,j,bpWahl.ownId);
  if(!info.frei){bpMsg=info.grund;toast(info.grund);render();return info}
  bpWahl.zelle=info.key;bpMsg='';
  const pr=bpPreis(bpWahl,info);
  toast(DIST[info.dist][0]+' · '+info.zn+' · '+pr.txt+' — unten bestätigen oder anderen Platz tippen.');
  render();return info}
function bpTippenPunkt(cx,cz){if(!bpWahl)return null;
  const z=bpPunktZuZelle(cx,cz);
  if(z.fehler){bpMsg=z.fehler;toast(z.fehler);render();return z}
  return bpTippen(z.i,z.j)}
function bpNameLesen(){const el=typeof document!=='undefined'&&document.getElementById('bpName');
  if(el&&bpWahl)bpWahl.name=String(el.value||'').trim().slice(0,28);
  return bpWahl?bpWahl.name:''}
function bpBestaetigen(){if(!bpWahl||!bpWahl.zelle)return null;
  const w=bpWahl,z=bpParse(w.zelle);if(!z)return null;
  const info=bpZelleInfo(z.i,z.j,w.ownId);
  if(!info.frei){bpMsg=info.grund;w.zelle=null;toast(info.grund);render();return null}
  const kann=bpKann(w,info);
  if(!kann.ok){bpMsg=kann.grund;toast(kann.grund);render();return null}
  const name=bpNameLesen()||null,stil=w.stil||'klassisch',ort=DIST[info.dist][0]+' ('+info.zn+')';
  try{
  if(w.art==='prop'){const q=kann.preis.q,T=PT[w.t];
    p.money-=q.eq;(p.boughtL=p.boughtL||[]).push(w.id);
    const nid=R(1,1e9),np={id:nid,t:w.t,d:info.dist,val:kann.preis.val,paid:kann.preis.price,
      cond:w.cond,lvl:1,units:T.u,rb:1,ten:[],use:T.land?'leer':'rent',bd:{},jobs:[],col:null,
      equity:q.eq,zelle:info.key,platz:'karte',stil,name,
      hist:[{age:p.age,val:Math.round(kann.preis.val*(.7+.3*w.cond/100))}]};
    if(q.amt>0)np.loan=Object.assign(mkLoan(q.amt,q.rate,FIN_YEARS),{miss:0});
    const r=rng(nid),n=Math.round((w.occ||0)*T.u);for(let i=0;i<n;i++)np.ten.push(mkTenant(np,r));
    p.props.push(np);propSel=nid;ach('haus');bpWahl=null;bpMsg='';tab='wohnen';
    done(propName(np)+' gekauft — genau auf deinem Platz in '+ort+'.'+
      (q.amt?' Eigenkapital '+eur(q.eq)+', Kredit '+eur(q.amt)+' zu '+pc1(q.rate)+', Rate '+eur(q.pay)+' im Jahr.':' Bar bezahlt: '+eur(kann.preis.price)+'.'),'buy');
    return np}
  if(w.art==='front'){p.money-=kann.preis.price;p.biz.fronts.push(w.k);
    p.biz.frontZellen=p.biz.frontZellen||{};p.biz.frontZellen[w.k]=info.key;
    p.biz.frontStile=p.biz.frontStile||{};p.biz.frontStile[w.k]=stil;
    if(name){p.biz.frontNames=p.biz.frontNames||{};p.biz.frontNames[w.k]=name}
    bpWahl=null;bpMsg='';tab='geschaefte';
    done(frontName(w.k)+' gehört jetzt dir — genau auf deinem Platz in '+ort+' für '+eur(kann.preis.price)+'.','buy');
    return w.k}
  if(w.art==='bau'){const pr=bauStart(w.typ,info.dist);if(!pr){render();return null}
    pr.zelle=info.key;pr.platz='karte';pr.stil=stil;if(name)pr.name=name;
    bpWahl=null;bpMsg='';tab='wohnen';save();render();
    toast(bauAnzeige(pr)+' entsteht genau auf deinem Platz in '+ort+'.');
    return pr}
  /* Platz ändern (bestehendes Gebäude) */
  if(w.art==='moveProp'){const pr=p.props.find(x=>x.id===w.id);if(!pr)return null;
    pr.zelle=info.key;pr.platz='karte';pr.d=info.dist;pr.stil=stil;if(name)pr.name=name;
    bpWahl=null;bpMsg='';tab='wohnen';
    done(propName(pr)+' steht jetzt genau auf deinem Platz in '+ort+'.');return pr}
  if(w.art==='moveFront'){p.biz.frontZellen=p.biz.frontZellen||{};p.biz.frontZellen[w.k]=info.key;
    p.biz.frontStile=p.biz.frontStile||{};p.biz.frontStile[w.k]=stil;
    if(name){p.biz.frontNames=p.biz.frontNames||{};p.biz.frontNames[w.k]=name}
    bpWahl=null;bpMsg='';tab='geschaefte';
    done(frontName(w.k)+' steht jetzt genau auf deinem Platz in '+ort+'.');return w.k}
  if(w.art==='moveBau'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===w.id);if(!pr)return null;
    pr.zelle=info.key;pr.platz='karte';pr.d=info.dist;pr.stil=stil;if(name)pr.name=name;
    bpWahl=null;bpMsg='';tab='wohnen';
    done(bauAnzeige(pr)+' steht jetzt genau auf deinem Platz in '+ort+'.');return pr}
  }catch(e){errLog(e,'bp-confirm')}return null}
/* ownList/cityOpts: exakte Zelle mitgeben, Szene bei Auswahl neu bauen */
{const _ol=ownList;ownList=function(){const L=_ol();try{
  L.forEach(o=>{if(o.id&&String(o.id).startsWith('f_'))o.zelle=(p.biz.frontZellen||{})[String(o.id).slice(2)];
    if(o.id&&String(o.id)[0]==='p'){const pr=(p.props||[]).find(x=>'p'+x.id===o.id);if(pr)o.zelle=pr.zelle}
    if(o.kind==='legacy'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===o.id);if(pr)o.zelle=pr.zelle}});
 }catch(e){errLog(e,'bp-own')}return L}}
{const _co=cityOpts;cityOpts=function(){const o=_co();try{
  o.key+='|bp:'+ownList().map(x=>x.id+'@'+(x.zelle||'')).join(',')+
    (bpWahl?'|wahl:'+bpWahl.art+':'+(bpWahl.zelle||''):'');
 }catch(e){errLog(e)}return o}}
/* Layout: eigenes Gebäude exakt auf die angetippte Zelle setzen.
   Belegt ein automatisch platziertes Gebäude die Zielzelle, tauschen sie.
   Doppelte exakte Zellen (alter/fehlerhafter Save): erste gewinnt, Rest
   bleibt automatisch stehen statt doppelt auf einer Zelle. */
{const _lay=layout;layout=function(seed,opt){const L=_lay(seed,opt);try{
  const own=(opt&&opt.own)||[],vergeben={};
  own.forEach(o=>{const z=bpParse(o.zelle);if(!z)return;
    if(vergeben[o.zelle])return;vergeben[o.zelle]=o.id;
    const cur=L.cells.find(c=>(c.own||[]).some(x=>x.id===o.id));
    if(z.j===9){const cx=bpSuedCx(z.i),cz=L.ext/2+58,w=L.W(cx,cz);
      if(cur&&cur.j===9&&cur.i===z.i)return;
      if(L.cells.some(c=>c.j===9&&c.i===z.i&&(c.own||[]).length))return;
      let eintrag=cur&&cur.own.find(x=>x.id===o.id);
      if(cur){const alt=cur.lots[eintrag.li];if(alt)alt.own=null;
        cur.own=cur.own.filter(x=>x.id!==o.id)}
      else eintrag={id:o.id,n:o.n,app:o.app,li:0,kind:o.kind};
      eintrag.li=0;
      L.cells.push({i:z.i,j:9,zone:'S',zn:'Hinterm Fluss',dist:6,cx,cz,x:w[0],z:w[1],
        lots:[{x:cx,z:cz,w:7,d:6,h:o.kind==='legacy'?14:6,col:stilOf(o.stil).farbe,kind:1,roof:'gable',own:o.kind}],
        trees:[],type:'res',top:15,place:null,own:[eintrag]});return}
    const ziel=L.cells.find(c=>c.i===z.i&&c.j===z.j);
    if(!ziel||ziel.place||ziel.sd||!ziel.lots.length)return;
    if(cur===ziel)return;
    const fremd=(ziel.own||[]).find(x=>{const oo=own.find(y=>y.id===x.id);return !(oo&&oo.zelle===o.zelle)});
    let eintrag=cur&&cur.own.find(x=>x.id===o.id);
    if(!eintrag)eintrag={id:o.id,n:o.n,app:o.app,li:0,kind:o.kind};
    const altCell=cur,altLi=eintrag.li;
    if(altCell){const alt=altCell.lots[altLi];if(alt)alt.own=null;
      altCell.own=altCell.own.filter(x=>x.id!==o.id)}
    let li=ziel.lots.findIndex(l=>!l.own);
    if(li<0&&fremd)li=fremd.li;
    if(li<0)li=0;
    if(fremd&&altCell){ziel.own=ziel.own.filter(x=>x.id!==fremd.id);
      fremd.li=altLi;if(altCell.lots[altLi])altCell.lots[altLi].own=fremd.kind;
      altCell.own.push(fremd)}
    ziel.lots[li].own=o.kind;eintrag.li=li;ziel.own.push(eintrag)});
  /* Bauart-Farbe am eigenen Gebäude (Schild kommt aus v7.36) */
  own.forEach(o=>{if(!o.stil)return;const c=L.cells.find(x=>(x.own||[]).some(y=>y.id===o.id));
    if(!c)return;const e=c.own.find(y=>y.id===o.id),lot=c.lots[e.li];
    if(lot)lot.col=stilOf(o.stil).farbe});
 }catch(e){errLog(e,'bp-layout')}return L}}
/* Freie Zellen grün markieren, Auswahl gold — nur während der Wahl */
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);try{
  if(bpWahl&&G&&G.root&&typeof THREE!=='undefined'){
    const geo=keep(new THREE.PlaneGeometry(BS-.6,BS-.6));
    const freiMat=keep(new THREE.MeshBasicMaterial({color:0x2ECC71,transparent:true,opacity:.38,depthWrite:false}));
    const wahlMat=keep(new THREE.MeshBasicMaterial({color:0xFFC93C,transparent:true,opacity:.75,depthWrite:false}));
    bpFreieZellen(bpWahl.ownId).forEach(info=>{
      const m=new THREE.Mesh(geo,bpWahl.zelle===info.key?wahlMat:freiMat);
      m.rotation.x=-Math.PI/2;m.position.set(info.cx,.62,info.cz);m.renderOrder=3;G.root.add(m);
      const ring=new THREE.Mesh(keep(new THREE.RingGeometry(BS/2-.5,BS/2-.15,4)),
        bpWahl.zelle===info.key?wahlMat:freiMat);
      ring.rotation.x=-Math.PI/2;ring.rotation.z=Math.PI/4;
      ring.position.set(info.cx,.66,info.cz);ring.renderOrder=3;G.root.add(ring)})}
 }catch(e){errLog(e,'bp-marker')}return r}}
/* Overlay über der Stadt: Anleitung, Rückmeldung, Bestätigung mit Preis */
function bpOverlayHtml(){if(!bpWahl)return'';
  const w=bpWahl;let h='<div style="position:absolute;left:8px;right:8px;top:64px;z-index:8;'+
    'background:rgba(20,26,38,.92);color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 6px 24px rgba(0,0,0,.35)">'+
    '<b>📍 '+esc(bpTitel(w))+' — Platz antippen</b>'+
    '<p style="margin:4px 0 8px;font-size:13px;opacity:.92">Grüne Zellen sind frei. Kurz tippen wählt, Ziehen bewegt die Kamera, Wischen kauft nichts. '+
    'Straße, Fluss, Park, Orte und belegte Zellen gehen nicht.'+(bpMsg?'<br><b>'+esc(bpMsg)+'</b>':'')+'</p>'+
    '<div class="btns">'+btn('bp_wunschlage',null,'Doch Wunschlage/Automatik','g')+
    btn('bp_abbrechen',null,'Abbrechen','g')+'</div></div>';
  if(w.zelle){const z=bpParse(w.zelle),info=bpZelleInfo(z.i,z.j,w.ownId),
      kann=bpKann(w,info),pr=kann.preis;
    h+='<div style="position:absolute;left:8px;right:8px;bottom:8px;z-index:8;max-height:52%;overflow:auto;'+
      'background:#fff;color:#1B1F2A;border-radius:16px;padding:12px;box-shadow:0 8px 30px rgba(0,0,0,.4)">'+
      '<b>Hier? '+esc(DIST[info.dist][0])+' · '+esc(info.zn)+(info.j===9?' (Südufer)':'')+'</b>'+
      '<p class="note" style="margin:4px 0">Preis nach Lage: <b>'+esc(pr.txt)+'</b>'+
      (w.art==='prop'&&info.dist!==w.d0?' (Angebot war '+esc(DIST[w.d0][0])+' '+eur(w.price0)+')':'')+
      (kann.ok?'':'<br><span class="down">'+esc(kann.grund)+'</span>')+'</p>'+
      '<input type="text" id="bpName" maxlength="28" placeholder="Name fürs Schild (optional)" value="'+esc(w.name||'')+'">'+
      indivStilBtns('bp_stil',w.stil)+
      '<div class="btns">'+btn('bp_bestaetigen',null,
        w.art.startsWith('move')?'✅ Hierher setzen':'✅ Hier '+(w.art==='bau'?'bauen':'kaufen'),'o',!kann.ok)+
      btn('bp_anderer',null,'Anderen Platz tippen','g')+
      btn('bp_abbrechen',null,'Abbrechen','g')+'</div></div>'}
  return h}
function bpOverlaySync(){try{
  const city=document.getElementById('city');if(!city||!city.appendChild)return;
  let ov=document.getElementById('bpov');
  if(!bpWahl||tab!=='stadt'){if(ov&&ov.remove)ov.remove();
    const pins=document.getElementById('pins');if(pins&&pins.style)pins.style.visibility='';
    return}
  if(!ov){ov=document.createElement('div');ov.id='bpov';city.appendChild(ov)}
  ov.innerHTML=bpOverlayHtml();
  const pins=document.getElementById('pins');if(pins&&pins.style)pins.style.visibility='hidden';
 }catch(e){errLog(e,'bp-overlay')}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);
  try{bpOverlaySync()}catch(e){errLog(e)}return r}}
/* Tap vs. Ziehen: kurzer Tipp ohne Bewegung wählt, alles andere ist Kamera */
let bpDown=null;
try{if(document.addEventListener){
  document.addEventListener('pointerdown',e=>{if(!bpWahl)return;
    const t=e.target,imStadt=t&&(t.tagName==='CANVAS'||(t.closest&&t.closest('#cv')));
    if(!imStadt)return;
    bpDown=bpDown?{multi:true}:{x:e.clientX,y:e.clientY,t:Date.now(),id:e.pointerId}});
  document.addEventListener('pointerup',e=>{if(!bpWahl||!bpDown)return;
    const d=bpDown;bpDown=null;
    if(d.multi||d.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||Date.now()-d.t>600)return;
    try{sel=null;if(G){G.goal=null;G.distGoal=null}
      if(!G||!G.L||typeof THREE==='undefined'){toast('3D-Stadt lädt noch — kurz warten und nochmal tippen.');return}
      const el=G.r.domElement,rc=el.getBoundingClientRect();
      G.ray.setFromCamera({x:(e.clientX-rc.left)/rc.width*2-1,
        y:-(e.clientY-rc.top)/rc.height*2+1},G.cam);
      const o=G.ray.ray.origin,dir=G.ray.ray.direction;
      if(!dir.y)return;const tt=-o.y/dir.y;if(tt<0)return;
      const lokal=bpWeltZuLokal(o.x+dir.x*tt,o.z+dir.z*tt,G.L);
      bpTippenPunkt(lokal[0],lokal[1]);
    }catch(err){errLog(err,'bp-tap')}});
  document.addEventListener('pointercancel',()=>{bpDown=null});
}}catch(e){errLog(e,'bp-pointer')}
/* Einstiege in bestehenden Ansichten (Kauf-Knöpfe bleiben, Karte kommt dazu) */
{const _vi=viewImmo;viewImmo=function(){let h=_vi();try{
  h=h.replace(/(<button class="btn sm o" data-a="buyprop" data-g="([^"]+)"[^>]*>[^<]*<\/button>)/g,
    (m,btnHtml,id)=>btnHtml+btn('bp_start_prop',id,'📍 Platz auf Karte wählen','g'));
 }catch(e){errLog(e,'bp-viewimmo')}return h}}
{const _vp=viewProp;viewProp=function(pr,lock){let h=_vp(pr,lock);try{
  const info=pr.zelle&&bpParse(pr.zelle)?bpZelleInfo(bpParse(pr.zelle).i,bpParse(pr.zelle).j,'p'+pr.id):null;
  h+='<section class="card"><b>📍 Genau dieser Platz</b><p class="note" style="margin:2px 0 8px">'+
    (info?'Steht auf deiner angetippten Zelle in '+esc(DIST[info.dist][0])+' ('+esc(info.zn)+'). Schild und Bauart stehen genau dort.'
      :'Noch automatisch/Wunschlage platziert. Tippe den genauen Platz auf der Stadtkarte an — kostenlos, Name und Bauart ziehen mit.')+
    '</p><div class="btns">'+btn('bp_move_prop',pr.id,'Platz auf Karte tippen','o',lock)+
    btn('indiv_an','p'+pr.id,'In der Stadt ansehen','g')+'</div></section>';
 }catch(e){errLog(e,'bp-viewprop')}return h}}
{const _bc=bauCard;bauCard=function(){let h=_bc();try{
  h=h.replace('Später möglich: direkt auf der Karte tippen (genauester Platz, aber mehr Bedienung) oder freie Grundstücke als Karten-Pins kaufen (sichtbar, aber nur vorgegebene Plätze). Empfehlung: Wunschlage jetzt, Karten-Tippen als nächste Stufe.',
    'Oder direkt auf der Karte tippen: genauester Platz, Preis folgt dem angetippten Viertel. Wunschlage bleibt als Rückfallweg.');
  const karte='<section class="card"><b>📍 Bauprojekt: Platz auf der Karte tippen</b>'+
    '<p class="note" style="margin:2px 0 8px">Grüne Zellen sind frei, Preis folgt dem Viertel (Zentrum teuer, Südufer günstig). Erst tippen, dann mit Preis bestätigen — Wischen kauft nichts.</p>'+
    '<div class="btns">'+BAU_TYP.map(t=>btn('bp_start_bau',t.id,t.ico+' '+t.n.replace(' bauen',''),'g',!!p.prison)).join('')+'</div></section>';
  const marker='<section class="card"><b>🎨';
  h=h.includes(marker)?h.replace(marker,karte+marker):h+karte;
  const L=bauEnsure();
  if(L&&L.bau.length)h+=L.bau.map(pr=>'<section class="card"><b>📍 '+esc(bauAnzeige(pr))+'</b>'+
    '<p class="note" style="margin:2px 0 8px">'+(pr.zelle?'Steht auf deiner angetippten Zelle.':'Noch automatisch/Wunschlage platziert.')+'</p>'+
    '<div class="btns">'+btn('bp_move_bau',pr.id,'Platz auf Karte tippen','o',!!p.prison)+'</div></section>').join('');
 }catch(e){errLog(e,'bp-baucard')}return h}}
{const _br=bizRaw;bizRaw=function(){let h=_br();try{
  h=h.replace(/(<button class="btn sm o" data-a="front" data-g="([^"]+)"[^>]*>[^<]*<\/button>)/g,
    (m,btnHtml,k)=>btnHtml+btn('bp_start_front',k,'📍 Platz auf Karte wählen','g'));
  h=h.replace(/(<button class="btn sm g" data-a="sellfront" data-g="([^"]+)"[^>]*>[^<]*<\/button>)/g,
    (m,btnHtml,k)=>btnHtml+btn('bp_move_front',k,'📍 Platz auf Karte tippen','o'));
 }catch(e){errLog(e,'bp-biz')}return h}}
HOOK.on('act',(id,arg)=>{
  if(id==='bp_start_prop'){const L=listings().find(x=>x.id===arg);
    if(!L){toast('Angebot ist weg.');return 1}
    bpStart({art:'prop',id:L.id,t:L.t,d0:L.d,price0:L.price,val0:L.val,cond:L.cond,occ:L.occ,zurueck:'wohnen'});return 1}
  if(id==='bp_start_front'){if(!p.biz.co||p.biz.fronts.includes(arg))return 1;
    bpStart({art:'front',k:arg,zurueck:'geschaefte'});return 1}
  if(id==='bp_start_bau'){if(!bauTyp(arg))return 1;
    bpStart({art:'bau',typ:arg,zurueck:'wohnen'});return 1}
  if(id==='bp_move_prop'){const pr=p.props.find(x=>x.id===+arg);if(!pr)return 1;
    bpStart({art:'moveProp',id:pr.id,ownId:'p'+pr.id,name:pr.name||'',stil:pr.stil||'klassisch',zurueck:'wohnen'});return 1}
  if(id==='bp_move_front'){if(!p.biz.fronts.includes(arg))return 1;
    bpStart({art:'moveFront',k:arg,ownId:'f_'+arg,name:(p.biz.frontNames||{})[arg]||'',
      stil:(p.biz.frontStile||{})[arg]||'klassisch',zurueck:'geschaefte'});return 1}
  if(id==='bp_move_bau'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===arg);if(!pr)return 1;
    bpStart({art:'moveBau',id:pr.id,ownId:pr.id,name:pr.name||'',stil:pr.stil||'klassisch',zurueck:'wohnen'});return 1}
  if(id==='bp_stil'){if(bpWahl){bpNameLesen();bpWahl.stil=arg;render()}return 1}
  if(id==='bp_anderer'){if(bpWahl){bpNameLesen();bpWahl.zelle=null;bpMsg='';render()}return 1}
  if(id==='bp_bestaetigen'){bpBestaetigen();return 1}
  if(id==='bp_abbrechen'){bpAbbrechen(null,'Abgebrochen — nichts gekauft, nichts gebaut.');return 1}
  if(id==='bp_wunschlage'){bpAbbrechen(null,'Okay: Wunschlage/Automatik wie bisher — Knöpfe stehen in der Ansicht.');return 1}
  return undefined},43,'bauplatz-tippen');
try{if(typeof window!=='undefined')window.__bp={start:bpStart,tippen:bpTippen,
  tippenPunkt:bpTippenPunkt,punktZuZelle:bpPunktZuZelle,weltZuLokal:bpWeltZuLokal,
  info:bpZelleInfo,frei:bpFreieZellen,preis:bpPreis,kann:bpKann,
  bestaetigen:bpBestaetigen,abbrechen:bpAbbrechen,overlay:bpOverlayHtml,
  wahl:()=>bpWahl,parse:bpParse,ver:APPVER,places:PLACES,
  layout:(seed,opt)=>layout(seed,opt),opts:()=>cityOpts(),own:()=>ownList()}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer: jetzt Ende von 67_fassade_preise.js. */
