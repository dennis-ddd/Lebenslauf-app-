/* v7.31 Optimierung: Orte tief verlinken, Krimi/Shop je ein Weg. */
const OPT_PLACE={
 home:['wohnen','home','Zuhause öffnen'],schule:['bildung',null,'Bildung öffnen'],uni:['bildung',null,'Studium ansehen'],
 bschule:['bildung',null,'Ausbildung ansehen'],jobcenter:['jobs',null,'Jobs öffnen'],buero:['jobs',null,'Jobs öffnen'],
 klinik:['freizeit','gesund','Gesundheit öffnen'],fitness:['sport',null,'Sport öffnen'],park:['liebe',null,'Liebe öffnen'],
 club:['liebe',null,'Liebe öffnen'],bank:['bank',null,'Bank öffnen'],boerse:['boerse',null,'Börse öffnen'],
 mall:['shop',null,'Shop öffnen'],tierheim:['familie','tiere','Tiere öffnen'],autohaus:['garage',null,'Garage öffnen'],
 hafen:['garage',null,'Garage öffnen'],makler:['wohnen','immo','Immobilien öffnen'],reise:['freizeit','aktiv','Freizeit öffnen'],
 kiosk:['freizeit','aktiv','Freizeit öffnen'],villa:['strasse',null,'Straße öffnen'],netcafe:['strasse',null,'Straße öffnen'],
 polizei:['strasse',null,'Kriminalität öffnen'],casino:['casino',null,'Casino öffnen'],jva:['jva',null,'Gefängnis öffnen']};
function optPlaceState(id){
 try{
  if(id==='klinik'){const ill=Object.keys(p.ill||{});return ill.length?'Krank: '+ill.map(k=>(ILLS[k]||{}).n||k).join(', '):'Gesundheit '+p.st.ge+' %'}
  if(id==='bank')return 'Konto '+eur(p.money)+(p.money<0?' · im Minus':'');
  if(id==='jobcenter'||id==='buero')return p.job?'Job: '+p.job.t:'Gerade ohne Job';
  if(id==='schule'||id==='uni'||id==='bschule')return p.study?'Studium läuft':p.azubi?'Ausbildung läuft':(p.edu||'Bildungsweg offen');
  if(id==='home'){const H=HOMES[p.home];return H?H.n+' · '+(H.buy?'eigenes Zuhause':'Miete/Kostgeld '+eur(px$(H.c+(p.home==='eltern'?1200:0)))):'Zuhause'}
  if(id==='polizei'||id==='villa'||id==='netcafe')return 'Fahndung '+(p.wanted||0)+' von 5'+(p.crimes?' · '+p.crimes+' Straftat(en)':'');
  if(id==='fitness')return 'Form '+Math.round(p.sk.form)+' · Gesundheit '+p.st.ge+' %';
  if(id==='park'||id==='club')return p.partner?'Mit '+p.partner.name:'Single';
  if(id==='tierheim')return (p.pets||[]).length?(p.pets.length+' Haustier(e) zuhause'):'Noch kein Haustier';
  if(id==='autohaus'||id==='hafen')return (p.cars||[]).length?(p.cars.length+' Fahrzeug(e)'):'Noch kein Auto';
  if(id==='makler')return (p.props||[]).length?(p.props.length+' Immobilie(n)'):'Noch keine Immobilie';
  if(id==='boerse')return 'Depot '+(typeof stockVal==='function'?eur(stockVal()):'—');
  if(id==='mall')return 'Stil '+(typeof stil==='function'?stil()+' von 8':'—')+' · '+(p.items||[]).length+' Gerät(e)';
  if(id==='casino')return p.age>=18?'Ab 18 geöffnet':'Erst ab 18';
  if(id==='jva')return p.prison?'Noch '+p.prison+' Jahr(e) Haft':'Gerade frei';
 }catch(e){errLog(e,'opt-state')}
 return 'Tippe dich direkt zur passenden Funktion.'}
{const _optPlaceCard=placeCard;placeCard=function(id){
 const h=_optPlaceCard(id),t=OPT_PLACE[id];
 if(!t||!p||p.prison&&id!=='jva')return h;
 const deep='<div class="opt-place"><p class="opt-state">'+esc(optPlaceState(id))+'</p>'+
  '<button class="btn sm o" data-a="opt_place" data-g="'+id+'">'+esc(t[2])+' →</button></div>';
 const i=h.lastIndexOf('</section>');
 return i>0?h.slice(0,i)+deep+h.slice(i):h+deep}}
function optCrimeIn(){return !!(p.crime&&p.crime.in&&!p.crime.clean)}
{const _optViewApp=viewApp;viewApp=function(id){
 if(id==='wege'&&typeof karTab!=='undefined'&&karTab==='gang')karTab='sport';
 let h=_optViewApp.apply(this,arguments);
 if(!p)return h;
 if(id==='strasse'&&optCrimeIn()){
  const head=h.slice(0,h.indexOf('</div>')+6);
  return head+card('Kriminalität — ein Weg',
   '<p class="note">Du bist drin. Alle Taten, Leute, Gebiete und der Ausstieg stehen jetzt nur noch in der Unterwelt-App — keine doppelte Liste mehr.</p>'+
   row('Fahndung',(p.wanted||0)+' von 5')+row('Schwarzgeld',eur(p.dirty||0))+
   '<div class="btns">'+btn('goto','unterwelt','Unterwelt öffnen','o')+'</div>')+
   card('Polizei & Gericht',special('record'))}
 if(id==='wege'){
  h=h.replace(/<button data-a="kartab" data-g="gang"[^>]*>Untergrund<\/button>/g,
   '<button data-a="goto" data-g="'+(optCrimeIn()?'unterwelt':'strasse')+'" aria-pressed="false">Kriminalität</button>')}
 if(id==='freizeit'){
  h=h.replace(/<button data-a="ftab" data-g="shop"[^>]*>Shoppen<\/button>/,'');
  if(fTab==='shop')h=h.replace('</div>','</div>'+card('Shoppen ist jetzt im Shop','<p class="note">Geräte, Kleidung und Stil findest du an einem Ort.</p><div class="btns">'+btn('goto','shop','Shop öffnen','o')+'</div>'))}
 if(id==='shop'){
  let kleidung='';
  try{const old=fTab;fTab='shop';kleidung=viewFreizeit();fTab=old;
   kleidung=kleidung.replace(/<div class="seg full ft">[\s\S]*?<\/div>/,'')}catch(e){errLog(e,'opt-shop')}
  h+=card('Kleidung & Stil','<p class="note">Alles zum Kaufen an einem Ort: oben Geräte, hier Kleidung und Accessoires.</p>')+kleidung}
 return h}}
HOOK.on('act',(id,arg)=>{
 if(id!=='opt_place')return undefined;
 const t=OPT_PLACE[arg];if(!t)return 1;
 if(t[1]){if(t[0]==='freizeit')fTab=t[1];else if(t[0]==='wohnen')wTab=t[1];
  else if(t[0]==='familie')famTab=t[1]}
 act('goto',t[0]);return 1},20,'optimierung');
try{if(typeof window!=='undefined')window.__optimierung={placeState:optPlaceState,crimeIn:optCrimeIn}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von
   62_gp7_geld_vermaechtnis.js (Großes Paket, Scheiben 56–62). */
