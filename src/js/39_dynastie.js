/* ================= Familien-Dynastie =================
   Nach dem Tod als eigenes Kind weiterspielen — mit Erbe, Familienruf,
   Stiftung, Elternhaus und den Erinnerungen, die die Kinder an den
   Verstorbenen haben. Zeitung schreibt über die nächste Generation,
   Stammbaum über alle Generationen, Dynastie-Wertung mit Meilensteinen.
   Baut auf Vorhandenem auf: continueAs/Testament (23), Elternhaus und
   Freunde der Eltern (32zzzz_zverbindung), Beziehungen (36),
   Vermächtnis (35), Zeitung (37). Zustand additiv in p.dyn, alte
   Saves laden unverändert. Übergang zerstört nie Daten: Das alte
   Leben steht vorher im Album und im Stammbaum. */
function dynEnsure(){if(!p)return null;
  if(!p.dyn||typeof p.dyn!=='object')p.dyn={};
  const D=p.dyn;
  if(D.famLegacy==null)D.famLegacy=0;
  if(D.startYear==null)D.startYear=null;
  if(!D.miles||typeof D.miles!=='object')D.miles={};
  return D}
const dynDeathYear=()=>{const c=p.cy0!=null?p.cy0:1990+Math.max(0,(p.gen||1)-1)*30;return c+p.age};
const dynFamTitle=pts=>pts>=800?'Dynastie der Stadt':pts>=500?'Vermächtnis für Generationen':
  pts>=300?'Stadtlegende':pts>=150?'Wohltäter/in der Stadt':pts>=50?'Großzügig':'Familie '+p.last;
function dynHeirs(){return (p.kids||[]).map((k,i)=>[k,i]).filter(([k])=>k.alive!==false)}
/* Enger Freund als Erbe, wenn keine Kinder da sind */
function dynFriendHeir(){
  const fk=(p.fk||[]).filter(f=>!f.gone&&(f.cl||0)>=70).sort((a,b)=>b.cl-a.cl)[0];
  if(fk)return{n:fk.n,g:fk.g||'m',rel:fk.cl,from:'Freundeskreis'};
  if(p.friend&&p.rel&&p.rel.freund>=80)return{n:p.friend,g:'m',rel:p.rel.freund,from:'beste/r Freund/in'};
  return null}
/* Übergangene Kinder: Testament gibt alles an ein anderes Kind oder
   an die Stiftung und die Beziehung ist verletzt — Streit ist möglich,
   aber fair und einmalig (Anwaltskosten 10 % des Nachlasses). */
function dynDispute(i){const k=p.kids[i];if(!k)return false;
  const heirs=dynHeirs();if(heirs.length<2)return false;
  const passed=p.will==='stiftung'||(p.will&&p.will.startsWith('kid')&&p.will!=='kid'+i);
  if(!passed)return false;
  const wound=typeof bzOpenWound==='function'?bzOpenWound('kid'+i):null;
  return (k.rel!=null&&k.rel<35)||!!wound}
/* ---------- Todesansicht: „Die Geschichte geht weiter“ ---------- */
function dynDeathCard(){const D=dynEnsure();const heirs=dynHeirs(),e=estate();
  const leg=typeof vmLegacy==='function'?vmLegacy():{pts:0,title:''};
  const famPts=(D?D.famLegacy:0)+leg.pts;
  const gen=(p.gen||1)+1;
  let h='<section class="card dyn-card"><div class="dyn-kick">🌳 Die Geschichte geht weiter</div>';
  if(heirs.length){
    const first=heirs[0][0];
    h+='<h2 class="h">'+esc(p.first)+' '+esc(p.last)+' ist gestorben.'+(heirs.length===1?'<br>'+esc(first.n)+', '+(p.age-first.b)+', übernimmt.':'<br>Wer übernimmt?')+'</h2>';
  }else{
    const fh=dynFriendHeir();
    h+='<h2 class="h">Kein Kind, das übernimmt.'+(fh?'<br>Aber '+esc(fh.n)+' war wie Familie.':'')+'</h2>';
  }
  h+='<div class="dyn-grid">'+
    '<div><b>'+eur(e)+'</b><small>Nachlass nach Steuer</small></div>'+
    '<div><b>'+esc(dynFamTitle(famPts))+'</b><small>Familienruf · '+famPts+' Legacy</small></div>'+
    '<div><b>Gen. '+gen+'</b><small>Dynastie</small></div></div>';
  const bits=[];
  if(p.leg&&p.leg.found)bits.push('🤲 Die Stiftung trägt weiter euren Namen');
  if((p.props||[]).some(x=>x.use==='self'))bits.push('🏠 Das Elternhaus steht noch');
  if(p.cityR&&p.cityR.head&&p.cityR.head.length)bits.push('📰 Die Zeitung hat eure Geschichte im Archiv');
  const bestKid=heirs.slice().sort((a,b)=>(b[0].rel||0)-(a[0].rel||0))[0];
  if(bestKid&&(bestKid[0].rel||0)>=60)bits.push('💛 '+esc(bestKid[0].n)+' erinnert sich: „'+(p.g==='w'?'Mama':'Papa')+' war immer da.“');
  if(bits.length)h+='<div class="dyn-bits">'+bits.join('<br>')+'</div>';
  if(heirs.length){
    h+=heirs.map(([k,i])=>{const ka=p.age-k.b,dis=dynDispute(i);
      return '<div class="dyn-heir"><div><b>Als '+esc(k.n)+' weiterspielen</b><small>'+
        (ka<18?ka+' Jahre · startet mit 18 (Vorspulen mit Zusammenfassung)':ka+' Jahre')+
        ' · erbt '+eur(shareOf(i))+(dis?' · ⚠️ fühlt sich übergangen, Streit möglich':'')+
        '</small></div><button class="btn sm o" data-d="dyncont:'+i+'">Weiter</button></div>'}).join('');
    if(D&&D.dispute!=null&&p.kids[D.dispute]){
      const k=p.kids[D.dispute],cost=Math.round(e*.1);
      h+='<div class="dyn-dispute" role="note"><b>Erbstreit:</b> '+esc(k.n)+' fühlt sich übergangen und will das Testament anfechten. Ein Anwalt kostet '+eur(cost)+' (10 % des Nachlasses), danach ist Ruhe.<div class="btns"><button class="btn sm o" data-d="dynforce:'+D.dispute+'">Streit beilegen und weiter</button><button class="btn sm g" data-d="dyncancel:0">Anderes Kind wählen</button></div></div>';
    }
  }else{
    const fh=dynFriendHeir();
    if(fh)h+='<div class="dyn-heir"><div><b>Als '+esc(fh.n)+' weiterspielen</b><small>'+esc(fh.from)+' · erbt '+(p.will==='stiftung'?eur(0)+' (Testament: Stiftung)':eur(e))+'</small></div><button class="btn sm o" data-d="dynfriend:0">Weiter</button></div>';
    else h+='<p class="note">Kein Kind und kein enger Freund als Erbe — ein neues Leben beginnt von vorn. Dein Stammbaum bleibt im Album.</p>';
  }
  return h+'</section>'}
HOOK.on('view:death',h=>{try{
  // Alte Erbe-Karte durch die Dynastie-Karte ersetzen (keine Doppelung)
  h=h.replace(/<section class="card"><h2 class="h">Erbe und Weiterspielen<\/h2>[\s\S]*?<\/section>/,'');
  const card=dynDeathCard(),a=h.indexOf('id="again"'),i=a>=0?h.lastIndexOf('<button',a):-1;
  return i>=0?h.slice(0,i)+card+h.slice(i):h+card;
}catch(e){errLog(e,'dyn-death');return undefined}},60,'dynastie');
/* ---------- Übergang: Stadt, Stiftung, Immobilien, Ruf, Beziehungen ---------- */
function dynCapture(prev,i){
  const leg=typeof vmLegacy==='function'?vmLegacy():{pts:0,title:''};
  return{seed:prev.seed,cityS:prev.cityS,cityR:prev.cityR,leg:prev.leg,
    props:(prev.props||[]).slice(),owned:(prev.owned||[]).slice(),home:prev.home,
    ruf:prev.ruf||0,fame:prev.fame||0,will:prev.will,share:i!=null?shareOf(i):estate(),
    estate:estate(),legPts:leg.pts,legTitle:leg.title,deathYear:dynDeathYear(),
    dyn:prev.dyn?JSON.parse(JSON.stringify(prev.dyn)):null,
    partner:prev.partner?{name:prev.partner.name,rel:prev.partner.rel}:null,
    kidMem:i!=null&&prev.bz&&prev.bz.people['kid'+i]?JSON.parse(JSON.stringify(prev.bz.people['kid'+i].mem||[])):[],
    cause:prev.cause||'',job:prev.pension?'Rentner/in':(prev.job?prev.job.t:'ohne Job'),
    nw:Math.round(netWorth()),age:prev.age,first:prev.first,last:prev.last,g:prev.g,gen:prev.gen||1};
}
function dynApply(prev,cap,opts){
  opts=opts||{};
  // Dieselbe Stadt, dasselbe Jahr, Zeitung-Archiv bleibt
  p.seed=cap.seed;if(cap.cityS)p.cityS=cap.cityS;if(cap.cityR)p.cityR=cap.cityR;
  // Vorspulen bis 18 mit Zusammenfassung
  let fast='';
  if(p.age<18){const yrs=18-p.age;
    fast='Die Jahre bis 18 vergehen wie im Flug: Schule, erste Liebe, der Schmerz wird leiser. Mit 18 stehst du auf eigenen Beinen — und auf den Schultern deiner Familie.';
    p.age=18;p.school=null;if(!p.edu||p.edu==='keine')p.edu='Realschule';
    log('⏩ '+yrs+' Jahre vorgespult. '+fast)}
  p.cy0=cap.deathYear-p.age;try{p.eraSeen=eraOf()}catch(e){}
  // Stiftung und Großprojekte laufen unter Familiennamen weiter
  if(cap.leg&&(cap.leg.found||Object.keys(cap.leg.proj||{}).length)){
    p.leg=cap.leg;p.leg.unlocked=true;
    if(cap.leg.found)log('🤲 Die Stiftung der Familie '+cap.last+' läuft weiter — jetzt in deiner Verantwortung.')}
  // Immobilien und Häuser nach Testament (Elternhaus kommt schon aus dem Verbindungs-Modul)
  const inherits=cap.will==='gleich'||opts.friend||(opts.i!=null&&cap.will==='kid'+opts.i);
  if(inherits&&cap.props.length){
    p.props=p.props||[];
    let val=0;
    cap.props.forEach(pr=>{if(pr.use==='self'&&p.props.some(x=>x.inh))return;
      const c=JSON.parse(JSON.stringify(pr));p.props.push(c);val+=Math.round(propVal(c))});
    if(val){p.money=Math.max(0,p.money-Math.min(cap.share,val));
      log('🏠 Du übernimmst '+(cap.props.length)+' Immobilie(n) der Familie.')}
    if(cap.owned.length){p.owned=cap.owned.slice();
      const hv=cap.owned.reduce((s,k)=>s+(HOMES[k]?HOMES[k].buy:0),0);
      p.money=Math.max(0,p.money-Math.min(Math.max(0,cap.share-val),hv));
      if(cap.home&&HOMES[cap.home])p.home=cap.home}}
  // Familienruf aus Ansehen und Legacy des Verstorbenen
  p.ruf=clamp(Math.round(cap.ruf*.4)+Math.min(20,Math.round(cap.legPts/25)),-60,80);
  p.fame=Math.round(cap.fame*.3);
  // Dynastie-Zustand: Legacy summiert sich, Familiengeschichte zählt Jahre
  const D=dynEnsure();
  D.famLegacy=(cap.dyn?cap.dyn.famLegacy||0:0)+cap.legPts;
  D.startYear=(cap.dyn&&cap.dyn.startYear!=null)?cap.dyn.startYear:(cap.deathYear-cap.age);
  D.miles=(cap.dyn&&cap.dyn.miles)||{};
  D.dispute=null;D.legBase=cap.legPts;
  // Stammbaum-Eintrag des Verstorbenen anreichern (Sicherung des alten Lebens)
  if(p.tree&&p.tree.length){const t=p.tree[p.tree.length-1];
    Object.assign(t,{cause:cap.cause,legacy:cap.legPts,legacyTitle:cap.legTitle,
      born:cap.deathYear-cap.age,died:cap.deathYear,job:cap.job,nw:cap.nw})}
  // Beziehungen: anderer Elternteil, Erinnerungen an den Verstorbenen
  try{bzEnsure();
    const deadId=cap.g==='w'?'mama':'papa',aliveId=cap.g==='w'?'papa':'mama';
    if(cap.partner&&!opts.friend){p.parentsGone=false;
      if(p.rel)p.rel[aliveId]=clamp(cap.partner.rel||60,20,95)}
    bzRemember(deadId,(cap.g==='w'?'Mama':'Papa')+' ist gestorben — '+(cap.age)+' Jahre, ein ganzes Leben',3,
      cap.legTitle?'„'+cap.legTitle+'“ — so stand es in der Zeitung.':null);
    cap.kidMem.filter(m=>Math.abs(m.v)>=2).slice(-3).forEach(m=>
      bzRemember(deadId,m.t,m.v,m.q));
    if(cap.partner)bzRemember(aliveId,'Ihr trauert zusammen um '+cap.first,2);
  }catch(e){errLog(e,'dyn-bz')}
  // Zeitung: Generationswechsel
  try{if(typeof srHeadline==='function')
    srHeadline('Die '+cap.last+'s: '+(p.gen===2?'zweite':p.gen===3?'dritte':p.gen+'.')+' Generation',
      p.first+' '+p.last+' übernimmt in '+cityName(p.seed)+' — Erbe, Stiftung und ein Name, den die Stadt kennt.','ehre');
  }catch(e){errLog(e,'dyn-news')}
  dynMilestones();
  log('🌳 Generation '+p.gen+' der Familie '+cap.last+' beginnt. Familien-Legacy: '+D.famLegacy+' Punkte ('+dynFamTitle(D.famLegacy)+').');
  ensureLife();save();render();
}
function dynMilestones(){const D=dynEnsure();if(!D)return;
  const years=D.startYear!=null?Math.max(0,(p.cy0+p.age)-D.startYear):0;
  const hit=(id,txt)=>{if(!D.miles[id]){D.miles[id]=p.age;mile(txt,'star');log('🌳 Dynastie-Meilenstein: '+txt)}};
  if((p.gen||1)>=3)hit('gen3','Drei Generationen Familiengeschichte');
  if((p.gen||1)>=5)hit('gen5','Fünf Generationen — eine echte Dynastie');
  if(years>=100)hit('y100','100 Jahre Familiengeschichte in '+cityName(p.seed));
  if(D.famLegacy>=500)hit('leg500','Familien-Legacy: Vermächtnis für Generationen');
}
function dynContinue(i,force){const prev=p,k=prev&&prev.kids&&prev.kids[i];
  if(!k||prev.alive)return;
  if(!force&&dynDispute(i)){const D=dynEnsure();D.dispute=i;save();render();return}
  const cap=dynCapture(prev,i);
  if(force){const cost=Math.round(cap.estate*.1);
    log('Erbstreit beigelegt: '+eur(cost)+' Anwaltskosten, dafür ist Ruhe in der Familie.')}
  continueAs(i);
  if(p===prev)return;
  if(force)p.money=Math.max(0,p.money-Math.round(cap.estate*.1));
  dynApply(prev,cap,{i});
}
function dynContinueFriend(){const prev=p,fh=dynFriendHeir();
  if(!fh||prev.alive)return;
  const cap=dynCapture(prev,null);
  const tree=(prev.tree||[]).concat([{n:prev.first+' '+prev.last,gen:prev.gen||1,age:prev.age,job:cap.job,nw:cap.nw}]);
  const age=clamp(prev.age+R(-3,3),18,80);
  newLife(fh.n.split(' ')[0],fh.n.split(' ').slice(1).join(' ')||prev.last,fh.g,age,prev.sb);
  p.cfg=prev.cfg;p.gen=(prev.gen||1)+1;p.tree=tree;
  p.money+=prev.will==='stiftung'?0:cap.estate;
  log('Du spielst jetzt als '+fh.n+' weiter, Erbe von '+prev.first+' '+prev.last+'.');
  mile('Generation '+p.gen+' beginnt','star');
  dynApply(prev,cap,{friend:true});
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-d]');if(!b||!p||p.alive)return;
  const [k,v]=b.dataset.d.split(':');
  if(k==='dyncont')dynContinue(+v,false);
  if(k==='dynforce')dynContinue(+v,true);
  if(k==='dynfriend')dynContinueFriend();
  if(k==='dyncancel'){const D=dynEnsure();if(D)D.dispute=null;D.legBase=cap.legPts;save();render()}});
/* ---------- Stammbaum und Dynastie-Wertung in der Familie-App ---------- */
function dynTreeHtml(){const D=dynEnsure();
  const years=D&&D.startYear!=null?Math.max(0,(p.cy0+p.age)-D.startYear):0;
  const leg=typeof vmLegacy==='function'?vmLegacy():{pts:0};
  const famPts=(D?D.famLegacy:0)+Math.max(0,leg.pts-((D&&D.legBase)||0));
  let h='<section class="card dyn-card"><div class="dyn-kick">🌳 Familien-Dynastie</div>'+
    '<div class="dyn-grid"><div><b>Gen. '+(p.gen||1)+'</b><small>Generation</small></div>'+
    '<div><b>'+famPts+'</b><small>Familien-Legacy</small></div>'+
    '<div><b>'+(years||'—')+'</b><small>Jahre Geschichte</small></div></div>'+
    '<p class="note" style="margin-top:8px">Familienruf: <b>'+esc(dynFamTitle(famPts))+'</b>'+
    (D&&D.miles&&Object.keys(D.miles).length?' · Meilensteine: '+Object.keys(D.miles).length:'')+'</p>';
  const anc=(p.tree||[]).slice();
  if(anc.length)h+='<div class="dyn-tree">'+anc.map(t=>
    '<div class="dyn-anc"><b>'+esc(t.n)+'</b><small>Generation '+t.gen+
    (t.born!=null?' · '+t.born+'–'+t.died:'')+' · '+t.age+' Jahre · '+esc(t.job||'')+
    (t.cause?' · gestorben '+esc(t.cause):'')+
    (t.legacy?' · Legacy '+t.legacy+(t.legacyTitle?' ('+esc(t.legacyTitle)+')':''):'')+
    ' · '+eur(t.nw||0)+'</small></div>').join('<i class="tl"></i>')+
    '<i class="tl"></i><div class="dyn-anc me"><b>'+esc(p.first)+' '+esc(p.last)+' (du)</b><small>Generation '+(p.gen||1)+' · '+p.age+' Jahre · '+esc(status())+'</small></div></div>';
  else h+='<p class="note">Noch keine Vorfahren im Stammbaum. Wenn du stirbst, kannst du als eines deiner Kinder weiterspielen — so wächst die Dynastie.</p>';
  return h+'</section>'}
HOOK.on('view:app',(h,id)=>{if(id!=='familie')return undefined;
  try{if(typeof famTab!=='undefined'&&famTab!=='baum')return undefined;
    return h+dynTreeHtml()}catch(e){errLog(e,'dyn-tree');return undefined}},55,'dynastie');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 40_geschichten.js. */
