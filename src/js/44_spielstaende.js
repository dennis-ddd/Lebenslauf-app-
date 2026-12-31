/* ================= Spielstände wie ein Profi: mehrere Leben parallel =================
   Mehrere Leben nebeneinander: benennen, kopieren, wechseln, löschen,
   als Datei sichern (einzeln oder alle) und mit Vorschau wiederherstellen.

   Speicher-Aufbau (localStorage):
     KEY                    -> aktiver Spielstand wie bisher ({v:4,schemaVersion:4,app,t,p});
                               bleibt maßgeblich, damit alte Versionen und die
                               Rettung über KEY-bak unverändert funktionieren.
     KEY+'-slots'           -> Index {v:1,active:id,list:[{id,name,created,played}]}
     KEY+'-slot-'+id        -> Kopie des Spielstands dieses Lebens (gleiche Hülle)
   Migration: Ein vorhandener einzelner Save wird beim ersten Laden verlustfrei
   zu Leben 1 (KEY bleibt unverändert, die Slot-Kopie kommt dazu).
   Autosave schreibt wie bisher in KEY und spiegelt in den aktiven Slot.
   Ein neues Leben entsteht nur über die Oberfläche (Startbildschirm/Liste,
   slWantNew) — der Dynastie-Übergang (p verstorben) bleibt im selben Slot. */
const SLK=KEY+'-slots',SLMAXN=12,SLMAXBYTES=2500000;
let slWantNew=0,slPlayedW=0,slWarned=0,slSeq=0;
const slKey=id=>KEY+'-slot-'+id;
/* Kein Math.random: würde die Zufallsströme des Spiels (und der Tests) verschieben. */
const slId=()=>'l'+Date.now().toString(36)+(slSeq++).toString(36);
function slRaw(k){try{return localStorage.getItem(k)}catch(e){errLog(e,'sl-raw');return null}}
function slSet(k,v){try{localStorage.setItem(k,v);return 1}catch(e){errLog(e,'sl-set');return 0}}
function slDel(k){try{localStorage.removeItem(k)}catch(e){errLog(e,'sl-del')}}
function slIndexRead(){const raw=slRaw(SLK);if(!raw)return null;let o=null;try{o=JSON.parse(raw)}catch(e){return null}
  if(!o||!Array.isArray(o.list))return null;
  o.list=o.list.filter(s=>s&&typeof s.id==='string'&&/^[a-z0-9]+$/i.test(s.id))
    .map(s=>({id:s.id,name:String(s.name||'Leben').slice(0,40),created:+s.created||0,played:+s.played||0}));
  if(!o.list.some(s=>s.id===o.active))o.active=o.list.length?o.list[0].id:null;
  return o}
function slIndexWrite(idx){return slSet(SLK,JSON.stringify({v:1,active:idx.active,list:idx.list}))}
/* Migration + Index holen. Erstellt bei vorhandenem Save Leben 1, ohne KEY anzufassen. */
function slIndex(){let idx=slIndexRead();if(idx)return idx;
  idx={v:1,active:null,list:[]};
  const raw=slRaw(KEY),o=raw?saveUnpack(raw):null;
  if(o){const id=slId(),t=(()=>{try{const e=JSON.parse(raw);return e&&+e.t?+e.t:Date.now()}catch(e){return Date.now()}})();
    idx.active=id;idx.list.push({id,name:(o.first+' '+(o.last||'')).trim().slice(0,40),created:t,played:t});
    slSet(slKey(id),raw);slIndexWrite(idx)}
  return idx}
function slJob(o){if(!o)return '';if(o.alive===false)return 'verstorben';if(o.prison)return 'im Gefängnis';
  if(o.job&&o.job.t)return o.job.t;if(o.study)return 'Student/in '+(o.study.f||'');if(o.azubi)return 'Azubi';
  if(o.school)return o.school==='Grundschule'?'Grundschüler/in':'Schüler/in';if(o.pension)return 'Rentner/in';
  return o.age<6?'Kleinkind':'ohne Job'}
function slCity(o){const n=o&&o.cityN&&o.cityNS===o.seed?o.cityN:cityName((o&&o.seed)||0);return n==='Nordhafen'?'Westhafen':n}
function slPlayedTxt(t){if(!t)return 'noch nie';const d=new Date(t),n=new Date();
  const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime();
  const diff=Math.round((day(n)-day(d))/86400000);
  if(diff<=0)return 'heute';if(diff===1)return 'gestern';if(diff<7)return 'vor '+diff+' Tagen';
  return d.toLocaleDateString('de-DE',{day:'numeric',month:'numeric',year:'numeric'})}
function slSummary(meta,o){return{id:meta.id,name:meta.name,created:meta.created,played:meta.played,
  person:o?(o.first+' '+(o.last||'')).trim():'',age:o?o.age:null,job:o?slJob(o):'',gen:o?(o.gen||1):null,
  city:o?slCity(o):'',money:o?Math.round((o.money||0)+(o.sav||0)):null,alive:o?o.alive!==false:false,broken:!o}}
/* Liste aller Leben mit Übersicht (aktives Leben markiert über active). */
function slList(){const idx=slIndex();
  return{active:idx.active,list:idx.list.map(m=>slSummary(m,saveUnpack(slRaw(slKey(m.id))))) } }
function slActiveMeta(){const idx=slIndex();return idx.list.find(s=>s.id===idx.active)||null}
/* KEY (maßgeblich) in den aktiven Slot spiegeln; legt den Slot bei Bedarf an
   (erster Save / Save aus alter Version ohne Index). */
function slSyncFromKey(forcePlayed){const raw=slRaw(KEY);if(!raw)return 0;const o=saveUnpack(raw);if(!o)return 0;
  const idx=slIndex();let meta=idx.list.find(s=>s.id===idx.active);
  if(!meta){meta={id:slId(),name:(o.first+' '+(o.last||'')).trim().slice(0,40),created:Date.now(),played:Date.now()};
    idx.list.push(meta);idx.active=meta.id;slIndexWrite(idx)}
  if(slRaw(slKey(meta.id))!==raw&&!slSet(slKey(meta.id),raw)){
    if(!slWarned){slWarned=1;toast('Speicher fast voll: Dieses Leben konnte nicht zusätzlich gesichert werden. Exportiere es als Datei.')}return 0}
  const now=Date.now();
  if(forcePlayed||now-slPlayedW>60000){meta.played=now;slPlayedW=now;slIndexWrite(idx)}
  return 1}
/* ---------- Anlegen / Wechseln / Kopieren / Umbenennen / Löschen ---------- */
function slCreateSlot(name,raw,played){const idx=slIndex();
  if(idx.list.length>=SLMAXN)return{ok:false,error:'Mehr als '+SLMAXN+' Leben passen nicht auf dieses Gerät. Lösche oder exportiere erst ein Leben.'};
  const o=saveUnpack(raw);if(!o)return{ok:false,error:'Dieser Spielstand ist beschädigt und kann nicht angelegt werden.'};
  const meta={id:slId(),name:String(name||(o.first+' '+(o.last||''))).trim().slice(0,40)||'Leben',
    created:Date.now(),played:played||Date.now()};
  if(!slSet(slKey(meta.id),raw))return{ok:false,error:'Der Browser-Speicher ist voll. Exportiere ein Leben als Datei und lösche es dann.'};
  idx.list.push(meta);if(!idx.active)idx.active=meta.id;slIndexWrite(idx);
  return{ok:true,id:meta.id}}
function slSwitch(id,opts){opts=opts||{};const idx=slIndex();const meta=idx.list.find(s=>s.id===id);
  if(!meta)return{ok:false,error:'Dieses Leben gibt es nicht mehr.'};
  if(p&&idx.active&&idx.active!==id)save(); /* aktuelles Leben erst sichern */
  const raw=slRaw(slKey(id)),o=raw?saveUnpack(raw):null;
  if(!o)return{ok:false,error:'„'+meta.name+'“ ist beschädigt und kann nicht geladen werden. Du kannst es löschen oder eine Datei importieren.'};
  idx.active=id;meta.played=Date.now();slPlayedW=Date.now();slIndexWrite(idx);
  slSet(KEY,raw);slSet(BAKK,raw);try{SV.bakAge=o.age;SV.bakT=Date.now()}catch(e){}
  p=o;tab='home';sel='home';form.neu=false;slWantNew=0;
  if(opts.render!==false)render();
  return{ok:true,id}}
function slCopy(id){const idx=slIndex();const meta=idx.list.find(s=>s.id===id);
  if(!meta)return{ok:false,error:'Dieses Leben gibt es nicht mehr.'};
  if(id===idx.active&&p)save();
  const raw=slRaw(slKey(id));if(!raw||!saveUnpack(raw))return{ok:false,error:'„'+meta.name+'“ ist beschädigt und kann nicht kopiert werden.'};
  const base=(meta.name+' Kopie').slice(0,40);let name=base,n=2;
  while(idx.list.some(s=>s.name===name))name=(base+' '+n++).slice(0,40);
  return slCreateSlot(name,raw,meta.played)}
function slRename(id,name){const idx=slIndex();const meta=idx.list.find(s=>s.id===id);
  if(!meta)return{ok:false,error:'Dieses Leben gibt es nicht mehr.'};
  name=String(name||'').trim().slice(0,40);
  if(!name)return{ok:false,error:'Bitte einen Namen eintragen.'};
  meta.name=name;slIndexWrite(idx);return{ok:true,id,name}}
function slDelete(id){const idx=slIndex();const i=idx.list.findIndex(s=>s.id===id);
  if(i<0)return{ok:false,error:'Dieses Leben gibt es nicht mehr.'};
  const wasActive=idx.active===id;
  idx.list.splice(i,1);slDel(slKey(id));
  let needsStart=false;
  if(wasActive){const next=idx.list[0]||null;idx.active=next?next.id:null;
    if(next){const raw=slRaw(slKey(next.id));const o=raw?saveUnpack(raw):null;
      if(o){slSet(KEY,raw);slSet(BAKK,raw);p=o;tab='home';sel='home'}
      else{slDel(KEY);p=null;needsStart=true}}
    else{slDel(KEY);slDel(BAKK);p=null;needsStart=true}}
  slIndexWrite(idx);
  return{ok:true,wasActive,active:idx.active,needsStart}}
/* Neues Leben über die Oberfläche: aktuelles bleibt als eigener Slot bestehen. */
function slNewLifeStart(){const idx=slIndex();
  if(idx.list.length>=SLMAXN){toast('Mehr als '+SLMAXN+' Leben passen nicht auf dieses Gerät. Lösche oder exportiere erst ein Leben.');return{ok:false}}
  if(p)save();slWantNew=1;form.neu=true;shell=false;renderStart();window.scrollTo(0,0);return{ok:true}}
/* ---------- Export ---------- */
function slExportData(id){const idx=slIndex();const meta=idx.list.find(s=>s.id===id);
  if(!meta)return null;if(id===idx.active&&p)save();
  const o=saveUnpack(slRaw(slKey(id)));if(!o)return null;
  return{kind:'lebenslauf-spielstand',v:SAVEV,schemaVersion:SAVE_SCHEMA,app:APPVER,t:Date.now(),
    slot:{name:meta.name,created:meta.created,played:meta.played},p:o}}
function slExportAllData(){if(p)save();const idx=slIndex();
  return{kind:'lebenslauf-alle',v:SAVEV,schemaVersion:SAVE_SCHEMA,app:APPVER,t:Date.now(),active:idx.active,
    slots:idx.list.map(m=>({name:m.name,created:m.created,played:m.played,p:saveUnpack(slRaw(slKey(m.id)))}))
      .filter(s=>s.p)}}
function slDownload(data,fn){let txt;try{txt=JSON.stringify(data,null,1)}catch(e){errLog(e,'sl-export');toast('Export hat nicht geklappt.');return}
  const plain=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));
    a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
    toast('Spielstand exportiert.')}catch(e){errLog(e,'sl-export');toast('Export hat nicht geklappt.')}};
  const cl=typeof window!=='undefined'&&window.claude&&typeof window.claude.use==='function'?window.claude:null;
  if(!cl){plain();return}
  cl.use('downloads').then(dl=>{if(!dl){plain();return}
    return dl.save({filename:fn,data:txt}).then(()=>toast('Spielstand exportiert.'),
      e=>{if(e&&e.code==='declined')return;
        if(e&&e.code==='host_unavailable'){toast('Hier kann keine Datei gespeichert werden. Öffne das Spiel im Browser.');return}plain()})})
    .catch(e=>{errLog(e,'sl-export');plain()})}
const slFn=n=>'lebenslauf-'+String(n||'leben').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-').replace(/^-|-$/g,'')+'.json';
function slExport(id){const d=slExportData(id);if(!d){toast('Dieses Leben kann nicht exportiert werden.');return}
  slDownload(d,slFn(d.slot.name+'-'+d.p.age))}
function slExportAll(){const d=slExportAllData();if(!d.slots.length){toast('Kein Leben zum Exportieren.');return}
  const broken=slList().list.length-d.slots.length;
  if(broken>0){dialog('Beschädigte Leben',broken+' Leben ist beschädigt und kann nicht exportiert werden. Die übrigen '+d.slots.length+' Leben werden exportiert.',
    [['Exportieren',()=>slDownload(d,'lebenslauf-alle-leben.json')],['Abbrechen',null]]);return}
  slDownload(d,'lebenslauf-alle-leben.json')}
/* ---------- Import: prüfen, Vorschau, anwenden ---------- */
const SLBAD=new Set(['__proto__','constructor','prototype']);
function slSanitize(x,depth){if(depth>40)return null;
  if(Array.isArray(x))return x.slice(0,5000).map(v=>slSanitize(v,depth+1));
  if(x&&typeof x==='object'){const o={};
    Object.keys(x).slice(0,2000).forEach(k=>{if(SLBAD.has(k)||k.startsWith('__'))return;o[k]=slSanitize(x[k],depth+1)});
    return o}
  if(typeof x==='string')return x.slice(0,20000);
  if(typeof x==='number')return isFinite(x)?x:0;
  return x}
function slCleanSave(o){o=slSanitize(o,0);if(!saveValid(o))return null;
  if(typeof o.last!=='string')o.last='';o.first=String(o.first).slice(0,40);o.last=o.last.slice(0,40);
  if(!(o.age>=0&&o.age<=130))return null;
  o=saveMigrate(o);
  const cut=(a,n)=>Array.isArray(a)&&a.length>n?a.splice(0,a.length-n):0;
  cut(o.log,300);cut(o.diary,200);cut(o.news,40);cut(o.ehist,120);
  if(o.chats&&typeof o.chats==='object')Object.values(o.chats).forEach(c=>c&&cut(c.msgs,30));
  return o}
/* Nimmt Text einer Datei (neu: einzeln/alle; alt: Hülle oder reines p). */
function slParseImport(text){if(typeof text!=='string'||!text.trim())return{ok:false,error:'Die Datei ist leer.'};
  if(text.length>SLMAXBYTES)return{ok:false,error:'Die Datei ist zu groß (über 2,5 MB). Das ist kein Spielstand aus diesem Spiel.'};
  let env=null;try{env=JSON.parse(text)}catch(e){return{ok:false,error:'Die Datei ist kein Spielstand (kein lesbares JSON).'}}
  if(!env||typeof env!=='object'||Array.isArray(env))return{ok:false,error:'Die Datei ist kein gültiger Spielstand.'};
  if(saveSchemaOf(env,env.p)>SAVE_SCHEMA)return{ok:false,error:'Die Datei ist aus einer neueren App-Version (Schema '+saveSchemaOf(env,env.p)+'). Aktualisiere die App, dann geht der Import.'};
  const items=[];
  if(env.kind==='lebenslauf-alle'||Array.isArray(env.slots)){
    if(!Array.isArray(env.slots)||!env.slots.length)return{ok:false,error:'In der Datei ist kein Leben enthalten.'};
    if(env.slots.length>SLMAXN)return{ok:false,error:'Die Datei enthält mehr als '+SLMAXN+' Leben. So viele passen nicht auf dieses Gerät.'};
    for(const s of env.slots){const o=s&&slCleanSave(s.p||s);
      if(!o)return{ok:false,error:'Ein Leben in der Datei ist beschädigt. Es wurde nichts importiert.'};
      items.push({name:String((s&&s.name)||(o.first+' '+o.last)).slice(0,40),created:+(s&&s.created)||0,played:+(s&&s.played)||0,p:o})}
    return{ok:true,all:true,items,album:env.album||null}}
  const o=slCleanSave(env.p||env);
  if(!o)return{ok:false,error:'Die Datei ist kein gültiger Spielstand.'};
  const slot=env.slot&&typeof env.slot==='object'?env.slot:{};
  items.push({name:String(slot.name||(o.first+' '+o.last)).slice(0,40),created:+slot.created||0,played:+slot.played||0,p:o});
  return{ok:true,all:false,items,album:env.album||null}}
function slImportPreview(parsed){return parsed.items.map((it,i)=>slSummary(
  {id:'import'+i,name:it.name,created:it.created,played:it.played},it.p))}
function slMergeAlbum(album){if(!album||typeof album!=='object'||typeof ALB==='undefined')return;
  try{if(Array.isArray(album.lives))album.lives.forEach(L=>{if(L&&!ALB.lives.some(x=>x.n===L.n&&x.a===L.a))ALB.lives.push(L)});
    if(ALB.lives.length>60)ALB.lives.length=60;
    if(album.keep&&typeof album.keep==='object')Object.keys(album.keep).forEach(k=>{if(!ALB.keep[k])ALB.keep[k]=album.keep[k]});
    albSave()}catch(e){errLog(e,'sl-album')}}
/* mode: 'add' (als neue Leben, erstes wird gespielt) oder 'replace'
   (einzeln: aktives Leben ersetzen; alle: alle Leben ersetzen). */
function slApplyImport(parsed,mode,opts){opts=opts||{};
  if(!parsed||!parsed.ok||!parsed.items.length)return{ok:false,error:'Nichts zu importieren.'};
  const pack=o=>JSON.stringify(saveEnvelope(o));
  if(mode==='replace'&&!parsed.all){const idx=slIndex();const meta=idx.list.find(s=>s.id===idx.active);
    if(!meta){const r=slCreateSlot(parsed.items[0].name,pack(parsed.items[0].p),parsed.items[0].played);
      if(!r.ok)return r;return slSwitch(r.id,opts)}
    if(p)save();
    const raw=pack(parsed.items[0].p);
    if(!slSet(slKey(meta.id),raw))return{ok:false,error:'Der Browser-Speicher ist voll. Es wurde nichts ersetzt.'};
    meta.name=parsed.items[0].name;meta.played=Date.now();slIndexWrite(idx);
    slSet(KEY,raw);slSet(BAKK,raw);p=parsed.items[0].p;tab='home';sel='home';slMergeAlbum(parsed.album);
    if(opts.render!==false)render();return{ok:true,id:meta.id,replaced:true}}
  if(mode==='replace'&&parsed.all){const idx=slIndex();const old=idx.list.slice();
    const list=[];let active=null;
    for(const it of parsed.items){const meta={id:slId(),name:it.name,created:it.created||Date.now(),played:it.played||Date.now()};
      if(!slSet(slKey(meta.id),pack(it.p))){list.forEach(m=>slDel(slKey(m.id)));
        return{ok:false,error:'Der Browser-Speicher ist voll. Deine bisherigen Leben sind unverändert.'}}
      list.push(meta);if(!active)active=meta.id}
    old.forEach(m=>slDel(slKey(m.id)));
    slIndexWrite({active,list});slMergeAlbum(parsed.album);
    return slSwitch(active,opts)}
  /* add */
  const idx=slIndex();
  if(idx.list.length+parsed.items.length>SLMAXN)
    return{ok:false,error:'Dafür ist kein Platz: Maximal '+SLMAXN+' Leben, du hast schon '+idx.list.length+'. Lösche erst ein Leben. Es wurde nichts importiert.'};
  if(p)save();
  const made=[];
  for(const it of parsed.items){const r=slCreateSlot(it.name,pack(it.p),it.played);
    if(!r.ok){made.forEach(id=>slDelete(id));return r}made.push(r.id)}
  slMergeAlbum(parsed.album);
  if(opts.play===false)return{ok:true,ids:made};
  const sw=slSwitch(made[0],opts);return sw.ok?{ok:true,ids:made,id:made[0]}:sw}
function slImportDialog(parsed){const prev=slImportPreview(parsed);
  const lines=prev.map(s=>'„'+s.name+'“: '+s.person+', '+s.age+' Jahre, '+s.job+', Generation '+s.gen+', '+s.city+', ca. '+eur(s.money)).join('\n');
  const idx=slIndex(),act=idx.list.find(s=>s.id===idx.active);
  const opts=[];
  opts.push([parsed.all?'Alle als neue Leben hinzufügen':'Als neues Leben hinzufügen und spielen',
    ()=>{const r=slApplyImport(parsed,'add');toast(r.ok?'Importiert. Viel Spaß im neuen Leben!':r.error);if(r.ok)render()}]);
  if(parsed.all)opts.push(['Alle bisherigen Leben ersetzen ('+idx.list.length+')',
    ()=>dialog('Wirklich ersetzen?','Alle '+idx.list.length+' bisherigen Leben werden gelöscht und durch die '+prev.length+' Leben aus der Datei ersetzt.',
      [['Ja, alle ersetzen',()=>{const r=slApplyImport(parsed,'replace');toast(r.ok?'Importiert.':r.error);if(r.ok)render()}],['Abbrechen',null]])]);
  else if(act)opts.push(['Aktives Leben ersetzen („'+act.name+'“)',
    ()=>{const r=slApplyImport(parsed,'replace');toast(r.ok?'Spielstand geladen.':r.error);if(r.ok)render()}]);
  opts.push(['Abbrechen',null]);
  dialog(parsed.all?'Leben importieren?':'Spielstand importieren?',lines,opts)}
function slImportFile(){try{const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;
    if(f.size>SLMAXBYTES){dialog('Import nicht möglich','Die Datei ist zu groß (über 2,5 MB). Das ist kein Spielstand aus diesem Spiel.',[['OK',null]]);return}
    const rd=new FileReader();
    rd.onload=()=>{const parsed=slParseImport(String(rd.result||''));
      if(!parsed.ok){dialog('Import nicht möglich',parsed.error,[['OK',null]]);return}
      slImportDialog(parsed)};
    rd.onerror=()=>dialog('Import nicht möglich','Die Datei konnte nicht gelesen werden.',[['OK',null]]);
    rd.readAsText(f)};
  inp.click()}catch(e){errLog(e,'sl-import')}}
/* ---------- Oberfläche: Liste in Einstellungen + Startbildschirm ---------- */
function slRowHtml(s,active,full){const on=s.id===active;
  const sub=s.broken?'beschädigt — kann gelöscht werden':
    s.age+' Jahre · '+esc(s.job)+' · Generation '+s.gen+' · '+esc(s.city)+'<br>ca. '+eur(s.money)+' · zuletzt gespielt: '+slPlayedTxt(s.played)+(s.alive?'':' · verstorben');
  let acts='';
  if(full){acts='<div class="btns slacts">'
    +(on?'<span class="chip slon">Aktiv</span>':btn('sl_switch',s.id,'Spielen','o',s.broken))
    +btn('sl_copy',s.id,'Kopieren','g',s.broken)+btn('sl_rename',s.id,'Umbenennen','g')
    +btn('sl_export',s.id,'Exportieren','g',s.broken)+btn('sl_delete',s.id,'Löschen','g')+'</div>'}
  else if(!on)acts='<div class="btns slacts">'+btn('sl_switch',s.id,'Spielen','o',s.broken)+'</div>';
  else acts='<span class="chip slon">Aktiv</span>';
  return '<div class="slrow'+(on?' on':'')+'"><div class="slt"><b>'+esc(s.name)+'</b>'
    +(s.person&&s.person!==s.name?'<small>'+esc(s.person)+'</small>':'')
    +'<small>'+sub+'</small></div>'+acts+'</div>'}
function slCardHtml(){const L=slList();
  return '<section class="card slcard"><h2 class="h">Meine Leben</h2>'
    +'<p class="note">Mehrere Leben parallel spielen. Jedes wird automatisch gespeichert; wechseln geht jederzeit, nichts geht verloren.</p>'
    +(L.list.length?L.list.map(s=>slRowHtml(s,L.active,true)).join(''):'<p class="note">Noch kein Leben angelegt.</p>')
    +'<div class="btns">'+btn('sl_new',null,'Neues Leben','o')+btn('sl_export_all',null,'Alle exportieren','g')
    +btn('sl_import',null,'Importieren','g')+'</div>'
    +'<p class="note">Als Datei sicherst du ein Leben oder alle für ein anderes Gerät. Beim Import siehst du erst eine Vorschau und entscheidest dann: hinzufügen oder ersetzen. Maximal '+SLMAXN+' Leben auf diesem Gerät.</p></section>'}
{const _ve=viewEinst;viewEinst=function(){const h=_ve();
  try{if(!p||typeof einTab==='undefined'||einTab!=='spiel')return h;return h+slCardHtml()}
  catch(e){errLog(e,'sl-card');return h}}}
/* Startbildschirm: Liste, wenn es mehr als ein Leben gibt oder KEY fehlt
   (z. B. nach dem Tod), plus Import, wenn noch gar kein Leben da ist. */
{const _rs=renderStart;renderStart=function(){const r=_rs.apply(this,arguments);
  try{const L=slList();const app=document.getElementById('app');if(!app||!app.querySelector)return r;
    const start=app.querySelector('.start');if(!start)return r;
    const neu=document.getElementById('neu');
    if(neu)neu.addEventListener('click',()=>{if(slIndex().list.length>=SLMAXN){
      form.neu=false;toast('Mehr als '+SLMAXN+' Leben passen nicht auf dieses Gerät. Lösche oder exportiere erst ein Leben in den Einstellungen.');renderStart();return}
      slWantNew=1});
    const back=document.getElementById('back');if(back)back.addEventListener('click',()=>{slWantNew=0});
    const cont=document.getElementById('cont');if(cont)cont.addEventListener('click',()=>{slWantNew=0});
    if(form.neu)return r;
    let html='';
    if(L.list.length>1||(L.list.length===1&&!slRaw(KEY)))
      html='<section class="card slcard"><h2 class="h">Meine Leben</h2>'
        +L.list.map(s=>slRowHtml(s,L.active,false)).join('')
        +'<div class="btns">'+btn('sl_import',null,'Leben importieren','g')+'</div></section>';
    else if(!L.list.length)
      html='<section class="card slcard"><h2 class="h">Spielstand mitbringen?</h2>'
        +'<p class="note">Du hast ein Leben als Datei gesichert? Hier kannst du es wiederherstellen.</p>'
        +'<div class="btns">'+btn('sl_import',null,'Leben importieren','g')+'</div></section>';
    if(html){const note=start.querySelector('.note[style]');const d=document.createElement('div');d.innerHTML=html;
      if(note)start.insertBefore(d.firstChild,note);else start.appendChild(d.firstChild)}}
  catch(e){errLog(e,'sl-start')}
  return r}}
/* ---------- Verdrahtung: Save/Load/NewLife/Tod ---------- */
{const _save=save;save=function(){const r=_save.apply(this,arguments);
  try{if(p&&saveValid(p))slSyncFromKey()}catch(e){errLog(e,'sl-save')}return r}}
{const _load=load;load=function(){const o=_load.apply(this,arguments);
  try{if(o)slSyncFromKey()}catch(e){errLog(e,'sl-load')}return o}}
{const _nl=newLife;newLife=function(){
  try{const idx=slIndex();
    const fresh=slWantNew||!idx.list.length||(!p&&!slRaw(KEY)&&idx.list.length);
    if(fresh&&!(p&&p.alive===false)){
      if(idx.list.length>=SLMAXN){/* Oberfläche fängt das vorher ab; hier nie still überschreiben */}
      else{const meta={id:slId(),name:String(arguments[0]+' '+arguments[1]).slice(0,40),
        created:Date.now(),played:Date.now()};
        idx.list.push(meta);idx.active=meta.id;slIndexWrite(idx)}}
    slWantNew=0}catch(e){errLog(e,'sl-newlife')}
  return _nl.apply(this,arguments)}}
/* Tod-Bildschirm: „Neues Leben“ löscht nur dieses Leben, andere bleiben. */
HOOK.on('render',()=>{try{if(!p||p.alive)return;const b=document.getElementById('again');
  if(!b||b.dataset.sl)return;b.dataset.sl='1';
  b.onclick=()=>{const idx=slIndex();const id=idx.active;
    if(id)slDelete(id);else{slDel(KEY)}
    slWantNew=1;form.neu=true;shell=false;renderStart()}}catch(e){errLog(e,'sl-death')}},60,'spielstaende');
HOOK.on('act',(id,arg)=>{
  if(id==='svexp'){const a=slActiveMeta();if(a)slExport(a.id);else saveExport();return 1}
  if(id==='svimp'){slImportFile();return 1}
  if(!id.startsWith('sl_'))return;
  const L=slList(),s=L.list.find(x=>x.id===arg);
  if(id==='sl_new'){slNewLifeStart();return 1}
  if(id==='sl_import'){slImportFile();return 1}
  if(id==='sl_export_all'){slExportAll();return 1}
  if(!s){toast('Dieses Leben gibt es nicht mehr.');return 1}
  if(id==='sl_switch'){const r=slSwitch(arg);toast(r.ok?'Du spielst jetzt „'+s.name+'“.':r.error);return 1}
  if(id==='sl_copy'){const r=slCopy(arg);toast(r.ok?'Kopie angelegt.':r.error);if(r.ok)render();return 1}
  if(id==='sl_export'){slExport(arg);return 1}
  if(id==='sl_rename'){const n=window.prompt?window.prompt('Name für dieses Leben:',s.name):null;
    if(n!=null){const r=slRename(arg,n);toast(r.ok?'Umbenannt in „'+r.name+'“.':r.error);if(r.ok)render()}return 1}
  if(id==='sl_delete'){const on=arg===L.active;
    dialog('Leben löschen?','„'+s.name+'“ ('+(s.broken?'beschädigt':s.person+', '+s.age+' Jahre')+') wird endgültig gelöscht.'
      +(on&&L.list.length>1?' Es ist dein aktives Leben — danach spielst du mit dem nächsten Leben weiter.':'')
      +(on&&L.list.length===1?' Es ist dein einziges Leben.':''),
      [['Endgültig löschen',()=>{const r=slDelete(arg);
        toast(r.ok?'Leben gelöscht.':'Löschen hat nicht geklappt.');
        if(r.ok){if(r.needsStart){form.neu=false;shell=false;renderStart()}else render()}}],
       ['Abbrechen',null]]);return 1}
  return 1},40,'spielstaende');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 45_alter.js. */
