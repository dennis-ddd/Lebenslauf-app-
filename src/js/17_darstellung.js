/* ---------- Darstellung ---------- */
const fmtP=v=>v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const pct=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(1).replace('.',',')+' %';
let chSeq=0;const CHD={};let spUI=null,buyAmt=1000,sellAmt=1000;
function stkTile(s,cls){return '<span class="stktile '+(cls||'')+'" style="background:'+s.c+'" aria-hidden="true">'+(s.k||s.n.slice(0,2).toUpperCase())+'</span>'}
function lineSvg(arr,h,big,force,ein){
  const n=arr.length;let mn=Math.min(...arr),mx=Math.max(...arr);
  if(ein){mn=Math.min(mn,ein);mx=Math.max(mx,ein)}
  const sp=mx-mn||1,W=100,H=40,pad=big?2:3;
  const pts=arr.map((v,i)=>[(n<2?W:i/(n-1)*W),pad+(1-(v-mn)/sp)*(H-pad*2)]);
  const line=pts.map(q=>q[0].toFixed(2)+','+q[1].toFixed(2)).join(' ');const cls=force||(arr[n-1]>=arr[0]?'up':'down');
  const grid=big?[.25,.5,.75].map(g=>'<line x1="0" x2="100" y1="'+(H*g)+'" y2="'+(H*g)+'" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>').join(''):'';
  const open='<svg class="'+cls+'" viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:'+h+'px;display:block" aria-hidden="true">';
  if(ein&&big){/* Fläche/Linie grün über, rot unter dem Einstandskurs */
    const ye=(pad+(1-(ein-mn)/sp)*(H-pad*2)).toFixed(2),uid='ec'+(++chSeq);
    const layer=(c,clip)=>'<g clip-path="url(#'+uid+clip+')"><polygon points="0,40 '+line+' 100,40" fill="'+c+'" opacity=".16"/><polyline points="'+line+'" fill="none" stroke="'+c+'" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>';
    return open+'<defs><clipPath id="'+uid+'a"><rect x="0" y="0" width="100" height="'+ye+'"/></clipPath><clipPath id="'+uid+'b"><rect x="0" y="'+ye+'" width="100" height="'+(40-ye)+'"/></clipPath></defs>'+grid+
      layer('#1E9E6A','a')+layer('#E5484D','b')+
      '<line x1="0" x2="100" y1="'+ye+'" y2="'+ye+'" stroke="#8A93A6" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/></svg>';
  }
  return open+grid+
    '<polygon points="0,40 '+line+' 100,40" fill="currentColor" opacity=".13"/><polyline points="'+line+'" fill="none" stroke="currentColor" stroke-width="'+(big?2.5:2)+'" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
function indexHist(){const SS=STOCKS.filter(s=>s.id!=='my');const L=Math.min(...SS.map(s=>p.hist[s.id].length));const out=[];for(let i=0;i<L;i++){let t=0;SS.forEach(s=>{const h=p.hist[s.id];t+=h[h.length-L+i]/h[0]});out.push(t/SS.length*1000)}return out}
function rangeSeg(){return '<div class="seg rs">'+[[5,'5 J.'],[10,'10 J.'],[0,'Alles']].map(([v,l])=>'<button data-a="range" data-g="'+v+'" aria-pressed="'+(stockRange===v)+'">'+l+'</button>').join('')+'</div>'}
const cut=a=>stockRange?a.slice(-(stockRange+1)):a;
/* Großer Chart mit Touch-/Maus-Scrubbing: Fadenkreuz + Tooltip (Kurs, Alter, Einstand-Differenz).
   opts: {ein:Einstandskurs, div:Dividendenrate, unit:'€'|'Pkt.', marks:[{i,cls:'buy'|'crash',t}]} */
function bigChart(arr,opts){
  opts=opts||{};const a=cut(arr),off=arr.length-a.length,ein=opts.ein||0,unit=opts.unit||'€';
  let mn=Math.min(...a),mx=Math.max(...a);if(ein){mn=Math.min(mn,ein);mx=Math.max(mx,ein)}
  const sp=mx-mn||1,yrs=a.length-1;
  const marks=(opts.marks||[]).filter(m=>m.i>=off&&m.i<arr.length).map(m=>({i:m.i-off,cls:m.cls,t:m.t}));
  const cid='ch'+(++chSeq);
  CHD[cid]={a,ein,unit,div:opts.div||0,age:p.age,mn,mx,marks:Object.fromEntries(marks.map(m=>[m.i,m.t]))};
  const yOf=v=>(2+(1-(v-mn)/sp)*36)/40*100;
  const dots=marks.map(m=>'<i class="cmark '+m.cls+'" style="left:'+(a.length<2?100:m.i/(a.length-1)*100)+'%;top:'+yOf(a[m.i]).toFixed(1)+'%"></i>').join('');
  const hasB=marks.some(m=>m.cls==='buy'),hasC=marks.some(m=>m.cls==='crash');
  const leg=(ein||hasB||hasC||opts.div)?'<div class="cleg">'+
    (ein?'<span><i class="dash"></i>Einstand '+fmtP(ein)+'</span>':'')+
    (hasB?'<span><i style="background:#F28C28"></i>Dein Kauf</span>':'')+
    (hasC?'<span><i style="background:#E5484D"></i>Crash-Jahr</span>':'')+
    (opts.div?'<span>Dividende '+(opts.div*100).toFixed(0)+' %/Jahr</span>':'')+'</div>':'';
  const yl=v=>unit==='€'?fmtP(v).replace(' €',''):Math.round(v).toLocaleString('de-DE');
  return '<div class="bc"><span class="yl t">'+yl(mx)+'</span><span class="yl b">'+yl(mn)+'</span>'+
    '<div class="scrub" data-cid="'+cid+'" role="img" aria-label="Kursverlauf der letzten '+yrs+' Jahre. Mit Finger oder Maus über den Chart fahren, um Kurse abzulesen.">'+
    lineSvg(a,170,true,opts.force,ein)+dots+'<i class="xhair"></i><i class="xdot"></i><div class="xtip"></div></div></div>'+leg+
    '<div class="xl"><span>vor '+yrs+' Jahren</span><span>heute · Chart antippen zum Ablesen</span></div>';
}
function scrubShow(el,e){
  const d=CHD[el.dataset.cid];if(!d)return;const r=el.getBoundingClientRect();if(!r.width)return;
  const n=d.a.length,i=n<2?0:clamp(Math.round((e.clientX-r.left)/r.width*(n-1)),0,n-1),v=d.a[i],back=n-1-i;
  const x=n<2?100:i/(n-1)*100,sp=(d.mx-d.mn)||1,y=(2+(1-(v-d.mn)/sp)*36)/40*100;
  el.classList.add('on');
  const xh=el.querySelector('.xhair'),xd=el.querySelector('.xdot'),xt=el.querySelector('.xtip');
  if(!xh||!xd||!xt)return;
  xh.style.left=x+'%';xd.style.left=x+'%';xd.style.top=y+'%';
  const age=d.age-back;
  let t='<b>'+(back===0?'Heute':age>=0?'Alter '+age:'vor '+back+' Jahren')+'</b> · '+(d.unit==='€'?fmtP(v):Math.round(v).toLocaleString('de-DE')+' Pkt.');
  if(d.ein)t+='<br><span class="'+(v>=d.ein?'up':'down')+'">'+pct((v/d.ein-1)*100)+' zum Einstand</span>';
  if(d.marks[i])t+='<br>'+d.marks[i];
  if(d.div)t+='<br>Dividende '+(d.div*100).toFixed(0)+' % in diesem Jahr';
  xt.innerHTML=t;xt.style.left=clamp(x,20,80)+'%';xt.style.top=y<55?'auto':'2px';xt.style.bottom=y<55?'2px':'auto';
}
/* Chart-Scrubbing + Live-Stückzahl/Beträge. touch-action:pan-y am Chart lässt vertikales Scrollen zu. */
if(typeof document!=='undefined'&&document.addEventListener){
  let scrubEl=null;
  document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('.scrub');if(el){scrubEl=el;scrubShow(el,e)}});
  document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('.scrub');
    if(el&&(e.pointerType==='mouse'||scrubEl===el))scrubShow(el,e);
    else if(scrubEl&&e.pointerType!=='mouse'&&e.buttons)scrubShow(scrubEl,e)});
  document.addEventListener('pointerup',()=>{scrubEl=null});
  document.addEventListener('pointercancel',()=>{scrubEl=null});
  document.addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest('.scrub');
    if(el&&e.pointerType==='mouse'&&!(e.relatedTarget&&el.contains(e.relatedTarget)))el.classList.remove('on')});
  document.addEventListener('input',e=>{const t=e.target;if(!t||!t.id||!p)return;
    if(t.id==='buyAmt'||t.id==='sellAmt'){
      const pr=+t.dataset.price||1,v=parseFloat(String(t.value).replace(',','.'))||0;
      const lbl=document.getElementById(t.id==='buyAmt'?'buyShares':'sellShares');if(!lbl)return;
      lbl.textContent='≈ '+stkFmt(Math.max(0,v)/pr)+' Stück'+
        (t.id==='buyAmt'&&v>p.money?' — mehr als dein Kontostand ('+eur(p.money)+')':'')+
        (t.id==='sellAmt'&&v>+(t.dataset.max||0)?' — mehr als dein Bestand ('+eur(+t.dataset.max)+')':'');
      return}
    if(t.id==='savAmt'||t.id==='savRange'){
      const v=Math.max(0,Math.round(parseFloat(String(t.value).replace(',','.'))||0));if(typeof bankUI!=='undefined')bankUI.savA=v;
      const num=document.getElementById('savAmt'),rg=document.getElementById('savRange');
      if(num&&t!==num)num.value=v;if(rg&&t!==rg)rg.value=Math.min(v,+rg.max||v);return}
    if(t.id==='spAmt'||t.id==='spRange'){
      const v=clamp(Math.round(parseFloat(String(t.value).replace(',','.'))||0),0,100000);spDraft().amt=v;
      const num=document.getElementById('spAmt'),rg=document.getElementById('spRange');
      if(num&&t!==num)num.value=v;if(rg&&t!==rg)rg.value=clamp(v,100,20000)}});
}
/* ---------- Sparplan ---------- */
function spDraft(){ensureStocks();if(spUI&&spUI.seed!==p.seed)spUI=null;if(!spUI)spUI=Object.assign({seed:p.seed},p.sparplan?{id:p.sparplan.id,amt:p.sparplan.amt}:{id:'idx',amt:1000});return spUI}
function sparCard(){
  if(p.age<18)return '';ensureStocks();const d=spDraft(),sp=p.sparplan;
  const ziel=[['idx','Hanse-Index','HI','#E8C35A','#5A4300']].concat(STOCKS.filter(s=>s.id!=='my').map(s=>[s.id,s.n,s.k||s.n.slice(0,2).toUpperCase(),s.c,'#fff']));
  let h='<section class="card" id="sparcard"><div class="listseg"><h2 class="h" style="margin:0">Sparplan</h2>'+(sp?'<span class="pill">aktiv</span>':'')+'</div>';
  if(sp)h+='<p class="spstatus">Sparplan: <b>'+eur(sp.amt)+' / Jahr</b> in <b>'+sparName(sp.id)+'</b> — nächster Kauf beim Jahreswechsel.</p>'+
    (p.money<sp.amt?'<p class="warn">Dein Konto ('+eur(Math.max(0,p.money))+') reicht gerade nicht. Der Kauf pausiert dann automatisch, bis wieder genug da ist.</p>':'');
  else h+='<p class="note">Einmal einstellen, dann kauft der Sparplan jedes Jahr automatisch für dich. Er pausiert von selbst, wenn das Konto leer ist.</p>';
  h+='<div class="lbl" style="margin:12px 0 6px">ZIEL</div><div class="spziele">'+ziel.map(z=>
    '<button class="spziel" data-a="spziel" data-g="'+z[0]+'" aria-pressed="'+(d.id===z[0])+'"><span class="stktile sm" style="background:'+z[3]+';color:'+z[4]+'">'+z[2]+'</span>'+z[1]+'</button>').join('')+'</div>';
  if(d.id==='idx')h+='<p class="note" style="margin-top:6px">Der Hanse-Index verteilt den Betrag gleichmäßig auf alle 6 Aktien.</p>';
  h+='<div class="lbl" style="margin:14px 0 6px">BETRAG PRO JAHR</div>'+
    '<div class="amtrow"><input id="spAmt" type="number" inputmode="numeric" min="100" step="100" value="'+d.amt+'" aria-label="Sparbetrag pro Jahr in Euro"><span class="amtsym">€ / Jahr</span></div>'+
    '<input id="spRange" type="range" min="100" max="20000" step="100" value="'+clamp(d.amt,100,20000)+'" aria-label="Sparbetrag-Regler">'+
    '<div class="amts">'+[100,500,1000,2000,5000].map(v=>'<button class="amt" data-a="spamt" data-g="'+v+'" aria-pressed="'+(d.amt===v)+'">'+eur(v)+'</button>').join('')+'</div>'+
    '<div class="btns" style="margin-top:12px">'+btn('spset',null,sp?'Änderung übernehmen':'Sparplan starten','o',!!p.prison)+(sp?btn('spstop',null,'Stoppen','g'):'')+'</div></section>';
  return h;
}
function sparMini(s){
  if(p.age<18)return '';ensureStocks();const sp=p.sparplan;
  if(sp&&sp.id===s.id)return card('Sparplan','<p class="spstatus" style="margin-top:0">Sparplan: <b>'+eur(sp.amt)+' / Jahr</b> in <b>'+s.n+'</b> — nächster Kauf beim Jahreswechsel.</p>'+
    '<div class="btns">'+btn('spgo',s.id,'Ändern','g')+btn('spstop',null,'Stoppen','g')+'</div>');
  return card('Sparplan',(sp?'<p class="note">Aktuell läuft: '+eur(sp.amt)+' / Jahr in '+sparName(sp.id)+'.</p>':'<p class="note">Jedes Jahr automatisch kaufen, ohne daran zu denken.</p>')+
    '<div class="btns">'+btn('spgo',s.id,'Sparplan auf '+s.n+' einrichten','g',!!p.prison)+'</div>');
}
function tickerHtml(){const items=STOCKS.map(s=>{const pr=p.px[s.id],c1=p.prev[s.id]?(pr/p.prev[s.id]-1)*100:0;
    return '<span class="titem"><b>'+esc(s.n)+'</b> '+fmtP(pr)+' <span class="'+(c1>=0?'up':'down')+'">'+(c1>=0?'▲ ':'▼ ')+pct(c1)+'</span></span>'}).join('<span class="tdot" aria-hidden="true">·</span>');
  return '<div class="ticker" aria-label="Aktuelle Kurse"><div class="ttrack"><span class="tset">'+items+'</span><span class="tset" aria-hidden="true">'+items+'</span></div></div>'}
function viewBoerse(){
  ensureStocks();const minor=p.age<18;
  if(stockSel&&STK[stockSel]){const s=STK[stockSel],h=p.hist[s.id],pr=p.px[s.id],a=cut(h),chg=(pr/a[0]-1)*100,c1=(pr/p.prev[s.id]-1)*100;
    const n=p.sh[s.id]||0,val=n*pr,cost=p.cost[s.id]||0,gv=val-cost,risk=s.v>=.4?'hoch':(s.v>=.2?'mittel':'niedrig');
    const ein=n>0&&cost>0?cost/n:0,marks={};
    for(let i=1;i<h.length;i++){const c=h[i]/h[i-1]-1;if(c<=-.3)marks[i]={i,cls:'crash',t:'Crash '+pct(c*100)}}
    (p.buys[s.id]||[]).forEach(age=>{const i=h.length-1-(p.age-age);if(i<0||i>=h.length)return;const ex=marks[i];
      if(!ex)marks[i]={i,cls:'buy',t:'Kauf mit '+age};
      else if(ex.cls==='crash'&&ex.t.indexOf('Kauf')!==0)marks[i]={i,cls:'crash',t:'Kauf mit '+age+' · '+ex.t}});
    const buyV=buyAmt==='all'?Math.floor(Math.max(0,p.money)):buyAmt;
    return tickerHtml()+'<section class="card"><button class="btn sm g" data-a="stock" data-g="">Alle Aktien</button>'+
      '<div class="sh" style="margin-top:10px">'+stkTile(s,'lg')+'<div><h2 class="h" style="margin:0">'+s.n+'</h2><p class="note">'+s.b+'</p></div></div>'+
      '<div class="bigv"><b>'+fmtP(pr)+'</b><span class="'+(c1>=0?'up':'down')+'">'+pct(c1)+' im letzten Jahr</span></div>'+rangeSeg()+bigChart(h,{ein,div:s.div,marks:Object.values(marks)})+
      '<div class="kv"><div><small>Zeitraum</small><b class="'+(chg>=0?'up':'down')+'">'+pct(chg)+'</b></div><div><small>Hoch</small><b>'+fmtP(Math.max(...a))+'</b></div><div><small>Tief</small><b>'+fmtP(Math.min(...a))+'</b></div><div><small>Risiko</small><b>'+risk+'</b></div><div><small>Dividende</small><b>'+(s.div?(s.div*100).toFixed(0)+' % pro Jahr':'keine')+'</b></div></div></section>'+
      card('Dein Bestand',n?row('Wert',(n<10?n.toFixed(2).replace('.',','):Math.round(n).toLocaleString('de-DE'))+' Stück','<span class="num">'+eur(val)+'</span>')+row('Gewinn/Verlust','eingesetzt '+eur(cost),'<span class="num '+(gv>=0?'up':'down')+'">'+(gv>=0?'+':'')+eur(gv)+'</span>')+
        '<div class="btns">'+btn('sellst',s.id+':half','Hälfte verkaufen','g')+btn('sellst',s.id+':all','Alles verkaufen','g')+'</div>'+
        '<div class="amtrow" style="margin-top:8px"><input id="sellAmt" type="number" inputmode="numeric" min="1" step="50" value="'+Math.min(sellAmt,Math.round(val))+'" data-price="'+pr+'" data-max="'+Math.round(val)+'" aria-label="Verkaufsbetrag in Euro"><span class="amtsym">€</span>'+btn('sellst',s.id+':free','Verkaufen','g')+'</div>'+
        '<p class="note" id="sellShares">≈ '+stkFmt(Math.min(sellAmt,val)/pr)+' Stück</p>'
        :'<p class="note">Du besitzt noch keine Aktien von '+s.n+'.</p>')+
      card('Kaufen',minor?'<p class="note">Aktien kannst du ab 18 kaufen.</p>':
        '<p class="note" style="margin-bottom:8px">Kontostand: '+eur(p.money)+' · Kurs: '+fmtP(pr)+'</p>'+
        '<div class="amts" style="margin-bottom:8px">'+[500,1000,5000,20000].map(v=>'<button class="amt" data-a="buyamt" data-g="'+v+'" aria-pressed="'+(buyAmt===v)+'">'+eur(v)+'</button>').join('')+
        '<button class="amt" data-a="buyamt" data-g="all" aria-pressed="'+(buyAmt==='all')+'">Alles</button></div>'+
        '<div class="amtrow"><input id="buyAmt" type="number" inputmode="numeric" min="1" step="50" value="'+buyV+'" data-price="'+pr+'" aria-label="Kaufbetrag in Euro"><span class="amtsym">€</span>'+btn('buyst',s.id+':free','Kaufen','o',p.money<1||!!p.prison)+'</div>'+
        '<p class="note" id="buyShares">≈ '+stkFmt(buyV/pr)+' Stück'+(buyV>p.money?' — mehr als dein Kontostand ('+eur(p.money)+')':'')+'</p>')+
      sparMini(s);
  }
  const sv=stockVal(),inv=STOCKS.reduce((t,s)=>t+(p.sh[s.id]?(p.cost[s.id]||0):0),0),gv=sv-inv,ix=indexHist(),ixa=cut(ix),ixc=(ix[ix.length-1]/ixa[0]-1)*100;
  const held=STOCKS.filter(s=>(p.sh[s.id]||0)*p.px[s.id]>=1);
  const ixMarks=[];for(let i=1;i<ix.length;i++){const c=ix[i]/ix[i-1]-1;if(c<=-.2)ixMarks.push({i,cls:'crash',t:'Crash '+pct(c*100)})}
  let h=tickerHtml()+'<section class="card"><div class="lbl">DEIN DEPOT</div><div class="bigv"><b>'+eur(sv)+'</b>'+(inv?'<span class="'+(gv>=0?'up':'down')+'">'+(gv>=0?'+':'')+eur(gv)+' ('+pct(inv?gv/inv*100:0)+')</span>':'<span class="note">noch leer</span>')+'</div>';
  if(held.length)h+='<div class="alloc" aria-hidden="true">'+held.map(s=>'<i style="flex:'+((p.sh[s.id]*p.px[s.id])/sv).toFixed(4)+';background:'+s.c+'"></i>').join('')+'</div><div class="leg">'+held.map(s=>'<span><i style="background:'+s.c+'"></i>'+s.n+' '+Math.round(p.sh[s.id]*p.px[s.id]/sv*100)+' %</span>').join('')+'</div>';
  h+='</section>'+sparCard()+'<section class="card"><div class="listseg"><div><div class="lbl">HANSE-INDEX</div><div class="bigv" style="margin:0"><b>'+Math.round(ix[ix.length-1]).toLocaleString('de-DE')+' Pkt.</b><span class="'+(ixc>=0?'up':'down')+'">'+pct(ixc)+'</span></div></div></div>'+rangeSeg()+bigChart(ix,{unit:'Pkt.',marks:ixMarks})+'</section>';
  h+=card('Aktien','<p class="note" style="margin-bottom:4px">Kurve: letzte 10 Jahre · Prozent: letztes Jahr</p>'+(minor?'<p class="note">Aktien kannst du ab 18 kaufen. Zuschauen geht schon.</p>':'')+STOCKS.map(s=>{const pr=p.px[s.id],c1=(pr/p.prev[s.id]-1)*100,n=p.sh[s.id]||0;
    return '<button class="srow" data-a="stock" data-g="'+s.id+'">'+stkTile(s)+'<span class="sn"><b>'+s.n+'</b><small>'+(n?'Besitz '+eur(n*pr):(s.div?'Dividende '+(s.div*100).toFixed(0)+' %':'keine Dividende'))+'</small></span><span class="sp">'+lineSvg(p.hist[s.id].slice(-11),36,false,c1>=0?'up':'down')+'</span><span class="sv"><b>'+fmtP(pr)+'</b><small class="'+(c1>=0?'up':'down')+'">'+pct(c1)+'</small></span></button>'}).join(''));
  if(p.mnews.length)h+=card('Börsennews',p.mnews.map(m=>row(esc(m.t),'Alter '+m.a)).join(''));
  return h;
}
