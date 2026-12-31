/* Entwickler-Notizen Sprache v7.43: Diktat (Web Speech) + Sprachnachrichten.
   Sprachnachrichten: Audio-Blob in IndexedDB, Metadaten eigener
   localStorage-Schlüssel — beides getrennt vom Spielstand, geht offline.
   Diktat: Browser-Spracherkennung (Chrome/Android meist mit Netz),
   ehrlich beschriftet; ohne Unterstützung bleibt Tippen der Weg. */
const DEVVOICE_META='lebenslauf-dev-sprache-v1';
const DEVVOICE_DB='lebenslauf-dev-sprache',DEVVOICE_STORE='audio';
const DEVVOICE_MAXSEK=120,DEVVOICE_MAXLIST=50;
let devVoiceRec=null,devVoiceStream=null,devVoiceChunks=[],devVoiceStart=0,
    devVoiceTimer=null,devVoiceDict=null,devVoiceUrls={},devVoiceBusy=false;
function devVoiceFmtDur(s){s=Math.max(0,Math.round(+s||0));
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function devVoiceErrText(code){
  if(code==='not-allowed'||code==='service-not-allowed'||code==='NotAllowedError')
    return 'Mikrofon nicht erlaubt. Im Browser bei dieser Seite Mikrofon erlauben, dann nochmal tippen. Tippen geht weiter.';
  if(code==='no-speech')return 'Nichts gehört. Nochmal tippen und sprechen.';
  if(code==='network')return 'Diktat braucht gerade Netz und ist offline fehlgeschlagen. Sprachnachricht aufnehmen geht offline.';
  if(code==='audio-capture'||code==='NotFoundError')return 'Kein Mikrofon gefunden.';
  if(code==='aborted')return 'Abgebrochen.';
  return 'Sprache ging hier nicht ('+String(code||'Fehler')+'). Tippen geht weiter.'}
function devVoiceMerge(oldText,add){const a=String(oldText||'').replace(/\s+$/,'');
  const b=String(add||'').trim();if(!b)return a;
  return devNoteGrapheme(a?a+' '+b:b,DEVNOTE_MAX)}
function devVoiceDictCtor(){try{return window.SpeechRecognition||window.webkitSpeechRecognition||null}catch(e){return null}}
function devVoiceRecOk(){try{return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&typeof MediaRecorder!=='undefined')}catch(e){return false}}
function devVoiceMimePick(isOk){const cands=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus',''];
  for(const c of cands){if(!c)return '';try{if(isOk(c))return c}catch(e){}}return ''}
function devVoiceMetaClean(arr){if(!Array.isArray(arr))return[];
  return arr.filter(m=>m&&m.id).map(m=>({id:String(m.id),t:+m.t||0,
    dur:Math.min(DEVVOICE_MAXSEK,Math.max(0,+m.dur||0)),
    mime:String(m.mime||'audio/webm'),size:+m.size||0,
    text:devNoteClean(m.text||'')}))
    .sort((a,b)=>b.t-a.t).slice(0,DEVVOICE_MAXLIST)}
function devVoiceMetaLoad(){try{return devVoiceMetaClean(JSON.parse(localStorage.getItem(DEVVOICE_META)||'[]'))}catch(e){return[]}}
function devVoiceMetaSave(list){try{localStorage.setItem(DEVVOICE_META,JSON.stringify(devVoiceMetaClean(list)));return 1}catch(e){return 0}}
function devVoiceDb(){return new Promise((res,rej)=>{
  try{if(typeof indexedDB==='undefined')return rej(new Error('kein-idb'));
    const r=indexedDB.open(DEVVOICE_DB,1);
    r.onupgradeneeded=()=>{try{r.result.createObjectStore(DEVVOICE_STORE)}catch(e){}};
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error||new Error('idb'))}
  catch(e){rej(e)}})}
function devVoiceIdb(op,id,blob){return devVoiceDb().then(db=>new Promise((res,rej)=>{
  const tx=db.transaction(DEVVOICE_STORE,op==='get'?'readonly':'readwrite');
  const st=tx.objectStore(DEVVOICE_STORE);
  const rq=op==='get'?st.get(id):op==='del'?st.delete(id):st.put(blob,id);
  rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error);
  tx.oncomplete=()=>{try{db.close()}catch(e){}}}))}
function devVoiceStatus(msg){try{document.querySelectorAll('.devvoice-status')
  .forEach(el=>{el.textContent=msg||''})}catch(e){}}
function devVoiceSection(ctx){const dict=!!devVoiceDictCtor(),rec=devVoiceRecOk();
  return '<div class="devvoice" data-ctx="'+ctx+'">'+
  '<div class="btns">'+
  '<button type="button" class="btn sm o" data-devvoice="dict"'+(dict?'':' disabled aria-disabled="true"')+'>🎙 Diktat '+(dict?'starten':'nicht unterstützt')+'</button>'+
  '<button type="button" class="btn sm o" data-devvoice="rec"'+(rec?'':' disabled aria-disabled="true"')+'>● Sprachnachricht aufnehmen</button>'+
  '<button type="button" class="btn sm devvoice-stop" data-devvoice="stop" hidden>■ Stopp &amp; speichern <span class="devvoice-time">0:00</span></button>'+
  '<button type="button" class="btn sm o devvoice-cancel" data-devvoice="cancel" hidden>Abbrechen</button>'+
  '</div><p class="devvoice-status" role="status" aria-live="polite"></p>'+
  '<p class="note">Diktat schreibt ins Notizfeld (Browser-Erkennung, kann Netz brauchen). Sprachnachricht bleibt nur auf diesem Handy, geht offline, max. 2 Minuten — zum Schicken bei der Nachricht „Teilen“ tippen.</p>'+
  '<div class="devvoice-list"></div></div>'}
function devVoiceListHtml(list){if(!list.length)return '';
  return '<div class="devnote-list">'+list.map(m=>
   '<article class="devnote-item devvoice-item"><div class="devnote-meta"><small>🎙 '+
   esc(devNoteDatum(m.t))+' · '+devVoiceFmtDur(m.dur)+'</small><span>'+
   '<button type="button" class="btn sm o" data-devvoice="share" data-id="'+esc(m.id)+'">Teilen</button> '+
   '<button type="button" class="btn sm o" data-devvoice="del" data-id="'+esc(m.id)+'" aria-label="Sprachnachricht löschen">Löschen</button></span></div>'+
   (m.text?'<p>'+esc(m.text)+'</p>':'')+
   '<audio controls preload="metadata" data-devvoice-audio="'+esc(m.id)+'"></audio></article>').join('')+'</div>'}
function devVoiceRenderLists(){try{const list=devVoiceMetaLoad();
  const html=devVoiceListHtml(list);
  document.querySelectorAll('.devvoice-list').forEach(el=>{el.innerHTML=html});
  list.forEach(m=>{const paint=url=>{document.querySelectorAll('[data-devvoice-audio="'+m.id+'"]')
      .forEach(a=>{if(a.getAttribute('src')!==url)a.setAttribute('src',url)})};
    if(devVoiceUrls[m.id])paint(devVoiceUrls[m.id]);
    else devVoiceIdb('get',m.id).then(b=>{if(b){devVoiceUrls[m.id]=URL.createObjectURL(b);paint(devVoiceUrls[m.id])}}).catch(()=>{})});
  }catch(e){}}
function devVoiceUiRecording(on){try{document.querySelectorAll('.devvoice').forEach(box=>{
  const q=s=>box.querySelector(s);
  const stop=q('.devvoice-stop'),cancel=q('.devvoice-cancel'),
        rec=q('[data-devvoice="rec"]'),dict=q('[data-devvoice="dict"]');
  if(stop)stop.hidden=!on;if(cancel)cancel.hidden=!on;
  if(rec)rec.hidden=on;if(dict)dict.disabled=on||!devVoiceDictCtor()})}catch(e){}}
function devVoiceTextarea(fromEl){try{
  const box=fromEl&&fromEl.closest?fromEl.closest('.devnote-sheet,.devnote'):null;
  return (box&&box.querySelector('textarea'))||
    document.getElementById('devnote-quick-text')||document.getElementById('devnote-text')}
  catch(e){return null}}
function devVoiceDictToggle(btn){if(devVoiceDict){try{devVoiceDict.stop()}catch(e){}return}
  const Ctor=devVoiceDictCtor();
  if(!Ctor){devVoiceStatus('Diktat wird von diesem Browser nicht unterstützt. Tippen oder Sprachnachricht geht.');return}
  const ta=devVoiceTextarea(btn);let finalText='';
  try{const r=new Ctor();devVoiceDict=r;
    r.lang='de-DE';r.interimResults=true;r.continuous=true;
    r.onresult=e=>{let interim='';
      for(let i=e.resultIndex;i<e.results.length;i++){
        const t=e.results[i][0]&&e.results[i][0].transcript||'';
        if(e.results[i].isFinal)finalText+=t+' ';else interim+=t}
      devVoiceStatus('Höre zu … '+interim);
      if(finalText.trim()&&ta){ta.value=devVoiceMerge(ta.value,finalText);finalText='';
        try{localStorage.setItem(DEVNOTE_DRAFT,devNoteGrapheme(ta.value,DEVNOTE_MAX))}catch(x){}}};
    r.onerror=e=>{devVoiceStatus(devVoiceErrText(e&&e.error))};
    r.onend=()=>{devVoiceDict=null;
      if(btn)btn.textContent='🎙 Diktat starten';
      devVoiceStatus(ta&&ta.value?'Diktat übernommen — Notiz speichern nicht vergessen.':'')};
    if(btn)btn.textContent='■ Diktat stoppen';
    devVoiceStatus('Höre zu … sprich jetzt. Nochmal tippen stoppt.');
    r.start()}catch(e){devVoiceDict=null;devVoiceStatus(devVoiceErrText(e&&e.name))}}
function devVoiceTracksStop(){try{if(devVoiceStream)devVoiceStream.getTracks().forEach(t=>{try{t.stop()}catch(e){}})}catch(e){}
  devVoiceStream=null}
async function devVoiceRecStart(){if(devVoiceRec||devVoiceBusy)return; /* Doppel-Tipp */
  if(!devVoiceRecOk()){devVoiceStatus('Aufnahme wird von diesem Browser nicht unterstützt.');return}
  devVoiceBusy=true;devVoiceStatus('Mikrofon wird gefragt …');
  try{devVoiceStream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch(e){devVoiceBusy=false;devVoiceStatus(devVoiceErrText(e&&e.name));return}
  devVoiceBusy=false;devVoiceChunks=[];
  const mime=devVoiceMimePick(c=>MediaRecorder.isTypeSupported(c));
  try{devVoiceRec=new MediaRecorder(devVoiceStream,mime?{mimeType:mime}:undefined)}
  catch(e){devVoiceTracksStop();devVoiceStatus(devVoiceErrText(e&&e.name));return}
  devVoiceStart=Date.now();
  devVoiceRec.ondataavailable=e=>{if(e.data&&e.data.size)devVoiceChunks.push(e.data)};
  devVoiceRec.onstop=()=>devVoiceRecFinish();
  devVoiceRec.onerror=()=>{devVoiceStatus('Aufnahme-Fehler. Nichts gespeichert.')};
  try{devVoiceRec.start(250)}catch(e){devVoiceRec=null;devVoiceTracksStop();
    devVoiceStatus(devVoiceErrText(e&&e.name));return}
  devVoiceUiRecording(true);devVoiceStatus('Aufnahme läuft … Stopp speichert, Abbrechen verwirft.');
  devVoiceTimer=setInterval(()=>{const s=(Date.now()-devVoiceStart)/1000;
    try{document.querySelectorAll('.devvoice-time').forEach(el=>el.textContent=devVoiceFmtDur(s))}catch(e){}
    if(s>=DEVVOICE_MAXSEK)devVoiceRecStop(true)},250)}
function devVoiceRecStop(save){if(!devVoiceRec)return;
  devVoiceRec._save=save!==false;
  try{devVoiceRec.stop()}catch(e){devVoiceRecFinish()}}
async function devVoiceRecFinish(){const rec=devVoiceRec;devVoiceRec=null;
  if(devVoiceTimer){clearInterval(devVoiceTimer);devVoiceTimer=null}
  devVoiceUiRecording(false);devVoiceTracksStop();
  const dur=(Date.now()-devVoiceStart)/1000;
  if(!rec||rec._save===false){devVoiceChunks=[];devVoiceStatus('Aufnahme verworfen.');return}
  if(dur<0.5||!devVoiceChunks.length){devVoiceChunks=[];
    devVoiceStatus('Zu kurz — nichts gespeichert.');return}
  const mime=(rec&&rec.mimeType)||'audio/webm';
  const blob=new Blob(devVoiceChunks,{type:mime});devVoiceChunks=[];
  const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  const ta=devVoiceTextarea(null);
  const meta={id,t:Date.now(),dur:Math.round(dur*10)/10,mime,size:blob.size,
    text:ta?devNoteClean(ta.value):''};
  try{await devVoiceIdb('put',id,blob)}
  catch(e){devVoiceStatus('Speichern ging nicht (Geräte-Speicher/IndexedDB). Aufnahme verloren, bitte nochmal.');return}
  const list=devVoiceMetaLoad();list.unshift(meta);
  if(!devVoiceMetaSave(list)){try{await devVoiceIdb('del',id)}catch(e){}
    devVoiceStatus('Speichern ging nicht (Speicher voll?).');return}
  devVoiceUrls[id]=URL.createObjectURL(blob);
  devVoiceRenderLists();
  devVoiceStatus('Sprachnachricht gespeichert ('+devVoiceFmtDur(dur)+'). Nur auf diesem Handy.');try{toast('Sprachnachricht gespeichert.')}catch(e){}}
async function devVoiceDelete(id){const list=devVoiceMetaLoad().filter(m=>m.id!==String(id));
  devVoiceMetaSave(list);
  try{await devVoiceIdb('del',String(id))}catch(e){}
  if(devVoiceUrls[id]){try{URL.revokeObjectURL(devVoiceUrls[id])}catch(e){}delete devVoiceUrls[id]}
  devVoiceRenderLists();devVoiceStatus('Sprachnachricht gelöscht.')}
async function devVoiceShare(id){const m=devVoiceMetaLoad().find(x=>x.id===String(id));
  let blob=null;try{blob=await devVoiceIdb('get',String(id))}catch(e){}
  if(!blob){devVoiceStatus('Audio nicht gefunden — vielleicht schon gelöscht.');return}
  const ext=(m&&/mp4/.test(m.mime))?'m4a':(m&&/ogg/.test(m.mime))?'ogg':'webm';
  const file=new File([blob],'lebenslauf-sprachnachricht.'+ext,{type:blob.type||(m&&m.mime)||'audio/webm'});
  devShareFile(file,'Lebenslauf v'+APPVER+' Sprachnachricht'+(m&&m.text?': '+m.text:''))}
function devVoiceBind(){try{if(typeof document==='undefined'||!document.addEventListener)return;
  if(document.__devvoiceBound)return;document.__devvoiceBound=1;
  document.addEventListener('click',e=>{const b=e.target&&e.target.closest?
    e.target.closest('[data-devvoice]'):null;if(!b||b.disabled)return;
    const act=b.getAttribute('data-devvoice');
    if(act==='dict')devVoiceDictToggle(b);
    else if(act==='rec')devVoiceRecStart();
    else if(act==='stop')devVoiceRecStop(true);
    else if(act==='cancel')devVoiceRecStop(false);
    else if(act==='del')devVoiceDelete(b.getAttribute('data-id'));
    else if(act==='share')devVoiceShare(b.getAttribute('data-id'))})}catch(e){}}
/* In Panel + Einstellungen-Karte einhängen, ohne 69 umzuschreiben. */
{const _ph=devPanelHtml;devPanelHtml=function(){return _ph().replace(
  '<p class="note">Automatisch an Muse senden',
  devVoiceSection('panel')+'<p class="note">Automatisch an Muse senden')};
 const _card=devNoteCard;devNoteCard=function(){return _card().replace(
  '<div class="btns"><button class="btn sm o" data-a="devnote_fab">',
  devVoiceSection('card')+'<div class="btns"><button class="btn sm o" data-a="devnote_fab">')};
 const _open=devPanelOpen;devPanelOpen=function(){const r=_open();
   devVoiceBind();devVoiceRenderLists();
   if(devVoiceRec)devVoiceUiRecording(true);return r};
 const _close=devPanelClose;devPanelClose=function(){
   if(devVoiceDict){try{devVoiceDict.stop()}catch(e){}}
   if(devVoiceRec)devVoiceRecStop(true); /* nicht verlieren */
   return _close()}}
try{if(window.__devnotes){window.__devnotes.panelHtml=devPanelHtml;window.__devnotes.card=devNoteCard}}catch(e){}
HOOK.on('render',()=>{try{devVoiceBind();devVoiceRenderLists()}catch(e){}},91,'dev-sprache');
devVoiceBind();
try{if(typeof window!=='undefined')window.__devvoice={
  merge:devVoiceMerge,errText:devVoiceErrText,fmtDur:devVoiceFmtDur,
  mimePick:devVoiceMimePick,metaClean:devVoiceMetaClean,metaLoad:devVoiceMetaLoad,
  metaKey:DEVVOICE_META,section:devVoiceSection,listHtml:devVoiceListHtml,
  dictOk:()=>!!devVoiceDictCtor(),recOk:devVoiceRecOk,
  recording:()=>!!devVoiceRec,maxSek:DEVVOICE_MAXSEK}}catch(e){errLog(e)}
/* Gesamt-Block-Klammer steht am Ende von 77_stadt_karte_v745.js. */
