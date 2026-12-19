/* ================= Saisonale Stadt-Ereignisse (Feste) =================
   Kleine Feste an Jahreszeit und Wetter gekoppelt. Jahreszeit/Wetter kommen
   ausschließlich aus cwState() (Wetter-Modul), keine zweite Bestimmung.
   Andockung: Beim Jahreswechsel (HOOK 'yearR0', also noch vor nextEvent())
   wird höchstens ein Fest pro Spieljahr bestimmt (p.fest, Hinweis in der
   Stadt) und mit 18 % als {id:'fest'} in die normale Ereignis-Warteschlange
   p.q eingereiht. Es erscheint dann wie andere QEV-Ereignisse nach der
   Jahresbilanz – oder jederzeit per Antippen auf den Fest-Hinweis in der
   Stadt (nimmt es aus der Warteschlange). Liegt es ein ganzes Jahr in der
   Warteschlange, ist das Fest vorbei und es verfällt (Jahreszeit passt
   dann nicht mehr, veraltete Einträge werden beim nächsten Fest entfernt).
   Kein Fest im Gefängnis, keins unter 3 Jahren, Kinder erleben es mit den
   Eltern (die zahlen auch).
   Test-Haken: window.__fest.year() erzwingt das Fest des laufenden Jahres. */
const FEST_DEF={
  winter:{titel:'Weihnachtsmarkt',ort:'Altstadt',banner:'Weihnachtsmarkt in der Altstadt'},
  sommer:{titel:'Stadtfest',ort:'Altstadt',banner:'Stadtfest auf dem Marktplatz'},
  herbst:{titel:'Erntefest',ort:'Stadtpark',banner:'Erntefest im Stadtpark'},
  fruehling:{titel:'Frühlingsfest',ort:'Altstadt',banner:'Frühlingsfest in der Altstadt'}};
function festDef(st){const d=Object.assign({},FEST_DEF[st.season]);
  if(st.season==='herbst'&&st.weather==='regen'){d.titel='Herbstmarkt im Regen';d.ort='Altstadt';d.banner='Herbstmarkt in der Altstadt'}
  return d}
function festOpen(){return !!(p&&p.alive&&p.fest&&!p.fest.done&&p.fest.a===p.age&&p.age>=3&&!p.prison&&cwState().season===p.fest.season)}
function festYear(force){if(!p||!p.alive)return null;
  p.q=(p.q||[]).filter(q=>!(q.id==='fest'&&(!q.d||q.d.a!==p.age))); /* verfallene Feste raus */
  if(p.prison||p.age<3)return null;
  if(p.age<13&&p.parentsGone)return null; /* Kinder nur mit Begleitung */
  if(p.fest&&p.fest.a===p.age)return null; /* höchstens eins pro Spieljahr */
  const st=cwState(),d=festDef(st);
  p.fest={a:p.age,season:st.season,weather:st.weather,titel:d.titel,ort:d.ort,banner:d.banner,done:0};
  if(force===true||ch(.18))p.q.push({id:'fest',d:{a:p.age,season:st.season,weather:st.weather}});
  log(d.banner+' von '+cityName(p.seed)+': Das Fest läuft dieses Jahr.');
  return p.fest}
HOOK.on('yearR0',()=>{try{festYear()}catch(e){errLog(e,'saisonfest')}},60,'saisonfest');
/* Beziehungseffekt altersgerecht: Eltern / Freunde / Partner/in */
function festRel(n){if(p.age<13){relUp('mama',Math.ceil(n/2));relUp('papa',Math.ceil(n/2))}
  else if(p.age>=18&&p.partner)p.partner.rel=clamp(p.partner.rel+n,0,100);
  else relUp('freund',n)}
function festEvent(d){const st={season:d.season,weather:d.weather},def=festDef(st),stadt=cityName(p.seed);
  const kind=p.age<13,jug=p.age<18;
  const dabei=kind?'Du bist mit Mama und Papa unterwegs und hältst eine Hand fest.'
    :jug?'Du bist mit deinen Freunden unterwegs.'
    :p.partner?'Du bist mit '+p.partner.name+' unterwegs.'
    :(p.kids||[]).some(k=>p.age-k.b<16)?'Deine Kinder ziehen dich von Stand zu Stand.'
    :'Du schlenderst in deinem Tempo durch die Menge.';
  /* Kosten: Kinder zahlen nichts (Eltern), sonst kleiner Betrag mit Preisindex.
     Reicht das Geld nicht, gibt es ehrlich nur den Bummel. */
  const fo=(label,cost,fn)=>{const c=kind||!cost?0:px$(cost);
    return [label+(c?' ('+eur(c)+')':''),()=>{if(c&&p.money<c){add('gl',1);return 'Dafür reicht dein Geld gerade nicht. Du schaust dich nur um – die Stimmung ist trotzdem schön.'}
      if(c)p.money-=c;return fn()}]};
  let intro,o;
  if(d.season==='winter'){
    intro='In der Altstadt von '+stadt+' leuchten die Buden des Weihnachtsmarkts, es riecht nach gebrannten Mandeln.'
      +(d.weather==='schnee'?' Schnee liegt auf den Dächern und knirscht unter den Schuhen.':'')
      +' '+dabei;
    o=[fo(jug?'Kinderpunsch trinken':'Glühwein trinken',jug?4:6,()=>{add('gl',5);festRel(3);
        return jug?'Heißer Kinderpunsch, kalte Nase, warme Hände. Perfekt.':'Der Glühwein wärmt von innen. Ihr stoßt an und lacht.'}),
      fo('Ein Geschenk kaufen',jug?12:25,()=>{add('gl',4);festRel(5);
        return kind?'Du suchst heimlich etwas für Mama und Papa aus. Sie tun so, als hätten sie nichts gesehen.'
          :'Du findest ein kleines Geschenk, das genau passt. Die Freude wird groß sein.'}),
      d.weather==='schnee'
        ?fo('Einen Schneemann bauen',0,()=>{add('gl',7);add('ge',2);festRel(3);
            return 'Karottennase, Schal, Knopfaugen: Euer Schneemann bewacht jetzt den Marktplatz.'})
        :fo('Eine Runde Karussell',5,()=>{add('gl',6);
            return kind?'Die Pferde fliegen im Kreis, und du winkst bei jeder Runde.':'Eine Runde Karussell, aus Nostalgie. Es macht immer noch Spaß.'}),
      fo('Nur bummeln',0,()=>{add('gl',3);return 'Du lässt dich treiben, schaust in die Buden und genießt die Lichter.'})];
  }else if(d.season==='sommer'){
    intro='Stadtfest auf dem Marktplatz in der Altstadt von '+stadt+': Bühne, Essenstände, überall Musik.'
      +(d.weather==='sonnig'?' Die Sonne scheint, im Seeviertel lockt das Wasser.':' Abends soll es ein Feuerwerk geben.')
      +' '+dabei;
    o=[fo('Vor der Bühne tanzen',0,()=>{add('gl',7);add('ge',2);festRel(3);
        return 'Die Band spielt euer Lied. Ihr tanzt, bis die Füße wehtun.'}),
      fo('An den Essenständen schlemmen',jug?10:16,()=>{add('gl',6);add('ge',-1);
        return 'Bratwurst, Maiskolben, Eis zum Nachtisch. Pappesatt und glücklich.'}),
      fo('Feuerwerk anschauen',0,()=>{add('gl',7);festRel(3);
        return 'Goldregen über den Dächern der Altstadt. Alle schauen nach oben und sind kurz ganz still.'})];
    if(d.weather==='sonnig')o.push(fo('Ins Freibad an den See',jug?6:8,()=>{add('gl',8);add('ge',3);
      return 'Kühles Wasser, heißer Steg, Pommes danach. Besser wird ein Sommertag nicht.'}));
    else o.push(fo('Nur bummeln',0,()=>{add('gl',3);return 'Du drehst eine Runde über den Platz und nimmst die Stimmung mit nach Hause.'}));
  }else if(d.season==='herbst'&&d.weather==='regen'){
    intro='Herbstmarkt in der Altstadt von '+stadt+' – aber es regnet in Strömen. Die Buden tropfen, in den Pfützen spiegeln sich die Lichter. '+dabei;
    o=[fo('Trotzdem über den Markt',8,()=>{add('gl',6);add('ge',-2);festRel(3);
        return 'Heißer Apfelsaft, nasse Schuhe, trotzdem gelacht. Manchmal sind die verregneten Tage die besten.'}),
      fo('Am Stand mithelfen',0,()=>{add('gl',4);if(!kind)p.money+=px$(10);
        return kind?'Du reichst Tüten an und darfst dir einen Apfel aussuchen. Die Standfrau zwinkert dir zu.'
          :'Du hilfst beim Abdecken der Ware. Zum Dank gibt es ein kleines Trinkgeld und viel Lob.'}),
      fo('Zuhause bleiben',0,()=>{add('gl',3);add('in',1);festRel(2);
        return 'Kakao, eine Decke und der Regen am Fenster. Auch ein schöner Herbsttag.'})];
  }else if(d.season==='herbst'){
    intro='Erntefest im Stadtpark von '+stadt+': Kürbisse, Äpfel, Marmelade und der Duft von Zimt. '+dabei;
    o=[fo('Kürbissuppe essen',10,()=>{add('gl',6);return 'Heiße Kürbissuppe mit einem Klecks Sahne. Schmeckt nach Herbst.'}),
      fo('Bei der Apfelernte helfen',0,()=>{add('gl',5);add('ge',3);festRel(3);
        return 'Ihr schüttelt die Bäume im Park und füllt Körbe voller Äpfel. Einen dürft ihr gleich essen.'}),
      fo('Honig und Marmelade kaufen',jug?8:14,()=>{add('gl',5);festRel(3);
        return 'Ein Glas Honig vom Imker aus der Südstadt. Der Winter kann kommen.'}),
      fo('Nur schauen',0,()=>{add('gl',3);return 'Du schaust dem Treiben zu und nimmst den Herbstgeruch mit nach Hause.'})];
  }else{ /* Frühling */
    intro='Frühlingsfest in der Altstadt von '+stadt+': Ostermarkt mit bunten Eiern, und im Stadtpark blühen die Bäume.'
      +(d.weather==='regen'?' Ein paar Tropfen fallen, aber die Luft riecht nach Frühling.':'')
      +' '+dabei;
    o=[fo('Über den Ostermarkt bummeln',10,()=>{add('gl',5);festRel(4);
        return 'Du kaufst bunte Eier und einen kleinen Blumenstrauß. Jemand wird sich freuen.'}),
      fo('Blütenfest im Stadtpark',0,()=>{add('gl',7);add('ge',2);festRel(3);
        return 'Unter den blühenden Bäumen sitzt ihr im Gras. Blütenblätter fallen wie Schnee, nur wärmer.'}),
      fo('Eine Runde Karussell',5,()=>{add('gl',6);
        return kind?'Du suchst dir das schnellste Pferd aus. Mama und Papa winken bei jeder Runde.':'Eine Runde Karussell, einfach weil Frühling ist.'}),
      fo('Einfach durchatmen',0,()=>{add('gl',3);add('ge',1);return 'Du setzt dich auf eine Bank und schaust dem Frühling beim Anfangen zu.'})];
  }
  const e=EC('Stadt',def.titel,intro,o); /* Kategorie Stadt = Markt-Szene im Dialog */
  e.c=()=>!p.prison&&p.age>=3&&p.fest&&p.fest.a===d.a&&cwState().season===d.season;return e}
QEV.fest=d=>{if(!d||!p.fest||p.fest.a!==d.a)return null;
  const e=festEvent(d);p.fest.done=1;return e};
/* Fest-Hinweis in der Stadt: antippen führt direkt zum Ereignis */
function festChip(){const city=document.getElementById('city');if(!city)return;
  let chip=document.getElementById('cfest');
  if(!chip){chip=document.createElement('button');chip.id='cfest';chip.className='ctime';chip.type='button';
    chip.style.bottom='96px';chip.style.pointerEvents='auto';chip.style.cursor='pointer';
    chip.style.font='inherit';chip.style.fontSize='12px';chip.style.background='rgba(122,62,20,.88)';chip.style.borderColor='rgba(255,196,110,.65)';
    chip.onclick=festTap;city.appendChild(chip)}
  const on=festOpen(),txt=on?'✦ '+p.fest.banner+' · antippen':'';
  if(chip.textContent!==txt)chip.textContent=txt;
  chip.style.display=on?'flex':'none'}
function festTap(){if(!festOpen())return;
  const m=document.getElementById('modal');if(m&&m.classList.contains('on'))return;
  const d={a:p.fest.a,season:p.fest.season,weather:p.fest.weather};
  p.q=(p.q||[]).filter(q=>!(q.id==='fest'&&q.d&&q.d.a===d.a));
  const e=QEV.fest(d);festChip();
  if(e&&e.c()){save();showEvent(e)}}
const _festPins=pinsProject;
pinsProject=function(){_festPins();try{festChip()}catch(e){errLog(e,'festchip')}};
try{if(typeof window!=='undefined')window.__fest={year:()=>festYear(true),open:festOpen}}catch(e){errLog(e)}
