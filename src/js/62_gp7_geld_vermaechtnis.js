/* ================= Großes Paket Scheibe 7: Geld/Vermächtnis sichtbar =======
   Geld wird sichtbar, ohne neues System: Jede Immobilie zeigt Bezirk und
   die Nachbarin/den Nachbarn von dort (vorhandene Stadt-Nachbarn, Treffen
   über den vorhandenen leb_nb-Knopf), die Bank zeigt kompakt, was dein
   Geld in der Stadt schon bewirkt (Objekte, Bezirke, Stiftung, fertige
   Projekte) — ausdrücklich KEIN Geld-Ziele-System, keine Zielbeträge,
   keine neuen Belohnungen. Projekt-Eröffnung wird ein Moment über die
   vorhandene Warteschlange, respektiert „max. 1 Szene/Jahr" der Kleinen
   Momente und läuft höchstens 1× pro Jahr. Zustand additiv in p.gp7. */
function gp7Ensure(){if(!p)return null;
  if(!p.gp7||typeof p.gp7!=='object')p.gp7={};
  const S=p.gp7;
  if(!S.seenOpen||typeof S.seenOpen!=='object')S.seenOpen={};
  if(S.openY==null)S.openY=-99;
  return S}
function gp7Neighbor(dist){try{const S=p.stadtL;
  if(S&&Array.isArray(S.nachbarn))return S.nachbarn.find(nb=>nb.dist===dist)||null}catch(e){}
  return null}
function gp7PropRows(){const L=p.props||[];if(!L.length)return '';
  return L.slice(0,4).map(pr=>{
    const nb=gp7Neighbor(pr.d);
    const distTxt=(typeof lsDistrictTxt==='function')?lsDistrictTxt(pr.d):'';
    return '<div class="row"><div class="t"><b>'+esc(propName(pr))+'</b>'+
      '<small>Bezirk '+esc(DIST[pr.d][0])+(distTxt?' · das Viertel ist '+esc(distTxt):'')+
      (nb?' · Nachbar/in dort: '+esc(nb.n)+' ('+esc(nb.rolle)+')':'')+'</small></div>'+
      (nb?btn('leb_nb','plaudern:'+nb.id,'Nachbar/in treffen','o',p.act<=0||!!p.prison):'')+'</div>'}).join('')}
function gp7Card(){if(!p||!p.alive||p.age<18)return '';
  const props=p.props||[],L=p.leg||{};
  const fertig=(typeof VM_PROJ!=='undefined')?VM_PROJ.filter(x=>L.proj&&L.proj[x.id]&&L.proj[x.id].state==='fertig'):[];
  if(!props.length&&!fertig.length&&!L.found)return '';
  const dists=[...new Set(props.map(pr=>DIST[pr.d][0]))];
  let h='';
  if(props.length)h+=row('🏠 Deine Immobilien',props.length+' Objekt(e) in '+dists.join(', ')+
    ' · Wert '+eur(typeof propsValue==='function'?propsValue():0)+
    ' · Miete '+eur(typeof rentIncome==='function'?rentIncome():0)+' im Jahr');
  h+=gp7PropRows();
  if(L.found)h+=row('🤲 Deine Stiftung','Bisher ausgeschüttet: '+eur(L.given||0)+
    ' — das Geld arbeitet sichtbar in der Stadt');
  if(fertig.length)h+=row('🏛️ Fertige Großprojekte',fertig.map(x=>x.ico+' '+esc(x.n)).join(' · '));
  h+='<p class="note">Sichtbar statt Zielsystem: Hier steht, was dein Geld schon bewirkt — '+
    'keine Zielbeträge, keine neuen Belohnungen.</p>';
  return card('💶 Geld & Vermächtnis — sichtbar in der Stadt',h)}
/* Projekt-Eröffnung als Moment (einmal pro Projekt, max. 1 Szene/Jahr). */
function gp7CheckOpen(){const S=gp7Ensure();if(!S||!p.alive||p.prison)return null;
  if(typeof VM_PROJ==='undefined'||!p.leg||!p.leg.proj)return null;
  const x=VM_PROJ.find(y=>{const st=p.leg.proj[y.id];
    return st&&st.state==='fertig'&&!S.seenOpen[y.id]});
  if(!x)return null;
  S.seenOpen[x.id]=p.age;
  if(S.openY===p.age||(p.mom&&p.mom.lastY===p.age)){
    log('Eröffnung: '+x.n+' — leise gefeiert, die Szene des Jahres war schon vergeben.');
    save();return{ok:true,scene:false,proj:x}}
  S.openY=p.age;
  if(!p.q.some(q=>q.id==='gp7_open'))p.q.push({id:'gp7_open',d:{id:x.id}});
  save();return{ok:true,scene:true,proj:x}}
QEV.gp7_open=d=>{const x=(typeof VM_PROJ!=='undefined')?VM_PROJ.find(y=>y.id===(d&&d.id)):null;
  if(!x)return null;
  return E('Eröffnung: '+x.n,
    'Band, Applaus, dein Name am Gebäude. '+x.n+' gehört jetzt zur Stadt — '+
    'und die Nachbarschaft feiert mit. Geld, das man sehen kann.',
    ()=>!p.prison,[
    ['Mit der Nachbarschaft feiern',()=>{add('gl',8);addRuf(3);
      try{if(typeof lsCityPulse==='function')
        lsCityPulse(0,{stolz:6,wohl:3},'Altstadt feiert die Eröffnung: '+x.n,{kind:'ehre'})}catch(e){}
      return 'Kuchen, Musik, Kinder auf dem Platz. Genau dafür war das Geld da.'}],
    ['Familie einladen und zeigen',()=>{add('gl',7);
      (p.kids||[]).forEach((k,i)=>{if(k.alive!==false){
        try{bzRemember('kid'+i,'Du hast uns dein Projekt gezeigt: '+x.n,2)}catch(e){}}});
      if(p.partner)try{bzRemember('partner','Die Eröffnung: '+x.n+' — wir waren dabei',2)}catch(e){}
      return 'Stolze Blicke, Fotos vor dem Schild. Das bleibt.'}],
    ['Bescheiden am Rand stehen',()=>{add('gl',5);addRuf(2);
      return 'Du schaust zu, wie die Stadt dein Projekt in Besitz nimmt. Schönster Lohn.'}]])};
HOOK.on('year',()=>{try{gp7CheckOpen()}catch(e){errLog(e,'gp7-year')}},74,'gp7-geld');
HOOK.on('view:app',(h,id)=>{if(!['wohnen','bank'].includes(id))return undefined;
  try{const c=gp7Card();return c?c+h:undefined}catch(e){errLog(e,'gp7-view');return undefined}},44,'gp7-geld');
try{if(typeof window!=='undefined')window.__gp7={card:gp7Card,checkOpen:gp7CheckOpen,ensure:gp7Ensure,neighbor:gp7Neighbor}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks (vorher Ende von 55_optimierung.js). */
}
