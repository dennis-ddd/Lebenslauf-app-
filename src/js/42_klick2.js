/* ================= Klick 2.0: Livestreams, Kooperationen, Shitstorms =================
   Vertieft die vorhandene Klick-App (Posts/Kanal/Collabs/Shitstorm-Einmalereignis
   bleiben bestehen) um drei Systeme mit Verlauf:
   - Livestream mit Chat, Zuschauerzahl aus Followern/Abos, zwei Entscheidungen
     im Stream, Einnahmen, Ruf- und Follower-Folgen (ab 14, mit Smartphone/Laptop).
   - Kooperationen mit festen Creator-Personen (Name, Handle, Nische): gemeinsame
     Posts und Streams, Follower-Tausch, Freundschaft/Rivalität mit Gedächtnis.
   - Shitstorm/Streit über mehrere Stufen und Jahre mit Entscheidungen
     (cool bleiben, zurückschießen, entschuldigen, Pause) und Folgen für
     Follower, Glaubwürdigkeit, Stadt-Ansehen, Zeitung und Beziehungen.
   Zustand additiv in p.klick2, alte Saves bekommen Defaults. Schlagzeilen laufen
   über srHeadline (Stadtzeitung), Ansehen über einen kleinen rep-Wert auf
   srAnsehen. Keine Erwachsenen-Funktionen für Kinder: Konto ab 13 (wie bisher),
   Live/Kooperationen/Shitstorm erst ab 14 und mit echtem Handy oder Laptop. */
const K2_CREATORS=[
  ['Lena','@fitlena','Fitness'],['Tim','@techtim','Tech'],['Jule','@jule.jokes','Comedy'],
  ['Kai','@kochkunst.kai','Kochen'],['Mia','@mia.makeup','Beauty'],['Gustav','@gamergustav','Gaming']];
const K2_CHAT_GUT=['Bester Stream seit langem!','Gruß aus der Nachbarstadt!','Du bist mein Lieblings-Creator','Endlich live, hab drauf gewartet','Das ist so gut, bleib dran','Chat ist heute richtig nett','Clip das jemand!','Seit Tag 1 dabei'];
const K2_CHAT_NEUTRAL=['Was geht heute?','Bin neu hier, hi!','Wie lange streamst du noch?','Ton ist gut heute','Grüße an alle im Chat','Was war das gerade?'];
const K2_CHAT_HITZIG=['Das war aber knapp daneben …','Clip oder es ist nicht passiert','Die Kommentare werden wild','Oh oh, das gibt Ärger','Alle reden schon darüber'];
let k2Open=false,k2Live=null;
function k2Ensure(){if(!p)return null;
  if(!p.klick2||typeof p.klick2!=='object')p.klick2={};
  const K=p.klick2,d={streams:0,rec:0,earn:0,countY:-9,count:0,koops:[],storm:null,pauseY:-9,rep:0,hist:[],lastChat:[],storms:0,koopsDone:0};
  for(const k in d)if(K[k]==null)K[k]=Array.isArray(d[k])?[]:d[k];
  if(!Array.isArray(K.koops))K.koops=[];
  if(!Array.isArray(K.hist))K.hist=[];
  if(!Array.isArray(K.lastChat))K.lastChat=[];
  if(K.countY!==p.age){K.countY=p.age;K.count=0}
  return K}
function k2Hist(t){const K=k2Ensure();if(!K)return;K.hist.unshift({a:p.age,t});K.hist=K.hist.slice(0,12)}
function k2HasDevice(){return !!(p.items&&(p.items.includes('handy')||p.items.includes('handy2')||p.items.includes('handy3')||p.items.includes('laptop')))}
function k2Gate(){ // null = ok, sonst Grund als Text (Alters-/Geräte-Gate)
  if(!p.sm)return 'Erst ein Klick-Konto erstellen (ab 13).';
  if(p.age<14)return 'Livestreams und Kooperationen gibt es ab 14 Jahren.';
  if(!k2HasDevice())return 'Du brauchst ein Smartphone oder einen Laptop aus dem Shop.';
  if(p.prison)return 'Im Gefängnis geht das nicht.';
  return null}
function k2Headline(t,x){if(p.age<14)return;
  try{if(typeof srHeadline==='function'){srHeadline(t,x||'','leute');return}}catch(e){errLog(e,'klick2-news')}
  try{news(t,'lokal',x||'')}catch(e){errLog(e,'klick2-news')}}
function k2Rep(n){const K=k2Ensure();if(K)K.rep=clamp((K.rep||0)+n,-12,12)}
/* Stadt-Ansehen bekommt den Klick-Ruf dazu (Streit drückt, Rekorde/Koops heben) */
{const _srA=srAnsehen;srAnsehen=function(){const base=_srA();const r=(p&&p.klick2&&p.age>=14)?(p.klick2.rep||0):0;
  return clamp(base+r,-100,100)}}
/* ---------- Kooperationen: feste Personen mit Gedächtnis ---------- */
function k2Koops(){const K=k2Ensure();if(!K)return[];
  if(!K.koops.length&&p.sm){const fol=Math.max(800,p.sm.fol||0);
    K.koops=K2_CREATORS.map((c,i)=>({n:c[0],h:c[1],niche:c[2],
      fol:Math.max(600,Math.round(fol*[.7,1.4,.5,1.1,.9,2.2][i]*(0.8+Math.random()*.5))),
      bond:0,rel:'neutral',doneY:-9,mem:[]}))}
  return K.koops}
function k2BondTxt(x){return x.rel==='freund'?'Freundschaft':x.rel==='rivale'?'Rivalität':x.bond>0?'Guter Draht':x.bond<0?'Angespannt':'Neutral'}
function k2KoopMem(x,t){x.mem=x.mem||[];x.mem.unshift({a:p.age,t});x.mem=x.mem.slice(0,5)}
function k2RelUpdate(x){x.rel=x.bond>=2?'freund':x.bond<=-2?'rivale':'neutral'}
function k2Koop(i,typ){const K=k2Ensure(),sm=p.sm,gate=k2Gate();
  if(gate||!sm)return{ok:false,txt:gate||'Kein Konto.'};
  const x=k2Koops()[i];if(!x)return{ok:false,txt:'Creator nicht gefunden.'};
  if(x.doneY===p.age)return{ok:false,txt:'Mit '+x.h+' hast du dieses Jahr schon etwas gemacht.'};
  if(typ==='stream'&&K.pauseY===p.age)return{ok:false,txt:'Du machst gerade eine Social-Media-Pause.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  x.doneY=p.age;
  const pr=clamp(.72-(x.fol/(sm.fol+1)-1)*.18+(sm.trust-60)/250+x.bond*.09+(x.rel==='freund'?.12:x.rel==='rivale'?-.25:0),.08,.95);
  if(!ch(pr)){x.bond=clamp(x.bond-1,-5,5);k2RelUpdate(x);k2KoopMem(x,'Kooperation abgesagt');
    add('gl',-2);
    let txt=x.n+' ('+x.h+') sagt ab: „Gerade passt es nicht, sorry!“';
    if(x.rel==='rivale'&&!K.storm&&ch(.5)){k2StormStart(x,'Die Absage von '+x.h+' wird öffentlich — und ihr liefert euch spitze Kommentare.');
      txt+=' Aus der Absage wird ein öffentlicher Streit!'}
    k2Hist('Kooperation mit '+x.h+' abgesagt');save();render();return{ok:false,txt,x}}
  const fit=x.niche&&sm.nis&&String(sm.nis).toLowerCase().includes(x.niche.toLowerCase().slice(0,4))?1.25:1;
  let gain=Math.round(x.fol*R(3,7)/100*fit*(typ==='stream'?1.35:1));
  smGain(gain);sm.active=true;
  let viewers=0,don=0;
  if(typ==='stream'){viewers=Math.round((sm.fol*.03+x.fol*.04)*(0.8+Math.random()*.6));
    don=Math.round(viewers*(.25+Math.random()*.7));p.money+=don;K.earn+=don;sm.earn+=don;
    if(p.yr)p.yr.social=(p.yr.social||0)+don;
    K.lastChat=k2Chat(viewers,false,x)}
  x.bond=clamp(x.bond+1,-5,5);k2RelUpdate(x);K.koopsDone++;
  k2KoopMem(x,(typ==='stream'?'Gemeinsamer Stream':'Gemeinsamer Post')+' (+'+kfmt(gain)+' Follower)');
  sm.trust=clamp(sm.trust+2,10,100);k2Rep(1);add('gl',4);
  if(gain>=3000||x.rel==='freund'&&x.bond===2)
    k2Headline(sm.h+' und '+x.h+': Gemeinsamer '+(typ==='stream'?'Stream':'Post')+' begeistert Fans',
      'Follower-Tausch in der Stadt: '+kfmt(gain)+' neue Follower für '+sm.h+'.');
  if(typeof bzRemember==='function'&&p.friend)
    bzRemember('freund','Du hast mit '+x.n+' ('+x.h+') eine Kooperation gedreht und davon erzählt',1);
  k2Hist('Kooperation mit '+x.h+': +'+kfmt(gain)+' Follower');
  const txt=(typ==='stream'?'Gemeinsamer Stream mit ':'Gemeinsamer Post mit ')+x.n+' ('+x.h+')! +'+kfmt(gain)+' Follower'+
    (viewers?', '+kfmt(viewers)+' Zuschauer, '+eur(don)+' Spenden':'')+'.'+
    (x.rel==='freund'?' Ihr seid jetzt echte Creator-Freunde.':'');
  log(txt);save();render();return{ok:true,txt,x,gain,viewers,don}}
/* ---------- Livestream mit Chat und Entscheidungen ---------- */
function k2Chat(viewers,hitzig,koop){const fans=(typeof FANS!=='undefined'?FANS:['@fan1','@fan2','@fan3','@fan4','@fan5']);
  const pool=hitzig?K2_CHAT_HITZIG.concat(K2_CHAT_NEUTRAL):K2_CHAT_GUT.concat(K2_CHAT_NEUTRAL);
  const L=shuffle(pool.slice()).slice(0,5).map((t,i)=>[fans[(R(0,fans.length-1)+i)%fans.length],t]);
  if(koop)L.unshift([koop.h,'Hi zusammen! Schön, hier zu sein']);
  return L}
function k2StreamRun(wahl){ // wahl: [begruessung, challenge] Entscheidungen aus dem Dialog
  const K=k2Ensure(),sm=p.sm,gate=k2Gate();
  if(gate||!sm)return{ok:false,txt:gate||'Kein Konto.'};
  if(K.pauseY===p.age)return{ok:false,txt:'Du machst gerade eine Social-Media-Pause.'};
  if(K.count>=3)return{ok:false,txt:'Drei Livestreams pro Jahr reichen — sonst brennt die Community aus.'};
  if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  K.count++;K.streams++;
  const subs=sm.ch?sm.ch.subs:0;
  let mult=.75+Math.random()*.6;
  if(wahl&&wahl[0]==='chat')mult*=1.12;          // Chat begrüßen: Bindung
  if(wahl&&wahl[0]==='ruhig')mult*=.92;          // ruhig: weniger, aber sicher
  if(wahl&&wahl[1]==='challenge')mult*=1.45;     // Challenge: viele neue Zuschauer
  if(wahl&&wahl[1]==='qa')mult*=1.08;            // Q&A: treue Community
  const viewers=Math.max(12,Math.round((sm.fol*.035/(1+sm.fol/250000)+subs*.06/(1+subs/150000)+25)*mult*(sm.trust/80)));
  const hitzig=!!(wahl&&wahl[1]==='challenge'&&ch(.22));
  const don=Math.round(viewers*(.25+Math.random()*.85));
  const gain=Math.round(viewers*(.10+Math.random()*.12));
  p.money+=don;K.earn+=don;sm.earn+=don;if(p.yr)p.yr.social=(p.yr.social||0)+don;
  smGain(gain);sm.active=true;add('gl',hitzig?-3:R(2,5));
  sm.trust=clamp(sm.trust+(wahl&&wahl[0]==='chat'?2:wahl&&wahl[1]==='qa'?3:0)-(hitzig?4:0),10,100);
  const rekord=viewers>K.rec;K.rec=Math.max(K.rec,viewers);
  K.lastChat=k2Chat(viewers,hitzig);
  let txt='Livestream beendet: '+kfmt(viewers)+' Zuschauer, +'+kfmt(gain)+' Follower, '+eur(don)+' Spenden.';
  if(rekord){txt+=' Neuer Zuschauer-Rekord!';k2Rep(2);
    if(viewers>=800)k2Headline('Stream-Rekord: '+kfmt(viewers)+' schauen '+sm.h+' live zu',
      'So viele waren noch nie gleichzeitig dabei. Die Community feiert in den Kommentaren.')}
  if(hitzig&&!K.storm){const x=pick(k2Koops());
    k2StormStart(x,'Ein Clip aus deiner Challenge geht herum — '+x.h+' kommentiert spitz, und alle schauen zu.');
    txt+=' Aber ein Clip aus der Challenge sorgt für Streit mit '+x.h+'!'}
  k2Hist('Livestream: '+kfmt(viewers)+' Zuschauer'+(rekord?' (Rekord)':''));
  log(txt);save();render();
  return{ok:true,txt,viewers,gain,don,rekord,hitzig,chat:K.lastChat}}
function k2LiveDialog(){const gate=k2Gate(),K=k2Ensure();
  if(gate){toast(gate);return}
  if(K.pauseY===p.age){toast('Du machst gerade eine Social-Media-Pause.');return}
  if(K.count>=3){toast('Drei Livestreams pro Jahr reichen.');return}
  const sm=p.sm,erwartet=Math.max(12,Math.round(sm.fol*.035+25));
  dialog('🔴 Du gehst live','Etwa '+kfmt(erwartet)+' Zuschauer werden erwartet. Der Chat füllt sich … Wie startest du?',[
    ['Chat begrüßen und Namen vorlesen',()=>k2LiveStep2('chat')],
    ['Gleich mit der Challenge loslegen',()=>k2LiveStep2('challenge')],
    ['Ruhig starten, erst mal ankommen',()=>k2LiveStep2('ruhig')]])}
function k2LiveStep2(start){const chat=k2Chat(0,false).slice(0,3).map(c=>c[0]+': „'+c[1]+'“').join(' · ');
  dialog('Der Chat läuft',chat+' — Was machst du als Nächstes?',[
    ['Q&A: Fragen der Community beantworten',()=>k2LiveFinish([start,'qa'])],
    ['Verrückte Challenge für neue Zuschauer',()=>k2LiveFinish([start,'challenge'])],
    ['Einfach weiter wie geplant',()=>k2LiveFinish([start,'normal'])]])}
function k2LiveFinish(wahl){const r=k2StreamRun(wahl);
  if(!r.ok){toast(r.txt);render();return}
  const chatHtml='<div class="k2chat">'+r.chat.map(c=>'<p><b>'+esc(c[0])+'</b> '+esc(c[1])+'</p>').join('')+'</div>';
  htmlDialog('<h2>'+(r.rekord?'🔴 Neuer Rekord!':'🔴 Stream beendet')+'</h2><p>'+esc(r.txt)+'</p>'+chatHtml+
    '<div class="gain"><span><b>'+kfmt(r.viewers)+'</b>Zuschauer</span><span><b>+'+kfmt(r.gain)+'</b>Follower</span><span><b>'+eur(r.don)+'</b>Spenden</span></div>','Weiter')}
/* ---------- Shitstorm / Streit mit Verlauf ---------- */
function k2StormStart(x,reason){const K=k2Ensure(),sm=p.sm;if(!K||!sm||K.storm||p.age<14)return null;
  K.storm={n:x?x.n:'Ein anderer Creator',h:x?x.h:'@creator',stage:1,heat:R(45,65),age:p.age,reason:reason||'Ein Streit eskaliert in den Kommentaren.',maxHeat:65};
  K.storm.maxHeat=K.storm.heat;K.storms++;
  if(x){x.bond=clamp(x.bond-1,-5,5);k2RelUpdate(x);k2KoopMem(x,'Öffentlicher Streit')}
  k2Rep(-2);add('gl',-4);
  k2Hist('Streit mit '+K.storm.h+' beginnt');
  log('Shitstorm: Streit mit '+K.storm.h+'. '+K.storm.reason);
  if(sm.fol>=10000)k2Headline('Influencer-Streit eskaliert: '+sm.h+' gegen '+K.storm.h,
    'Die Kommentare kochen. Morgen weiß die ganze Stadt Bescheid.');
  if(typeof bzRemember==='function'){
    if(p.partner)bzRemember('partner','Der Streit mit '+K.storm.h+' hat dich tagelang beschäftigt',-1);
    else if(p.friend)bzRemember('freund','Du hast dich über den Streit mit '+K.storm.h+' ausgekotzt',0)}
  save();return K.storm}
function k2StormDecide(wahl){const K=k2Ensure(),sm=p.sm,S=K&&K.storm;
  if(!S||!sm)return{ok:false,txt:'Gerade kein Streit.'};
  const x=k2Koops().find(c=>c.h===S.h);
  let txt='';
  if(wahl==='cool'){S.heat-=28;sm.trust=clamp(sm.trust+3,10,100);k2Rep(1);
    if(S.heat<=25){const g=Math.round(sm.fol*.015);smGain(g);txt='Du bleibst cool und sachlich. Viele respektieren das: +'+kfmt(g)+' Follower.'}
    else txt='Du bleibst cool. Die Lage beruhigt sich langsam, aber der Streit ist noch nicht vorbei.'}
  else if(wahl==='zurueck'){S.heat+=30;const g=Math.round(sm.fol*.04);smGain(g);
    sm.trust=clamp(sm.trust-6,10,100);k2Rep(-3);add('gl',-3);
    if(x){x.bond=clamp(x.bond-2,-5,5);k2RelUpdate(x);k2KoopMem(x,'Du hast öffentlich zurückgeschossen')}
    k2Headline('Influencer-Streit eskaliert: '+sm.h+' schießt gegen '+S.h+' zurück',
      'Drama bringt Klicks — aber nicht gerade Respekt. Die Zeitung schaut zu.');
    if(typeof bzRemember==='function'&&p.partner)bzRemember('partner','Du hast den Streit mit '+S.h+' öffentlich weiter angeheizt',-2);
    txt='Du schießt zurück. Das Drama bringt +'+kfmt(g)+' Follower, kostet aber Glaubwürdigkeit und Ansehen.'}
  else if(wahl==='sorry'){S.heat-=42;const l=Math.round(sm.fol*.02);smGain(-l);
    sm.trust=clamp(sm.trust+8,10,100);k2Rep(2);valAdd('e',2);
    if(x){x.bond=clamp(x.bond+1,-5,5);k2RelUpdate(x);k2KoopMem(x,'Du hast dich entschuldigt')}
    txt='Du entschuldigst dich ehrlich. Ein paar Follower gehen (−'+kfmt(l)+'), aber Glaubwürdigkeit und Ansehen steigen.'}
  else if(wahl==='pause'){S.heat-=55;const l=Math.round(sm.fol*.03);smGain(-l);
    K.pauseY=p.age;add('gl',6);sm.trust=clamp(sm.trust+4,10,100);k2Rep(1);
    txt='Social-Media-Pause: Handy weg, Kopf frei. −'+kfmt(l)+' Follower, aber der Sturm legt sich. Dieses Jahr keine Streams mehr.'}
  else return{ok:false,txt:'Unbekannte Entscheidung.'};
  S.stage++;S.maxHeat=Math.max(S.maxHeat,S.heat);
  let done=false;
  if(S.heat<=10||S.stage>3){done=true;
    const gut=S.heat<=25;
    if(gut){const g=Math.round(sm.fol*.02);smGain(g);sm.trust=clamp(sm.trust+3,10,100);k2Rep(2);
      txt+=' Der Streit ist beigelegt — und du gehst gestärkt raus: +'+kfmt(g)+' Follower.'}
    else{const l=Math.round(sm.fol*.06);smGain(-l);sm.trust=clamp(sm.trust-6,10,100);k2Rep(-2);add('gl',-5);
      txt+=' Der Streit endet hässlich: −'+kfmt(l)+' Follower.'}
    if(sm.fol>=10000||S.maxHeat>=80)
      k2Headline(gut?'Streit beigelegt: '+sm.h+' und '+S.h+' versöhnen sich':'Nach dem Streit: '+sm.h+' verliert Follower',
        gut?'Ein gemeinsames Statement beendet das Drama.':'Die Stadt hat alles mitbekommen.');
    if(x)k2KoopMem(x,gut?'Streit beigelegt':'Streit hässlich geendet');
    k2Hist('Streit mit '+S.h+(gut?' beigelegt':' hässlich geendet'));
    K.storm=null}
  log(txt);save();render();return{ok:true,txt,done,heat:S.heat}}
QEV.k2_storm=()=>{const K=k2Ensure(),S=K&&K.storm;
  return E('Streit mit '+(S?S.h:'einem Creator'),S?S.reason+' Die Hitze liegt bei '+S.heat+' %. Wie reagierst du?':'Der Streit ist vorbei.',
    ()=>!!(p.sm&&k2Ensure().storm),[
    ['Cool bleiben',()=>k2StormDecide('cool').txt],
    ['Zurückschießen',()=>k2StormDecide('zurueck').txt],
    ['Ehrlich entschuldigen',()=>k2StormDecide('sorry').txt],
    ['Social-Media-Pause',()=>k2StormDecide('pause').txt]])};
/* ---------- Jahreswechsel ---------- */
function k2Year(){if(!p||!p.alive||!p.sm)return;const K=k2Ensure();if(!K)return;
  K.rep=Math.round((K.rep||0)*.6); // Ruf verblasst langsam, Gutes wie Schlechtes
  k2Koops().forEach(x=>{x.fol=Math.max(400,Math.round(x.fol*(0.92+Math.random()*.25)))});
  if(p.age<14||p.prison)return;
  if(K.storm){K.storm.heat=clamp(K.storm.heat+15,0,120);K.storm.maxHeat=Math.max(K.storm.maxHeat,K.storm.heat);
    if(K.storm.heat>=75)k2Headline('Influencer-Streit eskaliert weiter: '+p.sm.h+' gegen '+K.storm.h,
      'Auch nach einem Jahr ist der Streit nicht beigelegt.');
    if(p.q&&!p.q.some(q=>q.id==='k2_storm'))p.q.push({id:'k2_storm'});
    log('Der Streit mit '+K.storm.h+' schwelt weiter (Hitze '+K.storm.heat+' %).');return}
  // Neuer Streit nur bei echter Reichweite — fair und nicht jedes Jahr
  const sm=p.sm,chance=sm.fol>=3000?.07+(sm.mood==='wild'?.05:0)+(sm.trust<40?.04:0):0;
  if(chance&&ch(chance)){const x=pick(k2Koops());
    k2StormStart(x,pick(['Ein alter Post von dir taucht wieder auf — '+x.h+' teilt ihn mit spitzem Kommentar.',
      x.h+' wirft dir vor, eine Idee geklaut zu haben. Die Kommentare explodieren.',
      'Ein aus dem Zusammenhang gerissener Clip von dir macht die Runde, '+x.h+' gießt Öl ins Feuer.']));
    if(p.q&&!p.q.some(q=>q.id==='k2_storm'))p.q.push({id:'k2_storm'})}}
HOOK.on('year',()=>{try{k2Year()}catch(e){errLog(e,'klick2-year')}},64,'klick2');
HOOK.on('prerender',()=>{try{if(p)k2Ensure()}catch(e){errLog(e,'klick2-ensure')}},64,'klick2');
/* ---------- Ansicht ---------- */
function k2EntryCard(){const K=k2Ensure(),gate=k2Gate();
  if(gate)return '<section class="card k2entry"><h2 class="h">🔴 Live & Kooperationen</h2><p class="note">'+esc(gate)+'</p></section>';
  return '<section class="card k2entry"><div class="listseg"><h2 class="h" style="margin:0">🔴 Live & Kooperationen</h2>'+
    (K.storm?'<span class="chip k2warn">Streit mit '+esc(K.storm.h)+'</span>':'<span class="chip">'+K.count+'/3 Streams</span>')+'</div>'+
    '<p class="note">Livestreams mit Chat, gemeinsame Posts und Streams mit anderen Creatorn — und Streit, der in der Zeitung landet.</p>'+
    '<div class="btns">'+btn('k2_open',null,K.storm?'Streit ansehen':'Live gehen & kooperieren','o')+'</div></section>'}
function k2View(){const K=k2Ensure(),sm=p.sm,gate=k2Gate();
  let h='<div class="btns" style="margin-bottom:8px">'+btn('k2_close',null,'← Zurück zum Profil','g')+'</div>';
  h+='<section class="card k2hero"><div class="k2live"><span class="k2dot"></span>LIVE</div>'+
    '<h2 class="h">Livestreams & Kooperationen</h2>'+
    '<div class="kl-stats four"><div><b>'+K.streams+'</b><small>Streams</small></div><div><b>'+kfmt(K.rec)+'</b><small>Rekord live</small></div>'+
    '<div><b>'+K.koopsDone+'</b><small>Kooperationen</small></div><div><b>'+kfmt(K.earn)+' €</b><small>verdient</small></div></div>'+
    (gate?'<p class="note">'+esc(gate)+'</p>':
      K.pauseY===p.age?'<p class="note">Du machst dieses Jahr eine Social-Media-Pause. Streams und Koop-Streams sind aus, Posts gehen.</p>':
      '<p class="note">Ein Stream kostet 1 Aktion, höchstens 3 pro Jahr. Zuschauer kommen aus deinen '+kfmt(sm.fol)+' Followern'+(sm.ch?' und '+kfmt(sm.ch.subs)+' Abos':'')+'.</p>'+
      '<div class="btns"><button class="btn big live-btn" data-a="k2_live"'+(K.count>=3||p.act<=0?' disabled':'')+'><span class="dotlive"></span>Live gehen ('+K.count+'/3)</button></div>')+
    '</section>';
  if(K.storm){const S=K.storm;
    h+='<section class="card k2storm"><h2 class="h">⚡ Streit mit '+esc(S.h)+'</h2><p class="note">'+esc(S.reason)+'</p>'+
      '<div class="listseg"><span>Hitze</span><b class="'+(S.heat>=60?'down':'up')+'">'+S.heat+' % · Stufe '+S.stage+'</b></div>'+
      '<div class="k2heat"><i style="width:'+clamp(S.heat,0,100)+'%"></i></div>'+
      '<p class="note">Cool bleiben und Entschuldigen kühlen ab. Zurückschießen bringt Follower, kostet aber Ansehen — und die Zeitung schreibt mit.</p>'+
      '<div class="btns">'+btn('k2_storm','cool','Cool bleiben','o')+btn('k2_storm','zurueck','Zurückschießen','g')+
      btn('k2_storm','sorry','Entschuldigen','g')+btn('k2_storm','pause','Pause machen','g')+'</div></section>'}
  if(K.lastChat.length)h+=card('Letzter Live-Chat','<div class="k2chat">'+K.lastChat.map(c=>'<p><b>'+esc(c[0])+'</b> '+esc(c[1])+'</p>').join('')+'</div>');
  if(!gate||p.age>=14){const L=k2Koops();
    h+='<h3 class="sec">Kooperationen</h3>'+card('',L.map((x,i)=>{
      const done=x.doneY===p.age;
      return '<div class="row k2koop"><div class="t"><b>'+esc(x.n)+' <small>'+esc(x.h)+'</small></b>'+
        '<small>'+esc(x.niche)+' · '+kfmt(x.fol)+' Follower · '+k2BondTxt(x)+(x.mem&&x.mem[0]?' · '+esc(x.mem[0].t):'')+'</small></div>'+
        '<span class="chip'+(x.rel==='freund'?' up':x.rel==='rivale'?' k2warn':'')+'">'+k2BondTxt(x)+'</span></div>'+
        '<div class="btns" style="margin:2px 0 10px">'+
        btn('k2_koop',i+':post',done?'Dieses Jahr erledigt':'Gemeinsamer Post (1 Aktion)','o',done||p.act<=0||!!gate)+
        btn('k2_koop',i+':stream','Gemeinsamer Stream','g',done||p.act<=0||!!gate||K.pauseY===p.age)+'</div>'}).join('')+
      '<p class="note">Größere Creator sagen seltener zu. Wiederholte Kooperationen werden Freundschaft — Streit macht Rivalen.</p>')}
  if(K.hist.length)h+=card('Verlauf',K.hist.slice(0,6).map(x=>row(esc(x.t),'Alter '+x.a,'')).join(''));
  return h}
HOOK.on('view:app',(h,id)=>{if(id!=='klick'||!p.sm)return undefined;
  try{k2Ensure();
    if(k2Open){const i=h.indexOf('<div class="seg kl-tabs">');
      return (i>=0?h.slice(0,i):h)+k2View()}
    if(smTab==='profil'){const i=h.indexOf('<section class="kl-prof">');
      if(i>=0)return h.slice(0,i)+k2EntryCard()+h.slice(i)}
  }catch(e){errLog(e,'klick2-view')}
  return undefined},64,'klick2');
HOOK.on('act',(id,arg)=>{if(!String(id).startsWith('k2_'))return undefined;
  try{switch(id){
    case 'k2_open':k2Open=true;render();return 1;
    case 'k2_close':k2Open=false;render();return 1;
    case 'k2_live':k2LiveDialog();return 1;
    case 'k2_koop':{const [i,typ]=String(arg||'').split(':');const r=k2Koop(+i,typ||'post');
      if(r.ok)htmlDialog('<h2>Kooperation!</h2><p>'+esc(r.txt)+'</p>'+
        '<div class="gain"><span><b>+'+kfmt(r.gain)+'</b>Follower</span>'+(r.viewers?'<span><b>'+kfmt(r.viewers)+'</b>Zuschauer</span><span><b>'+eur(r.don)+'</b>Spenden</span>':'')+'</div>','Weiter');
      else{toast(r.txt);render()}return 1}
    case 'k2_storm':{const r=k2StormDecide(arg);if(r.ok)htmlDialog('<h2>Streit mit '+(k2Ensure().storm?esc(k2Ensure().storm.h):'beigelegt')+'</h2><p>'+esc(r.txt)+'</p>','Weiter');
      else toast(r.txt);return 1}
  }}catch(e){errLog(e,'klick2-act')}
  return 1},64,'klick2');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 43_karrieren.js. */
