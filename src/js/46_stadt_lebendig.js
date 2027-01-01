/* ================= Stadt noch lebendiger =================
   Baustellen wachsen über Jahre (Planung → Rohbau → Ausbau → Eröffnung,
   sichtbar als Kran/Pin in der 3D-Stadt und in der Zeitung), die sechs
   Viertel bekommen Charakter, Stimmung, Preisnote und Orte — und über
   fertige Großprojekte werden neue Viertel erschlossen (Gartenstadt,
   Seeterrassen, Kreativhof), ohne die Immobilien-Bezirke (DIST) oder den
   Stadt-Seed anzufassen. Nachbarn mit Namen wohnen in den Vierteln, man
   trifft sie in der Stadt, hilft sich und sie erinnern sich (Beziehungen
   mit Gedächtnis). Jahreszeiten-Feste/Märkte bekommen Stände und Aktionen,
   Familie und Enkel kommen mit. Bürgermeister-Entscheidungen (Karrieren)
   stoßen Baustellen an. Zustand additiv in p.stadtL, alte Saves laden. */
const LEB_DIST=[
 {char:'Enge Gassen, Marktplatz, Rathaus und die ältesten Häuser der Stadt.',stimmung:'geschäftig und stolz',preis:'teuer, aber wertstabil',orte:['Marktplatz','Rathaus','Stadtbibliothek']},
 {char:'Villen, Uferweg und Cafés mit Blick aufs Wasser.',stimmung:'ruhig und ein bisschen schick',preis:'die teuerste Lage der Stadt',orte:['Uferpromenade','Bootssteg','Strandcafé']},
 {char:'Junge Familien, Spielplätze und Häuser, die noch nach Neubau riechen.',stimmung:'aufgeweckt und kinderreich',preis:'fair, mit Luft nach oben',orte:['Familienzentrum','Spielplatz','Kita']},
 {char:'Bunte Häuser, kleine Läden und der beste Döner der Stadt.',stimmung:'lebendig und herzlich',preis:'günstig und ehrlich',orte:['Wochenmarkt','Jugendzentrum','Kiezcafé']},
 {char:'Kräne, Lagerhallen, Möwen — und immer mehr Ateliers in alten Speichern.',stimmung:'rau, kreativ, im Wandel',preis:'schwankend, Chancen für Mutige',orte:['Hafenbecken','Speicherstadt','Fischmarkt']},
 {char:'Gärten, ruhige Straßen und Nachbarn, die sich beim Namen kennen.',stimmung:'beschaulich und grün',preis:'solide und familienfreundlich',orte:['Kleingärten','Sportplatz','Dorfladen']},
 {char:'Neues Südufer hinterm Fluss: junge Häuser, Uferwiesen und viel Platz zum Wachsen.',stimmung:'ruhig, günstig und im Kommen',preis:'günstigste Lage, Wert steigt',orte:['Uferwiese','Fähranleger','Neubaugasse']}];
const LEB_NEU=[
 {id:'gartenstadt',n:'Gartenstadt',dist:5,proj:'wohnblock',char:'Neues Viertel am Stadtrand: Holzhäuser, Gemeinschaftsgärten und ein Dorfplatz mit Linde.',orte:['Dorfplatz','Gemeinschaftsgarten','Hofladen']},
 {id:'seeterrassen',n:'Seeterrassen',dist:1,proj:'uferweg',char:'Neues Viertel am Wasser: Terrassenhäuser, Holzstege und ein kleiner Badestrand.',orte:['Badestrand','Holzsteg','Seecafé']},
 {id:'kreativhof',n:'Kreativhof',dist:4,proj:'markthalle',char:'Neues Viertel im Hafen: Ateliers, Werkstätten und ein Hof, in dem immer etwas los ist.',orte:['Atelierhof','Werkstätten','Hofbühne']}];
const LEB_PROJ=[
 {id:'kita',n:'Neue Kita',ico:'🧸',dauer:2,dists:[2,5,3],nutzen:'Mehr Betreuungsplätze für junge Familien.'},
 {id:'schule_neu',n:'Schulneubau',ico:'🏫',dauer:3,dists:[2,3,5],nutzen:'Helle Klassenräume und eine neue Turnhalle.'},
 {id:'bibliothek',n:'Stadtbibliothek',ico:'📚',dauer:3,dists:[0,3],nutzen:'Lesesäle, Café und Platz zum Lernen.'},
 {id:'markthalle',n:'Markthalle',ico:'🏪',dauer:3,dists:[4,0,3],nutzen:'Stände, Imbisse und ein Dach für den Wochenmarkt.'},
 {id:'freibad',n:'Freibad',ico:'🏊',dauer:3,dists:[1,5,2],nutzen:'Becken, Rutsche und Liegewiese für den Sommer.'},
 {id:'uferweg',n:'Uferpromenade',ico:'🌅',dauer:2,dists:[1,4],nutzen:'Spazieren, Sitzen, Sonnenuntergang schauen.'},
 {id:'radweg',n:'Radweg quer durch die Stadt',ico:'🚲',dauer:2,dists:[0,3,2],nutzen:'Sicher mit dem Rad von Viertel zu Viertel.'},
 {id:'jugendzentrum',n:'Jugendzentrum',ico:'🎸',dauer:2,dists:[3,2,4],nutzen:'Proberäume, Tischkicker und ein Platz für Jugendliche.'},
 {id:'wohnblock',n:'Wohnquartier',ico:'🏘️',dauer:4,dists:[5,2,3],nutzen:'Neue Wohnungen, wo vorher nur Wiese war.'},
 {id:'spielpark',n:'Großer Spielpark',ico:'🛝',dauer:2,dists:[5,2,0],nutzen:'Klettertürme, Wasserspiel und Schattenbäume.'},
 {id:'bruecke',n:'Neue Brücke',ico:'🌉',dauer:4,dists:[4,1,0],nutzen:'Kurze Wege statt langer Umleitungen.'},
 {id:'gesundheit',n:'Gesundheitszentrum',ico:'🩺',dauer:3,dists:[0,3,5],nutzen:'Ärzte, Therapie und kurze Wege für alle.'}];
const LEB_PHASE=['Planung','Rohbau','Ausbau','fast fertig'];
const LEB_TRAITS=['hilfsbereit','witzig','ruhig','neugierig','handwerklich','gesellig'];
const LEB_ROLLEN=['Bäcker/in','Lehrerin','Gärtner','Krankenpflegerin','Schreiner','Busfahrerin','Imker','Bibliothekarin','Elektriker','Hebamme','Fischer','Floristin'];
function lebHash(salt){const h=Math.abs(Math.sin((p.seed||7)*12.9898+p.age*78.233+(salt||0)*37.719)*43758.5453);
  return h-Math.floor(h)}
function lebChance(salt,prob){return lebHash(salt)<prob}
function lebHeadline(t,x,kind){try{if(typeof srHeadline==='function'){srHeadline(t,x||'',kind||'stadt');return}}catch(e){errLog(e,'leb-news')}
  try{news(t,'lokal',x||'')}catch(e){errLog(e,'leb-news')}}
function lebProjDef(id){return LEB_PROJ.find(x=>x.id===id)||null}
function lebCellFor(dist,salt){try{const L=layout(p.seed,{hz:typeof HZ!=='undefined'?(HZ[p.home]||'R'):'R'});
    let C=L.cells.map((c,i)=>[c,i]).filter(([c])=>!c.place&&c.dist===dist);
    if(!C.length)C=L.cells.map((c,i)=>[c,i]).filter(([c])=>!c.place&&(c.zone==='C'||c.zone==='B'||c.zone==='R'));
    if(!C.length)return null;
    return C[Math.floor(lebHash(salt||7)*C.length)][1]}catch(e){errLog(e,'leb-cell');return null}}
function lebMakeNachbarn(){const L=[];
  for(let d=0;d<DIST.length;d++){const h=Math.floor(lebHash(900+d*131)*1000000);
    const g=h%2?'w':'m',list=g==='w'?FN:MN;
    const first=list[h%list.length];
    const last=(typeof LN!=='undefined'?LN[Math.floor(h/7)%LN.length]:'Sommer');
    L.push({id:'nb'+d,n:first+' '+last,g,dist:d,
      b:-(8+Math.floor(lebHash(950+d*17)*55)), /* Alter relativ zu dir: p.age-b */
      rel:38+Math.floor(lebHash(970+d*19)*25),met:0,lastY:-9,helpY:-9,
      trait:LEB_TRAITS[h%LEB_TRAITS.length],rolle:LEB_ROLLEN[Math.floor(h/13)%LEB_ROLLEN.length],
      mem:[]})}
  return L}
function lebEnsure(){if(!p)return null;
  if(!p.stadtL||typeof p.stadtL!=='object')p.stadtL={};
  const S=p.stadtL;
  if(!Array.isArray(S.proj))S.proj=[];
  if(!Array.isArray(S.done))S.done=[];
  if(!Array.isArray(S.nachbarn)||!S.nachbarn.length)S.nachbarn=lebMakeNachbarn();
  if(!S.neu||typeof S.neu!=='object')S.neu={};
  if(!S.festLog||typeof S.festLog!=='object')S.festLog={};
  if(S.lastY==null)S.lastY=-1;
  if(S.seq==null)S.seq=0;
  /* In-place normalisieren: Objekt-Referenzen (Nachbarn/Baustellen) bleiben gültig */
  S.proj=S.proj.filter(x=>x&&lebProjDef(x.type)&&DIST[x.dist]);
  S.proj.forEach(x=>{x.id=String(x.id||('bau'+(++S.seq)));x.start=+x.start||p.age;
    x.dauer=Math.max(2,+x.dauer||lebProjDef(x.type).dauer);
    x.prog=clamp(Math.round(+x.prog||0),0,100);
    x.cell=x.cell==null?lebCellFor(x.dist,400+x.dist*13+x.start):+x.cell;
    x.mayor=!!x.mayor;x.laerm=!!x.laerm});
  S.done=S.done.filter(x=>x&&lebProjDef(x.type)&&DIST[x.dist]).slice(-14);
  S.nachbarn=S.nachbarn.filter(x=>x&&x.id&&x.n);
  S.nachbarn.forEach(x=>{x.id=String(x.id);x.n=String(x.n);x.g=x.g==='m'?'m':'w';
    x.dist=DIST[x.dist]?x.dist:0;x.b=+x.b||-30;
    x.rel=clamp(Math.round(x.rel==null?50:x.rel),0,100);x.met=+x.met||0;
    x.lastY=x.lastY==null?-9:x.lastY;x.helpY=x.helpY==null?-9:x.helpY;
    x.trait=LEB_TRAITS.includes(x.trait)?x.trait:'hilfsbereit';
    x.rolle=String(x.rolle||'Nachbar/in');
    x.mem=Array.isArray(x.mem)?x.mem.slice(-5):[]});
  /* Alt-Save mit 6 Nachbarn: fehlendes Viertel (Hinterm Fluss) ergänzen */
  DIST.forEach((d,i)=>{if(!S.nachbarn.some(x=>x.dist===i))S.nachbarn.push(lebMakeNachbarn()[i])});
  /* Kran in der 3D-Stadt zeigt die erste laufende Baustelle */
  try{const s=cityS(),first=S.proj[0];
    if(first&&first.cell!=null&&s.bau==null){s.bau=first.cell;s.bauY=p.age}
    if(!first&&s.bau!=null&&S.done.length)s.bau=null}catch(e){errLog(e,'leb-kran')}
  return S}
const lebNbAge=nb=>Math.max(1,p.age-(nb.b||0));
const lebNbById=id=>{const S=p&&p.stadtL;return S&&Array.isArray(S.nachbarn)?S.nachbarn.find(x=>x.id===id)||null:null};
function lebMem(nb,t,v,q){if(!nb)return;
  nb.mem=nb.mem||[];if(!nb.mem.some(m=>m.t===t&&m.a===p.age)){
    nb.mem.push({a:p.age,t,v:v||1});if(nb.mem.length>5)nb.mem.splice(0,nb.mem.length-5)}
  try{if(typeof bzRemember==='function')bzRemember('nb:'+nb.id,t,v||1,q)}catch(e){errLog(e,'leb-mem')}}
/* Nachbarn in den Beziehungen sichtbar machen (mit Gedächtnis) */
{const _bp=bzPeople;bzPeople=function(){const L=_bp();try{const S=p&&p.stadtL;
  if(S&&Array.isArray(S.nachbarn))S.nachbarn.filter(nb=>nb.met>0).forEach(nb=>{
    if(!L.some(x=>x.id==='nb:'+nb.id))
      L.push({id:'nb:'+nb.id,n:nb.n,role:'Nachbar/in aus '+DIST[nb.dist][0]+' · '+nb.rolle,base:nb.rel,ico:'🏡'})});
}catch(e){errLog(e,'leb-bz')}return L}}
/* ---------- Baustellen: starten, wachsen, fertig werden ---------- */
function lebStartProj(type,dist,opts){const S=lebEnsure();if(!S)return null;
  opts=opts||{};const def=lebProjDef(type);if(!def)return null;
  if(S.proj.some(x=>x.type===type))return null;
  if(dist==null||!DIST[dist])dist=def.dists[Math.floor(lebHash(300+S.seq*7)*def.dists.length)];
  const pr={id:'bau'+(++S.seq),type,dist,start:p.age,dauer:def.dauer,prog:opts.prog||8,
    cell:lebCellFor(dist,400+S.seq*13),mayor:!!opts.mayor,laerm:false};
  S.proj.push(pr);
  try{const s=cityS();if(s.bau==null&&pr.cell!=null){s.bau=pr.cell;s.bauY=p.age}}catch(e){errLog(e)}
  if(p.age>=6&&!opts.quiet)lebHeadline('Baustelle in '+DIST[dist][0]+': '+def.n+' kommt',
    'Kräne, Bauzäune und Umleitungen im Viertel '+DIST[dist][0]+': Hier entsteht '+def.n+'. Fertig in etwa '+def.dauer+' Jahren. '+def.nutzen,'stadt');
  log('Baustelle: '+def.n+' in '+DIST[dist][0]+' hat begonnen.');
  return pr}
function lebFinishProj(pr){const S=lebEnsure(),def=lebProjDef(pr.type),s=cityS();
  S.proj=S.proj.filter(x=>x.id!==pr.id);
  const done={type:pr.type,dist:pr.dist,a:p.age,mayor:!!pr.mayor};
  S.done.push(done);if(S.done.length>14)S.done.splice(0,S.done.length-14);
  /* Aufwertung: Viertel beliebter, Stimmung steigt, Stadt wächst */
  s.dw[pr.dist]=clamp((s.dw[pr.dist]||0)+.22,-1,1);
  s.dev=(s.dev||0)+1;
  try{const R=srEnsure();if(R)R.mood[pr.dist]=clamp((R.mood[pr.dist]||0)+14,-100,100)}catch(e){errLog(e)}
  try{if(s.bau===pr.cell)s.bau=S.proj[0]?S.proj[0].cell:null}catch(e){errLog(e)}
  if(p.age>=4)lebHeadline(def.n+' in '+DIST[pr.dist][0]+' eröffnet',
    'Nach '+pr.dauer+' Jahren Bauzeit ist es so weit: '+def.nutzen+' Die Nachbarschaft feiert die Eröffnung.','stadt');
  log(def.n+' in '+DIST[pr.dist][0]+' ist fertig und eröffnet.');
  add('gl',2);
  /* Neues Viertel erschließen? */
  LEB_NEU.forEach(nv=>{if(!S.neu[nv.id]&&nv.proj===pr.type&&nv.dist===pr.dist){
    S.neu[nv.id]=p.age;
    s.dw[nv.dist]=clamp((s.dw[nv.dist]||0)+.18,-1,1);
    lebHeadline('Neues Viertel: '+nv.n+' entsteht',
      nv.char+' Die ersten Bewohner/innen ziehen ein — '+DIST[nv.dist][0]+' wächst.','stadt');
    log('Neues Viertel erschlossen: '+nv.n+'.')}});
  return done}
function lebProjPhase(pr){return pr.prog>=85?LEB_PHASE[3]:pr.prog>=55?LEB_PHASE[2]:pr.prog>=25?LEB_PHASE[1]:LEB_PHASE[0]}
function lebYear(){if(!p||!p.alive)return;const S=lebEnsure();if(!S||S.lastY===p.age)return;S.lastY=p.age;
  const s=cityS();
  /* Laufende Baustellen wachsen */
  S.proj.slice().forEach(pr=>{
    const step=Math.round(100/pr.dauer)+Math.round(lebHash(500+pr.start*3+pr.dist)*8)-4;
    pr.prog=clamp(pr.prog+Math.max(12,step),0,100);
    /* Lärm und Verkehr zwischendurch: Viertel murrt, dann freut es sich */
    if(pr.prog>=35&&pr.prog<85&&!pr.laerm&&lebChance(510+pr.dist,.55)){pr.laerm=true;
      s.dw[pr.dist]=clamp((s.dw[pr.dist]||0)-.06,-1,1);
      if(p.age>=10)news('Lärm an der Baustelle in '+DIST[pr.dist][0],'lokal',
        'Presslufthammer ab sieben Uhr morgens, Umleitung durch die Seitenstraßen. Anwohner murren — freuen sich aber aufs Ergebnis: '+lebProjDef(pr.type).n+'.')}
    if(pr.prog>=100||p.age-pr.start>=pr.dauer)lebFinishProj(pr)});
  /* Neue Baustelle starten (höchstens zwei gleichzeitig) */
  if(p.age>=3&&S.proj.length<2&&lebChance(520,.62)){
    const doneTypes=S.done.map(x=>x.type);
    const cand=LEB_PROJ.filter(d=>!S.proj.some(x=>x.type===d.id));
    /* Neues Viertel gezielt ermöglichen, wenn es noch fehlt */
    const ziel=LEB_NEU.find(nv=>!S.neu[nv.id]&&cand.some(d=>d.id===nv.proj)&&lebChance(530+nv.dist,.5));
    if(ziel)lebStartProj(ziel.proj,ziel.dist);
    else if(cand.length){
      const fresh=cand.filter(d=>!doneTypes.includes(d.id));
      const pool=fresh.length?fresh:cand;
      lebStartProj(pool[Math.floor(lebHash(540)*pool.length)].id)}}
  /* Fest des Jahres in der Zeitung ankündigen */
  try{if(p.fest&&p.fest.a===p.age&&!p.fest.done&&S.festLog['news'+p.age]!==1){
    S.festLog['news'+p.age]=1;
    if(p.age>=4)lebHeadline(p.fest.titel+' in '+cityName(p.seed),
      'Stände, Musik und Lichter: Der '+p.fest.titel+' läuft dieses Jahr in '+p.fest.ort+'. Die ganze Stadt ist eingeladen.','leute')}}catch(e){errLog(e,'leb-festnews')}
}
HOOK.on('year',()=>{try{lebYear()}catch(e){errLog(e,'leb-year')}},70,'stadt-lebendig');
HOOK.on('prerender',()=>{try{if(p)lebEnsure()}catch(e){errLog(e,'leb-ensure')}},70,'stadt-lebendig');
/* Bürgermeister-Entscheidungen (Karrieren) stoßen Baustellen an:
   Spielplatz → Spielpark-Baustelle, Straßen & Brücken → Brücken-Baustelle,
   Stadtfest → Fest läuft dieses Jahr. Mechanik dort bleibt unverändert. */
{const _md=nkPoMayorDecision;nkPoMayorDecision=function(typ){const r=_md(typ);
  try{if(r&&r.ok){if(typ==='spielplatz')lebStartProj('spielpark',null,{mayor:true});
    else if(typ==='strassen')lebStartProj('bruecke',null,{mayor:true});
    else if(typ==='fest'&&typeof festYear==='function')festYear(true)}}catch(e){errLog(e,'leb-mayor')}
  return r}}
/* ---------- Nachbarn treffen ---------- */
function lebMeet(id,mode){const S=lebEnsure(),nb=lebNbById(id);
  if(!nb)return{ok:false,txt:'Diese Person gibt es nicht (mehr).'};
  if(p.prison)return{ok:false,txt:'Im Gefängnis triffst du keine Nachbarn.'};
  if(p.age<3)return{ok:false,txt:'Dafür bist du noch zu klein.'};
  mode=mode||'plaudern';
  if(nb.lastY===p.age&&mode==='plaudern')return{ok:false,txt:'Ihr habt euch dieses Jahr schon ausführlich unterhalten.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  const first=nb.met===0,dist=DIST[nb.dist][0],age=lebNbAge(nb);
  nb.met++;nb.lastY=p.age;
  let txt='',titel='🏡 '+nb.n;
  if(mode==='helfen'){
    if(nb.helpY===p.age){refundAct&&refundAct();return{ok:false,txt:'Ihr habt euch dieses Jahr schon geholfen.'}}
    nb.helpY=p.age;
    if(p.age<13){nb.rel=clamp(nb.rel+7,0,100);add('gl',5);
      txt='Du hilfst '+nb.n+' beim Tragen und gießt die Blumen am Zaun. „Du bist ein Schatz“, sagt '+(nb.g==='w'?'sie':'er')+' und steckt dir einen Apfel zu.';
      lebMem(nb,'Du hast als Kind beim Tragen geholfen',2,'„Du bist ein Schatz.“')}
    else if(age>=68&&p.age<60){nb.rel=clamp(nb.rel+9,0,100);add('gl',6);addRuf(2);
      txt='Einkäufe hochtragen, Glühbirne wechseln, kurz zuhören: Du hilfst '+nb.n+' ('+age+') im Alltag. Am Ende gibt es Kuchen und Geschichten von früher.';
      lebMem(nb,'Du hast im Alltag geholfen, als es schwer wurde',3,'„Auf dich ist Verlass.“')}
    else if(p.age>=60&&age<55){nb.rel=clamp(nb.rel+8,0,100);add('gl',6);
      txt=nb.n+' hilft dir: schwere Taschen, ein Blick aufs Handy, ein Stuhl im Garten. Hilfe geht in beide Richtungen — heute warst du dran mit Annehmen.';
      lebMem(nb,'Hat dir geholfen, als du es brauchtest',2,'„Dafür sind Nachbarn da.“')}
    else{nb.rel=clamp(nb.rel+8,0,100);add('gl',5);
      txt='Zaun reparieren, Werkzeug leihen, kurz anpacken: Du hilfst '+nb.n+' in '+dist+'. Danach gibt es Kaffee auf der Treppe.';
      lebMem(nb,'Ihr habt euch gegenseitig geholfen',2,'„Dafür sind Nachbarn da.“')}}
  else if(mode==='einladen'){
    const c=p.age<13?0:px$(18);
    if(c&&p.money<c){refundAct&&refundAct();return{ok:false,txt:'Für Kaffee und Kuchen brauchst du '+eur(c)+'.'}}
    if(c)p.money-=c;
    nb.rel=clamp(nb.rel+8,0,100);add('gl',6);
    txt=p.age<13?'Ihr esst Eis auf der Bank in '+dist+' und '+nb.n+' erzählt, wie die Straße früher aussah.'
      :'Kaffee und Kuchen mit '+nb.n+' in '+dist+'. Ihr redet über die Baustellen, die neuen Leute im Viertel und das nächste Fest.';
    lebMem(nb,'Kaffee und Kuchen bei dir',2,'„Schön war es.“')}
  else{ /* plaudern */
    nb.rel=clamp(nb.rel+(first?5:6),0,100);add('gl',first?4:5);
    const bau=S.proj.find(x=>x.dist===nb.dist);
    txt=first?'Du lernst '+nb.n+' kennen ('+age+', '+nb.rolle+') aus '+dist+'. '+(nb.g==='w'?'Sie':'Er')+' ist '+nb.trait+' und kennt hier jede Ecke. „Man sieht sich!“, sagt '+(nb.g==='w'?'sie':'er')+' zum Abschied.'
      :'Du triffst '+nb.n+' in '+dist+'. '+(bau?'Ihr schaut euch die Baustelle an: '+lebProjDef(bau.type).n+', '+lebProjPhase(bau)+' ('+bau.prog+' %). „Wird gut, wenn es fertig ist“, sagt '+nb.n.split(' ')[0]+'.'
        :nb.mem.length?'„Weißt du noch?“, fragt '+nb.n.split(' ')[0]+' und erinnert sich: '+nb.mem[nb.mem.length-1].t+'. Ihr lacht beide.'
        :'Ein kurzes Gespräch über Wetter, Viertel und das Leben. Solche Begegnungen machen eine Stadt zur Heimat.');
    lebMem(nb,first?'Ihr habt euch kennengelernt':'Ein gutes Gespräch im Viertel',1)}
  log('Nachbar/in getroffen: '+nb.n+' ('+dist+').');
  return{ok:true,titel,txt,nb}}
/* ---------- Feste und Märkte: Stände und Aktionen ---------- */
const LEB_FEST={
 winter:{titel:'Weihnachtsmarkt',staende:[['mandeln','Gebrannte Mandeln',6],['geschenk','Geschenkstand',20],['karussell','Karussell',5],['chor','Kinderchor',0]]},
 sommer:{titel:'Stadtfest',staende:[['buehne','Bühne und Tanz',0],['essen','Essensstände',14],['feuerwerk','Feuerwerk',0],['flohmarkt','Flohmarkt',10]]},
 herbst:{titel:'Erntefest',staende:[['suppe','Kürbissuppe',9],['honig','Honig und Marmelade',12],['ernte','Apfelernte helfen',0],['handwerk','Handwerksstände',15]]},
 fruehling:{titel:'Frühlingsfest',staende:[['ostermarkt','Ostermarkt',10],['blueten','Blütenfest im Park',0],['karussell','Karussell',5],['blumen','Blumenstand',8]]}};
function lebFestDef(){const st=(typeof cwState==='function')?cwState():{season:'sommer'};
  const season=(p.fest&&p.fest.a===p.age)?p.fest.season:st.season;
  return Object.assign({season},LEB_FEST[season]||LEB_FEST.sommer)}
function lebFestOpen(){return !!(p&&p.alive&&p.age>=3&&!p.prison&&
  (typeof festOpen!=='function'||festOpen()||(p.fest&&p.fest.a===p.age&&!p.fest.done)))}
function lebFamilyAlong(){const L=[];
  if(p.partner)L.push(p.partner.name.split(' ')[0]);
  (p.kids||[]).filter(k=>k.alive!==false&&p.age-k.b<16).forEach(k=>L.push(k.n));
  try{const E=(typeof senEnkelList==='function')?senEnkelList().filter(e=>senEnkelAge(e)<16):[];
    E.forEach(e=>L.push(e.n))}catch(e){errLog(e)}
  return L}
function lebFestDo(stand){const S=lebEnsure(),def=lebFestDef();
  if(p.prison)return{ok:false,txt:'Im Gefängnis gibt es kein Fest.'};
  if(p.age<3)return{ok:false,txt:'Dafür bist du noch zu klein.'};
  if(!lebFestOpen())return{ok:false,txt:'Gerade läuft kein Fest in der Stadt.'};
  if(S.festLog[p.age]===stand)return{ok:false,txt:'An diesem Stand warst du dieses Jahr schon.'};
  const st=def.staende.find(x=>x[0]===stand)||def.staende[0];
  const kind=p.age<13,c=kind||!st[2]?0:px$(st[2]);
  if(c&&p.money<c)return{ok:false,txt:'Dafür brauchst du '+eur(c)+'. Nur Bummeln geht immer.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  if(c)p.money-=c;
  S.festLog[p.age]=stand;
  const fam=lebFamilyAlong();
  add('gl',fam.length?8:6);
  if(p.partner)p.partner.rel=clamp(p.partner.rel+3,0,100);
  (p.kids||[]).filter(k=>k.alive!==false&&p.age-k.b<16).forEach(k=>k.rel=clamp((k.rel||60)+3,0,100));
  try{(typeof senEnkelList==='function'?senEnkelList():[]).filter(e=>senEnkelAge(e)<16)
    .forEach(e=>{e.rel=clamp(e.rel+4,0,100);e.seen=p.age;
      if(typeof senMem==='function')senMem('enkel:'+e.id,senOpa()+' hat dich mit zum '+def.titel+' genommen',2)})}catch(e){errLog(e)}
  /* Nachbar/in am Stand treffen */
  const nb=S.nachbarn[Math.floor(lebHash(600)*S.nachbarn.length)];
  let nbTxt='';
  if(nb){nb.met++;nb.rel=clamp(nb.rel+4,0,100);
    lebMem(nb,'Ihr habt euch auf dem '+def.titel+' getroffen',1);
    nbTxt=' Am Stand triffst du '+nb.n+' aus '+DIST[nb.dist][0]+' — kurzes Schwatzen gehört dazu.'}
  const txt='Auf dem '+def.titel+': '+st[1]+'. '+(fam.length?'Du hast '+fam.join(', ')+' dabei — '+(fam.length>1?'alle':'')+' strahlen. ':'')+
    (kind?'Mama und Papa zahlen, du hältst eine Hand fest und schaust dich um.':'Die Stimmung trägt dich durch den Tag.')+nbTxt;
  log(def.titel+': '+st[1]+(fam.length?' mit '+fam.join(', '):'')+'.');
  if(p.age>=14&&lebChance(610,.5))lebHeadline(def.titel+' zieht Tausende an',
    'Stände, Musik und gute Laune: Der '+def.titel+' in '+cityName(p.seed)+' war wieder ein Fest für die ganze Stadt.','leute');
  return{ok:true,titel:'🎪 '+def.titel,txt}}
/* ---------- Ansicht: Karten in der Stadt-App ---------- */
function lebProjCard(){const S=lebEnsure();if(!S)return '';
  let h='';
  if(S.proj.length)h+='<section class="card lebstadt"><h2 class="h">🏗️ Baustellen in deiner Stadt</h2>'+
    S.proj.map(pr=>{const def=lebProjDef(pr.type);
      return '<div class="lebproj"><div class="lebprow"><b>'+def.ico+' '+esc(def.n)+'</b><span class="chip">'+esc(DIST[pr.dist][0])+'</span></div>'+
      '<div class="lebbar"><i style="width:'+pr.prog+'%"></i></div>'+
      '<p class="note">'+lebProjPhase(pr)+' · '+pr.prog+' % · seit Alter '+pr.start+', fertig in etwa '+Math.max(1,pr.dauer-(p.age-pr.start))+' Jahr(en)'+(pr.mayor?' · dein Bürgermeister-Projekt':'')+(pr.laerm?' · gerade laut hier':'')+'</p>'+
      '<p class="note">'+esc(def.nutzen)+'</p></div>'}).join('')+
    '<p class="note">In der 3D-Stadt erkennst du die Baustelle am Kran und am Schild. Fertige Projekte werten ihr Viertel auf.</p></section>';
  if(S.done.length)h+='<section class="card"><h2 class="h">✅ Fertig gebaut</h2>'+
    S.done.slice(-5).reverse().map(d=>{const def=lebProjDef(d.type);
      return row(def.ico+' '+esc(def.n),esc(DIST[d.dist][0])+' · eröffnet mit Alter '+d.a,'')}).join('')+'</section>';
  return h}
function lebDistCard(){const S=lebEnsure();if(!S)return '';const s=cityS();
  const tr=v=>v>=.5?'<span class="chip up">beliebt</span>':v<=-.5?'<span class="chip down">Leerstand</span>':v>.15?'<span class="chip up">im Kommen</span>':v<-.15?'<span class="chip down">schwächelt</span>':'<span class="chip">stabil</span>';
  let h='<section class="card lebstadt"><h2 class="h">🧭 Viertel mit Charakter</h2>'+
    DIST.map((d,i)=>{const L=LEB_DIST[i]||{char:'Ein Viertel deiner Stadt.',stimmung:'ruhig',preis:'fair',orte:[]},v=s.dw[i]||0;
      const bau=S.proj.filter(x=>x.dist===i),nb=S.nachbarn.find(x=>x.dist===i);
      return '<div class="lebdist"><div class="lebprow"><b><i class="lebdot" style="background:'+DISTC[i]+'"></i>'+esc(d[0])+'</b>'+tr(v)+'</div>'+
      '<p class="note">'+esc(L.char)+' Stimmung: '+esc(L.stimmung)+'. Preise: '+esc(L.preis)+'.</p>'+
      '<p class="note">Orte: '+L.orte.map(esc).join(' · ')+(bau.length?' · 🏗️ '+bau.map(x=>esc(lebProjDef(x.type).n)).join(', '):'')+(nb?' · 🏡 '+esc(nb.n):'')+'</p></div>'}).join('');
  const neu=LEB_NEU.filter(nv=>S.neu[nv.id]);
  if(neu.length)h+=neu.map(nv=>'<div class="lebdist lebneu"><div class="lebprow"><b>✨ '+esc(nv.n)+'</b><span class="chip up">neues Viertel</span></div>'+
    '<p class="note">'+esc(nv.char)+' Erschlossen mit Alter '+S.neu[nv.id]+' in '+esc(DIST[nv.dist][0])+'. Orte: '+nv.orte.map(esc).join(' · ')+'</p></div>').join('');
  else h+='<p class="note">Wächst die Stadt, werden neue Viertel erschlossen: Gartenstadt, Seeterrassen und Kreativhof warten auf ihre Bauprojekte.</p>';
  return h+'</section>'}
function lebNbCard(){const S=lebEnsure();if(!S||p.age<3||p.prison)return '';
  return '<section class="card lebstadt"><h2 class="h">🏡 Nachbarn mit Namen</h2>'+
    S.nachbarn.map(nb=>'<div class="lebnb"><div class="lebprow"><b>'+esc(nb.n)+'</b><span class="chip">'+esc(DIST[nb.dist][0])+'</span></div>'+
      '<p class="note">'+lebNbAge(nb)+' Jahre · '+esc(nb.rolle)+' · '+esc(nb.trait)+(nb.met?' · Beziehung '+nb.rel+'/100 · '+nb.met+'× getroffen':' · noch nicht kennengelernt')+'</p>'+
      (nb.mem.length?'<p class="note">Erinnert sich: '+esc(nb.mem[nb.mem.length-1].t)+'.</p>':'')+
      '<div class="btns">'+btn('leb_nb','plaudern:'+nb.id,'Treffen','o',p.act<=0)+
      btn('leb_nb','helfen:'+nb.id,'Helfen','g',p.act<=0)+
      btn('leb_nb','einladen:'+nb.id,p.age<13?'Eis essen':'Kaffee & Kuchen','g',p.act<=0)+'</div></div>').join('')+
    '<p class="note">Nachbarn erinnern sich an dich — Hilfe und Gespräche zählen, über Jahre.</p></section>'}
function lebFestCard(){const S=lebEnsure();if(!S||p.age<3||p.prison)return '';
  const def=lebFestDef(),open=lebFestOpen(),fam=lebFamilyAlong();
  let h='<section class="card lebstadt"><h2 class="h">🎪 Feste & Märkte</h2>';
  if(open){h+='<p class="note">Gerade läuft: <b>'+esc((p.fest&&p.fest.titel)||def.titel)+'</b>'+(p.fest?' in '+esc(p.fest.ort):'')+'.'+
      (fam.length?' Nimm '+fam.map(esc).join(', ')+' mit!':'')+'</p><div class="btns">'+
      def.staende.map(st=>btn('leb_fest',st[0],st[1]+(st[2]&&p.age>=13?' · '+eur(px$(st[2])):''),'o',p.act<=0||S.festLog[p.age]===st[0])).join('')+'</div>'+
      '<p class="note">Jeder Stand einmal im Jahr — am Stand triffst du auch Nachbarn.</p>'}
  else h+='<p class="note">Als Nächstes: <b>'+esc(def.titel)+'</b> ('+({winter:'Winter',sommer:'Sommer',herbst:'Herbst',fruehling:'Frühling'}[def.season]||'')+') mit '+
      def.staende.map(st=>esc(st[1])).join(', ')+'.</p>';
  return h+'</section>'}
HOOK.on('view:app',(h,id)=>{if(id!=='stadt'||!p||p.prison)return undefined;
  try{return h+lebProjCard()+lebFestCard()+lebNbCard()+lebDistCard()}catch(e){errLog(e,'leb-view')}},70,'stadt-lebendig');
/* Pins: Baustellen- und Nachbar-Schilder in der 3D-Stadt */
HOOK.on('pins',()=>{try{const el=document.getElementById('pins');
  if(!el||!G||!G.L||!p)return;
  el.querySelectorAll('.lebpin').forEach(x=>x.remove());
  const S=lebEnsure();if(!S)return;
  S.proj.forEach(pr=>{if(pr.cell==null||!G.L.cells[pr.cell])return;
    const def=lebProjDef(pr.type),b=document.createElement('button');
    b.className='pinm own lebpin';b.dataset.ci=pr.cell;b.dataset.a='leb_bau';b.dataset.g=pr.id;
    b.setAttribute('aria-label','Baustelle '+def.n);
    b.innerHTML='<span class="plb">🏗️ '+esc(def.n)+' · '+pr.prog+' %</span>';
    el.appendChild(b)});
}catch(e){errLog(e,'leb-pins')}},70,'stadt-lebendig');
/* ---------- Aktionen ---------- */
Object.assign(DUR,{leb_nb:90,leb_fest:180});
HOOK.on('act',(id,arg)=>{if(!p)return undefined;
  if(!String(id).startsWith('leb_'))return undefined;
  try{const show=r=>{if(r&&r.ok){save();htmlDialog('<h2>'+esc(r.titel||'Stadt')+'</h2><p>'+esc(r.txt)+'</p>','Weiter');render()}
      else if(r){toast(r.txt);render()}return 1};
    if(id==='leb_nb'){const parts=String(arg||'').split(':');
      return show(lebMeet(parts[1],parts[0]))}
    if(id==='leb_fest')return show(lebFestDo(arg));
    if(id==='leb_bau'){const S=lebEnsure(),pr=S.proj.find(x=>x.id===arg);
      if(!pr)return 1;const def=lebProjDef(pr.type);
      htmlDialog('<h2>🏗️ '+esc(def.n)+'</h2><p>In '+esc(DIST[pr.dist][0])+' wächst seit Alter '+pr.start+' etwas Neues: '+esc(def.nutzen)+'</p><p>'+lebProjPhase(pr)+' · '+pr.prog+' % fertig. Eröffnung in etwa '+Math.max(1,pr.dauer-(p.age-pr.start))+' Jahr(en). Bis dahin: Lärm, Umleitungen — und Vorfreude.</p>','Weiter');
      return 1}
  }catch(e){errLog(e,'leb-act')}
  return 1},70,'stadt-lebendig');
/* Bürgermeister-Projekt: Entscheidung „Straßen & Brücken“ / „Spielplatz“
   startet sichtbar eine Baustelle (Andockung an Karrieren, ohne deren
   Mechanik zu ändern — erkannt am Log-Eintrag des Jahres). */
function lebMayorProj(typ){const S=lebEnsure();if(!S||S.proj.length>=2)return null;
  if(typ==='spielplatz')return lebStartProj('spielpark',null,{mayor:true});
  if(typ==='strassen')return lebStartProj('bruecke',null,{mayor:true});
  return null}
try{if(typeof window!=='undefined')window.__leb={ensure:lebEnsure,year:lebYear,meet:lebMeet,fest:lebFestDo,start:lebStartProj,mayor:lebMayorProj}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 48_start.js. */
