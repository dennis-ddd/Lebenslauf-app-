/* ================= Leute vergessen nichts · Stadt reagiert (v7.22) =================
   Vertieft vorhandene Systeme statt neuer Inseln:
   - Beziehungen mit Gedächtnis (36): Erinnerungen bekommen Art/Wichtigkeit/
     Fälligkeit, Groll wird sichtbar und reparierbar („vergeben, nicht
     vergessen“), verzögerte Folgen lösen höchstens einmal aus.
   - Stadt reagiert (37): Viertel bekommen Stolz/Sicherheit/Wohlstand mit
     Caps und Abklingen, gespeist aus Immobilien/Business/Vermächtnis,
     Sport, Klick, Rathaus/Fest und Kriminalität. Sichtbar in der Stadt
     selbst (Wimpel, Menschen, Schilder, Licht) plus Zeitung/Klick.
   Zustand nur additiv: p.bz.* und p.cityR.dist/talk. Alte Saves laden und
   leiten Erinnerungen/Viertelwerte aus vorhandenen Daten ab. */
const LS_DIST_CAP=50,LS_TALK_MAX=6;
function lsHash(s){let h=2166136261;const t=String(s);for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
function lsKind(t,v){t=String(t||'').toLowerCase();
  if(/entschuldig|versöhn|wiedergut|rechnung beglichen|frieden/.test(t))return'repair';
  if(/hochzeit|antrag|geboren|geburt|eltern geworden|liebe|date|paar/.test(t))return'liebe';
  if(/gefängnis|polizei|kriminal|casino|schulden|geld|testament|erbe/.test(t))return'krise';
  if(/sport|turnier|marathon|box|verein|training/.test(t))return'sport';
  if(/job|karriere|beförderung|firma|stiftung|projekt|straße|rathaus|ehren/.test(t))return'karriere';
  if(/klick|post|stream|follower/.test(t))return'klick';
  if(/geburtstag|einladung|angerufen|gemeldet|besuch|zeit|tag|treffen/.test(t))return'naehe';
  return v>0?'gut':v<0?'wunde':'moment'}
function lsDue(id,m){if(Math.abs(m.v)<2||m.done)return null;
  const h=lsHash(id+'|'+m.t+'|'+m.a);
  /* Starke Momente tauchen auch Jahre später wieder auf (Jahrestag),
     sonst verzögert nach 1–5 Jahren — nie sofort, nie jedes Jahr. */
  if(Math.abs(m.v)>=3&&h%3===0)return m.a+10;
  return m.a+1+(h%(m.v>0?5:4))}
function lsNormMem(id,m){if(!m||typeof m!=='object')return m;
  m.a=Math.max(0,Math.round(+m.a||0));m.v=clamp(Math.round(+m.v||0),-3,3);
  m.t=String(m.t||'Ein gemeinsamer Moment');
  if(!m.mid)m.mid='m'+lsHash(id+'|'+m.t+'|'+m.a).toString(36);
  if(!m.kind)m.kind=lsKind(m.t,m.v);
  m.imp=Math.abs(m.v);
  if(m.open==null)m.open=m.v<=-2;
  if(m.forgiven==null)m.forgiven=false;
  if(m.done==null)m.done=0;
  if(m.due==null)m.due=lsDue(id,m);
  return m}
function lsEnsure(){if(!p)return null;
  try{bzEnsure();srEnsure()}catch(e){errLog(e,'ls-ensure-base')}
  const B=p.bz,S=p.cityR;if(!B||!S)return null;
  if(!B.lsSeen||typeof B.lsSeen!=='object')B.lsSeen={};
  if(B.lsYear==null)B.lsYear=-1;
  Object.keys(B.people||{}).forEach(id=>{const o=B.people[id];
    if(o&&Array.isArray(o.mem))o.mem.forEach(m=>lsNormMem(id,m))});
  if(!B.lsSeeded){B.lsSeeded=true;lsSeedFromSave()}
  if(!S.dist||typeof S.dist!=='object')S.dist={};
  if(!Array.isArray(S.talk))S.talk=[];
  DIST.forEach((d,i)=>{let x=S.dist[i];
    if(!x||typeof x!=='object'){x=S.dist[i]=lsSeedDistrict(i)}
    ['stolz','sicherheit','wohl'].forEach(k=>{x[k]=clamp(Math.round(+x[k]||0),-LS_DIST_CAP,LS_DIST_CAP)});
    if(x.y==null)x.y=-1;if(x.pulseY==null)x.pulseY=-1;if(x.pulseN==null)x.pulseN=0});
  if(S.lsYear==null)S.lsYear=-1;
  if(S.lsEventY==null)S.lsEventY=-1;
  return{people:B,city:S}}
function lsSeedFromSave(){const add=(id,t,v,a)=>{try{const o=bzPerson(id);if(!o)return;
    if(o.mem.some(m=>m.t===t))return;
    const m=lsNormMem(id,{a:Math.max(0,Math.min(p.age,a==null?p.age:a)),t,v,open:v<=-2});
    o.mem.push(m);while(o.mem.length>BZ_MAXMEM)o.mem.splice(0,1)}catch(e){errLog(e,'ls-seed')}};
  if(p.partner&&p.partner.mar)add('partner','Die Hochzeit — ein Versprechen vor allen Leuten',3,Math.max(18,p.age-2));
  if(p.job&&p.age>=18)add(p.partner?'partner':'freund','Der Weg in den Beruf: '+p.job.t,2,Math.max(16,p.age-(p.job.yrs||0)));
  if(p.sm&&(p.sm.fol||0)>=10000)add('freund','Dein Klick-Kanal wurde richtig groß',2,p.age);
  if(p.leg&&p.leg.found)add('freund','Deine Stiftung hilft Menschen in der Stadt',2,p.age);
  if(p.prison||(p.wanted||0)>=3){if(p.partner)add('partner','Polizei und Gefängnis haben euer Leben verändert',-2,p.age);
    if(!p.parentsGone)add('mama','Die Sorgen um dich und die Polizei',-1,p.age)}
  if((p.props||[]).length&&p.friend)add('freund','Du hast dir Immobilien aufgebaut und davon erzählt',1,p.age);
  if(p.spo&&p.friend)add('freund','Dein Sport im Verein gehört zu deinem Leben',1,p.age)}
function lsSeedDistrict(i){let stolz=0,sicherheit=0,wohl=0;
  try{const mood=typeof srMood==='function'?srMood(i):0;
    stolz=Math.round(mood*.25);sicherheit=Math.round(mood*.15);
    wohl=Math.round(((p.cityS&&p.cityS.dw&&p.cityS.dw[i])||0)*18);
    (p.props||[]).forEach(pr=>{if(pr.d===i)wohl+=6});
    if(p.leg&&p.leg.proj&&p.leg.proj.viertel&&p.leg.proj.viertel.state==='fertig'&&p.leg.proj.viertel.dist===i){stolz+=18;wohl+=10;sicherheit+=6}
    if(p.crime&&p.crime.in&&!p.crime.clean&&(p.crime.terr||[]).includes(i)){sicherheit-=28;stolz-=12}
    if((p.wanted||0)>=3&&i===4)sicherheit-=10;
  }catch(e){errLog(e,'ls-dist-seed')}
  return{stolz:clamp(stolz,-LS_DIST_CAP,LS_DIST_CAP),
    sicherheit:clamp(sicherheit,-LS_DIST_CAP,LS_DIST_CAP),
    wohl:clamp(wohl,-LS_DIST_CAP,LS_DIST_CAP),y:-1,pulseY:-1,pulseN:0}}
/* Erinnerungen ab jetzt immer normalisiert speichern */
{const _bzRemember=bzRemember;bzRemember=function(id,t,v,q){
  const m=_bzRemember(id,t,v,q);if(m)lsNormMem(id,m);return m}}
function lsMemories(id){const B=p&&p.bz,o=B&&B.people&&B.people[id];
  return o&&Array.isArray(o.mem)?o.mem.map(m=>lsNormMem(id,m)):[]}
function lsGrudge(id){return lsMemories(id).reduce((s,m)=>{
  if(m.v>=0)return s;const age=Math.max(0,p.age-m.a);
  let w=Math.abs(m.v)*10*(m.open?1.25:.75)*(m.forgiven?.35:1);
  w*=Math.max(.45,1-age*.035);return s+w},0)}
function lsWarmth(id){return lsMemories(id).reduce((s,m)=>{
  if(m.v<=0)return s;const age=Math.max(0,p.age-m.a);
  return s+m.v*8*Math.max(.5,1-age*.03)},0)}
function lsReason(id){const mem=lsMemories(id);
  const wound=mem.filter(m=>m.v<0).sort((a,b)=>(b.open-a.open)||Math.abs(b.v)-Math.abs(a.v)||b.a-a.a)[0];
  const good=mem.filter(m=>m.v>0).sort((a,b)=>b.v-a.v||b.a-a.a)[0];
  if(wound&&lsGrudge(id)>=18)return{bad:true,txt:'Grund für Groll: mit '+wound.a+' — '+wound.t+(wound.forgiven?' (vergeben, nicht vergessen)':'')};
  if(good)return{bad:false,txt:'Grund für Vertrauen: mit '+good.a+' — '+good.t};
  return{bad:false,txt:'Noch kein starker Grund für Vertrauen oder Groll. Kleine Momente zählen.'}}
function lsForecast(id){const mem=lsMemories(id),g=lsGrudge(id),tr=bzTrust(id);
  const due=mem.filter(m=>!m.done&&m.due!=null&&Math.abs(m.v)>=2).sort((a,b)=>a.due-b.due)[0];
  if(g>=28)return'Folge-Andeutung: Das sitzt tief. Ohne Reparatur kann es später kalt, öffentlich oder familiär zurückkommen.';
  if(g>=14)return'Folge-Andeutung: Nicht vergessen. Eine ehrliche Reparatur würde den Groll senken, die Erinnerung bleibt.';
  if(due&&due.v>0)return'Folge-Andeutung: Gute Taten kommen oft zurück — als Tipp, Einführung oder Hilfe, wenn du sie brauchst.';
  if(tr>=70)return'Folge-Andeutung: Diese Person würde in einer Krise eher für dich da sein.';
  return'Folge-Andeutung: Noch offen. Zeit, Hilfe und ehrliche Gespräche formen, was bleibt.'}
/* Vertrauen: vergebene Wunden zählen weniger, bleiben aber sichtbar */
{const _bzTrust=bzTrust;bzTrust=function(id){let v=_bzTrust(id);
  try{const forgiven=lsMemories(id).filter(m=>m.v<0&&m.forgiven).length;
    v+=Math.min(9,forgiven*3)-Math.min(8,Math.round(lsGrudge(id)/9))}catch(e){errLog(e,'ls-trust')}
  return clamp(Math.round(v),0,100)}}
{const _bzMood=bzMood;bzMood=function(id){const base=_bzMood(id);
  try{const g=lsGrudge(id);
    if(g>=30&&base!=='wütend')return'verletzt';
    if(g>=16&&['warm','zugewandt','dankbar'].includes(base))return'vorsichtig';
    if(lsMemories(id).some(m=>m.forgiven&&p.age-m.a<=3)&&base==='distanziert')return'vorsichtig'}catch(e){errLog(e,'ls-mood')}
  return base}}
function lsForgive(id,amount,reason){const mem=lsMemories(id)
    .filter(m=>m.v<0&&(m.open||!m.forgiven))
    .sort((a,b)=>(b.open-a.open)||Math.abs(b.v)-Math.abs(a.v)||b.a-a.a);
  let left=amount||1,changed=0;
  mem.forEach(m=>{if(left<=0)return;left--;
    if(m.open){m.open=false;changed++}
    if(!m.forgiven){m.forgiven=true;changed++}
    m.v=Math.max(-1,m.v+1)});
  if(changed&&reason){const m=bzRemember(id,reason,2,'„Vergeben. Aber nicht vergessen.“');
    if(m)m.done=1}
  return changed}
function lsRepair(id){lsEnsure();const x=bzFind(id);if(!x)return{ok:false,txt:'Person nicht gefunden.'};
  if(p.prison)return{ok:false,txt:'Das geht nicht aus dem Gefängnis.'};
  if(lsGrudge(id)<8)return{ok:false,txt:'Bei '+x.n+' gibt es gerade keinen Groll zu reparieren.'};
  const cost=px$(p.age<18?0:300);
  if(p.money<cost)return{ok:false,txt:'Eine ehrliche Geste kostet '+eur(cost)+' (Essen, Fahrt, Zeit).'};
  CUR='familie';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;
  const chance=clamp(.45+bzTrust(id)/220-lsGrudge(id)/180,.15,.9);
  if(ch(chance)){lsForgive(id,2,'Du hast dich ehrlich entschuldigt und es wiedergemacht');
    bzRel(id,10);add('gl',4);
    return{ok:true,txt:x.n+' vergibt dir. „Vergeben. Aber nicht vergessen.“ Der Groll sinkt, die Erinnerung bleibt.'}}
  const m=bzRemember(id,'Die Entschuldigung kam ehrlich, aber noch zu früh',-1);
  if(m)m.done=1;bzRel(id,-2);
  return{ok:false,txt:x.n+' hört dich an. „Gib mir Zeit.“ Der Groll ist noch da, aber die Tür ist nicht zu.'}}
HOOK.on('act',(id,arg)=>{if(id!=='ls_repair')return undefined;
  try{const r=lsRepair(arg);if(r.ok)done(r.txt);else{toast(r.txt);render()}}catch(e){errLog(e,'ls-repair')}
  return 1},44,'leute-stadt');
/* Personenkarte: Chips, Grund, ehrliche Folge-Andeutung, Reparaturweg */
{const _bzCard=bzCard;bzCard=function(x){let h=_bzCard(x);
  try{lsEnsure();const mem=lsMemories(x.id).slice()
      .sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)||b.a-a.a).slice(0,3);
    const reason=lsReason(x.id),g=Math.round(lsGrudge(x.id));
    const chips=mem.length?'<div class="ls-chips">'+mem.map(m=>
      '<span class="ls-chip '+(m.v>0?'good':m.v<0?'bad':'')+'">'+
      (m.v>0?'💛':m.v<0?'💔':'📝')+' mit '+m.a+' · '+esc(m.kind)+
      (m.forgiven?' · vergeben':'')+'</span>').join('')+'</div>':'';
    const box='<div class="ls-memory">'+chips+
      '<p class="'+(reason.bad?'ls-bad':'ls-good')+'">'+esc(reason.txt)+'.</p>'+
      '<p>'+esc(lsForecast(x.id))+'</p>'+
      (g>=8?'<p class="ls-grudge">Groll: '+g+' — Reparatur senkt ihn, löscht aber nichts.</p>':'')+
      '</div>';
    const btns='<div class="btns">';
    const i=h.lastIndexOf(btns);
    if(i>=0)h=h.slice(0,i)+box+h.slice(i);
    if(g>=8){const repair=btn('ls_repair',x.id,'Ehrlich reparieren · 1 Aktion'+(p.age>=18?' · '+eur(px$(300)):''),'o',!!p.prison||p.act<=0);
      h=h.replace('</div></section>',repair+'</div></section>')}
  }catch(e){errLog(e,'ls-card')}
  return h}}
/* ---------- Verzögerte Folgen: gedeckelt, jede Erinnerung höchstens einmal ---------- */
function lsMemoryYear(){lsEnsure();const B=p.bz;
  if(!p.alive||p.age<8||B.lsYear===p.age)return null;
  if((p.q||[]).some(q=>['ls_memory','bz_help','bz_rechnung','bz_bruch','bz_return'].includes(q.id)))return null;
  const cand=[];
  bzPeople().forEach(x=>{lsMemories(x.id).forEach(m=>{
    if(!m.done&&m.due!=null&&m.due<=p.age&&Math.abs(m.v)>=2&&m.a<p.age)
      cand.push({x,m,score:Math.abs(m.v)*10-(p.age-m.due)})})});
  if(!cand.length)return null;
  cand.sort((a,b)=>b.score-a.score);
  const c=cand[0];c.m.done=1;B.lsYear=p.age;
  const d={id:c.x.id,mid:c.m.mid,kind:c.m.kind};
  p.q.push({id:'ls_memory',d});return d}
QEV.ls_memory=d=>{lsEnsure();const x=bzFind(d&&d.id);if(!x)return null;
  const m=lsMemories(x.id).find(y=>y.mid===(d&&d.mid))||
    lsMemories(x.id).filter(y=>Math.abs(y.v)>=2).slice(-1)[0];
  if(!m)return null;const n=x.n,crisis=p.money<0||p.prison>0||(p.st&&p.st.ge<35);
  const anniversary=p.age-m.a>=9;
  const followed=!!(p.sm&&p.sm.priv&&p.sm.priv.follow&&p.sm.priv.follow[x.id]);
  if(m.v>0)return E(anniversary?'Jahrestag mit '+n:n+' hat es nicht vergessen',
    n+' meldet sich: „Mit '+m.a+': '+m.t+'. Das habe ich nicht vergessen.“'+
    (anniversary&&p.kids&&p.kids.length?' Dein Kind hört die Geschichte zum ersten Mal und schaut dich mit großen Augen an.':'')+
    (crisis?' Jetzt, wo es dir schlecht geht, will '+n+' helfen.':' '+n+' hat einen Tipp und eine Einführung für dich.'),
    ()=>true,[
    [crisis?'Hilfe annehmen':'Tipp und Einführung annehmen',()=>{
      const amt=px$(crisis?R(2,6)*1000:R(1,4)*1000);p.money+=amt;
      bzRel(x.id,8);add('gl',6);
      const nm=bzRemember(x.id,'Die alte gute Tat ist zurückgekommen',2);if(nm)nm.done=1;
      return n+' hilft dir mit '+eur(amt)+' und Kontakten. Gute Taten kommen zurück.'}],
    ['Zeit miteinander verbringen',()=>{bzRel(x.id,10);add('gl',7);
      const nm=bzRemember(x.id,'Ihr habt die alte Geschichte zusammen gefeiert',2);if(nm)nm.done=1;
      return 'Ein Abend voller Geschichten. Manche Momente werden mit den Jahren größer.'}],
    ['Höflich ablehnen',()=>{bzRel(x.id,-3);add('gl',-2);
      return n+' nickt. „Melde dich, wenn du mich brauchst.“'}]]);
  const channel=x.id==='rival'?'als Rivale/Rivalin meldet sich zurück':
    followed?'postet auf Klick einen spitzen, ehrlichen Beitrag':
    ['mama','papa','partner'].includes(x.id)||x.id.startsWith('kid')||x.id.startsWith('sib')?
      'spricht es beim Familien-Gespräch an':'zeigt dir die kalte Schulter';
  return E(n+' hat es nicht vergessen',
    n+' '+channel+': „Mit '+m.a+': '+m.t+'. Das sitzt noch.“'+
    (anniversary?' Jahre später steht es wieder im Raum.':''),
    ()=>true,[
    ['Ehrlich reparieren',()=>{const cost=px$(p.age<18?0:500);
      if(p.money<cost)return 'Für eine echte Geste fehlen dir '+eur(cost)+'. '+n+' wartet nicht ewig.';
      p.money-=cost;lsForgive(x.id,2,'Du hast die alte Sache ehrlich repariert');
      bzRel(x.id,10);add('gl',3);
      return n+' vergibt dir. „Vergeben. Aber nicht vergessen.“'}],
    ['Zuhören und es aushalten',()=>{bzRel(x.id,4);add('gl',-2);
      const nm=bzRemember(x.id,'Du hast zugehört, statt dich zu verteidigen',1);if(nm)nm.done=1;
      return 'Es tut weh, aber '+n+' fühlt sich endlich gehört.'}],
    ['Abwimmeln',()=>{bzRel(x.id,-12);addRuf(-3);
      const nm=bzRemember(x.id,'Du hast die alte Sache wieder abgewimmelt',-2);if(nm)nm.done=1;
      if(followed)srHeadline('Klick-Kommentar von '+n+' sorgt für Gesprächsstoff',
        'Ein alter Konflikt wird öffentlich. Die Stadt liest mit.','leute');
      return n+' erzählt es weiter. Dein Ruf leidet.'}]])};
/* ---------- Stadt: Viertelwerte, Talk, Folgen ---------- */
function lsDistrict(i){lsEnsure();return p.cityR.dist[i]}
function lsDistrictScore(i){const x=lsDistrict(i);
  return Math.round((x.stolz+x.sicherheit+x.wohl)/3)}
function lsDistrictTxt(i){const x=lsDistrict(i),s=lsDistrictScore(i);
  if(x.sicherheit<=-22)return'unsicher';
  if(s>=24)return'stolz auf dich';
  if(s>=10)return'wohlgesinnt';
  if(s<=-18)return'sauer';
  if(x.wohl>=20)return'wächst mit dir';
  return'beobachtet dich'}
function lsTalk(dist,txt,kind){lsEnsure();const S=p.cityR;
  if(S.talk.length&&S.talk[0].t===txt&&S.talk[0].a===p.age)return S.talk[0];
  const x={a:p.age,dist:dist==null?null:dist,t:txt,k:kind||'stadt'};
  S.talk.unshift(x);S.talk=S.talk.slice(0,LS_TALK_MAX);return x}
function lsCityPulse(dist,delta,reason,opts){lsEnsure();opts=opts||{};
  if(dist==null||!DIST[dist])dist=0;
  const S=p.cityR,x=S.dist[dist];
  if(x.pulseY!==p.age){x.pulseY=p.age;x.pulseN=0}
  /* Cap pro Jahr und Viertel: Reaktion ist langsam, nicht farmbar. */
  const room=Math.max(0,18-x.pulseN);if(room<=0)return x;
  let used=0;
  ['stolz','sicherheit','wohl'].forEach(k=>{if(!delta||!delta[k])return;
    const want=clamp(Math.round(delta[k]),-14,14);
    const take=Math.sign(want)*Math.min(Math.abs(want),room-used);
    if(!take)return;x[k]=clamp(x[k]+take,-LS_DIST_CAP,LS_DIST_CAP);used+=Math.abs(take)});
  x.pulseN+=used;
  const talk=reason||(DIST[dist][0]+' redet über dich');
  lsTalk(dist,talk,opts.kind);
  try{S.mood[dist]=clamp((S.mood[dist]||0)+Math.round(((delta.stolz||0)+(delta.sicherheit||0))*.7),-100,100)}catch(e){errLog(e,'ls-mood-sync')}
  if(opts.headline&&p.age>=14)srHeadline(opts.headline,opts.headlineText||talk,opts.kind==='polizei'?'polizei':'stadt');
  if(opts.log!==false)log(talk+'.');
  return x}
function lsDistFor(id,arg){const map={klau:3,tasche:0,einbruch:1,bankraub:0,hack:2,race:4,
    uw_terr:arg==null?4:+arg,turnier:5,nk_sp_cup:5,klpost:0,post:0,vm_proj:0,
    vm_found_new:3,vm_found_top:3,cofound:2,firm:2,shopfound:3,home:5};
  if(id==='buyprop'||id==='propuse'||id==='sanieren'){
    const pr=(p.props||[]).slice(-1)[0];return pr&&DIST[pr.d]?pr.d:2}
  return map[id]==null?0:map[id]}
function lsOnce(key){lsEnsure();const B=p.bz;
  if(B.lsSeen[key]===p.age)return false;B.lsSeen[key]=p.age;return true}
/* Aktionen speisen Gedächtnis und Stadt — nur vorhandene Systeme */
HOOK.on('acted',(id,arg)=>{if(!p||!p.alive)return;try{lsEnsure();
  const partner=!!p.partner,friend=!!p.friend;
  if(id==='party'&&friend)bzRemember('freund','Die Party-Nacht, über die ihr noch lacht',2);
  if(id==='date'&&partner)bzRemember('partner','Der Anfang: ihr habt euch kennengelernt',2);
  if((id==='turnier'||id==='nk_sp_cup')&&lsOnce('sport'+id)){
    if(friend)bzRemember('freund','Du hast beim Wettkampf alles gegeben',2);
    if(partner)bzRemember('partner','Du hast beim Wettkampf alles gegeben',1);
    lsCityPulse(5,{stolz:8,wohl:2},'Vorstadt redet über deinen Wettkampf',{kind:'sport'})}
  if((id==='apply'||id==='nk_hw_gruenden'||id==='cofound'||id==='firm'||id==='shopfound')&&lsOnce('karriere'+id)){
    if(partner)bzRemember('partner','Ein neuer Schritt im Beruf — ihr habt es zusammen gefeiert',2);
    else if(friend)bzRemember('freund','Ein neuer Schritt im Beruf, und du hast davon erzählt',2);
    lsCityPulse(lsDistFor(id,arg),{wohl:7,stolz:4},DIST[lsDistFor(id,arg)][0]+' spürt deinen neuen Schritt',{kind:'arbeit'})}
  if((id==='buyprop'||id==='home')&&lsOnce('wohnen'+id)){
    if(partner)bzRemember('partner','Ein Zuhause, das ihr euch aufgebaut habt',2);
    lsCityPulse(lsDistFor(id,arg),{wohl:8,stolz:3,sicherheit:2},
      DIST[lsDistFor(id,arg)][0]+' bekommt neue Nachbarn: dich',{kind:'wohnen'})}
  if(id==='klpost'&&p.sm&&(p.sm.fol||0)>=10000&&lsOnce('klpost')){
    if(friend)bzRemember('freund','Dein großer Klick-Post hat die Runde gemacht',1);
    lsCityPulse(0,{stolz:6,wohl:3},'Altstadt redet über deinen Klick-Post',
      {kind:'klick',headline:(p.sm.fol||0)>=50000?'Großer Klick-Post: '+srName()+' bewegt die Stadt':null,
       headlineText:'Likes, Kommentare und Gespräche in den Cafés der Altstadt.'})}
  if(id==='post'&&arg==='paar'&&partner)bzRemember('partner','Euer Pärchen-Post auf Klick',1);
  if(['klau','tasche','einbruch','bankraub','hack','race','uw_terr'].includes(id)){
    const d=lsDistFor(id,arg);
    lsCityPulse(d,{sicherheit:-10,stolz:-5},DIST[d][0]+' fühlt sich unsicherer',
      {kind:'polizei',headline:['bankraub','einbruch'].includes(id)?'Unruhe in '+DIST[d][0]+': Polizei ermittelt':null,
       headlineText:'Anwohner sprechen über Sicherheit, Schlösser und mehr Licht in den Straßen.'});
    if(partner)bzRemember('partner','Die Kriminalität macht euer Leben unsicher',-2);
    else if(!p.parentsGone)bzRemember('mama','Die Sorgen um dich und die Polizei',-1)}
  if(id==='vm_found_new'||id==='vm_found_top')
    lsCityPulse(3,{stolz:10,wohl:6,sicherheit:3},'Südstadt redet über deine Stiftung',{kind:'ehre'});
  if(id==='vm_proj')
    lsCityPulse(0,{stolz:9,wohl:7},'Altstadt schaut auf dein Großprojekt',{kind:'stadt'});
  if(id==='bz_geschenk'&&arg)lsForgive(arg,1,null);
  if(['meet','call','time','kidtime'].includes(id)){
    const who=id==='meet'?'freund':id==='time'?'partner':id==='kidtime'?'kid'+arg:arg;
    if(who&&bzFind(who))lsForgive(who,1,null)}
  if(id==='spin'||id==='rl'||id==='bjstand'){
    if(p.yr&&p.yr.casino>=5000&&partner&&lsOnce('casino'))
      bzRemember('partner','Der große Casino-Abend — Gewinn und Sorgen zugleich',-1)}
}catch(e){errLog(e,'leute-stadt-acted')}},67,'leute-stadt');
/* Jahreswechsel: Abklingen, Fest/Rathaus, Folgen an vorhandene Systeme */
function lsCityYear(){lsEnsure();const S=p.cityR;
  if(!p.alive||S.lsYear===p.age)return null;S.lsYear=p.age;
  DIST.forEach((d,i)=>{const x=S.dist[i];
    const mood=typeof srMood==='function'?srMood(i):0;
    const target={stolz:clamp(Math.round(mood*.28),-30,30),
      sicherheit:clamp(Math.round(mood*.18)-((p.wanted||0)>=3&&i===4?12:0),-30,30),
      wohl:clamp(Math.round(((p.cityS&&p.cityS.dw&&p.cityS.dw[i])||0)*18),-30,30)};
    ['stolz','sicherheit','wohl'].forEach(k=>{
      x[k]=clamp(Math.round(x[k]+(target[k]-x[k])*.16),-LS_DIST_CAP,LS_DIST_CAP)})});
  if(p.fest&&p.fest.a===p.age)
    lsCityPulse(0,{stolz:6,wohl:4},'Altstadt feiert — und du gehörst dazu',{kind:'fest',log:false});
  if(typeof srIsMayor==='function'&&srIsMayor())
    lsCityPulse(0,{stolz:5,sicherheit:3,wohl:3},'Altstadt schaut aufs Rathaus und auf dich',{kind:'rathaus',log:false});
  if(p.age<16||p.prison||p.age-S.lsEventY<3)return null;
  if((p.q||[]).some(q=>['ls_city','sr_fest','sr_protest','sr_invite','sr_control'].includes(q.id)))return null;
  const ranked=DIST.map((d,i)=>({i,x:S.dist[i],score:lsDistrictScore(i)}))
    .sort((a,b)=>b.score-a.score);
  const best=ranked[0],worst=ranked[ranked.length-1];
  if(best.score>=22&&bzChance(101,.55)){S.lsEventY=p.age;
    p.q.push({id:'ls_city',d:{i:best.i,kind:'gut'}});return best}
  if((worst.x.sicherheit<=-20||worst.score<=-18)&&bzChance(103,.55)){S.lsEventY=p.age;
    p.q.push({id:'ls_city',d:{i:worst.i,kind:'sorge'}});return worst}
  return null}
QEV.ls_city=d=>{lsEnsure();const i=d&&DIST[d.i]?d.i:0,n=DIST[i][0],x=lsDistrict(i);
  if(d&&d.kind==='sorge')return E('Sorgen in '+n,
    'In '+n+' sprechen Leute über Sicherheit und deinen Namen. Schilder, Gespräche am Kiosk, mehr Licht in den Straßen — die Stadt reagiert.',
    ()=>true,[
    ['Mit Nachbarn und Rathaus reden',()=>{lsCityPulse(i,{sicherheit:9,stolz:5},n+' atmet auf: Du hast zugehört');
      addRuf(3);add('gl',2);
      srHeadline(srName()+' hört '+n+' zu','Ein offenes Gespräch statt Wegschauen. Die Anwohner bleiben vorsichtig, aber ruhiger.','stadt');
      return 'Kein Wunder, aber ein Anfang. '+n+' fühlt sich ernster genommen.'}],
    ['Für Licht und Sicherheit zahlen ('+eur(px$(4000))+')',()=>{const c=px$(4000);
      if(p.money<c)return 'Dafür fehlen dir '+eur(c)+'.';
      p.money-=c;lsCityPulse(i,{sicherheit:12,wohl:4},n+' bekommt mehr Licht und Ruhe');
      addRuf(4);return 'Neue Lampen, bessere Schlösser, ruhigere Straßen. Sichtbar gut.'}],
    ['Aussitzen',()=>{lsCityPulse(i,{sicherheit:-5,stolz:-6},n+' ist enttäuscht von deinem Schweigen');
      addRuf(-4);add('gl',-3);return 'Die Schilder werden mehr. Schweigen ist auch eine Antwort.'}]]);
  return E(n+' ist stolz auf dich',
    'Wimpel, Gespräche am Kiosk und eine Einladung: '+n+' feiert, was du für die Stadt getan hast. Stolz '+x.stolz+', Wohlstand '+x.wohl+'.',
    ()=>true,[
    ['Einladung annehmen und mitfeiern',()=>{add('gl',8);addRuf(4);
      const bonus=px$(R(1,4)*1000);p.money+=bonus;
      lsCityPulse(i,{stolz:6,wohl:3},n+' feiert mit dir');
      srHeadline('Fest in '+n+': '+srName()+' als Ehrengast','Musik, Wimpel und ein Toast auf den Menschen, dem das Viertel viel verdankt.','leute');
      if(p.friend)bzRemember('freund','Das Viertel hat dich gefeiert — und ich war dabei',2);
      return 'Ein warmer Abend, neue Kontakte und ein Auftrag über '+eur(bonus)+'.'}],
    ['Dank an die Nachbarn weitergeben',()=>{addRuf(5);add('gl',5);
      lsCityPulse(i,{stolz:8,sicherheit:3},n+' fühlt sich gesehen');
      return 'Du sagst: „Das war nicht ich allein.“ Genau das merken sie sich.'}]])};
HOOK.on('year',()=>{try{lsMemoryYear();lsCityYear()}catch(e){errLog(e,'leute-stadt-year')}},67,'leute-stadt');
HOOK.on('prerender',()=>{try{if(p)lsEnsure()}catch(e){errLog(e,'leute-stadt-ensure')}},67,'leute-stadt');
/* Stadt-Ansicht: Talk + Viertelwerte kompakt, Design trägt den Rest */
function lsCityCard(){lsEnsure();const S=p.cityR;
  const talk=S.talk[0];
  let h='<section class="card ls-city"><h2 class="h">🏙️ Die Stadt reagiert</h2>';
  if(talk)h+='<p class="ls-talk">„'+esc(talk.t)+'“</p>';
  else h+='<p class="note">Noch redet kein Viertel über dich. Baue, hilf, gewinne, poste — oder fall auf. Die Stadt merkt es sich.</p>';
  h+='<div class="ls-districts">'+DIST.map((d,i)=>{const x=S.dist[i];
    return '<div class="ls-dist"><b>'+esc(d[0])+'</b><span>'+esc(lsDistrictTxt(i))+'</span>'+
      '<small>Stolz '+x.stolz+' · Sicherheit '+x.sicherheit+' · Wohlstand '+x.wohl+'</small></div>'}).join('')+'</div>';
  h+='<p class="note">Wimpel, Menschen, Schilder und Licht in der Stadt zeigen dieselbe Reaktion — ohne Extra-Menü.</p></section>';
  return h}
HOOK.on('view:app',(h,id)=>{if(id!=='stadt'||p.age<14||p.prison)return undefined;
  try{return h+lsCityCard()}catch(e){errLog(e,'ls-city-view')}},67,'leute-stadt');
{const _vaZeitung=viewApp;viewApp=function(id){const h=_vaZeitung.apply(this,arguments);
  if(id!=='zeitung'||!p||p.age<14)return h;
  try{lsEnsure();const talk=p.cityR.talk[0];if(!talk)return h;
    return h+'<section class="card ls-city"><h2 class="h">🗣️ Auf der Straße gehört</h2><p class="ls-talk">„'+
      esc(talk.t)+'“</p><p class="note">So reagiert '+(talk.dist!=null?esc(DIST[talk.dist][0]):'die Stadt')+' gerade auf dich.</p></section>'}
  catch(e){errLog(e,'ls-paper-view');return h}}}
/* Sichtbar in der Stadt selbst: instanzierte Wimpel/Menschen/Schilder/Licht.
   Nur wenige Draw Calls, keine neuen Routen, niemand läuft ins Nichts. */
function lsCityProps(){try{if(!G||!G.root||!G.L||typeof THREE==='undefined')return;
  lsEnsure();const A={box:[],sph:[],cyl:[]};
  const put=(k,x,y,z,sx,sy,sz,c)=>A[k].push([x,y,z,sx,sy,sz,c]);
  DIST.forEach((d,i)=>{const x=lsDistrict(i),score=lsDistrictScore(i);
    const cells=G.L.cells.filter(c=>c.dist===i&&!c.place);
    if(!cells.length)return;
    const c=cells[lsHash('dist'+i+p.seed)%cells.length],X=c.cx,Z=c.cz;
    if(score>=10||x.stolz>=18){ /* Fest-Stimmung: Wimpel + ruhige Menschen */
      for(let k=0;k<8;k++)put('box',X-4+k*1.15,3.4+Math.sin(k)*.25,Z+4.4,.55,.75,.08,
        [0xE4572E,0xF2C14E,0x3BB273,0x6E2FA0][k%4]);
      for(let k=0;k<6;k++){const px=X-3+k*1.2,pz=Z+3.2+(k%2)*.7;
        put('cyl',px,1.15,pz,.42,1.35,.42,[0x2B59C3,0xE4572E,0x3BB273,0xF2C14E][k%4]);
        put('sph',px,2.05,pz,.48,.48,.48,0xF2C9A0)}}
    if(x.sicherheit<=-14||score<=-14){ /* Sorgen: Schild + kühles Licht */
      put('cyl',X+3.8,1.4,Z+3.8,.14,2.4,.14,0x3B3550);
      put('box',X+3.8,2.8,Z+3.8,2.2,1.15,.12,0xFFF3C4);
      put('sph',X+3.8,3.65,Z+3.8,.5,.5,.5,0xBFD9FF);
      put('box',X-3.6,1.1,Z+4.1,1.5,1.5,.12,0xE8EEF6)}
    if(x.wohl>=18){ /* Wohlstand: Marktstand + warmes Licht */
      put('box',X-3.2,1.05,Z-3.8,2.6,1.25,1.4,0xF4EFE2);
      put('box',X-3.2,2.05,Z-3.8,3,.18,1.8,0x3BB273);
      for(let k=0;k<4;k++)put('sph',X-4.1+k*.6,1.85,Z-3.1,.34,.34,.34,0xFFD93D)}});
  const GEO={box:new THREE.BoxGeometry(1,1,1),sph:new THREE.IcosahedronGeometry(.5,1),
    cyl:new THREE.CylinderGeometry(.5,.5,1,8)};
  const lam=keep(new THREE.MeshLambertMaterial({color:0xffffff})),
    o=new THREE.Object3D(),col=new THREE.Color();
  G.lsCount=0;
  Object.keys(A).forEach(k=>{const L=A[k];if(!L.length)return;G.lsCount+=L.length;
    const im=new THREE.InstancedMesh(keep(GEO[k]),lam,L.length);
    L.forEach((a,j)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,0,0);
      o.scale.set(a[3],a[4],a[5]);o.updateMatrix();im.setMatrixAt(j,o.matrix);
      im.setColorAt(j,col.setHex(a[6]))});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.frustumCulled=false;G.root.add(im)});
}catch(e){errLog(e,'ls-city-props')}}
{const _buildScene=buildScene;buildScene=function(){const r=_buildScene.apply(this,arguments);
  try{lsCityProps()}catch(e){errLog(e,'ls-build')}return r}}
try{if(typeof window!=='undefined')window.__leuteStadt={
  district:i=>lsDistrict(i),score:i=>lsDistrictScore(i),talk:()=>p&&p.cityR?p.cityR.talk:null,
  grudge:id=>lsGrudge(id),props:()=>G?G.lsCount||0:0}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 50_leute_stadt.js. */
/* Gesamt-Block geht in 51_start_tutorial_ausbildung.js weiter. */
