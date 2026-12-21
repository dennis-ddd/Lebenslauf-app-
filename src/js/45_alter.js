/* ================= Alter schöner machen =================
   Enkel als echte Beziehungspersonen (statt nur einer Zahl bei den Kindern),
   Bucket-List ab 60/Rente aus dem eigenen Lebensverlauf, Lebensrückblick mit
   echten Erinnerungen (Beziehungen, Geschichten, Zeitung, Karrieren,
   Vermächtnis) und „Lebensgeschichte aufschreiben“ als Buch für Familie und
   Dynastie. Glück im Alter wird durch Inhalte gestützt — Enkelbesuche,
   offene Ziele, Ehrenamt, Garten/Hobby, Freunde, Rückblick — mit abnehmender
   Wirkung bei hohem Glück, statt pauschal zu skalieren. Ursachen des alten
   Kollapses waren vor allem: keine Enkel-Beziehung, Freunde/Kinder kühlen ab,
   unbehandelte Beschwerden drücken jedes Jahr, Einsamkeit ohne Gegengewicht.
   Zustand additiv in p.sen, alte Saves bekommen Enkel aus k.kids und Defaults. */
const SEN_TRAITS=['neugierig','lustig','ruhig','sportlich','kreativ','klug'];
function senHash(salt){const h=Math.abs(Math.sin((p.seed||7)*12.9898+p.age*78.233+(salt||0)*37.719)*43758.5453);
  return h-Math.floor(h)}
function senChance(salt,prob){return senHash(salt)<prob}
/* Glück mit abnehmender Wirkung: wer schon oben ist, bekommt wenig dazu. */
function senGl(n){if(n<=0){add('gl',n);return n}
  const g=p.st.gl,v=g>=90?Math.ceil(n/3):g>=75?Math.ceil(n/2):n;add('gl',v);return v}
function senHeadline(t,x,kind){try{if(typeof srHeadline==='function'){srHeadline(t,x||'',kind||'leute');return}}catch(e){errLog(e,'sen-news')}
  try{news(t,'lokal',x||'')}catch(e){errLog(e,'sen-news')}}
const senOpa=()=>p.g==='w'?'Oma':'Opa';
function senEnsure(){if(!p)return null;
  if(!p.sen||typeof p.sen!=='object')p.sen={};
  const S=p.sen;
  if(!Array.isArray(S.enkel))S.enkel=[];
  if(!S.bucket||typeof S.bucket!=='object')S.bucket={started:null,items:[],announced:false};
  if(!Array.isArray(S.bucket.items))S.bucket.items=[];
  if(!S.book||typeof S.book!=='object')S.book={ch:0,title:null,doneAge:null,chapters:[],family:null};
  if(!Array.isArray(S.book.chapters))S.book.chapters=[];
  if(!S.ehren||typeof S.ehren!=='object')S.ehren={active:false,since:null,shifts:0,place:null,lastY:-9};
  if(!S.support||typeof S.support!=='object')S.support={lastY:-9,last:[],pts:0};
  if(!Array.isArray(S.support.last))S.support.last=[];
  if(S.frageY==null)S.frageY=-99;
  if(S.reviewY==null)S.reviewY=-99;
  if(S.gartenY==null)S.gartenY=-99;
  if(S.hobbyY==null)S.hobbyY=-99;
  if(S.seq==null)S.seq=S.enkel.length;
  S.enkel=S.enkel.filter(e=>e&&e.id&&e.n).map(e=>({id:String(e.id),n:String(e.n),g:e.g==='m'?'m':'w',
    b:+e.b||0,parent:+e.parent||0,parentName:String(e.parentName||''),rel:clamp(Math.round(e.rel==null?65:e.rel),0,100),
    seen:e.seen==null?p.age:e.seen,trait:SEN_TRAITS.includes(e.trait)?e.trait:'neugierig',
    schule:!!e.schule,schuleMiss:!!e.schuleMiss,adult:!!e.adult,last:(e.last&&typeof e.last==='object')?e.last:{}}));
  /* Memoiren aus dem alten System zählen als Buchkapitel */
  const memo=(p.alt&&p.alt.memo)||0;
  if(memo>S.book.ch){S.book.ch=Math.min(4,memo);
    if(S.book.ch>=4&&!S.book.doneAge)S.book.doneAge=p.age}
  senSyncEnkel(null);
  if(senBucketUnlocked()&&!S.bucket.started)senBucketGen();
  return S}
const senEnkelAge=e=>Math.max(0,p.age-(e.b||0));
const senEnkelList=()=>{const S=p&&p.sen;return S&&Array.isArray(S.enkel)?S.enkel:[]};
const senEnkelById=id=>senEnkelList().find(e=>e.id===id)||null;
function senMem(id,t,v,q){try{if(typeof bzRemember==='function')bzRemember(id,t,v,q)}catch(e){errLog(e,'sen-mem')}}
function senMemPast(id,t,v,a,q){try{const o=typeof bzPerson==='function'?bzPerson(id):null;if(!o)return;
  if(o.mem.some(m=>m.t===t))return;
  const m={a:Math.max(0,Math.min(p.age,a)),t,v,open:v<=-2};if(q)m.q=q;
  o.mem.push(m);o.mem.sort((x,y)=>x.a-y.a);
  while(o.mem.length>8)o.mem.splice(0,1)}catch(e){errLog(e,'sen-mem-past')}}
function senMakeEnkel(k,parent,idx,age){const S=p.sen;
  const h=Math.floor(senHash(300+parent*97+idx*31)*100000);
  const g=h%2?'w':'m',list=g==='w'?FN:MN;
  const taken=new Set([p.first].concat((p.kids||[]).map(x=>x.n),S.enkel.map(x=>x.n)));
  let n=list[h%list.length];
  for(let i=0;i<list.length&&taken.has(n);i++)n=list[(h+i+1)%list.length];
  const e={id:'e'+(++S.seq),n,g,b:p.age-age,parent,parentName:k.n,
    rel:clamp(Math.round(58+((k.rel==null?65:k.rel)/5)),45,82),seen:p.age,
    trait:SEN_TRAITS[h%SEN_TRAITS.length],schule:age>6,schuleMiss:false,adult:age>=18,last:{}};
  S.enkel.push(e);
  senMemPast('enkel:'+e.id,'Du hast '+e.n+' als Baby im Arm gehalten',3,e.b,'„'+senOpa()+'!“');
  if(age>=6)senMemPast('enkel:'+e.id,'Du warst bei der Einschulung dabei, Schultüte in der Hand',2,e.b+6);
  if(age>=4)senMemPast('enkel:'+e.id,'Geschichten von früher, bis die Augen zufielen',2,Math.min(p.age,e.b+5),
    '„'+senOpa()+', erzähl von früher!“');
  return e}
/* k.kids (Zahl) und p.sen.enkel (Personen) synchron halten.
   before = Zähler vor kidYear: Zuwachs ist eine echte Geburt (Alter 0,
   Ereignis). Ohne before (alter Save) entstehen plausible Alter. */
function senSyncEnkel(before){if(!p||!p.sen)return;
  (p.kids||[]).forEach((k,i)=>{
    const target=Math.max(0,Math.min(4,k.kids||0));
    let mine=p.sen.enkel.filter(e=>e.parent===i);
    while(mine.length<target){
      const idx=mine.length,ka=p.age-k.b;
      const born=before&&target>(before[i]||0)&&idx>=(before[i]||0);
      const age=born?0:clamp((ka-24)-idx*4,0,28);
      const e=senMakeEnkel(k,i,idx,age);
      mine.push(e);
      if(born&&Array.isArray(p.q)&&!p.q.some(q=>q.id==='sen_enkel_geburt'&&q.d===e.id))
        p.q.push({id:'sen_enkel_geburt',d:e.id});
    }
    mine.forEach(e=>{e.parentName=k.n});
  })}
/* Geburten im Jahreswechsel als Personen anlegen, nicht erst nächstes Jahr */
{const _ky=kidYear;kidYear=function(R0){
  const before=(p.kids||[]).map(k=>k.kids||0);
  const r=_ky.apply(this,arguments);
  try{senEnsure();senSyncEnkel(before)}catch(e){errLog(e,'sen-kidyear')}
  return r}}
/* ---------- Enkel in Beziehungen, Kalender, Grab-Gästen ---------- */
{const _bp=bzPeople;bzPeople=function(){const L=_bp();
  senEnkelList().forEach(e=>{const a=senEnkelAge(e),id='enkel:'+e.id;
    if(!L.some(x=>x.id===id))L.push({id,n:e.n,
      role:(e.g==='w'?'Deine Enkelin':'Dein Enkel')+' · '+a+' Jahre · Kind von '+e.parentName,
      base:e.rel,ico:a<3?'👶':a<13?(e.g==='w'?'👧':'👦'):'🧑'})});
  return L}}
{const _br=bzRel;bzRel=function(id,n){
  if(String(id).startsWith('enkel:')){const e=senEnkelById(String(id).slice(6));
    if(e)e.rel=clamp(e.rel+n,0,100);return}
  return _br(id,n)}}
/* Kleine Enkel retten niemanden aus der Krise — Vertrauen gedeckelt */
{const _bt=bzTrust;bzTrust=function(id){const v=_bt(id);
  if(String(id).startsWith('enkel:')){const e=senEnkelById(String(id).slice(6));
    if(e){const a=senEnkelAge(e);if(a<16)return Math.min(v,55);if(a<18)return Math.min(v,65)}}
  return v}}
{const _pp=people;people=function(){const L=_pp();
  senEnkelList().forEach(e=>{if(senEnkelAge(e)>=3)L.push(['enkel:'+e.id,e.n])});
  return L}}

/* ---------- Bucket-List ---------- */
function senBucketUnlocked(){return !!p&&(p.age>=60||(p.pension||0)>0)}
function senBucketGen(){const S=p.sen;if(S.bucket.started)return S.bucket;
  const partner=p.partner?p.partner.name.split(' ')[0]:null;
  const enkel=senEnkelList().slice().sort((a,b)=>senEnkelAge(a)-senEnkelAge(b))[0];
  const kids=(p.kids||[]).filter(k=>k.alive!==false);
  const friend=((typeof fkList==='function'?fkList():(p.fk||[])).slice().sort((a,b)=>(b.cl||0)-(a.cl||0))[0]||{}).n||p.friend;
  const hobby=p.hob?Object.keys(p.hob).sort((a,b)=>(p.hob[b]||0)-(p.hob[a]||0))[0]:null;
  const items=[];
  const add=(id,kind,t,d,cost)=>{if(!items.some(x=>x.id===id))items.push({id,kind,t,d,cost,done:false,doneAge:null})};
  add('meer','reise',partner?'Mit '+partner+' ans Meer':'Ans Meer fahren',
    partner?'Barfuß im Sand, Fischbrötchen, Sonnenuntergang — wie früher, nur langsamer.':'Salzluft, Möwen, einmal wieder ganz klein vor dem Horizont.',1800);
  if(enkel)add('enkel_tag','familie','Ein ganzer Tag nur mit '+enkel.n,
    senEnkelAge(enkel)<7?'Zoo, Eis und die Einschulung nicht verpassen.':'Ausflug, Geschichten und kein Handy am Tisch.',150);
  else if(kids.length)add('familienessen','familie','Alle Kinder an einen Tisch',
    'Ein Essen mit '+kids.map(k=>k.n).join(', ')+' — ohne Anlass, einfach so.',300);
  add('ballon','abenteuer','Heißluftballon über '+cityName(p.seed),
    'Die eigene Stadt von oben sehen, bevor die Sonne richtig wach ist.',350);
  add('buch','buch','Lebensgeschichte aufschreiben',
    'Vier Kapitel aus echten Erinnerungen — ein Buch für Kinder, Enkel und die Dynastie.',0);
  if((p.stats&&p.stats.cities>1)||p.travelY)add('wiederkehr','reise','Noch einmal an einen Ort von früher',
    'Dorthin zurück, wo eine Geschichte von dir noch in den Straßen hängt.',900);
  else add('neuestadt','reise','Eine Stadt sehen, die du nur aus dem Fernsehen kennst',
    'Koffer packen, Zug nehmen, fremde Straßen und ein Café ohne Stammplatz.',900);
  if(kids.length||partner)add('fest','familie','Großes Familienfest im Garten',
    'Lange Tafel, alte Fotos, alle Generationen an einem Tisch.',1200);
  if(friend)add('freund','familie','Mit '+friend+' den alten Weg gehen',
    'Der Weg von früher, die Geschichten von früher — und ein Kaffee am Ende.',100);
  if(hobby&&typeof HOB!=='undefined'&&HOB[hobby])add('hobby','hobby','Dein Hobby krönen: '+HOB[hobby][0],
    'Einmal zeigen, was in all den Jahren Übung steckt.',200);
  else add('garten','hobby','Den Garten zum Blühen bringen',
    'Tomaten, Blumen und ein Stuhl in der Abendsonne.',300);
  if((typeof netWorth==='function'?netWorth():p.money)>=200000)
    add('stiften','vermaechtnis','Etwas Bleibendes stiften',
      'Ein Baum, eine Bank, ein Stipendium — etwas mit deinem Namen und Sinn.',5000);
  else add('baum','vermaechtnis','Einen Baum pflanzen',
    'Er wird größer als du — und genau darum geht es.',250);
  add('ehrenamt','ehrenamt','Ein Jahr lang helfen, wo du gebraucht wirst',
    'Vorlesen, Tafel, Tierheim oder Nachbarschaft: gebraucht werden tut gut.',0);
  S.bucket={started:p.age,items:items.slice(0,8),announced:false};
  return S.bucket}
const senBucketItems=()=>{const S=senEnsure();return S?S.bucket.items:[]};
const senBucketDone=()=>senBucketItems().filter(x=>x.done).length;
function senBucketFinish(it,txt){it.done=true;it.doneAge=p.age;
  mile('Bucket-List: '+it.t,'star');log(txt);save();render();
  return{ok:true,titel:'🎈 Bucket-List',txt}}
function senBucketDo(id){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  if(!senBucketUnlocked())return{ok:false,txt:'Die Bucket-List startet mit 60 oder in der Rente.'};
  const it=S.bucket.items.find(x=>x.id===id);
  if(!it)return{ok:false,txt:'Dieses Ziel gibt es nicht.'};
  if(it.done)return{ok:false,txt:'Schon abgehakt — mit '+it.doneAge+'.'};
  if(it.kind==='buch'){const r=senBookDo();
    if(S.book.ch>=4&&!it.done)return senBucketFinish(it,'Deine Lebensgeschichte ist aufgeschrieben. Bucket-List-Ziel geschafft: '+it.t+'.');
    return r}
  if(it.kind==='ehrenamt'){const r=senEhrenDo();
    if(r.ok&&S.ehren.active&&!it.done){it.done=true;it.doneAge=p.age;
      mile('Bucket-List: '+it.t,'star')}
    return r}
  if(p.prison)return{ok:false,txt:'Das geht nicht aus dem Gefängnis.'};
  const cost=px$(it.cost||0);
  if(p.money<cost)return{ok:false,txt:'Dafür brauchst du '+eur(cost)+'.'};
  CUR='sen_bucket';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;
  let txt='';
  if(it.id==='meer'){p.travelY=p.age;senGl(13);
    if(p.partner){p.partner.rel=clamp(p.partner.rel+10,0,100);
      senMem('partner','Mit dir ans Meer — barfuß, langsam, glücklich',3,'„Wie früher.“');
      txt='Ihr steht barfuß im Sand. '+p.partner.name.split(' ')[0]+' lacht wie mit 30. Bucket-List: ans Meer — geschafft.'}
    else txt='Salzluft und Möwen. Du atmest tief durch. Bucket-List: ans Meer — geschafft.'}
  else if(it.id==='ballon'){senGl(13);addRuf(2);
    senHeadline(p.first+' '+p.last+' über '+cityName(p.seed),
      'Mit '+p.age+' im Heißluftballon: „Meine Stadt sieht von oben aus wie ein Versprechen.“','leute');
    txt='Der Korb steigt, die Stadt wird klein und schön. Bucket-List: Heißluftballon — geschafft. Die Zeitung war auch da.'}
  else if(it.id==='enkel_tag'){const e=senEnkelList().slice().sort((a,b)=>senEnkelAge(a)-senEnkelAge(b))[0];
    senGl(12);
    if(e){e.rel=clamp(e.rel+12,0,100);e.seen=p.age;
      senMem('enkel:'+e.id,'Ein ganzer Tag nur mit '+senOpa()+' — Zoo, Eis, Geschichten',3,'„Bester Tag!“');
      txt='Ein ganzer Tag mit '+e.n+': Eis, Geschichten, müde Füße, volles Herz. Bucket-List geschafft.'}
    else txt='Ein Familientag, der bleibt. Bucket-List geschafft.'}
  else if(it.id==='familienessen'||it.id==='fest'){senGl(12);
    (p.kids||[]).forEach((k,i)=>{if(k.alive!==false){k.rel=clamp((k.rel||60)+8,0,100);
      senMem('kid'+i,'Alle an einem Tisch — du hast uns zusammengebracht',2)}});
    senEnkelList().forEach(e=>{e.rel=clamp(e.rel+6,0,100);e.seen=p.age});
    if(p.partner)p.partner.rel=clamp(p.partner.rel+6,0,100);
    txt='Lange Tafel, alte Fotos, alle Generationen. Niemand schaut aufs Handy. Bucket-List geschafft.'}
  else if(it.id==='freund'){senGl(10);
    const f=(typeof fkList==='function'?fkList():(p.fk||[])).slice().sort((a,b)=>(b.cl||0)-(a.cl||0))[0];
    if(f){if(typeof fkCl==='function')fkCl(f,12);f.met=p.age;
      if(typeof fkMem==='function')fkMem(f,'Den alten Weg gegangen, wie früher')}
    txt='Der alte Weg, die alten Geschichten. Manche Freundschaften werden mit den Jahren nur besser. Bucket-List geschafft.'}
  else if(it.kind==='reise'){p.travelY=p.age;senGl(11);
    txt='Fremde Straßen, ein Café ohne Stammplatz — und du mittendrin. Bucket-List geschafft.'}
  else if(it.id==='stiften'){senGl(11);addRuf(6);
    senHeadline(p.first+' '+p.last+' stiftet etwas Bleibendes',
      'Ein Zeichen für die Stadt — und für die Familie, die nachkommt.','ehre');
    txt='Etwas Bleibendes trägt jetzt deinen Namen. Bucket-List geschafft.'}
  else if(it.id==='baum'){senGl(9);addRuf(2);
    txt='Der Baum steht. Er wird größer als du — und genau darum geht es. Bucket-List geschafft.'}
  else if(it.kind==='hobby'){senGl(10);S.gartenY=p.age;
    txt='Hände in der Erde, Sonne im Gesicht. Bucket-List geschafft.'}
  else{senGl(10);txt='Geschafft: '+it.t+'. Ein Haken, der sich richtig gut anfühlt.'}
  return senBucketFinish(it,txt)}
function senBucketAddOwn(txt){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  if(!senBucketUnlocked())return{ok:false,txt:'Die Bucket-List startet mit 60 oder in der Rente.'};
  const t=String(txt||'').trim().slice(0,70);
  if(t.length<4)return{ok:false,txt:'Schreib ein Ziel mit mindestens 4 Zeichen.'};
  if(S.bucket.items.length>=12)return{ok:false,txt:'12 Ziele sind genug — erst eins abhaken.'};
  if(S.bucket.items.some(x=>x.t.toLowerCase()===t.toLowerCase()))
    return{ok:false,txt:'Dieses Ziel steht schon auf deiner Liste.'};
  S.bucket.items.push({id:'eigen'+(++S.seq),kind:'eigen',t,d:'Dein eigenes Ziel.',cost:0,done:false,doneAge:null,own:true});
  log('Neues Bucket-List-Ziel: '+t+'.');save();render();
  return{ok:true,titel:'🎈 Bucket-List',txt:'Aufgeschrieben: „'+t+'“. Jetzt steht es da — und wartet auf dich.'}}
/* ---------- Lebensrückblick mit echten Erinnerungen ---------- */
function senReviewItems(){const L=[];if(!p)return L;
  const push=(a,t,x,src)=>{if(t)L.push({a:Math.max(0,Math.min(p.age,Math.round(a||0))),t:String(t),x:x||'',src:src||''})};
  try{if(typeof bzPeople==='function')bzPeople().forEach(person=>{
    const o=p.bz&&p.bz.people[person.id];if(!o)return;
    (o.mem||[]).filter(m=>m.v>=2||m.v<=-3).slice(-2).forEach(m=>
      push(m.a,person.n+': '+m.t,m.q||'','Erinnerung'))})}catch(e){errLog(e,'sen-review-bz')}
  try{const C=p.chain||{};
    (C.done||[]).forEach(e=>{const d=typeof gkDef==='function'?gkDef(e.id):null;
      push(e.endAge,(d?d.n:e.id)+(e.name?' — '+e.name:''),
        'Begonnen mit '+e.seedAge+', zu Ende erzählt mit '+e.endAge+'.','Geschichte')});
    (C.open||[]).forEach(e=>{const d=typeof gkDef==='function'?gkDef(e.id):null;
      push(e.seedAge,(d?d.n:e.id)+' (noch offen)','Diese Geschichte ist noch nicht zu Ende erzählt.','Geschichte')});
  }catch(e){errLog(e,'sen-review-chain')}
  try{((p.cityR&&p.cityR.head)||[]).slice(0,6).forEach(h=>push(h.a,h.t,h.x||'','Zeitung'))}catch(e){errLog(e,'sen-review-news')}
  (p.ms||[]).forEach(m=>push(m.a,m.t,'','Meilenstein'));
  try{((p.nkar&&p.nkar.hist)||[]).forEach(h=>push(h.a,h.t,'','Karriere'))}catch(e){errLog(e,'sen-review-nkar')}
  if(p.deg)push(Math.min(p.age,30),'Studium abgeschlossen: '+p.deg,'','Karriere');
  else if(p.aus)push(Math.min(p.age,22),'Ausbildung abgeschlossen','','Karriere');
  if(p.job)push(p.age,'Arbeit: '+p.job.t,'','Karriere');
  else if(p.pension)push(67,'In Rente gegangen','','Karriere');
  if(p.pol&&p.pol.lvl>=2)push(p.age,'Bürgermeister/in von '+cityName(p.seed),'','Karriere');
  if(p.partner)push(Math.max(18,p.age-20),'Leben mit '+p.partner.name,p.partner.mar?'Verheiratet — durch dick und dünn.':'','Familie');
  (p.kids||[]).forEach(k=>push(k.b,k.n+' ist geboren',k.kids?k.n+' hat selbst '+k.kids+' Kind(er).':'','Familie'));
  senEnkelList().forEach(e=>push(e.b,(e.g==='w'?'Enkelin ':'Enkel ')+e.n+' geboren','Kind von '+e.parentName+'.','Familie'));
  try{const leg=typeof vmLegacy==='function'?vmLegacy():null;
    if(leg&&leg.pts)push(p.age,'Vermächtnis: '+(leg.title||leg.pts+' Legacy-Punkte'),
      leg.rows.map(r=>r[0]).join(' · '),'Vermächtnis')}catch(e){errLog(e,'sen-review-leg')}
  if(p.leg&&p.leg.found)push(p.age,'Stiftung der Familie '+p.last,
    'Ausgeschüttet: '+eur(p.leg.given||0)+'.','Vermächtnis');
  (p.diary||[]).filter(d=>d.t&&d.t.length>25).slice(-3).forEach(d=>push(d.a,d.t,'','Tagebuch'));
  const seen=new Set(),out=[];
  L.sort((a,b)=>a.a-b.a).forEach(x=>{const k=x.t.toLowerCase().slice(0,60);
    if(seen.has(k))return;seen.add(k);out.push(x)});
  if(out.length<=20)return out;
  const picked=[],step=out.length/20;
  for(let i=0;i<20;i++)picked.push(out[Math.floor(i*step)]);
  return picked}
function senBookTitle(){const S=senEnsure();if(S&&S.book.title)return S.book.title;
  const e=senEnkelList()[0];
  return e?'Was '+e.n+' einmal lesen soll':'Mein Leben in '+cityName(p.seed)}
function senBookChapterText(ch){const items=senReviewItems();
  const ranges=[[0,17,'Kindheit und Jugend'],[18,39,'Liebe, Arbeit und Aufbruch'],
    [40,59,'Familie, Stadt und Verantwortung'],[60,200,'Die späten Jahre']];
  const r=ranges[Math.min(3,ch-1)];
  const mine=items.filter(x=>x.a>=r[0]&&x.a<=r[1]).slice(0,3);
  const body=mine.length?mine.map(x=>'Mit '+x.a+': '+x.t+'.').join(' ')
    :'Ein ruhiges Kapitel in '+cityName(p.seed)+' — aber es gehört dazu.';
  return r[2]+': '+body}
function senBookDo(){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  if(p.age<50&&!(p.pension>0))return{ok:false,txt:'Die Lebensgeschichte schreibst du ab 50 oder in der Rente.'};
  if(p.prison)return{ok:false,txt:'Das geht nicht aus dem Gefängnis.'};
  if(S.book.ch>=4)return{ok:false,txt:'Dein Buch „'+senBookTitle()+'“ ist fertig — es liegt bei der Familie.'};
  CUR='sen_buch';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  if(!S.book.title)S.book.title=senBookTitle();
  S.book.ch++;
  const text=senBookChapterText(S.book.ch);
  S.book.chapters.push({a:p.age,t:text});
  p.alt=p.alt||{c:{},w:'zuhause',memo:0};p.alt.memo=Math.max(p.alt.memo||0,S.book.ch);
  senGl(S.book.ch>=4?12:5);
  let txt='Kapitel '+S.book.ch+' von 4 ist fertig. '+text;
  if(S.book.ch>=4){S.book.doneAge=p.age;
    mile('Lebensgeschichte aufgeschrieben','big');
    senHeadline(p.first+' '+p.last+' schreibt die eigene Lebensgeschichte',
      '„'+S.book.title+'“ — ein Buch für Kinder, Enkel und alle, die nachkommen.','leute');
    (p.kids||[]).forEach((k,i)=>{if(k.alive!==false){k.rel=clamp((k.rel||60)+5,0,100);
      senMem('kid'+i,'Du hast deine Lebensgeschichte für uns aufgeschrieben',3,'„Damit wir dich nie verlieren.“')}});
    senEnkelList().forEach(e=>{e.rel=clamp(e.rel+6,0,100);
      senMem('enkel:'+e.id,senOpa()+' hat ein Buch für dich geschrieben: „'+S.book.title+'“',3)});
    const it=S.bucket.items.find(x=>x.kind==='buch');
    if(it&&!it.done){it.done=true;it.doneAge=p.age}
    txt='Dein Buch ist fertig: „'+S.book.title+'“. Es liegt jetzt bei der Familie — und in der Zeitung steht es auch.'}
  log(txt);save();render();
  return{ok:true,titel:'📖 Lebensgeschichte',txt}}
function senReviewDo(){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  if(p.age<50&&!(p.pension>0))return{ok:false,txt:'Der große Rückblick kommt ab 50 oder in der Rente.'};
  if(S.reviewY===p.age)return{ok:false,txt:'Den Rückblick hast du dieses Jahr schon gemacht. Die Erinnerungen bleiben.'};
  CUR='sen_rueckblick';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  S.reviewY=p.age;
  const items=senReviewItems();
  const best=items.filter(x=>x.src==='Erinnerung').slice(-1)[0]||items.slice(-1)[0];
  senGl(3+Math.min(3,Math.floor(items.length/5)));
  const e=senEnkelList().filter(x=>senEnkelAge(x)>=4).sort((a,b)=>b.rel-a.rel)[0];
  let txt='Du blätterst durch dein Leben: '+items.length+' echte Erinnerungen, keine erfundenen.'
    +(best?' Besonders nah: mit '+best.a+' — '+best.t+'.':'');
  if(e){e.rel=clamp(e.rel+4,0,100);e.seen=p.age;
    senMem('enkel:'+e.id,senOpa()+' hat dir aus dem eigenen Leben erzählt',2,'„Erzähl weiter!“');
    txt+=' '+e.n+' hört zu und fragt: „'+senOpa()+', erzähl von früher!“'}
  log(txt);save();render();
  return{ok:true,titel:'🕯️ Lebensrückblick',txt}}
/* ---------- Ehrenamt ---------- */
function senEhrenPlace(){if(p.spo)return 'Jugendtraining im Verein';
  if(p.deg||p.aus)return 'Vorlesepate/in in der Schule';
  if((p.pets||[]).length)return 'Tierheim am Stadtrand';
  if(p.leg&&p.leg.found)return 'Stadtarchiv und Stiftung';
  return 'Nachbarschaftshilfe im Viertel'}
function senEhrenDo(){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  if(p.age<50)return{ok:false,txt:'Ehrenamt mit Verantwortung gibt es ab 50 — vorher zählt der Verein.'};
  if(p.prison)return{ok:false,txt:'Das geht nicht aus dem Gefängnis.'};
  const E=S.ehren;
  CUR='sen_ehrenamt';if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  if(!E.active){E.active=true;E.since=p.age;E.place=senEhrenPlace();E.lastY=p.age;E.shifts++;
    senGl(6);addRuf(2);
    const it=S.bucket.items.find(x=>x.kind==='ehrenamt');
    if(it&&!it.done){it.done=true;it.doneAge=p.age;mile('Bucket-List: '+it.t,'star')}
    const txt='Du meldest dich: '+E.place+'. Man freut sich ehrlich — gebraucht werden tut gut.';
    log(txt);save();render();return{ok:true,titel:'🤲 Ehrenamt',txt}}
  if(E.lastY===p.age)return{ok:false,txt:'Deine Schicht dieses Jahr ist schon erledigt.'};
  E.lastY=p.age;E.shifts++;senGl(5);addRuf(2);
  const f=(typeof fkList==='function'?fkList():(p.fk||[])).slice().sort((a,b)=>(b.cl||0)-(a.cl||0))[0];
  if(f){if(typeof fkCl==='function')fkCl(f,4);f.met=p.age}
  else if(typeof fkMake==='function'&&typeof fkAdd==='function'&&(p.fk||[]).length<6){
    const nf=fkMake('Ehrenamt');fkAdd(nf)}
  const txt='Schicht bei '+E.place+': müde Füße, volles Herz. Die Leute kennen deinen Namen.';
  log(txt);save();render();return{ok:true,titel:'🤲 Ehrenamt',txt}}
/* ---------- Enkel-Aktionen ---------- */
function senEnkelDo(kind,id){const S=senEnsure();if(!S)return{ok:false,txt:'Kein Leben aktiv.'};
  const e=senEnkelById(id);if(!e)return{ok:false,txt:'Dieses Enkelkind gibt es nicht mehr.'};
  if(p.prison)return{ok:false,txt:'Das geht nicht aus dem Gefängnis.'};
  const a=senEnkelAge(e);
  if(e.last[kind]===p.age)return{ok:false,txt:'Das habt ihr dieses Jahr schon gemacht.'};
  const cost=kind==='geschenk'?px$(a<12?40:a<18?100:500):0;
  if(p.money<cost)return{ok:false,txt:'Ein Geschenk für '+e.n+' kostet '+eur(cost)+'.'};
  CUR='sen_enkel_'+kind;if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
  p.money-=cost;e.last[kind]=p.age;e.seen=p.age;
  const parent=(p.kids||[])[e.parent];
  let txt='';
  if(kind==='zeit'){e.rel=clamp(e.rel+9,0,100);senGl(6);
    if(parent)parent.rel=clamp((parent.rel||60)+3,0,100);
    senMem('enkel:'+e.id,a<6?'Plätzchen backen und Schneesturm in der Küche':
      a<13?'Ein Nachmittag nur für euch zwei':'Zeit mit '+senOpa()+', ohne Handy',2,'„Nochmal!“');
    txt=a<6?'Ihr backt Plätzchen. Die Küche sieht aus wie nach einem Schneesturm — '+e.n+' strahlt.'
      :'Ein Nachmittag mit '+e.n+', ganz ohne Eile. Genau dafür sind Großeltern da.'}
  else if(kind==='geschichte'){e.rel=clamp(e.rel+11,0,100);senGl(5);
    const items=senReviewItems().filter(x=>x.src==='Erinnerung'||x.src==='Geschichte');
    const best=items[items.length-1];
    senMem('enkel:'+e.id,senOpa()+' hat von früher erzählt',3,'„'+senOpa()+', erzähl von früher!“');
    txt='„'+senOpa()+', erzähl von früher!“ Du erzählst'
      +(best?' — von damals, mit '+best.a+': '+best.t+'.':' — und '+e.n+' hängt an deinen Lippen.')
      +' Manche Geschichten werden erst wahr, wenn man sie weitergibt.'}
  else if(kind==='geschenk'){e.rel=clamp(e.rel+8,0,100);senGl(3);
    senMem('enkel:'+e.id,senOpa()+' hat an dich gedacht — mit einem Geschenk',2);
    txt=e.n+' packt aus und strahlt. '+eur(cost)+' — gut angelegt.'}
  else if(kind==='hilfe'){
    if(a<18){e.rel=clamp(e.rel+8,0,100);senGl(4);
      senMem('enkel:'+e.id,senOpa()+' hat bei den Hausaufgaben geholfen',2);
      txt='Hausaufgaben mit '+e.n+': Du erklärst, '+(e.g==='w'?'sie':'er')+' versteht — und erklärt dir danach das Handy.'}
    else{e.rel=clamp(e.rel+6,0,100);senGl(5);add('ge',2);
      senMem('enkel:'+e.id,'Du hast '+senOpa()+' geholfen — Einkäufe, Technik, Zeit',2);
      txt=e.n+' hilft dir: Einkäufe, Technik, ein offenes Ohr. Familie geht in beide Richtungen.'}}
  else return{ok:false,txt:'Diese Aktion gibt es nicht.'};
  log(txt);save();render();
  return{ok:true,titel:'🧒 '+e.n,txt}}

/* ---------- Glück im Alter stützen: Inhalte statt Skalierung ---------- */
function senLegacyPts(){const S=p&&p.sen;if(!S)return{pts:0,rows:[]};
  let pts=0;const rows=[];
  const done=(S.bucket&&S.bucket.items||[]).filter(x=>x.done).length;
  if(done){const v=Math.min(40,done*8);pts+=v;rows.push(['🎈 Bucket-List ('+done+' Ziele)',v])}
  if(S.book&&S.book.ch){const v=S.book.ch>=4?60:S.book.ch*10;pts+=v;
    rows.push(['📖 Lebensgeschichte'+(S.book.ch>=4?' (Buch für die Familie)':' ('+S.book.ch+'/4 Kapitel)'),v])}
  const close=(S.enkel||[]).filter(e=>e.rel>=70).length;
  if(close){const v=Math.min(20,close*5);pts+=v;rows.push(['🧒 Enkel, die dich nie vergessen ('+close+')',v])}
  if(S.ehren&&S.ehren.shifts>=3){const v=Math.min(25,S.ehren.shifts*2);pts+=v;
    rows.push(['🤲 Ehrenamt ('+S.ehren.shifts+' Schichten)',v])}
  return{pts,rows}}
{const _vl=vmLegacy;vmLegacy=function(){const leg=_vl();
  try{const extra=senLegacyPts();
    if(extra.pts){leg.pts+=extra.pts;leg.rows=leg.rows.concat(extra.rows);
      leg.title=leg.pts>=500?'Vermächtnis für Generationen':leg.pts>=300?'Stadtlegende':
        leg.pts>=150?'Wohltäter/in der Stadt':leg.pts>=50?'Großzügig':leg.title}
  }catch(e){errLog(e,'sen-legacy')}
  return leg}}
function senYear(){if(!p||!p.alive||p.prison)return;const S=senEnsure();if(!S)return;
  /* Enkel-Meilensteine in jedem Alter */
  senEnkelList().forEach(e=>{const a=senEnkelAge(e);
    if(a===6&&!e.schule&&Array.isArray(p.q)&&!p.q.some(q=>q.id==='sen_enkel_einschulung'&&q.d===e.id))
      p.q.push({id:'sen_enkel_einschulung',d:e.id});
    if(a>7&&!e.schule&&!e.schuleMiss){e.schuleMiss=true;e.rel=clamp(e.rel-4,0,100);
      senMem('enkel:'+e.id,senOpa()+' war bei der Einschulung nicht dabei',-1)}
    if(a===18&&!e.adult){e.adult=true;log(e.n+' ist jetzt erwachsen. Aus dem Enkelkind ist ein Mensch mit eigenem Leben geworden.');
      senMem('enkel:'+e.id,'18. Geburtstag — '+senOpa()+' war da',2)}
    if(e.seen<p.age-1)e.rel=clamp(e.rel-2,0,100);
  });
  if(p.age<55&&!(p.pension>0))return;
  if(S.bucket.started&&!S.bucket.announced){S.bucket.announced=true;
    log('🎈 Deine Bucket-List ist da: '+S.bucket.items.length+' Ziele aus deinem Leben — in der Leben-App unter Ziele.');
    mile('Bucket-List begonnen','star')}
  /* „Opa, erzähl von früher!“ als Ereignis */
  const frage=senEnkelList().filter(e=>{const a=senEnkelAge(e);return a>=5&&a<=12&&e.rel>=50})
    .sort((a,b)=>b.rel-a.rel)[0];
  if(frage&&p.age-S.frageY>=5&&senChance(701,.4)&&Array.isArray(p.q)
      &&!p.q.some(q=>q.id==='sen_enkel_frage')){
    S.frageY=p.age;p.q.push({id:'sen_enkel_frage',d:frage.id})}
  /* Stützen sammeln — jede ist ein echter Inhalt, keine Pauschale */
  const src=[];let pts=0;
  const best=senEnkelList().slice().sort((a,b)=>b.rel-a.rel)[0];
  if(best&&best.rel>=45){
    if(senChance(711,.55+best.rel/400)){best.seen=p.age;best.rel=clamp(best.rel+1,0,100);
      const v=best.rel>=75?(p.st.gl<40?4:3):2;pts+=v;src.push('Besuch von '+best.n)}
    else{pts+=1;src.push('Anruf von '+best.n)}}
  const open=S.bucket.items.filter(x=>!x.done).length;
  const doneRecent=S.bucket.items.some(x=>x.doneAge===p.age||x.doneAge===p.age-1);
  if(open&&p.st.gl<65){pts+=1;src.push('offenes Bucket-List-Ziel')}
  if(doneRecent){pts+=1;src.push('frisch abgehaktes Ziel')}
  if(S.book.ch>0){pts+=1;src.push(S.book.ch>=4?'dein Buch bei der Familie':'Lebensgeschichte schreiben')}
  if(S.reviewY>=p.age-1){pts+=1;src.push('Rückblick auf dein Leben')}
  if(S.ehren.active){pts+=2;src.push('Ehrenamt: '+S.ehren.place);
    p.money+=px$(900);
    const f=(typeof fkList==='function'?fkList():(p.fk||[])).slice().sort((a,b)=>(b.cl||0)-(a.cl||0))[0];
    if(f){if(typeof fkCl==='function')fkCl(f,2);f.met=p.age}}
  if(S.gartenY>=p.age-1||S.hobbyY>=p.age-1){pts+=1;src.push('Garten und Hobby')}
  const closeFriends=(typeof fkList==='function'?fkList():(p.fk||[])).filter(f=>f.cl>=50&&!(f.st&&f.st.far));
  if(closeFriends.length){pts+=1;src.push('Freunde, die sich melden')}
  else if(best||S.ehren.active){pts+=1;src.push('nicht allein: Familie und Aufgabe')}
  if(p.partner&&p.partner.rel>=55){pts+=1;src.push('Leben mit '+p.partner.name.split(' ')[0])}
  if((p.kids||[]).some(k=>k.alive!==false&&(k.rel||0)>=60)){pts+=1;src.push('Kinder, die da sind')}
  /* Familie/Ehrenamt helfen bei Arztterminen: unbehandelte Beschwerden
     drücken weniger, wenn jemand mitgeht und erinnert. */
  const untreated=Object.keys((p.alt&&p.alt.c)||{}).filter(k=>!p.alt.c[k].t).length;
  if(untreated&&(best||S.ehren.active||(p.kids||[]).some(k=>(k.rel||0)>=60))){
    pts+=Math.min(2,untreated);src.push('Familie hilft bei Arztterminen')}
  const cap=p.st.gl>=85?1:p.st.gl>=70?3:p.st.gl>=50?5:p.st.gl>=35?6:8;
  const total=Math.min(pts,cap);
  if(total>0)add('gl',total);
  if((S.ehren.active||S.gartenY>=p.age-1||best)&&p.st.ge<75)add('ge',1);
  S.support={lastY:p.age,last:src.slice(0,5),pts:total};
  if(total>=3&&p.st.gl<65)
    log('Deine Woche hat Halt: '+src.slice(0,3).join(', ')+'.');
  /* Erwachsene Enkel helfen, wenn es dir schlecht geht */
  const helper=senEnkelList().filter(e=>senEnkelAge(e)>=18&&e.rel>=65)
    .sort((a,b)=>b.rel-a.rel)[0];
  if(helper&&p.st.ge<45&&senChance(721,.5)){
    add('ge',2);senGl(3);helper.seen=p.age;
    log(helper.n+' schaut vorbei, bringt Einkäufe und bleibt zum Tee. Familie geht in beide Richtungen.');
    senMem('enkel:'+helper.id,'Du warst da, als es '+senOpa()+' nicht gut ging',2)}
}
HOOK.on('year',()=>{try{senYear()}catch(e){errLog(e,'sen-year')}},69,'alter');
HOOK.on('prerender',()=>{try{if(p)senEnsure()}catch(e){errLog(e,'sen-ensure')}},69,'alter');
HOOK.on('acted',(id,arg)=>{if(!p||!p.alive)return;try{const S=senEnsure();if(!S)return;
  if(id==='garten'||id==='seniorsport')S.gartenY=p.age;
  if(id==='hobby')S.hobbyY=p.age;
  if(id==='enkel'){const e=senEnkelList()[0];if(e){e.seen=p.age;e.rel=clamp(e.rel+3,0,100)}}
  if(id==='memoiren'&&S.book.ch>=4){const it=S.bucket.items.find(x=>x.kind==='buch');
    if(it&&!it.done){it.done=true;it.doneAge=p.age}}
}catch(e){errLog(e,'sen-acted')}},69,'alter');
/* ---------- Dynastie: Buch, Bucket-List und Enkel gehen weiter ---------- */
{const _ca=continueAs;continueAs=function(i){const prev=p;
  const prevSen=prev&&prev.sen?JSON.parse(JSON.stringify(prev.sen)):null;
  const r=_ca.apply(this,arguments);
  try{if(prevSen&&p&&p!==prev){const S=senEnsure();
    if(prevSen.book&&prevSen.book.ch>=4){
      S.book.family={title:prevSen.book.title||'Lebensgeschichte',author:prev.first+' '+prev.last};
      log('📖 Das Buch von '+prev.first+' liegt jetzt bei dir: „'+S.book.family.title+'“.');
      senMem(prev.g==='w'?'mama':'papa','Das Buch bleibt in der Familie: „'+S.book.family.title+'“',3)}
    const done=(prevSen.bucket&&prevSen.bucket.items||[]).filter(x=>x.done).length;
    if(done)log('🎈 '+prev.first+' hat '+done+' Bucket-List-Ziele geschafft. Jetzt ist deine Liste dran — später.');
    /* Enkel des verstorbenen Elternteils werden deine Kinder — mit Namen und Beziehung */
    const mine=(prevSen.enkel||[]).filter(e=>e.parent===i)
      .sort((a,b)=>(prev.age-a.b)-(prev.age-b.b));
    mine.forEach((e,j)=>{const k=p.kids[j];if(!k)return;
      k.n=e.n;k.g=e.g;k.b=p.age-Math.max(0,prev.age-e.b);k.rel=e.rel;
      senMem('kid'+j,'Du erinnerst dich an '+(prev.g==='w'?'Oma':'Opa')+' '+prev.first,2)});
    if(mine.length)ensureLife();
  }}catch(e){errLog(e,'sen-dynastie')}
  return r}}
/* ---------- Ereignisse ---------- */
QEV.sen_enkel_geburt=id=>{const e=senEnkelById(id);if(!e)return null;
  const parent=(p.kids||[])[e.parent];
  return E('👶 '+e.n+' ist da!',(parent?parent.n:'Dein Kind')+' hat ein Baby bekommen: '+e.n+
    '. Du bist '+(senEnkelList().length<=1?'jetzt':'wieder')+' '+senOpa()+'!',
    ()=>!!senEnkelById(id),[
    ['Sofort besuchen und halten',()=>{e.rel=clamp(e.rel+8,0,100);e.seen=p.age;senGl(8);
      senMem('enkel:'+e.id,senOpa()+' war als Erste/r da und hat dich gehalten',3);
      return 'Winzige Finger um deinen Daumen. Alles andere wird kurz unwichtig.'}],
    ['Geschenk schicken ('+eur(px$(150))+')',()=>{if(p.money<px$(150))return 'Das Geld ist gerade knapp. Ein Anruf tut es auch.';
      p.money-=px$(150);e.rel=clamp(e.rel+5,0,100);senGl(5);
      return 'Ein Paket mit Strampler und Karte: „Willkommen, '+e.n+'.“'}],
    ['Erst mal anrufen',()=>{e.rel=clamp(e.rel+3,0,100);senGl(4);
      return 'Du hörst das Baby im Hintergrund. Dein Herz macht einen Satz.'}]])};
QEV.sen_enkel_einschulung=id=>{const e=senEnkelById(id);if(!e)return null;
  return E('🎒 Einschulung von '+e.n,e.n+' kommt in die Schule — Schultüte, Fotos, große Augen. '+
    (e.parentName||'Die Eltern')+' fragt: „Kommst du auch, '+senOpa()+'?“',
    ()=>!!senEnkelById(id),[
    ['Natürlich — mit Schultüte ('+eur(px$(60))+')',()=>{if(p.money<px$(60))return 'Das Geld ist knapp, aber du bist da. Das zählt mehr.';
      p.money-=px$(60);e.schule=true;e.rel=clamp(e.rel+12,0,100);e.seen=p.age;senGl(9);
      senMem('enkel:'+e.id,'Du warst bei der Einschulung dabei, Schultüte in der Hand',3,'„'+senOpa()+' war da!“');
      const it=p.sen.bucket.items.find(x=>x.id==='enkel_tag');
      return 'Foto vor der Schule: '+e.n+' mit Schultüte, du daneben, beide stolz wie Bolle.'}],
    ['Hingehen, ohne Geschenk',()=>{e.schule=true;e.rel=clamp(e.rel+8,0,100);e.seen=p.age;senGl(7);
      senMem('enkel:'+e.id,'Du warst bei der Einschulung dabei',2);
      return 'Du klatschst am lautesten. '+e.n+' winkt nur dir.'}],
    ['Keine Zeit, leider',()=>{e.schule=true;e.schuleMiss=true;e.rel=clamp(e.rel-6,0,100);add('gl',-4);
      senMem('enkel:'+e.id,senOpa()+' war bei der Einschulung nicht dabei',-2);
      return 'Die Fotos kommen per Handy. Schön — und ein bisschen traurig.'}]])};
QEV.sen_enkel_frage=id=>{const e=senEnkelById(id);if(!e)return null;
  const items=senReviewItems().filter(x=>x.src==='Erinnerung'||x.src==='Geschichte'||x.src==='Zeitung');
  const best=items[items.length-1];
  return E('🧒 „'+senOpa()+', erzähl von früher!“',e.n+' sitzt am Küchentisch, Kakao in der Hand: '+
    '„Wie war das, als du so alt warst wie ich?“',
    ()=>!!senEnkelById(id),[
    ['Erzählen — die echte Geschichte',()=>{e.rel=clamp(e.rel+11,0,100);e.seen=p.age;senGl(7);
      senMem('enkel:'+e.id,senOpa()+' hat von früher erzählt',3,'„Erzähl weiter!“');
      return best?'Du erzählst von damals, mit '+best.a+': '+best.t+'. '+e.n+' hört zu wie bei einem Film.'
        :'Du erzählst von früher — und '+e.n+' hängt an deinen Lippen.'}],
    ['Fotoalbum holen',()=>{e.rel=clamp(e.rel+8,0,100);e.seen=p.age;senGl(6);
      senMem('enkel:'+e.id,'Fotoalbum mit '+senOpa()+' angeschaut',2);
      return 'Alte Fotos, junge Gesichter, viel Gelächter. „Das bist DU?!“'}],
    ['Später, ich bin müde',()=>{e.rel=clamp(e.rel-3,0,100);add('gl',-2);
      return e.n+' nickt enttäuscht. Manche Geschichten warten nicht ewig.'}]])};

/* ---------- Ansichten ---------- */
function senEnkelP(e){return{g:e.g,st:{gl:e.rel},skin:(p.skin+1)%5,hair:(p.hair+2)%6,
  beard:false,bald:false,glasses:false,look:{o:null,acc:[]}}}
function senEnkelSection(){const S=senEnsure();if(!S)return '';
  const list=senEnkelList();
  if(!list.length){
    if(!(p.kids||[]).some(k=>p.age-k.b>=22))return '';
    return '<section class="card sencard"><h2 class="h">🧒 Enkel</h2>'+
      '<p class="note">Noch keine Enkel. Wenn deine Kinder selbst Kinder bekommen, werden sie hier zu echten Personen — mit Beziehung, Erinnerungen und „'+senOpa()+', erzähl von früher!“.</p></section>'}
  let h='<section class="card sencard"><h2 class="h">🧒 Deine Enkel</h2>'+
    '<p class="note">Sie merken sich, ob du da warst: Einschulung, Geschichten, Geschenke, Hilfe. Wer nah ist, kommt auch im Alter vorbei.</p></section>';
  h+=list.map(e=>{const a=senEnkelAge(e),lock=!!p.prison;
    const o=p.bz&&p.bz.people['enkel:'+e.id];
    const mem=o?(o.mem||[]).slice().sort((x,y)=>y.a-x.a).slice(0,2):[];
    const gift=px$(a<12?40:a<18?100:500);
    return '<section class="card senenkel"><div class="fh"><span class="meav sm">'+
      avatarSvg(a,60,senEnkelP(e))+'</span><div><b>'+esc(e.n)+'</b><small>'+
      a+' Jahre · Kind von '+esc(e.parentName)+' · '+esc(e.trait)+
      (a===6?' · Einschulung!':a<6?' · Einschulung mit 6':'')+'</small></div></div>'+
      '<div class="stat"><div class="r"><span>Verbindung zu dir</span><span>'+e.rel+' %</span></div>'+
      '<div class="bar"><i class="'+(e.rel<30?'low':'')+'" style="width:'+e.rel+'%"></i></div></div>'+
      (mem.length?'<div class="senmems">'+mem.map(m=>'<div class="senmem '+(m.v>0?'good':'bad')+'">'+
        '<span>'+(m.v>0?'💛':'🌧️')+'</span><span><b>Mit '+m.a+'</b> '+esc(m.t)+'.'+
        (m.q?' <i>'+esc(m.q)+'</i>':'')+'</span></div>').join('')+'</div>':'')+
      '<div class="btns">'+
      btn('sen_enkel_zeit',e.id,'Zeit verbringen','o',lock||p.act<=0||e.last.zeit===p.age)+
      btn('sen_enkel_geschichte',e.id,'Geschichte erzählen','',lock||p.act<=0||e.last.geschichte===p.age)+
      btn('sen_enkel_geschenk',e.id,'Geschenk ('+eur(gift)+')','g',lock||p.act<=0||p.money<gift||e.last.geschenk===p.age)+
      btn('sen_enkel_hilfe',e.id,a<18?'Helfen':'Hilfe annehmen','g',lock||p.act<=0||e.last.hilfe===p.age)+
      '</div></section>'}).join('');
  return h}
function senBucketCard(){const S=senEnsure();if(!S)return '';
  if(!senBucketUnlocked()){
    if(p.age<50)return '';
    return '<section class="card sencard"><h2 class="h">🎈 Bucket-List</h2>'+
      '<p class="note">Mit 60 oder in der Rente entsteht deine Bucket-List aus deinem Leben: Meer, Ballon, Familie, Lebensgeschichte.</p></section>'}
  const items=S.bucket.items,done=items.filter(x=>x.done).length;
  let h='<section class="card sencard senbucket"><div class="senkick">🎈 BUCKET-LIST · SEIT '+S.bucket.started+'</div>'+
    '<h2 class="h">Was noch kommen soll</h2>'+
    '<p class="note">Ziele aus deinem eigenen Leben — abhaken bringt Glück und Legacy. Eigene Ziele gehen auch.</p>'+
    '<div class="bar" style="margin:8px 0"><i style="width:'+(items.length?done/items.length*100:0)+'%"></i></div>'+
    '<p class="note"><b>'+done+' von '+items.length+'</b> geschafft</p>';
  h+=items.map(it=>{const cost=px$(it.cost||0);
    return '<div class="senrow'+(it.done?' done':'')+'"><span class="senchk">'+(it.done?'✓':'')+'</span>'+
      '<span class="sentxt"><b>'+esc(it.t)+'</b><small>'+esc(it.d)+
      (it.done?' · geschafft mit '+it.doneAge:cost?' · '+eur(cost)+' · 1 Aktion':' · 1 Aktion')+'</small></span>'+
      (it.done?'<span class="chip">Geschafft</span>':
        btn('sen_bucket',it.id,it.kind==='buch'?'Kapitel schreiben':it.kind==='ehrenamt'?'Starten':'Abhaken','o',
          !!p.prison||p.act<=0||p.money<cost))+'</div>'}).join('');
  h+='<div class="btns">'+btn('sen_bucket_own',null,'Eigenes Ziel hinzufügen','g',!!p.prison||items.length>=12)+'</div></section>';
  return h}
function senReviewCard(){const S=senEnsure();if(!S||p.age<50&&!(p.pension>0))return '';
  const items=senReviewItems();
  const ranges=[[0,17,'Kindheit und Jugend'],[18,39,'Liebe, Arbeit und Aufbruch'],
    [40,59,'Familie, Stadt und Verantwortung'],[60,200,'Die späten Jahre']];
  let h='<section class="card sencard senreview"><div class="senkick">🕯️ LEBENSRÜCKBLICK</div>'+
    '<h2 class="h">Dein Leben, echt erzählt</h2>'+
    '<p class="note">Keine erfundenen Sätze: Erinnerungen deiner Menschen, Geschichten, Schlagzeilen, Karrieren und Vermächtnis.</p>';
  if(S.book.family)h+='<p class="senbookfam">📖 Bei der Familie liegt: „'+esc(S.book.family.title)+'“ von '+esc(S.book.family.author)+'.</p>';
  ranges.forEach(r=>{const mine=items.filter(x=>x.a>=r[0]&&x.a<=r[1]);
    if(!mine.length)return;
    h+='<div class="senchap">'+r[2]+'</div>'+mine.map(x=>
      '<div class="senrev"><span class="senage">'+x.a+'</span><span><b>'+esc(x.t)+'</b>'+
      (x.x?'<small>'+esc(x.x)+'</small>':'')+'<small class="sensrc">'+esc(x.src)+'</small></span></div>').join('')});
  if(!items.length)h+='<p class="note">Noch wenige Erinnerungen gesammelt. Zeit mit Menschen füllt diese Seiten.</p>';
  h+='<div class="senbook"><b>📖 '+esc(senBookTitle())+'</b><small>'+
    (S.book.ch>=4?'Fertig mit '+S.book.doneAge+' — ein Buch für Kinder, Enkel und Dynastie.':
      'Kapitel '+S.book.ch+' von 4 · jedes Kapitel nutzt echte Erinnerungen')+'</small>'+
    '<div class="bar" style="margin:6px 0"><i style="width:'+(S.book.ch/4*100)+'%"></i></div></div>';
  h+='<div class="btns">'+
    btn('sen_rueckblick',null,S.reviewY===p.age?'Rückblick gemacht':'Rückblick machen','o',
      !!p.prison||p.act<=0||S.reviewY===p.age)+
    btn('sen_buch',null,S.book.ch>=4?'Buch fertig':'Lebensgeschichte aufschreiben','',
      !!p.prison||p.act<=0||S.book.ch>=4)+'</div></section>';
  return h}
function senGoldenCard(){const S=senEnsure();if(!S)return '';
  if(p.age<55&&!(p.pension>0)&&!senEnkelList().length)return '';
  const done=senBucketDone(),total=S.bucket.items.length;
  let h='<section class="card sencard sengold"><div class="senkick">🌅 GOLDENE JAHRE</div>'+
    '<h2 class="h">Alter, das trägt</h2>'+
    '<div class="sengrid"><div><b>'+senEnkelList().length+'</b><small>Enkel</small></div>'+
    '<div><b>'+(total?done+'/'+total:'—')+'</b><small>Bucket-List</small></div>'+
    '<div><b>'+S.book.ch+'/4</b><small>Buchkapitel</small></div>'+
    '<div><b>'+(S.ehren.active?S.ehren.shifts:'—')+'</b><small>Ehrenamt</small></div></div>';
  if(S.support.last&&S.support.last.length)
    h+='<p class="note">Was dich gerade trägt: '+esc(S.support.last.join(' · '))+'.</p>';
  else h+='<p class="note">Enkel, Ziele, Ehrenamt, Garten und Rückblick stützen dein Glück — nicht als Zahlentrick, sondern als Leben.</p>';
  h+='<div class="btns">'+
    btn('sen_go','ziele','Bucket-List','o')+
    btn('sen_go','lauf','Lebensrückblick','')+
    btn('sen_go','familie','Enkel','g')+
    (p.age>=50?btn('sen_ehrenamt',null,S.ehren.active?'Ehrenamt-Schicht':'Ehrenamt starten','g',
      !!p.prison||p.act<=0||(S.ehren.active&&S.ehren.lastY===p.age)):'')+
    '</div></section>';
  return h}
function senDeathCard(){const S=p&&p.sen;if(!S)return '';
  const done=(S.bucket&&S.bucket.items||[]).filter(x=>x.done);
  const enkel=S.enkel||[];
  if(!done.length&&!(S.book&&S.book.ch>=4)&&!enkel.length)return '';
  let h='<section class="card sencard"><h2 class="h">🌅 Was bleibt</h2>';
  if(done.length)h+='<p class="note">🎈 Bucket-List: '+done.length+' Ziele geschafft — '+
    esc(done.map(x=>x.t).join(' · '))+'.</p>';
  if(S.book&&S.book.ch>=4)h+='<p class="note">📖 „'+esc(S.book.title||senBookTitle())+
    '“ liegt bei der Familie. Wer als Kind weiterspielt, erbt das Buch.</p>';
  if(enkel.length)h+='<p class="note">🧒 '+enkel.map(e=>esc(e.n)).join(', ')+
    ' werden sich erinnern: an Geschichten, Besuche und eine Stimme, die fehlt.</p>';
  return h+'</section>'}
HOOK.on('view:app',(h,id)=>{try{
  if(id==='familie'){
    if(typeof famTab!=='undefined'&&famTab==='baum'&&senEnkelList().length)
      return h+'<section class="card sencard"><h2 class="h">🧒 Nächste Generation</h2>'+
        senEnkelList().map(e=>row(esc(e.n),senEnkelAge(e)+' Jahre · Kind von '+esc(e.parentName)+
          ' · Verbindung '+e.rel+' %')).join('')+'</section>';
    if(typeof famTab==='undefined'||famTab==='kinder')return h+senEnkelSection();
    return undefined}
  if(id==='leben'){
    if(typeof lTab!=='undefined'&&lTab==='ziele')return h+senBucketCard();
    if(typeof lTab!=='undefined'&&lTab==='lauf')return h+senReviewCard();
    if(typeof lTab==='undefined'||lTab==='ich')return h+senGoldenCard();
    return undefined}
}catch(e){errLog(e,'sen-view')}return undefined},69,'alter');
HOOK.on('view:death',h=>{try{const c=senDeathCard();if(!c)return undefined;
  const a=h.indexOf('id="again"'),i=a>=0?h.lastIndexOf('<button',a):-1;
  return i>=0?h.slice(0,i)+c+h.slice(i):h+c}catch(e){errLog(e,'sen-death')}},69,'alter');
/* ---------- Aktionen ---------- */
Object.assign(DUR,{sen_bucket:240,sen_buch:120,sen_rueckblick:90,sen_ehrenamt:180,
  sen_enkel_zeit:180,sen_enkel_geschichte:60,sen_enkel_geschenk:30,sen_enkel_hilfe:90});
HOOK.on('act',(id,arg)=>{if(!p)return undefined;
  if(id==='grat'&&String(arg||'').startsWith('enkel:')){
    const e=senEnkelById(String(arg).slice(6));if(!e)return 1;
    if(p.grat&&p.grat[arg]===p.age)return 1;
    if(p.grat)p.grat[arg]=p.age;
    e.rel=clamp(e.rel+6,0,100);e.seen=p.age;
    senMem('enkel:'+e.id,senOpa()+' hat an den Geburtstag gedacht',1);
    done('Du hast '+e.n+' gratuliert.');return 1}
  if(!String(id).startsWith('sen_'))return undefined;
  try{const show=r=>{if(r&&r.ok)htmlDialog('<h2>'+esc(r.titel||'Goldene Jahre')+'</h2><p>'+esc(r.txt)+'</p>','Weiter');
      else if(r){toast(r.txt);render()}return 1};
    switch(id){
    case 'sen_go':
      if(arg==='familie'){tab='familie';famTab='kinder'}
      else{tab='leben';lTab=arg}
      render();window.scrollTo(0,0);return 1;
    case 'sen_bucket':return show(senBucketDo(arg));
    case 'sen_bucket_own':{
      const t=window.prompt?window.prompt('Dein eigenes Bucket-List-Ziel:','') : null;
      if(t==null)return 1;
      return show(senBucketAddOwn(t))}
    case 'sen_buch':return show(senBookDo());
    case 'sen_rueckblick':return show(senReviewDo());
    case 'sen_ehrenamt':return show(senEhrenDo());
    case 'sen_enkel_zeit':return show(senEnkelDo('zeit',arg));
    case 'sen_enkel_geschichte':return show(senEnkelDo('geschichte',arg));
    case 'sen_enkel_geschenk':return show(senEnkelDo('geschenk',arg));
    case 'sen_enkel_hilfe':return show(senEnkelDo('hilfe',arg));
    }}catch(e){errLog(e,'sen-act')}
  return 1},69,'alter');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 46_stadt_lebendig.js. */
