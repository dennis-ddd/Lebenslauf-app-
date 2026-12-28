/* ================= Großprojekte: mehrere Bauprojekte + Lagepreise =================
   Dennis' Idee: mehrere Bauprojekte gleichzeitig, die über Jahre wachsen, in der
   Stadt sichtbar stehen und in der Zeitung stehen. Preise lageabhängig:
   Penthouse/Zentrum teuer, Randbezirk billig.
   Nur bestehende Systeme verbunden: Stadt (ownList/cityOpts), Zeitung (news),
   Klick (Follower), Leute/Familie, Vermächtnis (p.leg -> Kinder erben Projekte
   über die Dynastie, weil p.leg übertragen wird), Immobilien (DIST/PT).
   Additiv in p.leg.bau, alte Saves laden. Kein neues Geld-Ziele-System. */
const LAGE_TXT=['Zentrum · teuer','Premiumlage · sehr teuer','Normale Lage','Randbezirk · günstig','Hafen · mittel-teuer','Randbezirk · günstig'];
function lageFaktor(d){return DIST[d]?DIST[d][1]:1}
function lagePreis(base,d){return Math.round(px$(base)*lageFaktor(d)/1000)*1000}
/* Penthouse als eigene Immobilien-Art: nur Zentrum/Premium, entsprechend teuer. */
if(!PT.penthouse)PT.penthouse={n:'Penthouse',u:1,b:1200000,gl:8,sl:10,bld:['solar','fassade'],ic:'<path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6M9 11h2M13 11h2"/>'};
{const _listings=listings;listings=function(){const L=_listings();
  try{const r=rng(p.seed%100000+p.age*131+7);
    if(p.age>=18&&r()<.8){const d=r()<.5?0:1;const val=lagePreis(PT.penthouse.b,d);
      L.unshift({id:p.age+'-pent',t:'penthouse',d,val,cond:R0i(r,80,100),
        price:Math.round(val*(.7+.3*.9)/1000)*1000,occ:0})}
    L.forEach(x=>x.lage=LAGE_TXT[x.d]);
  }catch(e){errLog(e,'lage-listings')}
  return L.filter(x=>!(p.boughtL||[]).includes(x.id))}}
const BAU_TYP=[
 {id:'mfh_bau',n:'Mehrfamilienhaus bauen',ico:'🏢',base:1800000,d:'Wohnungen für Familien der Stadt. Miete kommt jedes Jahr.'},
 {id:'wohnturm',n:'Wohnturm bauen',ico:'🏙️',base:3500000,d:'Hoch hinaus: viele Wohnungen, dein Name am Eingang.'},
 {id:'hotel',n:'Hotel bauen',ico:'🏨',base:5000000,d:'Gäste, Hochzeiten, Stadtfest-Wochenenden. Die Zeitung liebt es.'},
 {id:'buero_bau',n:'Bürohaus bauen',ico:'🏦',base:4000000,d:'Firmen mieten sich ein, der Bezirk wird lebendiger.'},
 {id:'einkauf',n:'Einkaufshaus bauen',ico:'🛍️',base:6000000,d:'Läden, Café, Kino-Ecke. Samstags ist hier die Stadt.'}];
const BAU_STUFEN=['Bauplatz & Grundstein','Rohbau steht','Ausbau & Fassade','Eröffnung'];
function bauEnsure(){const L=vmEnsure();if(!L)return null;
  if(!Array.isArray(L.bau))L.bau=[];return L}
function bauTyp(id){return BAU_TYP.find(x=>x.id===id)}
function bauKosten(typ,d){return lagePreis(typ.base,d)}
function bauRate(pr){return Math.round(pr.total/BAU_STUFEN.length)}
function bauEinkommen(pr){return Math.round(pr.total*.045*(1+.3*(pr.ausbau||0)))}
function bauUnterhalt(pr){return Math.round(pr.total*.01*(1+.2*(pr.ausbau||0)))}
function bauName(pr){const t=bauTyp(pr.typ);return (t?t.n.replace(' bauen',''):pr.typ)+' '+DIST[pr.d][0]}
function bauStart(typId,d){const L=bauEnsure(),t=bauTyp(typId);if(!L||!t)return null;
  const total=bauKosten(t,d),rate=Math.round(total/BAU_STUFEN.length);
  if(p.money<rate){toast('Erste Baurate: '+eur(rate)+' nötig.');return null}
  p.money-=rate;L.spent=(L.spent||0)+rate;
  const pr={id:'bau'+Date.now()+'-'+Math.floor(Math.random()*1e6),typ:typId,d,total,
    stufe:1,ausbau:0,paid:rate,startAge:p.age,fertig:false};
  L.bau.push(pr);
  news('Baubeginn in '+DIST[d][0]+': '+bauName(pr),'lokal',
    p.first+' '+p.last+' baut. '+BAU_STUFEN[0]+' ist gelegt, Gesamtinvestition '+eur(total)+
    ' ('+LAGE_TXT[d]+'). Kräne über der Stadt — Platz war genug da.');
  log('🏗️ Baubeginn: '+bauName(pr)+' ('+LAGE_TXT[d]+'). Rate '+eur(rate)+' gezahlt, Stufe 1 von '+BAU_STUFEN.length+': '+BAU_STUFEN[0]+'.');
  addRuf(2);return pr}
function bauYear(){if(!p||!p.alive)return;const L=bauEnsure();if(!L||!L.bau.length)return;
  L.bau.forEach(pr=>{const t=bauTyp(pr.typ);if(!t)return;
    if(!pr.fertig){const rate=bauRate(pr);
      if(p.money<rate){log('Baustelle '+bauName(pr)+': Rate '+eur(rate)+' nicht gedeckt — Bau ruht ein Jahr.');
        news('Baustelle ruht: '+bauName(pr),'lokal','Das Geld für die nächste Rate fehlt. Die Nachbarn fragen sich, wie es weitergeht.');return}
      p.money-=rate;L.spent=(L.spent||0)+rate;pr.paid+=rate;pr.stufe++;
      if(pr.stufe>=BAU_STUFEN.length){pr.fertig=true;pr.doneAge=p.age;
        news('Eröffnung: '+bauName(pr),'gross',p.first+' '+p.last+' hat es gebaut: '+bauName(pr)+
          ' ist eröffnet. Investiert: '+eur(pr.total)+'. Die Stadt feiert, die Zeitung titelt groß.');
        log('🎉 Eröffnung: '+bauName(pr)+' ist fertig und steht jetzt in der Stadt.');
        mile(bauName(pr)+' eröffnet','star');addRuf(6);add('gl',6);
        if(p.sm)p.sm.fol=Math.round((p.sm.fol||0)*1.04)+3000;
        (p.kids||[]).forEach(k=>{if(k.alive!==false)k.rel=clamp((k.rel||50)+3,0,100)});
        try{const s=cityS();s.dw[pr.d]=clamp((s.dw[pr.d]||0)+.08,-1,1)}catch(e){errLog(e)}}
      else{news('Baufortschritt: '+bauName(pr),'lokal',BAU_STUFEN[pr.stufe-1]+
          ' — Stufe '+pr.stufe+' von '+BAU_STUFEN.length+'. Das Gebäude wächst sichtbar über '+DIST[pr.d][0]+'.');
        log('🏗️ '+bauName(pr)+': '+BAU_STUFEN[pr.stufe-1]+' (Stufe '+pr.stufe+'/'+BAU_STUFEN.length+'), Rate '+eur(rate)+' gezahlt.')}
      return}
    const inc=bauEinkommen(pr),up=bauUnterhalt(pr);p.money+=inc-up;
    if(ch(.3))news(bauName(pr)+' läuft','lokal','Ein Jahr nach der Eröffnung: '+bauName(pr)+
      ' bringt '+eur(inc)+' im Jahr und gehört längst zum Stadtbild von '+DIST[pr.d][0]+'.');
    log(bauName(pr)+': +'+eur(inc)+' Einnahmen, −'+eur(up)+' Unterhalt.')})}
HOOK.on('year',()=>{try{bauYear()}catch(e){errLog(e,'bauprojekte')}},66,'bauprojekte');
HOOK.on('act',(id,arg)=>{
  if(id==='bau_start'){const [typ,d]=String(arg).split(':');bauStart(typ,+d);render();return 1}
  if(id==='bau_ausbau'){const L=bauEnsure();const pr=L&&L.bau.find(x=>x.id===arg);
    if(!pr||!pr.fertig||(pr.ausbau||0)>=3)return 1;
    const c=Math.round(pr.total*.4);if(p.money<c){toast('Ausbau kostet '+eur(c)+'.');return 1}
    p.money-=c;L.spent=(L.spent||0)+c;pr.ausbau=(pr.ausbau||0)+1;pr.total+=c;
    news('Ausbau: '+bauName(pr)+' wächst weiter','lokal',p.first+' '+p.last+
      ' investiert weitere '+eur(c)+'. '+bauName(pr)+' wird größer — Stufe Ausbau '+pr.ausbau+'.');
    log('🏗️ Ausbau '+pr.ausbau+': '+bauName(pr)+' wächst. Einnahmen steigen.');
    addRuf(3);render();return 1}
  return undefined},41,'bauprojekte');
/* Stadt: jedes Bauprojekt sichtbar, Baustelle oder fertig */
{const _ol=ownList;ownList=function(){const L=_ol();try{const G=p&&p.leg;
  if(G&&Array.isArray(G.bau))G.bau.forEach(pr=>{const t=bauTyp(pr.typ);
    L.push({id:pr.id,n:pr.fertig?(t?t.ico+' ':'')+bauName(pr):'🏗️ Baustelle: '+bauName(pr)+' ('+BAU_STUFEN[Math.min(pr.stufe,BAU_STUFEN.length)-1]+')',
      app:'wohnen',kind:'legacy',dist:pr.d})});
  }catch(e){errLog(e)}return L}}
{const _co=cityOpts;cityOpts=function(){const o=_co();try{const G=p&&p.leg;
  if(G&&Array.isArray(G.bau))o.key+='|bau:'+G.bau.map(x=>x.typ+x.d+x.stufe+(x.fertig?'F':'')).join(',');
  }catch(e){errLog(e)}return o}}
/* Immobilien-Ansicht: Lagepreise erklären + Bauprojekte darunter */
function bauCard(){if(p.age<18)return '';const L=bauEnsure();if(!L)return '';
  let h='<h3 class="sec">🏗️ Großprojekte bauen</h3><section class="card">'+
    '<p class="note" style="margin:0 0 8px">Mehrere Bauprojekte gleichzeitig möglich. Jedes wächst über '+
    BAU_STUFEN.length+' Stufen ('+BAU_STUFEN.join(' → ')+'), steht sichtbar in der Stadt und die Zeitung berichtet bei jedem Schritt. '+
    'Preise nach Lage: Randbezirk günstig, Zentrum/Penthouse teuer.</p>'+
    '<div class="tags">'+DIST.map((D,i)=>'<span class="tag"><i class="distdot" style="background:'+DISTC[i]+'"></i>'+
      D[0]+' · '+LAGE_TXT[i]+' · ×'+String(D[1]).replace('.',',')+'</span>').join('')+'</div></section>';
  if(L.bau.length)h+=L.bau.map(pr=>{const t=bauTyp(pr.typ);
    return '<section class="card"><b>'+(t?t.ico+' ':'')+esc(bauName(pr))+'</b>'+
      '<p class="note" style="margin:2px 0 6px">'+LAGE_TXT[pr.d]+' · investiert '+eur(pr.paid)+' von '+eur(pr.total)+
      (pr.fertig?' · eröffnet mit '+pr.doneAge+' · Einnahmen '+eur(bauEinkommen(pr))+'/Jahr, Unterhalt '+eur(bauUnterhalt(pr))+'/Jahr'
        :' · Stufe '+pr.stufe+'/'+BAU_STUFEN.length+': '+BAU_STUFEN[pr.stufe-1]+' · nächste Rate '+eur(bauRate(pr)))+'</p>'+
      '<div class="vmbar"><i style="width:'+Math.round(pr.paid/pr.total*100)+'%"></i></div>'+
      (pr.fertig&&(pr.ausbau||0)<3?'<div class="btns" style="margin-top:8px">'+
        btn('bau_ausbau',pr.id,'Ausbauen Stufe '+((pr.ausbau||0)+1)+' ('+eur(Math.round(pr.total*.4))+')','o',p.money<pr.total*.4||!!p.prison)+'</div>':'')+
      '</section>'}).join('');
  h+=BAU_TYP.map(t=>'<section class="card"><b>'+t.ico+' '+t.n+'</b><p class="note" style="margin:2px 0 8px">'+t.d+'</p>'+
    '<div class="btns">'+DIST.map((D,i)=>{const total=bauKosten(t,i),rate=Math.round(total/BAU_STUFEN.length);
      return btn('bau_start',t.id+':'+i,D[0]+' · '+eur(total)+' ('+eur(rate)+'/Stufe)','g',p.money<rate||!!p.prison)}).join('')+
    '</div></section>').join('');
  return h}
{const _vi=viewImmo;viewImmo=function(){const h=_vi();
  try{return propSel!=null?h:h+bauCard()}catch(e){errLog(e,'bau-view');return h}}}
try{if(typeof window!=='undefined')window.__bau={ensure:bauEnsure,start:bauStart,year:bauYear,
  kosten:bauKosten,lage:LAGE_TXT,typen:BAU_TYP,stufen:BAU_STUFEN,einkommen:bauEinkommen}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer: jetzt Ende von 64_punkte_6_5_4.js. */
