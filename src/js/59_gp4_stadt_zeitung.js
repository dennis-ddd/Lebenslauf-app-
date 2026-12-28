/* ================= Großes Paket Scheibe 4: Stadt / Zeitung / Ruf ===========
   Schlagzeilen bekommen eine lesbare Ursache→Wirkung-Kette: Warum steht
   das in der Zeitung (aus Art/Text der Schlagzeile und deinem Zustand
   abgeleitet) und was bewirkt es (welches Viertel wie reagiert, Ansehen
   mit seinen größten Teilen). Bezirke bleiben sichtbar (vorhandene
   Karten), hier kommt die Erklärung dazu. Zusätzlich erzeugt ein
   Viertel, das deutlich stolz oder besorgt ist, höchstens 1× pro Jahr
   eine eigene Schlagzeile mit Grund — über das vorhandene srHeadline,
   mit den vorhandenen Caps der Viertelwerte. Zustand additiv in p.gp4. */
function gp4Ensure(){if(!p)return null;
  if(!p.gp4||typeof p.gp4!=='object')p.gp4={};
  if(p.gp4.headY==null)p.gp4.headY=-99;
  return p.gp4}
function gp4Cause(head){if(!head)return 'Noch keine Schlagzeile über dich.';
  const t=head.t||'';
  if(head.k==='polizei'||/Fahndung|Polizei|Gefängnis|Angst|Protest|Kontrolle/.test(t))
    return 'Ursache: Kriminalität, Fahndung oder Sorgen im Viertel — die Stadt fühlt sich unsicherer.';
  if(head.k==='ehre'||/Ehrung|Stiftung|eröffnet|baut|Straße|Schlüssel|Ehrenbürger/.test(t))
    return 'Ursache: Du hast etwas für die Stadt gebaut, gestiftet oder wurdest geehrt.';
  if(/Klick|Post|Follower|Stream/.test(t))
    return 'Ursache: Deine Reichweite auf Klick — die Stadt liest mit.';
  if(/Wettkampf|Sport|Titel|Verein|Stadion/.test(t))
    return 'Ursache: Dein Sport — der Verein und die Fans tragen deinen Namen durch die Stadt.';
  if(/Fest|Feier|Ehrengast/.test(t))
    return 'Ursache: Ein Fest im Viertel — und du gehörst inzwischen dazu.';
  if(/Job|Beruf|Firma|Betrieb|Beförderung/.test(t))
    return 'Ursache: Dein Berufsweg — Arbeit und Betrieb verändern, wie die Stadt dich sieht.';
  return 'Ursache: Dein Leben in dieser Stadt — Ruf, Leute und Viertel reagieren darauf.'}
function gp4Effect(){try{
  const ranked=DIST.map((d,i)=>({i,n:d[0],score:typeof lsDistrictScore==='function'?lsDistrictScore(i):0,
    txt:typeof lsDistrictTxt==='function'?lsDistrictTxt(i):'',mood:typeof srMood==='function'?srMood(i):0}))
    .sort((a,b)=>Math.abs(b.score)-Math.abs(a.score));
  const top=ranked[0];
  const parts=(typeof srParts==='function'?srParts():[]).slice(0,3)
    .map(x=>x[0]+' '+(x[1]>=0?'+':'')+x[1]).join(' · ');
  return{dist:top,ansehen:typeof srAnsehen==='function'?srAnsehen():0,
    title:typeof srTitle==='function'?srTitle():'',parts}}catch(e){errLog(e,'gp4-effect');return null}}
function gp4Card(){if(!p||!p.alive||p.age<14)return '';
  const S=typeof srEnsure==='function'?srEnsure():null;
  const head=S&&S.head?S.head[0]:null,eff=gp4Effect();
  let h='';
  if(head)h+='<div class="row"><div class="t"><b>📰 „'+esc(head.t)+'“</b>'+
    '<small>'+esc(gp4Cause(head))+'</small></div></div>';
  else h+='<p class="note">Noch keine Schlagzeile über dich. Baue, stifte, gewinne — oder fall auf: '+
    'Die Zeitung erklärt dann hier, warum sie über dich schreibt.</p>';
  if(eff&&eff.dist)h+='<div class="row"><div class="t"><b>Wirkung: '+esc(eff.dist.n)+' ist '+esc(eff.dist.txt)+'</b>'+
    '<small>Stärkste Bezirks-Reaktion gerade. Ansehen: '+eff.ansehen+' ('+esc(eff.title)+')'+
    (eff.parts?' · größte Teile: '+esc(eff.parts):'')+'</small></div>'+
    btn('goto','stadt','Bezirke ansehen','o')+'</div>';
  h+='<p class="note">Bezirke reagieren langsam und mit Caps: Stolz, Sicherheit und Wohlstand '+
    'steigen oder fallen nur begrenzt pro Jahr — nichts lässt sich farmen.</p>';
  return card('🏙️ Stadt, Zeitung & Ruf — Ursache und Wirkung',h)}
/* Ein deutlich reagierendes Viertel wird selbst zur Schlagzeile (1×/Jahr). */
function gp4Year(){const S=gp4Ensure();if(!S||!p.alive||p.age<14||p.prison)return null;
  if(S.headY===p.age)return null;
  try{const ranked=DIST.map((d,i)=>({i,n:d[0],score:lsDistrictScore(i),x:lsDistrict(i)}))
      .sort((a,b)=>Math.abs(b.score)-Math.abs(a.score));
    const top=ranked[0];if(!top||Math.abs(top.score)<22)return null;
    const cityR=srEnsure();
    if(cityR.head.length&&cityR.head[0].a===p.age)return null; /* schon Schlagzeile dieses Jahr */
    S.headY=p.age;
    if(top.score>0)return srHeadline(top.n+' ist stolz auf '+srName(),
      'Ursache: Was du für die Stadt getan hast, kommt im Viertel an. Wirkung: '+top.n+
      ' steht hinter dir (Stolz '+top.x.stolz+', Wohlstand '+top.x.wohl+').','leute');
    return srHeadline('Sorgen in '+top.n+': Anwohner sprechen über '+srName(),
      'Ursache: Unsicherheit und schlechte Stimmung im Viertel. Wirkung: '+top.n+
      ' beobachtet dich kritisch (Sicherheit '+top.x.sicherheit+'). Zuhören hilft.','stadt');
  }catch(e){errLog(e,'gp4-year');return null}}
HOOK.on('year',()=>{try{gp4Year()}catch(e){errLog(e,'gp4-year-hook')}},72,'gp4-stadt');
HOOK.on('view:app',(h,id)=>{if(!['zeitung','news','stadt'].includes(id))return undefined;
  try{const c=gp4Card();return c?h+c:undefined}catch(e){errLog(e,'gp4-view');return undefined}},44,'gp4-stadt');
try{if(typeof window!=='undefined')window.__gp4={cause:gp4Cause,effect:gp4Effect,card:gp4Card,year:gp4Year,ensure:gp4Ensure}}catch(e){errLog(e)}
