/* ================= Punkte 6, 5, 4 (Dennis) =================
   6 Ausstieg aus Krimi als Geschichte: Grund (Familie/Ruhe/Angst) -> Schulden
     klären -> letzter Job oder Abfindung -> Abschied. Verbindet Unterwelt,
     Chat, Geld, Beziehung (bzRemember). Ersetzt den Ein-Knopf-Ausstieg.
   5 Stadt kippt sichtbar: Viertelwert (cityS.dw) reagiert stark auf deine
     Immobilien/Bauprojekte (rauf) und Krimi-Gebiete/Fahndung (runter).
     Leute ziehen hin/weg (Bevölkerungs-Index), Zeitung meldet Kipppunkte,
     Immobilienpreise folgen (listings + Wertanpassung).
   4 Leute altern mit dir: Freunde/Partner werden krank, ziehen weg, neue
     Leute kommen über Arbeit/Stadtfest/Elternabend. Tod/Pflege wie bisher
     (fk_tod, Eltern-Pflege). Chat wird leerer, Erinnerungen bleiben.
   Nur bestehende Systeme, additiv in p.p654, alte Saves laden. */
function p654Ensure(){if(!p)return null;
  if(!p.p654||typeof p.p654!=='object')p.p654={};
  const S=p.p654;
  if(!S.exit||typeof S.exit!=='object')S.exit={step:0,reason:null,lastJob:null,startAge:null};
  if(!S.dist||typeof S.dist!=='object')S.dist={pop:{},newsY:{}};
  if(!S.dist.pop)S.dist.pop={};if(!S.dist.newsY)S.dist.newsY={};
  if(!S.people||typeof S.people!=='object')S.people={sick:{},newY:-1};
  if(!S.people.sick)S.people.sick={};
  return S}
function p654Family(){ // wer ist der Grund? Partner > Kind > Mama > Freund
  if(p.partner)return{id:'partner',n:p.partner.name};
  const k=(p.kids||[]).find(x=>x.alive!==false);
  if(k)return{id:'kid'+p.kids.indexOf(k),n:k.n};
  if(!p.parentsGone)return{id:'mama',n:'Mama'};
  if(p.friend)return{id:'freund',n:p.friend};
  return null}
function p654ExitStart(){const S=p654Ensure(),c=typeof uwEnsure==='function'?uwEnsure():null;
  if(!S||!c||!c.in||p.prison)return null;
  if(S.exit.step>0){p654ExitNext();return S.exit}
  S.exit={step:1,reason:null,lastJob:null,startAge:p.age};
  const fam=p654Family();
  dialog('Sauber werden — warum?',
    'Ausstieg ist kein Knopf. Erst musst du wissen, wofür. '+(fam?fam.n+' weiß noch nichts von deinen Plänen.':'Niemand wartet zu Hause — trotzdem zählt der Grund.'),
    [['Für meine Familie',()=>p654ExitReason('familie')],
     ['Ich will endlich Ruhe',()=>p654ExitReason('ruhe')],
     ['Angst vor dem Gefängnis',()=>p654ExitReason('angst')]]);
  return S.exit}
function p654ExitReason(r){const S=p654Ensure();S.exit.reason=r;S.exit.step=2;
  const fam=p654Family();
  if(r==='familie'&&fam){try{msg(fam.id,'Ich steige aus. Aus allem. Für uns. Vertrau mir.')}catch(e){}
    try{bzRemember(fam.id,'Du hast versprochen, für die Familie sauber zu werden',2)}catch(e){}
    log('Du versprichst '+fam.n+': Ausstieg aus der Unterwelt. Jetzt zählt es.')}
  else if(r==='ruhe'){add('gl',3);log('Du willst Ruhe. Kein Blaulicht mehr, keine Anrufe um 3 Uhr nachts.')}
  else{log('Die Fahndung sitzt dir im Nacken. Ausstieg, bevor es zu spät ist.')}
  p654ExitNext();
  return 'Grund steht: '+({familie:'Familie',ruhe:'Ruhe',angst:'Angst vor Knast'})[r]+'.'}
function p654ExitNext(){const S=p654Ensure(),c=uwEnsure();if(!S||!c)return;
  if(c.debt>0){dialog('Erst die Schulden',
    'Die Bande lässt niemanden gehen, der '+eur(c.debt)+' schuldet. Klären, dann reden.',
    [['Schulden komplett zahlen ('+eur(c.debt)+')',()=>{
        if(p.money<c.debt)return 'Nicht genug Geld. Die Bande wartet — mit Zinsen (20 %/Jahr).';
        p.money-=c.debt;const v=c.debt;c.debt=0;log('Schulden bei der Bande beglichen: '+eur(v)+'. Der Weg raus ist frei.');
        S.exit.step=3;p654ExitNext();return 'Bezahlt. Kein Druckmittel mehr gegen dich.'}],
     ['Verhandeln: Hälfte jetzt, Rest erlassen',()=>{
        const half=Math.round(c.debt/2);
        if(p.money<half||!ch(.35+c.loyal/200))return 'Abgelehnt. „Alles oder du bleibst.“ Schulden bleiben: '+eur(c.debt)+'.';
        p.money-=half;c.debt=0;c.loyal=Math.max(0,c.loyal-10);
        log('Verhandelt: '+eur(half)+' gezahlt, Rest erlassen. Man respektiert deinen Mut.');
        S.exit.step=3;p654ExitNext();return 'Deal steht. Du bist schuldenfrei.'}],
     ['Später — Ausstieg pausiert',()=>{log('Ausstieg pausiert, bis die Schulden weg sind.');return 'Die Bande vergisst nie. Tilge die Schulden in der Unterwelt-App.'}]]);
    return}
  S.exit.step=3;
  const severance=px$(5000)*Math.max(0,c.crew);
  dialog('Der letzte Job',
    'Der Anführer nickt langsam. „Ein letzter Job, dann bist du raus. Oder du zahlst deine Leute aus und gehst ohne Blut.“',
    [['Letzten Job durchziehen',()=>{S.exit.lastJob='job';
        const before=p.dirty||0;let t='';try{t=uwDoCoup('auto')||''}catch(e){errLog(e)}
        if((p.dirty||0)>before)log('Letzter Job erledigt. Schwarzgeld: '+eur(p.dirty)+'. Jetzt der Abschied.');
        S.exit.step=4;p654ExitFinish();
        return 'Der letzte Job ist Geschichte. '+(t||'')}],
     ['Leute auszahlen und gehen'+(severance?' ('+eur(severance)+')':''),()=>{
        if(p.money<severance)return 'Abfindung fehlt: '+eur(severance)+' nötig. Verdien es oder mach den Job.';
        p.money-=severance;S.exit.lastJob='abfindung';
        log('Du zahlst deine Leute aus ('+eur(severance)+'). Handschläge, keine Drohungen.');
        S.exit.step=4;p654ExitFinish();return 'Sauberer Abschied, ohne letzten Job.'}],
     ['Mit dem Anführer reden (Charme)',()=>{
        if(ch(.3+(p.sk.charme||0)/250+c.loyal/300)){S.exit.lastJob='gespraech';
          log('Ein langes Gespräch. Der Anführer lässt dich gehen — aus Respekt.');
          S.exit.step=4;p654ExitFinish();return '„Geh. Und komm nie zurück.“'}
        c.loyal=Math.max(0,c.loyal-8);
        return 'Er lacht nur. „Job oder Abfindung. Entscheide dich.“'}]])}
function p654ExitFinish(){const S=p654Ensure(),c=uwEnsure();if(!S||!c||!c.in)return;
  const fam=p654Family(),gn=p.gang?p.gang.n:null;
  // Gefahr sinkt, wenn Geschichte sauber durchlaufen wurde
  let danger=.03+c.stage*.025+(c.terr.length*.02);
  if(S.exit.lastJob==='abfindung'||S.exit.lastJob==='gespraech')danger*=.5;
  if(S.exit.reason==='familie')danger*=.8;
  c.in=false;c.clean=true;c.past=true;c.exitY=p.age;c.crew=0;c.terr=[];c.prep=0;
  p.gang=null;p.wanted=Math.max(0,(p.wanted||0)-2);addRuf(10);
  S.exit.step=0;S.exit.doneAge=p.age;
  if(ch(danger)){add('ge',-12);add('gl',-6);
    log('Der Ausstieg kostet dich fast das Leben: Krankenhaus, Narben, aber du bist raus'+(gn?' bei den '+gn:'')+'.')}
  else{add('gl',10);try{mile('Sauber geworden','star')}catch(e){}
    log('Du bist raus'+(gn?' bei den '+gn:'')+'. '+
      (S.exit.reason==='familie'&&fam?fam.n+' fällt dir um den Hals. „Du hast es wirklich getan.“':'Neuer Alltag, alte Vergangenheit.'))}
  if(fam){try{bzRel(fam.id,8);bzRemember(fam.id,'Du bist wirklich ausgestiegen — Versprechen gehalten',3)}catch(e){}
    try{msg(fam.id,'Es ist vorbei. Ich bin raus. Für immer.')}catch(e){}}
  if((p.fame||0)>=40)news(p.first+' '+p.last+' zieht sich zurück','lokal',
    'Gerüchte über ein Doppelleben verstummen. '+p.first+' '+p.last+' lebt jetzt sichtbar ruhiger.');
  if(typeof tab!=='undefined'&&tab==='unterwelt')tab='home';
  try{save();render()}catch(e){}}
HOOK.on('act',(id,arg)=>{
  if(id==='uw_exit'){p654ExitStart();return 1} // Geschichte statt Knopf (vor Unterwelt-Hook prio 40)
  return undefined},39,'punkte654-ausstieg');
/* ---------- 5: Stadt kippt sichtbar ---------- */
function p654DistScore(d){let s=0;
  (p.props||[]).forEach(pr=>{if(pr.d===d)s+=.06+Math.min(.12,(pr.val||0)/8000000)});
  const bau=p.leg&&Array.isArray(p.leg.bau)?p.leg.bau:[];
  bau.forEach(pr=>{if(pr.d===d)s+=pr.fertig?.16:.07});
  const c=p.crime;
  if(c&&c.in&&!c.clean&&(c.terr||[]).includes(d))s-=.22;
  if((p.wanted||0)>=3&&c&&c.in)s-=.03;
  if(p.biz&&(p.biz.shop||p.biz.firm)&&d===0)s+=.05;
  return s}
function p654DistYear(){if(!p||!p.alive||p.age<14)return;const S=p654Ensure(),s=cityS();
  for(let d=0;d<DIST.length;d++){const before=s.dw[d]||0,score=p654DistScore(d);
    // Starker Ausschlag statt Rauschen: dein Einfluss zieht das Viertel
    let n=clamp(before+score-before*.08,-1,1);
    n=Math.round(n*100)/100;s.dw[d]=n;
    const pop=S.dist.pop[d]==null?100:S.dist.pop[d];
    let np=pop+(n>=.45?R(2,5):n<=-.45?-R(2,5):n>=.2?1:n<=-.2?-1:0);
    np=clamp(np,55,160);S.dist.pop[d]=np;
    if(S.dist.newsY[d]!==p.age){
      if(before<.5&&n>=.5){S.dist.newsY[d]=p.age;
        news(DIST[d][0]+' kippt nach oben','gross',
          'Familien und Cafés ziehen nach '+DIST[d][0]+' (Bevölkerung '+np+' %). Immobilienpreise steigen spürbar — wer hier gebaut oder gekauft hat, gewinnt.');
        log('📈 '+DIST[d][0]+' wird reich: Leute ziehen hin, Preise steigen.')}
      else if(before>-.5&&n<=-.5){S.dist.newsY[d]=p.age;
        news(DIST[d][0]+' kippt nach unten','gross',
          'Läden schließen, Familien ziehen weg aus '+DIST[d][0]+' (Bevölkerung '+np+' %). Immobilien verlieren an Wert.');
        log('📉 '+DIST[d][0]+' rutscht ab: Leute ziehen weg, Preise fallen.')}}}
  // Immobilienwerte folgen dem Viertel sichtbar
  (p.props||[]).forEach(pr=>{const dw=s.dw[pr.d]||0;
    pr.val=Math.round(pr.val*(1+dw*.04))})}
/* Preise folgen: Listings zusätzlich mit Viertel-Faktor */
{const _li=listings;listings=function(){const L=_li();try{const s=p&&p.cityS;
  if(s&&s.dw)L.forEach(x=>{const f=1+(s.dw[x.d]||0)*.18;
    x.val=Math.round(x.val*f/1000)*1000;
    x.price=Math.round(x.val*(.7+.3*x.cond/100)/1000)*1000});
  }catch(e){errLog(e,'p654-listings')}return L}}
function p654DistCard(){if(!p||p.age<14)return '';const S=p654Ensure(),s=cityS();
  return card('Viertel kippen — dein Einfluss',
    DIST.map((D,i)=>{const v=s.dw[i]||0,pop=S.dist.pop[i]==null?100:S.dist.pop[i];
      const trend=v>=.5?'📈 reich · Leute ziehen hin':v<=-.5?'📉 arm · Leute ziehen weg':
        v>=.2?'↗ im Kommen':v<=-.2?'↘ schwächelt':'→ stabil';
      return row(D[0],trend+' · Bevölkerung '+pop+' % · Preise '+(v>=0?'+':'')+Math.round(v*18)+' %',
        '<span class="chip '+(v>=.2?'up':v<=-.2?'down':'')+'">'+(v>=0?'+':'')+v.toFixed(2).replace('.',',')+'</span>')}).join('')+
    '<p class="note">Deine Immobilien und Bauprojekte heben ein Viertel, Krimi-Gebiete drücken es runter. Zeitung meldet jeden Kipppunkt.</p>')}
/* ---------- 4: Leute altern mit dir ---------- */
function p654PeopleYear(){if(!p||!p.alive||p.age<18||p.prison)return;const S=p654Ensure();
  const L=typeof fkList==='function'?fkList():(p.fk||[]);
  L.forEach(f=>{const fa=p.age+(f.d||0);f.st=f.st||{};
    if(fa>=50&&!f.st.sick&&ch(.06)){f.st.sick=p.age;
      log(f.n+' ('+fa+') ist krank geworden. Ein Besuch würde viel bedeuten.');
      try{msg('freund',f.n+' geht es nicht gut. Meld dich mal bei ihr/ihm.')}catch(e){}}
    else if(f.st.sick&&p.age-f.st.sick>=2&&ch(.5)){f.st.sick=0;
      log(f.n+' ist wieder gesund. Ihr feiert das mit einem langen Spaziergang.');fkCl(f,4)}
    if(fa>=30&&fa<=65&&!f.st.far&&ch(.02)){f.st.far=pick(['Berlin','Hamburg','München','Köln']);
      log(f.n+' zieht nach '+f.st.far+'. Der Chat wird stiller.');fkCl(f,-4)}});
  // Bester Freund / Partner altern sichtbar mit
  if(p.age>=55&&p.friend&&S.people.sick.freund!==p.age&&ch(.08)){S.people.sick.freund=p.age;
    log(p.friend+', dein/e beste/r Freund/in seit der Schulzeit, ist krank. Ihr seid beide nicht mehr die Jüngsten.');
    try{msg('freund','Mir geht es gerade nicht so gut. Kommst du mal vorbei?')}catch(e){}}
  if(p.age>=60&&p.partner&&S.people.sick.partner!==p.age&&ch(.08)){S.people.sick.partner=p.age;
    log(p.partner.name+' muss ins Krankenhaus. Du sitzt jeden Tag am Bett.');
    try{bzRemember('partner','Du warst im Krankenhaus jeden Tag da',2)}catch(e){}add('gl',-4)}
  // Neue Leute, wenn der Kreis leer wird: Arbeit / Stadtfest / Elternabend
  const near=L.filter(f=>!(f.st&&f.st.far)).length;
  if(near<3&&L.length<6&&!p.fkNew&&S.people.newY!==p.age&&ch(.35)){
    const from=(p.kids||[]).length?'Elternabend':p.job?'Arbeit':'Stadtfest';
    if(typeof fkMake==='function'){p.fkNew=fkMake(from);S.people.newY=p.age;
      p.q.push({id:'fk_neu'});
      log('Neue Leute kommen dazu ('+from+'): Der Kreis füllt sich wieder.')}}}
function p654PeopleCard(){if(!p||p.age<18)return '';
  const L=typeof fkList==='function'?fkList():(p.fk||[]);
  if(!L.length&&!p.friend)return '';
  let rows='';
  if(p.friend)rows+=row(esc(p.friend),'Beste/r Freund/in · '+(p.age>=55?'ihr altert zusammen':'seit der Schulzeit'),'');
  rows+=L.map(f=>{const fa=p.age+(f.d||0);
    return row(esc(f.n),fa+' Jahre · '+(f.st&&f.st.sick?'krank':f.st&&f.st.far?'lebt in '+f.st.far:'in der Nähe')+
      ' · Nähe '+Math.round(f.cl||0),'')}).join('');
  return card('Leute altern mit dir',rows+
    '<p class="note">Freunde werden krank, ziehen weg, sterben. Neue Leute kommen über Arbeit, Stadtfest und Elternabend dazu.</p>')}
HOOK.on('year',()=>{try{p654DistYear()}catch(e){errLog(e,'p654-stadt')}
  try{p654PeopleYear()}catch(e){errLog(e,'p654-leute')}
  try{const S=p654Ensure(),c=p.crime;
    if(S.exit.step>0&&c&&c.in){const fam=p654Family();
      if(fam&&ch(.6))msg(fam.id,'Und? Steigst du wirklich aus? Ich warte.');
      if(c.debt>0)log('Ausstieg offen: Schulden bei der Bande '+eur(c.debt)+' — erst klären, dann raus.')}
  }catch(e){errLog(e,'p654-exit-year')}},67,'punkte654');
HOOK.on('view:app',(h,id)=>{
  try{
    if(id==='stadt')return h+p654DistCard();
    if(id==='familie')return h+p654PeopleCard();
    if(id==='unterwelt'){const S=p654Ensure();
      if(S.exit.step>0)return h+card('Ausstieg läuft',
        '<p class="note">Schritt '+S.exit.step+' von 4 · Grund: '+({familie:'Familie',ruhe:'Ruhe',angst:'Angst vor Knast'})[S.exit.reason||'familie']+
        '. Schulden klären, letzter Job oder Abfindung, dann Abschied.</p>'+
        '<div class="btns">'+btn('uw_exit',null,'Ausstieg fortsetzen','o',!!p.prison)+'</div>')}
  }catch(e){errLog(e,'p654-view')}
  return undefined},45,'punkte654');
try{if(typeof window!=='undefined')window.__p654={ensure:p654Ensure,
  exitStart:p654ExitStart,exitReason:p654ExitReason,exitNext:p654ExitNext,exitFinish:p654ExitFinish,
  distScore:p654DistScore,distYear:p654DistYear,peopleYear:p654PeopleYear,
  distCard:p654DistCard,peopleCard:p654PeopleCard}}catch(e){errLog(e)}
/* Gesamt-Block geht in 65_individualitaet.js weiter. */
