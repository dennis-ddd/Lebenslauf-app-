/* ================= Verkettete Geschichten =================
   Kleine Entscheidungen säen Geschichten, die Jahre später ernten:
   Der Fremde am Bahnhof wird Investor, die Schul-Rivalin wird Chefin,
   ein Geheimnis kommt ans Licht, eine alte Schuld wird eingefordert,
   die erste Liebe kehrt zurück. Jede Kette hat einen Anfang mit
   Entscheidung, eine Rückkehr nach 5–30 Jahren („Vor X Jahren …“) und
   eine Auflösung mit echter Entscheidung und Folgen (Geld, Beziehungen
   mit Gedächtnis, Ruf, Stadtzeitung, Beruf). Zehn Ketten, altersgerecht
   gestaffelt: Kinder bekommen nur kindgerechte Anfänge (Versprechen,
   Brieftasche, gerettetes Tier, Lehrer/in, Rivalin), Schuld und
   Investor sind Erwachsenen-Sachen, Unterwelt kommt nicht vor.
   Zustand additiv in p.chain, alte Saves laden unverändert. Höchstens
   drei offene Geschichten gleichzeitig, Anfänge mindestens drei Jahre
   auseinander, jede Kette einmal pro Leben. */
const GK_MAXOPEN=3,GK_MAXDONE=12;
function gkEnsure(){if(!p)return null;
  if(!p.chain||typeof p.chain!=='object')p.chain={};
  const C=p.chain;
  if(!Array.isArray(C.open))C.open=[];
  if(!Array.isArray(C.done))C.done=[];
  if(!C.seen||typeof C.seen!=='object')C.seen={};
  if(C.lastSeedY==null)C.lastSeedY=-99;
  if(C.lastRetY==null)C.lastRetY=-99;
  if(C.n==null)C.n=0;
  return C}
const gkDef=id=>GK_DEFS.find(d=>d.id===id)||null;
/* Deterministische Chance ohne RNG-Verbrauch (wie bzChance/srChance) */
function gkHash(salt){const h=Math.abs(Math.sin((p.seed||7)*12.9898+p.age*78.233+salt*37.719)*43758.5453);
  return h-Math.floor(h)}
function gkName(full){const first=pick(ch(.5)?FN:MN);
  return full?first+' '+pick(LN.filter(x=>x!==p.last)):first}
function gkHead(t,x){if(p.age<16)return;
  try{if(typeof srHeadline==='function')srHeadline(t,x,'leute')}catch(e){errLog(e,'geschichten-zeitung')}}
function gkMem(id,t,v,q){try{if(typeof bzRemember==='function')bzRemember(id,t,v,q)}catch(e){errLog(e,'geschichten-erinnerung')}}
function gkJobPerf(n){if(p.job)p.job.perf=clamp((p.job.perf||50)+n,0,100)}
/* Geschichte säen: Wahl (Ton), Person und Betrag merken, Rückkehr-Alter würfeln */
function gkSow(id,tone,name,amt,what,extra){const C=gkEnsure(),d=gkDef(id);
  if(!C||!d||C.seen[id])return null;
  C.seen[id]=p.age;
  const retAge=Math.min(92,Math.max(p.age+R(d.ret[0],d.ret[1]),d.retMin||0));
  const e={uid:++C.n,id,tone,name:name||'',amt:amt||0,what:what||'',
    seedAge:p.age,retAge,extra:extra||null};
  C.open.push(e);
  log('Eine Geschichte beginnt: '+d.n+' (mit '+p.age+'). Wie sie ausgeht, weißt du noch nicht.');
  return e}
/* Auflösung: Geschichte wandert ins Archiv, bleibt auf der Geschichten-Karte sichtbar */
function gkFinish(e){const C=gkEnsure();if(!C||!e)return;
  C.open=C.open.filter(x=>x.uid!==e.uid);
  C.done.unshift({id:e.id,name:e.name,seedAge:e.seedAge,endAge:p.age,tone:e.tone});
  if(C.done.length>GK_MAXDONE)C.done.length=GK_MAXDONE}
/* Zahlen oder Geschichte offen lassen (sie meldet sich nächstes Jahr wieder) */
function gkPay(e,amt){if(p.money<amt){e.keep=true;return false}
  p.money-=amt;return true}
const GK_DEFS=[
{id:'bahnhof',cat:'Stadt',n:'Der Fremde am Bahnhof',ico:'🚉',min:18,max:55,ret:[6,18],retMin:24,
 seed(){const n=gkName(true),ticket=px$(60);return{name:n,t:'🚉 Ein Fremder am Bahnhof',
  x:'Am Bahnhof steht '+n+', Koffer in der Hand, Blick zur Anzeige: Der Zug ist weg, das Portemonnaie auch. „Ich muss heute noch in die nächste Stadt. Es geht um alles.“',
  opts:[
   ['Ticket kaufen und zuhören ('+eur(ticket)+')','gut','du hast einem Fremden am Bahnhof das Ticket gekauft und ihm zugehört',
    ()=>{p.money-=ticket;add('gl',4);return n+' erzählt von einer Idee, die niemand finanzieren will. Beim Abschied: „Das vergesse ich Ihnen nie.“'}],
   ['Den Weg zum Service-Schalter zeigen','neutral','du hast einem Fremden am Bahnhof nur den Weg gezeigt',
    ()=>{add('gl',1);return n+' bedankt sich höflich und eilt davon. Ein Gesicht unter tausenden.'}],
   ['200 € fürs Koffer-Tragen verlangen','schlecht','du hast einem Fremden am Bahnhof 200 € fürs Koffer-Tragen abgenommen',
    ()=>{p.money+=px$(200);add('gl',-2);return n+' zahlt schweigend und schaut dich lange an. „Interessant. So sind Sie also.“'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  const offer=px$(gut?R(12,30)*1000:8000);
  return{t:'🚉 Der Fremde ist zurück',
   x:e.name+' steht in deiner Stadt — inzwischen Investor, die Idee von damals ist eine Firma mit hundert Leuten. '+
    (gut?'„Ohne Ihr Ticket wäre ich nie angekommen. Jetzt will ich mich revanchieren: '+eur(offer)+' Beteiligung, einfach so.“':
     schlecht?'„Ich erkenne Sie wieder. Der Bahnhof, die 200 €. Meine Firma läuft trotzdem — und ich frage mich, ob Sie sich geändert haben.“':
     '„Sie haben mir damals den Weg gezeigt. Kleinigkeit für Sie, Wendepunkt für mich. Ich habe ein Angebot für Sie.“'),
   opts:[
    ['Hand drauf — wir machen das zusammen',()=>{
      if(schlecht){add('gl',-5);return e.name+' zieht die Hand zurück. „Erst hätte ich gern ein ehrliches Wort gehört.“ Das Angebot ist weg.'}
      p.money+=offer;addRuf(4);add('gl',8);
      gkHead('Vom Bahnhofsticket zur Beteiligung',p.first+' '+p.last+' half einst einem Fremden — jetzt investiert '+e.name+' in '+(p.g==='w'?'ihre':'seine')+' Zukunft.');
      return eur(offer)+' und ein Partner, der sein Wort hält. Manche Tickets zahlen sich aus.'}],
    ['Ehrlich bleiben und klein anfangen',()=>{
      const amt=px$(schlecht?2000:5000);p.money+=amt;addRuf(3);add('gl',6);
      return (schlecht?'Du entschuldigst dich für damals. '+e.name+' nickt langsam: „Gut. Dann fangen wir sauber an.“ ':'')+
        eur(amt)+' Startkapital und ein Kontakt, der zählt.'}],
    ['Mehr fordern — er hat es ja',()=>{
      if(ch(.35)){const amt=px$(R(25,45)*1000);p.money+=amt;add('gl',5);
        return e.name+' lacht und erhöht tatsächlich: '+eur(amt)+'. Mut wird manchmal belohnt.'}
      addRuf(-3);add('gl',-4);
      return e.name+' steht auf. „Gier war schon damals Ihr Problem.“ Weg ist er.'}]]}}},
{id:'rivalin',cat:'Jugend',n:'Die Schul-Rivalin',ico:'⚔️',min:10,max:17,ret:[10,20],retMin:24,
 seed(){const n=(p.rival&&p.rival.n)||gkName(true);return{name:n,t:'⚔️ Kopf an Kopf mit '+n.split(' ')[0],
  x:'Wettbewerb an der Schule, letzte Runde: '+n+' gewinnt — knapp, vor allen. Er/Sie schaut zu dir rüber, halb stolz, halb unsicher, wie du reagierst.',
  opts:[
   ['Fair gratulieren, vor allen','gut','du hast '+n+' nach der Niederlage fair gratuliert',
    ()=>{add('gl',3);gkMem('rival','Du hast fair gratuliert, als er/sie gewonnen hatte',2,'„Das hätte ich nicht gekonnt.“');
      return n+' ist kurz sprachlos. „Danke. Ehrlich.“ Aus Rivalen werden fast Freunde.'}],
   ['So tun, als wäre nichts','neutral','du hast '+n+'s Sieg einfach übergangen',
    ()=>{add('gl',-2);return 'Du gehst einfach. '+n+' schaut dir nach. Vergessen wird das nicht.'}],
   ['Lästern: „War doch nur Glück“','schlecht','du hast über '+n+'s Sieg gelästert, statt zu gratulieren',
    ()=>{add('gl',2);gkMem('rival','Du hast den Sieg kleingeredet, statt zu gratulieren',-2,'„Nur Glück, ja?“');
      return 'Ein paar lachen mit. '+n+' hört es. Der Blick sagt: Das merke ich mir.'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  return{t:'⚔️ Deine Rivalin ist jetzt Chefin',
   x:(p.job?'Neue Leitung in deiner Firma — und du kennst das Gesicht: '+e.name+', deine Schul-Rivalin, ist ab heute deine Chefin.':
      'Beim Bewerbungsgespräch öffnet sich die Tür: '+e.name+', deine Schul-Rivalin, leitet inzwischen die Firma.')+
    (gut?' Sie lächelt: „Du hast mir damals fair gratuliert. So jemanden brauche ich im Team.“':
     schlecht?' Sie schaut dich kühl an: „Nur Glück, sagtest du damals. Mal sehen, was du kannst.“':
     ' „Lange her“, sagt sie. „Mal sehen, was aus uns geworden ist.“'),
   opts:[
    ['Gratulieren und zusammenarbeiten',()=>{
      gkJobPerf(15);const bonus=px$(gut?6000:3000);p.money+=bonus;add('gl',7);
      gkMem('rival','Aus Rivalen wurde ein Team — du hast gratuliert und angepackt',2);
      if(p.rival&&gut)p.rival.friend=true;
      return 'Ihr seid ein starkes Team. Bonus: '+eur(bonus)+'. Die Schulzeit ist endgültig vorbei.'}],
    ['Die alten Zeiten ehrlich ansprechen',()=>{
      add('gl',6);addRuf(2);
      gkMem('rival',schlecht?'Du hast dich für damals entschuldigt — ehrlich und ohne Ausreden':'Ihr habt ehrlich über die Schulzeit geredet',3,'„Schwamm drüber. Wirklich.“');
      if(p.rival)p.rival.friend=true;gkJobPerf(8);
      return 'Ein langes Gespräch, dann ein Lachen über früher. Manche Rechnungen begleicht man mit Worten.'}],
    [p.job?'Stolz kündigen':'Das Angebot stolz ablehnen',()=>{
      if(p.job){log('Du hast gekündigt, statt unter '+e.name+' zu arbeiten.');p.job=null}
      add('gl',2);gkMem('rival','Du bist gegangen, statt zusammenzuarbeiten',-1);
      return 'Du gehst mit erhobenem Kopf — und ohne Plan B. Stolz hat seinen Preis.'}]]}}},
{id:'geheimnis',cat:'Freunde',n:'Das Geheimnis',ico:'🤫',min:14,max:50,ret:[5,15],
 seed(){const n=p.friend||gkName(false);return{name:n,t:'🤫 Ein Geheimnis',
  x:n+' nimmt dich beiseite, Stimme fast ein Flüstern: „Ich muss dir was erzählen. Aber niemand darf es wissen. Versprichst du mir das?“ Es ist etwas, das ein Leben verändern kann.',
  opts:[
   ['Versprechen — und halten','gut','du hast '+n+'s Geheimnis für dich behalten',
    ()=>{add('gl',3);gkMem('freund','Du hast das Geheimnis behalten, all die Jahre',3,'„Dir kann man vertrauen.“');
      return 'Du hörst zu, nickst, und sprichst nie wieder darüber. '+n+' atmet auf.'}],
   ['„Ich versuche es“','neutral','du hast '+n+' nur ein halbes Versprechen gegeben',
    ()=>{add('gl',-1);return n+' schaut dich lange an. „Versuchen reicht hoffentlich.“'}],
   ['Später weitererzählen','schlecht','du hast '+n+'s Geheimnis weitererzählt',
    ()=>{add('gl',3);gkMem('freund','Du hast das Geheimnis weitererzählt',-3,'„Ich habe dir vertraut.“');
      return 'Es ist eine gute Geschichte, alle hören zu. Nur '+n+' lacht nicht mit.'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  return{t:'🤫 Das Geheimnis ist draußen',
   x:'Die ganze Stadt spricht darüber: '+e.name+'s Geheimnis ist ans Licht gekommen. '+
    (schlecht?e.name+' steht vor deiner Tür: „Es hat Jahre gedauert. Aber ich weiß, von wem es kam.“':
     gut?e.name+' ruft an, Stimme zitternd: „Du warst die einzige Person, die es wusste — und du hast geschwiegen. Jetzt brauche ich dich.“':
     e.name+' meldet sich: „Es ist raus. Ich weiß nicht mal, ob durch dich. Hilfst du mir?“'),
   opts:[
    ['Öffentlich zu '+e.name+' stehen',()=>{
      addRuf(5);add('gl',6);gkMem('freund','Als das Geheimnis rauskam, bist du öffentlich zu ihm/ihr gestanden',3);
      gkHead(p.first+' '+p.last+' steht zu '+e.name,'Als die Stadt tuschelte, stellte sich '+p.first+' '+p.last+' vor '+(p.g==='w'?'ihre Freundin':'seinen Freund')+' statt wegzuschauen.');
      return 'Es kostet dich ein paar schiefe Blicke — und bringt dir einen Freund fürs Leben.'}],
    ['Schweigen und Abstand halten',()=>{
      add('gl',-5);gkMem('freund','Als es hart wurde, warst du nicht da',-2);
      return 'Du sagst nichts. '+e.name+' versteht die Botschaft auch so.'}],
    ['Alles leugnen',()=>{
      if(schlecht){addRuf(-6);add('gl',-4);
        gkHead('Streit um ein altes Geheimnis',e.name+' wirft '+p.first+' '+p.last+' vor, ein anvertrautes Geheimnis verraten zu haben.');
        return 'Niemand glaubt dir. Die Stadt hat ein gutes Gedächtnis.'}
      add('gl',-3);gkMem('freund','Du hast so getan, als wüsstest du von nichts',-1);
      return 'Du tust ahnungslos. Es fühlt sich trotzdem falsch an.'}]]}}},
{id:'schuld',cat:'Geld',n:'Die alte Schuld',ico:'🧾',min:18,max:60,ret:[5,15],
 can:()=>p.money<30000,
 seed(){const n=gkName(true),amt=px$(R(2,5)*1000);return{name:n,amt,t:'🧾 Geld in der Not',
  x:'Dein Konto ist leer, die Rechnung nicht. '+n+', ein alter Bekannter, legt dir '+eur(amt)+' auf den Tisch: „Nimm. Zahl es zurück, wenn du kannst. Ich vertraue dir.“',
  opts:[
   ['Annehmen, Vertrag und Zinsen versprechen','gut','du hast dir '+eur(amt)+' von '+n+' geliehen und die Rückzahlung schriftlich versprochen',
    ()=>{p.money+=amt;add('gl',2);return 'Ihr schreibt es auf, Handschlag dazu. '+eur(amt)+' retten deinen Monat.'}],
   ['Annehmen: „Irgendwann, versprochen“','neutral','du hast dir '+eur(amt)+' von '+n+' geliehen, Rückzahlung irgendwann',
    ()=>{p.money+=amt;return eur(amt)+' auf dem Konto. An die Rückzahlung denkst du später. Viel später.'}],
   ['Annehmen und innerlich abschreiben','schlecht','du hast dir '+eur(amt)+' von '+n+' geliehen und nie ans Zurückzahlen gedacht',
    ()=>{p.money+=amt;add('gl',3);return eur(amt)+' geschenkt, so fühlt es sich an. '+n+' wird das anders sehen.'}]]}},
 back(e){const due=Math.round(e.amt*1.3),half=Math.round(due/2);
  const schlecht=e.tone==='schlecht';
  return{t:'🧾 Die alte Schuld',
   x:e.name+' steht vor deiner Tür, den alten Zettel in der Hand. „'+eur(e.amt)+' waren es damals. Mit allem drum und dran sind es jetzt '+eur(due)+'. Ich habe lange gewartet.“'+
    (schlecht?' Sein Blick sagt: Und du hast gehofft, ich vergesse es.':''),
   opts:[
    ['Alles zurückzahlen, plus Dank ('+eur(due+px$(500))+')',()=>{
      if(!gkPay(e,due+px$(500)))return 'Du hast das Geld gerade nicht zusammen. '+e.name+' gibt dir noch ein Jahr — das letzte.';
      addRuf(5);add('gl',7);
      return 'Bezahlt, mit Zinsen und einem ehrlichen Danke. '+e.name+' zerreißt den Zettel: „Wir sind quitt. Und Freunde.“'}],
    ['Die Hälfte zahlen, Rest in Raten ('+eur(half)+')',()=>{
      if(!gkPay(e,half))return 'Nicht mal die Hälfte geht gerade. '+e.name+' geht kopfschüttelnd — nächstes Jahr steht er wieder da.';
      addRuf(1);add('gl',3);
      return e.name+' nickt langsam. „Okay. Aber diesmal zählt es.“'}],
    ['Abwimmeln: „Welche Schuld?“',()=>{
      addRuf(-6);add('gl',-5);
      gkHead('Streit um alte Schulden',e.name+' erzählt in der ganzen Stadt, '+p.first+' '+p.last+' wolle eine alte Schuld nicht begleichen.');
      return 'Du schlägst die Tür zu. Die Geschichte macht die Runde — ohne dich.'}]]}}},
{id:'liebe',cat:'Liebe',n:'Die erste Liebe',ico:'💌',min:15,max:25,ret:[10,25],retMin:28,
 seed(){const n=gkName(false);return{name:n,t:'💌 Abschied von '+n,
  x:n+', deine erste große Liebe, zieht weg — weit weg. Am Bahnsteig, letzter Zug, tausend ungesagte Sachen. „Schreibst du mir?“, fragt '+n+'.',
  opts:[
   ['Ehrlich Abschied nehmen und schreiben','gut','du hast dich ehrlich von '+n+' verabschiedet und geschrieben',
    ()=>{add('gl',-2);return 'Tränen, ein langer Brief, noch einer. Dann wird es still — aber gut still.'}],
   ['Freundschaft versprechen','neutral','du hast '+n+' Freundschaft versprochen, als er/sie wegzog',
    ()=>{add('gl',1);return '„Freunde für immer“, sagt ihr. Ob das geht, weiß keiner von euch.'}],
   ['Sich einfach nie melden','schlecht','du hast dich bei '+n+' nach dem Abschied nie gemeldet',
    ()=>{add('gl',2);return 'Kein Brief, keine Nachricht. Irgendwann hört auch das schlechte Gewissen auf. Fast.'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  return{t:'💌 '+e.name+' ist zurück',
   x:e.name+' ist wieder in der Stadt — älter, ruhiger, mit demselben Lächeln. '+
    (gut?'„Deine Briefe habe ich noch. Alle.“':
     schlecht?'„Du hast nie geschrieben. Ich habe trotzdem oft an dich gedacht. Komisch, oder?“':
     '„Freunde für immer, war der Plan. Prüfen wir das?“'),
   opts:[
    ['Kaffee und ehrlich reden',()=>{
      add('gl',8);gkMem('ex'+e.seedAge,'Das Wiedersehen nach all den Jahren — ehrlich und warm',2);
      const o=p.bz&&p.bz.people['ex'+e.seedAge];if(o)o.name=e.name;
      return 'Drei Stunden, zwei Leben, ein Tisch. Manche Kapitel enden gut, auch ohne Fortsetzung.'}],
    ['Alte Gefühle zulassen',()=>{
      if(p.partner){p.partner.rel=clamp(p.partner.rel-18,0,100);add('gl',-4);
        gkMem('partner','Die erste Liebe war zurück — und du hast es nicht bei Kaffee belassen',-2);
        return 'Ein Abend zu viel. Zuhause wartet jemand, der das nicht verdient hat. Die Stimmung ist eisig.'}
      newPartner(65);p.partner.name=e.name;add('gl',12);
      gkHead('Alte Liebe, neues Kapitel',p.first+' '+p.last+' und '+e.name+' — nach Jahren wieder ein Paar.');
      return 'Es funkt wie damals, nur erwachsener. Ihr seid wieder zusammen.'}],
    ['Das Kapitel freundlich schließen',()=>{
      add('gl',4);gkMem('ex'+e.seedAge,'Ihr habt das Kapitel freundlich geschlossen',1);
      const o=p.bz&&p.bz.people['ex'+e.seedAge];if(o)o.name=e.name;
      return 'Ein letztes Lächeln, ein ehrliches „Mach’s gut“. Das war’s — und es ist okay.'}]]}}},
{id:'brieftasche',cat:'Stadt',n:'Die gefundene Brieftasche',ico:'👛',min:8,max:60,ret:[6,20],
 seed(){const n=gkName(true),amt=px$(p.age<14?50:p.age<18?120:400);
  return{name:n,amt,t:'👛 Eine Brieftasche auf dem Gehweg',
  x:'Auf dem Gehweg liegt eine Brieftasche. Darin: '+eur(amt)+' und ein Ausweis von '+n+'. Niemand hat gesehen, wie du sie aufgehoben hast.',
  opts:[
   ['Zurückgeben, mit allem drin','gut','du hast '+n+'s Brieftasche mit '+eur(amt)+' zurückgegeben',
    ()=>{add('gl',5);return n+' ist fassungslos vor Freude: „Das gibt es noch? Das vergesse ich nie.“'}],
   ['Liegen lassen und weitergehen','neutral','du hast '+n+'s Brieftasche liegen lassen',
    ()=>{add('gl',-1);return 'Du gehst weiter. Irgendjemand wird sie schon finden. Hoffentlich der Richtige.'}],
   ['Geld nehmen, Ausweis wegwerfen','schlecht','du hast '+eur(amt)+' aus '+n+'s Brieftasche genommen',
    ()=>{p.money+=amt;add('gl',2);return eur(amt)+' mehr in deiner Tasche. Der Ausweis landet im Gebüsch. Niemand hat es gesehen. Oder?'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  if(schlecht){const due=e.amt*3;return{t:'👛 '+e.name+' erkennt dich',
   x:e.name+' spricht dich an, ganz ruhig: „Die Brieftasche. Damals. Eine Kamera hat alles gesehen, ich habe nur nie Anzeige erstattet. Jetzt hätte ich gern mein Geld zurück — '+eur(due)+', mit Zinsen fürs Warten.“',
   opts:[
    ['Entschuldigen und zahlen ('+eur(due)+')',()=>{
      if(!gkPay(e,due))return 'Du hast das Geld gerade nicht. '+e.name+': „Ein Jahr. Dann Anzeige.“';
      add('gl',4);addRuf(2);
      return 'Du zahlst und entschuldigst dich ehrlich. '+e.name+' nickt: „Damit ist es erledigt.“'}],
    ['Leugnen',()=>{
      addRuf(-5);add('gl',-4);
      gkHead('Alte Brieftasche, neuer Ärger',e.name+' wirft '+p.first+' '+p.last+' vor, einst eine gefundene Brieftasche geplündert zu haben.');
      return 'Du leugnest alles. '+e.name+' lächelt dünn und geht zur Zeitung.'}],
    ['Die Hälfte anbieten ('+eur(Math.round(due/2))+')',()=>{
      if(!gkPay(e,Math.round(due/2)))return 'Nicht mal die Hälfte geht. '+e.name+' wartet nicht ewig.';
      addRuf(-1);add('gl',1);
      return e.name+' nimmt das Geld und geht. Frieden fühlt sich anders an.'}]]}}
  const gift=px$(gut?R(4,10)*1000:2000);
  return{t:'👛 Wiedersehen mit '+e.name,
   x:e.name+' erkennt dich sofort: '+(gut?'„Die Brieftasche! Sie haben mir damals alles zurückgegeben. Jetzt geht es mir gut — und ich revanchiere mich: '+eur(gift)+'.“':
    '„Sie haben meine Brieftasche damals liegen lassen, stimmt’s? Ein ehrlicher Finder hat sie gebracht. Trotzdem: schön, Sie zu sehen.“'),
   opts:[
    ['Die Hilfe dankbar annehmen',()=>{
      p.money+=gift;add('gl',7);addRuf(2);
      if(gut)gkHead('Ehrlichkeit zahlt sich aus',e.name+' bedankt sich Jahre später bei '+p.first+' '+p.last+' für eine zurückgebrachte Brieftasche.');
      return eur(gift)+' und ein warmes Gefühl: Ehrlich währt am längsten.'}],
    ['Bescheiden ablehnen',()=>{
      add('gl',6);addRuf(4);
      gkHead('Bescheidenheit in der Stadt',p.first+' '+p.last+' lehnte eine Belohnung für eine alte Ehrlichkeit ab.');
      return '„Das war doch selbstverständlich.“ '+e.name+' erzählt es trotzdem überall.'}],
    ['Um einen großen Gefallen bitten',()=>{
      if(ch(.4)){const amt=px$(R(10,20)*1000);p.money+=amt;add('gl',4);
        return e.name+' hilft tatsächlich großzügig: '+eur(amt)+'.'} 
      addRuf(-2);add('gl',-3);
      return e.name+' schaut enttäuscht. „Dafür war die Ehrlichkeit also gut.“'}]]}}},
{id:'nachbarskind',cat:'Nachbarschaft',n:'Das Nachbarskind',ico:'🏠',min:18,max:55,ret:[12,25],
 seed(){const n=gkName(false);return{name:n,t:'🏠 Das Nachbarskind',
  x:n+', neun Jahre, steht vor deiner Tür: Fahrrad kaputt, Mathe-Aufgaben unverständlich, Eltern noch bei der Arbeit. „Kannst du mir helfen? Bitte?“',
  opts:[
   ['Zeit nehmen und helfen','gut','du hast dem Nachbarskind '+n+' geholfen, als es vor deiner Tür stand',
    ()=>{add('gl',5);return 'Fahrrad repariert, Mathe erklärt, Kakao dazu. '+n+' strahlt: „Du bist der/die Beste!“'}],
   ['Kurz helfen, dann weiter','neutral','du hast dem Nachbarskind '+n+' nur kurz geholfen',
    ()=>{add('gl',1);return 'Fünf Minuten, das Nötigste. '+n+' sagt brav danke und geht.'}],
   ['Wegschicken: „Keine Zeit“','schlecht','du hast das Nachbarskind '+n+' vor der Tür weggeschickt',
    ()=>{add('gl',-2);return 'Die Tür fällt zu. Draußen hört man noch kurz das kaputte Fahrrad klappern.'}]]}},
 back(e){const gut=e.tone==='gut',schlecht=e.tone==='schlecht';
  const role=pick(['Ärztin/Arzt im Klinikum','Handwerker/in mit eigener Firma','Bürgermeister/in der Nachbarstadt','Lehrer/in an deiner alten Schule']);
  return{t:'🏠 '+e.name+' ist erwachsen',
   x:e.name+', das Nachbarskind von damals, steht wieder vor deiner Tür — inzwischen '+role+'. '+
    (gut?'„Du hast mir damals geholfen, als ich neun war. Jetzt bin ich dran. Was brauchst du?“':
     schlecht?'„Du hast mich damals weggeschickt. Ich habe es trotzdem geschafft. Ich wollte nur, dass du das weißt.“':
     '„Fünf Minuten hast du dir damals genommen. Mehr als die meisten.“'),
   opts:[
    ['Die Hilfe annehmen',()=>{
      if(schlecht){add('gl',-3);return e.name+' hilft trotzdem — kurz und kühl. Manche Türen bleiben einen Spalt offen.'}
      add('ge',5);add('gl',8);const amt=px$(3000);p.money+=amt;
      return e.name+' kümmert sich um alles: Termine, Hilfe, '+eur(amt)+' Ersparnis. Gute Taten kommen zurück.'}],
    ['Gemeinsam etwas fürs Viertel tun ('+eur(px$(2000))+')',()=>{
      if(!gkPay(e,px$(2000)))return 'Dafür fehlt dir gerade das Geld. '+e.name+': „Dann nächstes Jahr. Versprochen.“';
      addRuf(6);add('gl',8);
      gkHead('Zwei Generationen, ein Viertel',p.first+' '+p.last+' und '+e.name+' machen gemeinsam etwas für die Nachbarschaft.');
      return 'Ein Fest, neue Bänke, leuchtende Kinderaugen. Das Viertel dankt es euch.'}],
    ['Stolz ablehnen',()=>{
      add('gl',-2);return '„Ich schaffe das allein.“ '+e.name+' nickt und geht. Die Tür fällt leise zu.'}]]}}},
{id:'versprechen',cat:'Freunde',n:'Das Versprechen',ico:'🌳',min:6,max:16,ret:[12,25],retMin:24,
 seed(){const n=p.friend?p.friend.split(' ')[0]:gkName(false);return{name:n,t:'🌳 Ein Versprechen unter dem Baum',
  x:'Unter dem alten Baum im Park vergrabt ihr eine Zeitkapsel: Zettel, ein Foto, ein Kronkorken. '+n+' schaut dich ernst an: „Versprich mir: Wenn wir groß sind, graben wir sie zusammen aus. Egal was ist.“',
  opts:[
   ['Hand drauf — versprochen','gut','du hast '+n+' versprochen, die Zeitkapsel als Erwachsene zusammen auszugraben',
    ()=>{add('gl',5);gkMem('freund','Das Versprechen unter dem Baum — Handschlag und Zeitkapsel',2,'„Egal was ist.“');
      return 'Handschlag, Spucke drauf, wie es sich gehört. Die Kapsel wartet unter dem Baum.'}],
   ['„Mal sehen, okay?“','neutral','du hast '+n+' nur ein „Mal sehen“ gegeben',
    ()=>{add('gl',-1);return n+' zuckt mit den Schultern. „Mal sehen ist kein Versprechen.“'}],
   ['Lachen: „Kinderkram“','schlecht','du hast über '+n+'s Versprechen gelacht',
    ()=>{add('gl',2);gkMem('freund','Du hast über das Versprechen gelacht',-2);
      return n+' gräbt die Kapsel allein ein. Du schaust zu und fühlst dich komisch.'}]]}},
 back(e){const schlecht=e.tone==='schlecht',cost=px$(1500);
  return{t:'🌳 Die Zeitkapsel',
   x:e.name+' steht vor deiner Tür, eine Schaufel in der Hand: '+
    (schlecht?'„Du hast damals gelacht. Die Kapsel liegt trotzdem noch da. Kommst du mit — oder lachst du wieder?“':
     '„Der Baum steht noch. Die Kapsel auch. Heute graben wir sie aus — wie versprochen.“'),
   opts:[
    ['Versprechen einlösen ('+eur(cost)+' fürs Wiedersehen)',()=>{
      if(!gkPay(e,cost))return 'Gerade fehlt dir das Geld für die Fahrt. '+e.name+': „Die Kapsel wartet schon so lange. Ein Jahr mehr geht auch.“';
      add('gl',10);gkMem('freund','Ihr habt die Zeitkapsel ausgegraben — wie versprochen',3,'„Egal was ist. Hat gestimmt.“');
      gkHead('Zeitkapsel nach Jahren geöffnet',p.first+' '+p.last+' und '+e.name+' gruben ihre Kindheits-Zeitkapsel aus.');
      return 'Zettel, Foto, Kronkorken — und ihr zwei, lachend wie damals. Versprechen gehalten.'}],
    ['Verschieben: „Gerade passt es nicht“',()=>{
      add('gl',-3);gkMem('freund','Das Wiedersehen hast du verschoben',-1);
      return e.name+' stellt die Schaufel ab. „Irgendwann ist auch ein Versprechen. Nur kein gutes.“'}],
    ['Absagen',()=>{
      add('gl',-5);gkMem('freund','Du hast das Versprechen gebrochen',-2);
      return 'Die Kapsel bleibt unter dem Baum. Und irgendwas in dir auch.'}]]}}},
{id:'tier',cat:'Haustier',n:'Das gerettete Tier',ico:'🐾',min:6,max:55,ret:[5,12],
 seed(){const n=pick(['Minka','Bello','Luna','Rocky','Kira','Felix']),owner=gkName(true);
  const cost=p.age>=18?px$(150):0;
  return{name:owner,t:'🐾 Ein verletztes Tier',extra:{owner,animal:n},
  x:'Im Park sitzt eine verletzte Katze/ein verletzter Hund, zitternd, mit Halsband: „'+n+'“. Weit und breit kein Mensch. Das Tier schaut dich an.',
  opts:[
   ['Zum Tierarzt bringen'+(cost?' ('+eur(cost)+')':' — Mama und Papa helfen'),'gut','du hast das verletzte Tier '+n+' zum Tierarzt gebracht',
    ()=>{p.money-=cost;add('gl',6);return 'Der Tierarzt versorgt '+n+'. Später meldet sich '+owner+': „Sie haben mein Tier gerettet!“'}],
   ['Futter geben und weitergehen','neutral','du hast '+n+' nur Futter gegeben und bist weitergegangen',
    ()=>{add('gl',-1);return n+' frisst gierig. Du gehst weiter und hoffst, dass jemand anderes hilft.'}],
   ['Ignorieren','schlecht','du bist an dem verletzten Tier '+n+' vorbeigegangen',
    ()=>{add('gl',-3);return 'Du gehst vorbei. Das Zittern bleibt dir im Kopf, den ganzen Tag.'}]]}},
 back(e){const schlecht=e.tone==='schlecht',owner=(e.extra&&e.extra.owner)||'Die Besitzerin';
  const animal=(e.extra&&e.extra.animal)||'das Tier';
  return{t:'🐾 '+owner+' und '+animal,
   x:owner+' leitet inzwischen das Tierheim der Stadt und erkennt dich: '+
    (schlecht?'„'+animal+' wurde damals von jemand anderem gerettet. Ich weiß, dass du vorbeigegangen bist. Aber jeder kann sich ändern.“':
     '„'+animal+' ist alt geworden, aber glücklich — dank dir. Unser Tierheim braucht Menschen wie dich.“'),
   opts:[
    ['Ein junges Tier aus dem Tierheim adoptieren',()=>{
      if((p.pets||[]).length>=4){add('gl',4);return 'Zuhause ist schon voll genug — du wirst Patin/Pate statt Besitzer/in.'}
      adoptPet('katze',true);p.pets[p.pets.length-1].n=animal+' II';
      add('gl',9);gkHead('Gerettet, Jahre später',p.first+' '+p.last+' adoptierte ein Tier aus dem Tierheim von '+owner+'.');
      return animal+' II zieht bei dir ein. Der Kreis schließt sich.'}],
    ['Spenden und ehrenamtlich helfen ('+eur(px$(1000))+')',()=>{
      if(!gkPay(e,px$(1000)))return 'Die Spende geht gerade nicht. '+owner+': „Komm einfach vorbei. Hände helfen auch.“';
      addRuf(4);add('gl',7);
      return 'Deine Spende und deine Wochenenden im Tierheim machen einen Unterschied.'}],
    ['Nur das Foto anschauen',()=>{
      add('gl',3);return owner+' zeigt dir ein Foto von '+animal+', grau um die Schnauze, zufrieden. Manchmal reicht das.'}]]}}},
{id:'lehrer',cat:'Jugend',n:'Die Lehrerin / der Lehrer',ico:'🎓',min:10,max:18,ret:[15,30],retMin:30,
 seed(){const n=(p.bz&&p.bz.mentor)||gkName(true);return{name:n,t:'🎓 „Aus dir wird was“',
  x:n+', deine Lehrerin/dein Lehrer, legt dir nach der Stunde ein Buch auf den Tisch: „Lies das. Du kannst mehr, als du glaubst. Ich sehe das.“',
  opts:[
   ['Dich reinhängen und das Buch lesen','gut','du hast dich reingehängt, weil '+n+' an dich geglaubt hat',
    ()=>{add('in',4);add('gl',4);gkMem('mentor','Du hast das Buch gelesen und dich reingehängt',2,'„Siehst du? Geht doch.“');
      return 'Das Buch verändert was in deinem Kopf. Deine Noten auch.'}],
   ['Das Buch ins Regal stellen','neutral','du hast '+n+'s Buch nie gelesen',
    ()=>{add('gl',-1);return 'Das Buch steht im Regal und schaut dich an. Jahrelang.'}],
   ['Frech antworten','schlecht','du hast '+n+' frech geantwortet, statt das Buch zu nehmen',
    ()=>{add('gl',2);gkMem('mentor','Du warst frech, als er/sie an dich geglaubt hat',-2);
      return 'Ein paar lachen. '+n+' sagt nichts und nimmt das Buch wieder mit.'}]]}},
 back(e){const schlecht=e.tone==='schlecht';
  return{t:'🎓 Wiedersehen mit '+e.name,
   x:e.name+' ist im Ruhestand. Die Schule feiert ein Jubiläum und sammelt für eine neue Bibliothek. '+
    (schlecht?'„Du warst damals frech zu mir“, sagt er/sie lächelnd. „Und trotzdem bin ich gespannt, was aus dir wurde.“':
     '„Ich habe immer gewusst, dass aus dir was wird“, sagt er/sie. „Erzähl mir alles.“'),
   opts:[
    ['Bibliothek mitstiften und Rede halten ('+eur(px$(3000))+')',()=>{
      if(!gkPay(e,px$(3000)))return 'Die Stiftung geht gerade nicht. '+e.name+': „Dann halt die Rede. Die zählt mehr.“';
      addRuf(6);add('gl',9);gkMem('mentor','Du hast die Schulbibliothek mitgestiftet und eine Dankesrede gehalten',3);
      gkHead('Dank nach Jahrzehnten',p.first+' '+p.last+' stiftete für die Bibliothek der alten Schule — zu Ehren von '+e.name+'.');
      return 'Deine Rede rührt den Saal. '+e.name+' wischt sich eine Träne weg.'}],
    ['Besuch mit Blumen und Zeit',()=>{
      p.money-=px$(100);add('gl',8);gkMem('mentor','Du hast ihn/sie im Ruhestand besucht, mit Blumen und Zeit',2);
      return 'Kaffee, Kuchen, alte Geschichten. Manche Lehrer bleiben für immer.'}],
    ['Keine Zeit',()=>{
      add('gl',-4);gkMem('mentor','Für ein Wiedersehen hattest du keine Zeit',-1);
      return 'Du sagst ab. Das Buch im Regal schaut dich wieder an.'}]]}}}
];
/* ---------- Jahreswechsel: Rückkehr zuerst, dann neu säen ---------- */
function gkYear(){if(!p||!p.alive)return;const C=gkEnsure();if(!C)return;
  if(!Array.isArray(p.q))p.q=[];
  // Fällige Rückkehr: eine pro Jahr, nicht im Gefängnis (dann ein Jahr später)
  const due=C.open.filter(e=>e.retAge<=p.age).sort((a,b)=>a.retAge-b.retAge)[0];
  if(due){
    if(p.prison){due.retAge=p.age+1;return}
    if(C.lastRetY!==p.age&&!p.q.some(q=>q.id==='gk_back')){
      C.lastRetY=p.age;p.q.push({id:'gk_back',d:{uid:due.uid}});return}}
  // Neuer Anfang: altersgerecht, Abstand, höchstens drei offene Geschichten
  if(p.age<6||p.prison||C.open.length>=GK_MAXOPEN)return;
  if(p.age-C.lastSeedY<3)return;
  if(p.q.some(q=>q.id==='gk_seed'))return;
  if(gkHash(97)>=.45)return;
  const cand=GK_DEFS.filter(d=>p.age>=d.min&&p.age<=d.max&&!C.seen[d.id]&&
    (!d.can||d.can())&&p.age+d.ret[0]<=92);
  if(!cand.length)return;
  const d=cand[Math.floor(gkHash(101)*cand.length)%cand.length];
  C.lastSeedY=p.age;p.q.push({id:'gk_seed',d:{id:d.id}})}
HOOK.on('year',()=>{try{gkYear()}catch(e){errLog(e,'geschichten-year')}},68,'geschichten');
HOOK.on('prerender',()=>{try{if(p)gkEnsure()}catch(e){errLog(e,'geschichten-ensure')}},68,'geschichten');
/* ---------- Ereignisse: Anfang und Rückkehr ---------- */
QEV.gk_seed=d=>{const def=gkDef(d&&d.id);if(!def)return null;
  const C=gkEnsure();if(C.seen[def.id])return null;
  const s=def.seed();
  return Object.assign(E(s.t,s.x+'\n\n📖 Diese Entscheidung wird eine Geschichte. Wie sie ausgeht, erfährst du erst Jahre später.',
    ()=>!p.prison&&p.age>=def.min-1,
    s.opts.map(([label,tone,what,fx])=>[label,()=>{
      gkSow(def.id,tone,s.name||'',s.amt||0,what,s.extra||null);
      return fx()}])),{cat:def.cat||'Stadt'})};
QEV.gk_back=d=>{const C=gkEnsure();if(!C)return null;
  const e=C.open.find(x=>x.uid===(d&&d.uid))||C.open.find(x=>x.retAge<=p.age);
  if(!e)return null;const def=gkDef(e.id);if(!def)return null;
  const years=Math.max(1,p.age-e.seedAge),b=def.back(e);
  return Object.assign(E(b.t,'Vor '+years+' Jahren, mit '+e.seedAge+': '+e.what+'. Jetzt ist die Geschichte zurück.\n\n'+b.x,
    ()=>!p.prison,
    b.opts.map(([label,fx])=>[label,()=>{e.keep=false;const r=fx();
      if(!e.keep)gkFinish(e);return r}])),{cat:'Spätfolge'})};
/* ---------- Geschichten-Karte in der Leben-App ---------- */
function gkCard(){if(!p||p.age<6)return '';const C=gkEnsure();if(!C)return '';
  if(!C.open.length&&!C.done.length)
    return '<section class="card gkcard"><h2 class="h">📖 Deine Geschichten</h2>'+
      '<p class="note">Kleine Entscheidungen säen Geschichten: der Fremde am Bahnhof, ein Versprechen unter dem Baum, eine gefundene Brieftasche. Jahre später kommen sie zurück — und dann entscheidet sich, wie sie ausgehen.</p></section>';
  let h='<section class="card gkcard"><h2 class="h">📖 Deine Geschichten</h2>';
  if(C.open.length)h+='<div class="gksub">Noch nicht zu Ende erzählt</div>'+C.open.map(e=>{const d=gkDef(e.id);
    return '<div class="gkrow open"><span class="gkico">'+(d?d.ico:'📖')+'</span><span><b>'+esc(d?d.n:e.id)+'</b>'+
      '<small>begonnen mit '+e.seedAge+(e.name?' · '+esc(e.name):'')+' · diese Geschichte ist noch offen</small></span></div>'}).join('');
  if(C.done.length)h+='<div class="gksub">Zu Ende erzählt</div>'+C.done.slice(0,6).map(e=>{const d=gkDef(e.id);
    return '<div class="gkrow done"><span class="gkico">'+(d?d.ico:'📖')+'</span><span><b>'+esc(d?d.n:e.id)+'</b>'+
      '<small>mit '+e.seedAge+' begonnen, mit '+e.endAge+' zu Ende erzählt</small></span></div>'}).join('');
  return h+'</section>'}
HOOK.on('view:app',(h,id)=>{if(id!=='leben')return undefined;
  try{return h+gkCard()}catch(e){errLog(e,'geschichten-view')}},68,'geschichten');
/* ---------- Lebensende: Geschichten-Bilanz ---------- */
HOOK.on('view:death',h=>{try{const C=p&&p.chain;if(!C||!(C.done||[]).length)return undefined;
  const c='<section class="card gkcard"><h2 class="h">📖 Deine Geschichten</h2>'+
    '<p class="note">'+C.done.length+(C.done.length===1?' Geschichte hast du':' Geschichten hast du')+
    ' zu Ende erzählt'+(C.open.length?', '+C.open.length+' blieb'+(C.open.length===1?'':'en')+' offen':'')+
    ': '+C.done.map(e=>{const d=gkDef(e.id);return esc(d?d.n:e.id)+' (mit '+e.seedAge+' → '+e.endAge+')'}).join(', ')+'.</p></section>';
  const a=h.indexOf('id="again"'),i=a>=0?h.lastIndexOf('<button',a):-1;
  return i>=0?h.slice(0,i)+c+h.slice(i):h+c}catch(e){errLog(e,'geschichten-death')}},68,'geschichten');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 40_geschichten.js. */
}
