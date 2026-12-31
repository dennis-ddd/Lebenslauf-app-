/* ================= Individualität: Bauart, Namen, Südufer, Ansehen =================
   Dennis: mehr Auswahl Immobilien/Bau/Bauart, Individualität auf Map,
   Ladennamen lesbar beim Zoomen, Grundstücke hinter Fluss, fertiges
   Gebäude per Klick ansehen, Handy-Seiten wischen, App auf Startseite.
   Additiv: pr.name/pr.stil, bau name/stil/platz, biz.frontNames. */
const BAU_STILE=[
 {id:'klassisch',n:'Klassisch',farbe:0xF2E3C8,css:'#F2E3C8',dach:0xB5563F,schild:0x8A5A3B},
 {id:'modern',n:'Modern Glas',farbe:0xBFD9E8,css:'#BFD9E8',dach:0x334155,schild:0x2563EB},
 {id:'fachwerk',n:'Fachwerk',farbe:0xFFF7E8,css:'#FFF7E8',dach:0x7A3B2E,schild:0x5B3A29},
 {id:'ziegel',n:'Ziegelrot',farbe:0xC96F52,css:'#C96F52',dach:0x5B2D24,schild:0xF2C14E},
 {id:'gruen',n:'Grün & Holz',farbe:0xBFD8B0,css:'#BFD8B0',dach:0x3E7A45,schild:0x2F5D34},
 {id:'neon',n:'Neon Nacht',farbe:0x3B3550,css:'#3B3550',dach:0x6E2FA0,schild:0xFF6BD6}];
const stilOf=id=>BAU_STILE.find(s=>s.id===id)||BAU_STILE[0];
let bauStilWahl='klassisch',bauPlatzWahl='auto';
const BAU_PLAETZE=[['auto','Automatisch (frei)'],['zentrum','Zentrum'],['fluss','Am Fluss'],['rand','Stadtrand'],['sued','Hinterm Fluss']];
/* Neuer Bezirk hinterm Fluss (Südufer) */
if(DIST.length===6){DIST.push(['Hinterm Fluss',.75,.04]);DISTC.push('#2E9E8B');LAGE_TXT.push('Hinterm Fluss · günstig, Wert steigt')}
const PT_NEU={
 reihenhaus:{n:'Reihenhaus',u:1,b:320000,gl:4,sl:7,bld:['dach','solar','fassade'],ic:'<path d="M3 21V9l6-5 6 5v12M9 21V9l6-5 6 5v12"/>'},
 tinyhaus:{n:'Tiny House',u:1,b:140000,gl:3,sl:4,bld:['solar','fassade'],ic:'<path d="M5 21v-8l7-6 7 6v8M10 21v-5h4v5"/>'},
 loft:{n:'Loft in alter Fabrik',u:1,b:520000,gl:6,sl:9,bld:['fassade','solar'],ic:'<path d="M4 21V8l6 4V8l6 4v9zM8 17h2M13 17h2"/>'},
 cafehaus:{n:'Café-Haus mit Laden',u:2,b:680000,gl:5,sl:8,com:1,bld:['fassade','solar','anbau'],ic:'<path d="M5 21V10h14v11M5 10l2-5h10l2 5M9 21v-6h6v6"/>'},
 halle:{n:'Gewerbehalle',u:3,b:1100000,gl:0,sl:0,com:1,bld:['solar','fassade','aufstock'],ic:'<path d="M3 21V11l9-6 9 6v10M3 21h18M8 21v-7h8v7"/>'},
 bauernhof:{n:'Kleiner Bauernhof',u:1,b:750000,gl:6,sl:10,bld:['dach','anbau','solar','fassade'],ic:'<path d="M4 21V11l8-6 8 6v10M9 21v-6h6v6M4 11h16"/>'}};
Object.keys(PT_NEU).forEach(k=>{if(!PT[k])PT[k]=PT_NEU[k]});
if(!LANDB.cafehaus){LANDB.cafehaus=[520000,2];LANDB.halle=[900000,2];LANDB.bauernhof=[600000,3]}
/* Mehr Auswahl auf Markt + garantierte Südufer-Grundstücke */
{const _l=listings;listings=function(){const L=_l();try{const r=rng(p.seed%100000+p.age*733+11);
  if(p.age>=18){const neu=Object.keys(PT_NEU);for(let i=0;i<3;i++){const t=neu[Math.floor(r()*neu.length)],d=Math.floor(r()*DIST.length);
    const val=Math.round(PT[t].b*DIST[d][1]*p.econ.idx*(.85+r()*.3)/1000)*1000,cond=R0i(r,60,100);
    L.push({id:p.age+'-neu'+i,t,d,val,cond,price:Math.round(val*(.7+.3*cond/100)/1000)*1000,occ:r(),lage:LAGE_TXT[d]})}
    for(let i=0;i<2;i++){const val=Math.round(150000*DIST[6][1]*p.econ.idx*(.85+r()*.3)/1000)*1000;
      L.push({id:p.age+'-sued'+i,t:'flaeche',d:6,val,cond:100,price:val,occ:0,lage:LAGE_TXT[6]})}}
 }catch(e){errLog(e,'indiv-listings')}return L.filter(x=>!(p.boughtL||[]).includes(x.id))}}
/* Namen: Immobilien, Bauprojekte, Läden (Fronts) */
function indivName(o,fallback){return (o&&o.name&&String(o.name).trim())||fallback}
{const _pn=propName;propName=function(pr){return indivName(pr,_pn(pr))}}
function frontName(k){const B=p.biz||{};return (B.frontNames&&B.frontNames[k])||FR[k].n}
function bauAnzeige(pr){return indivName(pr,bauName(pr))}
/* ownList: Namen, Stil, Platz in Stadt geben */
{const _ol=ownList;ownList=function(){const L=_ol();try{
  L.forEach(o=>{if(o.id&&String(o.id).startsWith('f_')){const k=String(o.id).slice(2);o.n=frontName(k);
      o.stil=(p.biz.frontStile||{})[k];o.platz=(p.biz.frontPlaetze||{})[k]}
    if(o.id&&String(o.id)[0]==='p'){const pr=(p.props||[]).find(x=>'p'+x.id===o.id);
      if(pr){o.n=propName(pr);o.stil=pr.stil;o.platz=pr.platz;if(pr.d===6)o.z='S'}}
    if(o.kind==='legacy'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===o.id);
      if(pr){o.n=(pr.fertig?'':'🏗️ ')+bauAnzeige(pr);o.stil=pr.stil;o.platz=pr.platz;if(pr.d===6)o.z='S'}}});
 }catch(e){errLog(e,'indiv-own')}return L}}
{const _co=cityOpts;cityOpts=function(){const o=_co();try{
  o.key+='|indiv:'+ownList().map(x=>[x.id,x.n,x.stil||'',x.platz||'',x.dist==null?'':x.dist].join(':')).join(',');
 }catch(e){errLog(e)}return o}}
/* Layout: Bauplatz-Wahl + Südufer-Zellen hinterm Fluss */
{const _lay=layout;layout=function(seed,opt){const L=_lay(seed,opt);try{
  const own=(opt&&opt.own)||[];
  /* Platz-Wahl: eigenes Gebäude auf passende Zelle umziehen */
  own.forEach(o=>{if(!o.platz||o.platz==='auto'||o.platz==='sued')return;
    const cur=L.cells.find(c=>(c.own||[]).some(x=>x.id===o.id));if(!cur)return;
    const eintrag=cur.own.find(x=>x.id===o.id);
    const passt=c=>!c.place&&c.lots.length&&!c.lots.some(l=>l.own);
    let C=L.cells.filter(passt);
    if(o.platz==='zentrum')C=C.filter(c=>c.zone==='C'||c.zone==='B');
    if(o.platz==='fluss')C=C.filter(c=>c.zone==='W'||c.j>=6);
    if(o.platz==='rand')C=C.filter(c=>c.i===0||c.j===0||c.i===NB-1);
    if(!C.length)return;const ziel=C[hsh(o.id)%C.length];
    const alt=cur.lots[eintrag.li];if(alt)alt.own=null;
    cur.own=cur.own.filter(x=>x.id!==o.id);
    const li=hsh(o.id+'z')%ziel.lots.length;ziel.lots[li].own=o.kind;
    eintrag.li=li;ziel.own.push(eintrag)});
  /* Südufer: eigene Zellen hinterm Fluss (z > half+44), Brücken dorthin gibt es schon */
  const sued=own.filter(o=>o.dist===6||o.platz==='sued');
  sued.forEach((o,idx)=>{const half=L.ext/2,cx=-half+18+idx*22,cz=half+58;
    const w=L.W(cx,cz);
    const cell={i:idx,j:9,zone:'R',zn:'Hinterm Fluss',dist:6,cx,cz,x:w[0],z:w[1],
      lots:[{x:cx,z:cz,w:7,d:6,h:o.kind==='legacy'?14:6,col:stilOf(o.stil).farbe,kind:1,roof:'gable',own:o.kind}],
      trees:[],type:'res',top:15,place:null,own:[{id:o.id,n:o.n,app:o.app,li:0,kind:o.kind}]};
    L.cells.push(cell)});
 }catch(e){errLog(e,'indiv-layout')}return L}}
/* Stil auf Map: Farbe/Dach/Schild des eigenen Lots setzen (nach Layout) */
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);try{
  /* Schild-Namen: Pins zeigen Namen schon; beim Zoomen lesbar durch Pin-Label.
     Zusätzlich 3D-Schild-Sprite über eigenem Gebäude mit Name. */
  if(G&&G.L&&typeof label==='function'){ownList().forEach(o=>{
    const c=G.L.cells.find(x=>(x.own||[]).some(y=>y.id===o.id));if(!c)return;
    const s=label(o.n.replace(/^🏗️ /,''),stilOf(o.stil).schild);
    const q=G.L.W(c.cx,c.cz);s.position.set(q[0],(c.top||8)+4.5,q[1]);
    s.scale.multiplyScalar(1.15);G.root.add(s)})}
 }catch(e){errLog(e,'indiv-schild')}return r}}
/* Fertiges Gebäude per Klick ansehen: Kamera fliegt hin */
function indivAnsehen(id){try{tab='stadt';cityMode='3d';sel=null;render();
  setTimeout(()=>{try{if(G&&G.L){const c=G.L.cells.find(x=>(x.own||[]).some(y=>y.id===id));
    if(c){G.goal=new THREE.Vector3(c.x,0,c.z);G.distGoal=52;G.elGoal=.66;
      toast('Da steht es: '+(c.own.find(y=>y.id===id)||{}).n)}}}catch(e){errLog(e)}},350);
 }catch(e){errLog(e,'indiv-ansehen')}}
/* PWA: App auf Handy-Startseite */
let indivInstallPrompt=null;
try{if(window.addEventListener)window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();indivInstallPrompt=e})}catch(e){}
function indivInstallCard(){const standalone=typeof window!=='undefined'&&
  ((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||(window.navigator&&window.navigator.standalone));
  if(standalone)return '<section class="card"><b>📱 App ist installiert</b><p class="note" style="margin:2px 0 0">Lebenslauf liegt schon auf deiner Handy-Startseite und startet im Vollbild.</p></section>';
  return '<section class="card"><b>📱 App auf Handy-Startseite laden</b>'+
   '<p class="note" style="margin:2px 0 8px">Android/Chrome: Knopf tippen, dann „Installieren“. Erscheint kein Knopf, im Chrome-Menü ⋮ auf „App installieren“ oder „Zum Startbildschirm hinzufügen“. iPhone/Safari: Teilen-Symbol, dann „Zum Home-Bildschirm“. Danach startet Lebenslauf wie eine echte App im Vollbild, Spielstand bleibt auf dem Gerät.</p>'+
   '<div class="btns">'+btn('indiv_install',null,indivInstallPrompt?'Jetzt installieren':'Installieren (Anleitung)','o')+'</div></section>'}
{const _ve=viewEinst;viewEinst=function(){return _ve()+indivInstallCard()}}
/* UI: Stil-/Name-/Platz-Wahl in Immobilien- und Bau-Ansicht */
function indivStilBtns(actId,cur){return '<div class="amts" style="margin:6px 0">'+BAU_STILE.map(s=>
  '<button class="amt" data-a="'+actId+'" data-g="'+s.id+'" aria-pressed="'+(cur===s.id)+'"><i style="background:'+s.css+';display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px"></i>'+s.n+'</button>').join('')+'</div>'}
function indivPlatzBtns(actId,cur){return '<div class="amts" style="margin:6px 0">'+BAU_PLAETZE.map(([k,l])=>
  '<button class="amt" data-a="'+actId+'" data-g="'+k+'" aria-pressed="'+((cur||'auto')===k)+'">'+l+'</button>').join('')+'</div>'}
{const _vp=viewProp;viewProp=function(pr,lock){let h=_vp(pr,lock);try{
  h+='<h3 class="sec">Dein Stil & Name</h3><section class="card">'+
   '<p class="note" style="margin:0 0 6px">Name steht auf dem Schild in der Stadt und ist beim Zoomen lesbar. Bauart erkennst du an Farbe, Dach und Schild.</p>'+
   '<input type="text" id="propNameIn" maxlength="28" placeholder="Name, z. B. Haus '+esc(p.last)+'" value="'+esc(pr.name||'')+'">'+
   indivStilBtns('indiv_prop_stil',pr.stil||'klassisch')+
   '<p class="note" style="margin:4px 0 0">Bauplatz in der Stadt:</p>'+indivPlatzBtns('indiv_prop_platz',pr.platz)+
   '<div class="btns">'+btn('indiv_prop_save',pr.id,'Name & Stil übernehmen','o',lock)+
   btn('indiv_an', 'p'+pr.id,'In der Stadt ansehen','g')+'</div></section>';
 }catch(e){errLog(e,'indiv-prop')}return h}}
{const _bc=bauCard;bauCard=function(){let h=_bc();try{
  h+='<section class="card"><b>🎨 Bauart & Bauplatz für neue Projekte</b>'+
   '<p class="note" style="margin:2px 0 4px">Gilt für das nächste Bauprojekt, das du oben startest. Name danach am Projekt einstellbar, Schild in der Stadt lesbar.</p>'+
   indivStilBtns('indiv_bau_stil',bauStilWahl)+indivPlatzBtns('indiv_bau_platz',bauPlatzWahl)+
   '<p class="note" style="margin:4px 0 0">Bauplatz-Ideen: Automatisch = freiester Platz. Zentrum/Fluss/Rand = Wunschlage. Hinterm Fluss = neues Südufer, günstig und wächst. Später möglich: direkt auf der Karte tippen (genauester Platz, aber mehr Bedienung) oder freie Grundstücke als Karten-Pins kaufen (sichtbar, aber nur vorgegebene Plätze). Empfehlung: Wunschlage jetzt, Karten-Tippen als nächste Stufe.</p></section>';
  const L=bauEnsure();
  if(L&&L.bau.length)h+=L.bau.map(pr=>'<section class="card"><b>'+esc(bauAnzeige(pr))+'</b>'+
    '<input type="text" id="bauName-'+esc(pr.id)+'" maxlength="28" placeholder="Projektname, z. B. '+esc(p.last)+'-Turm" value="'+esc(pr.name||'')+'">'+
    indivStilBtns('indiv_bau_stil_id:'+pr.id,pr.stil||'klassisch')+
    '<div class="btns">'+btn('indiv_bau_save',pr.id,'Name übernehmen','o')+
    (pr.fertig?btn('indiv_an',pr.id,'Fertig: in der Stadt ansehen','g'):btn('indiv_an',pr.id,'Baustelle ansehen','g'))+'</div></section>').join('');
 }catch(e){errLog(e,'indiv-bau')}return h}}
/* Bau-Start übernimmt Stil/Platz */
{const _bs2=bauStart;bauStart=function(typId,d){const pr=_bs2(typId,d);
  if(pr){pr.stil=bauStilWahl;pr.platz=bauPlatzWahl;if(bauPlatzWahl==='sued')pr.d=6}return pr}}
/* Läden: Name + Stil + Ansehen in Geschäfts-Ansicht */
{const _br=bizRaw;bizRaw=function(){let h=_br();try{const B=p.biz;
  if(B&&B.fronts&&B.fronts.length)h+='<h3 class="sec">Deine Läden: Name & Schild</h3>'+
   B.fronts.map(k=>'<section class="card"><b>'+esc(frontName(k))+'</b><small> '+esc(FR[k].n)+'</small>'+
    '<input type="text" id="frontName-'+k+'" maxlength="28" placeholder="Ladenname, steht auf dem Geschäft" value="'+esc((B.frontNames||{})[k]||'')+'">'+
    indivStilBtns('indiv_front_stil:'+k,(B.frontStile||{})[k]||'klassisch')+
    '<div class="btns">'+btn('indiv_front_save',k,'Name übernehmen','o')+
    btn('indiv_an','f_'+k,'In der Stadt ansehen','g')+'</div></section>').join('');
 }catch(e){errLog(e,'indiv-biz')}return h}}
HOOK.on('act',(id,arg)=>{
  if(id==='indiv_an'){indivAnsehen(arg);return 1}
  if(id==='indiv_install'){if(indivInstallPrompt){indivInstallPrompt.prompt();
      indivInstallPrompt.userChoice.then(()=>{indivInstallPrompt=null;render()}).catch(()=>{})}
    else toast('Chrome-Menü ⋮ → „App installieren“. iPhone: Teilen → „Zum Home-Bildschirm“.');return 1}
  if(id==='indiv_bau_stil'){bauStilWahl=arg;render();return 1}
  if(id==='indiv_bau_platz'){bauPlatzWahl=arg;render();return 1}
  if(id.startsWith('indiv_bau_stil_id:')){const pr=((p.leg||{}).bau||[]).find(x=>x.id===id.slice(18));
    if(pr)pr.stil=arg;render();return 1}
  if(id==='indiv_bau_save'){const pr=((p.leg||{}).bau||[]).find(x=>x.id===arg);
    const el=document.getElementById('bauName-'+arg);
    if(pr&&el)pr.name=el.value.trim().slice(0,28)||null;
    toast('Projektname steht jetzt auf dem Schild.');render();return 1}
  if(id==='indiv_prop_stil'){const pr=p.props.find(x=>x.id===propSel);if(pr)pr.stil=arg;render();return 1}
  if(id==='indiv_prop_platz'){const pr=p.props.find(x=>x.id===propSel);if(pr)pr.platz=arg;render();return 1}
  if(id==='indiv_prop_save'){const pr=p.props.find(x=>x.id===+arg);
    const el=document.getElementById('propNameIn');
    if(pr&&el)pr.name=el.value.trim().slice(0,28)||null;
    toast('Name & Stil übernommen. In der Stadt zoomen und lesen.');render();return 1}
  if(id.startsWith('indiv_front_stil:')){const k=id.slice(18);
    p.biz.frontStile=p.biz.frontStile||{};p.biz.frontStile[k]=arg;render();return 1}
  if(id==='indiv_front_save'){const el=document.getElementById('frontName-'+arg);
    p.biz.frontNames=p.biz.frontNames||{};
    if(el)p.biz.frontNames[arg]=(typeof v7463Clean==='function'?v7463Clean(el.value):el.value.trim().slice(0,28))||null;
    toast('Ladenname steht jetzt auf dem Geschäft.');render();return 1}
  return undefined},42,'individualitaet');
/* Handy-Seiten per Wischen: vf-pages ist Scroll-Snap; Dots folgen Wischen */
try{if(document.addEventListener)document.addEventListener('scroll',e=>{
  const pg=e.target;if(!pg||!pg.classList||!pg.classList.contains('vf-pages'))return;
  const w=pg.clientWidth;if(!w)return;const i=Math.round(pg.scrollLeft/w);
  document.querySelectorAll('.vf-dots button').forEach((b,k)=>b.setAttribute('aria-selected',k===i?'true':'false'));
},true)}catch(e){errLog(e,'indiv-wischen')}
try{if(typeof window!=='undefined')window.__indiv={stile:BAU_STILE,plaetze:BAU_PLAETZE,
  frontName,ansehen:indivAnsehen,install:()=>!!indivInstallPrompt,dist:DIST,listings:()=>listings(),own:()=>ownList(),layout:(seed,opt)=>layout(seed,opt),opts:()=>cityOpts(),propName:pr=>propName(pr),ver:APPVER,places:PLACES}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer: jetzt Ende von 66_bauplatz_tippen.js. */
