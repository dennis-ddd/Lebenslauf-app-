/* Entwickler-Notizen v7.39.1: kleines Notizfeld in den Einstellungen.
   Bewusst getrennt vom Spielstand: eigener localStorage-Schlüssel, nichts
   landet in p/Save. Neues Leben, Laden oder Löschen des Spielstands lässt
   die Notizen unberührt. Lange Texte/Emoji graphem-sicher gekappt. */
const DEVNOTE_KEY='lebenslauf-dev-notizen-v1';
const DEVNOTE_DRAFT='lebenslauf-dev-notizen-entwurf';
const DEVNOTE_FAB='lebenslauf-dev-knopf-v1';
const DEVNOTE_MAX=2000,DEVNOTE_LIST_MAX=200;
function devNoteGrapheme(s,max){s=String(s==null?'':s);
  try{if(typeof Intl!=='undefined'&&Intl.Segmenter){
    const seg=new Intl.Segmenter('de',{granularity:'grapheme'});let out='',n=0;
    for(const g of seg.segment(s)){if(n>=max)break;out+=g.segment;n++}return out}}catch(e){}
  return Array.from(s).slice(0,max).join('')}
function devNoteClean(s){return devNoteGrapheme(String(s==null?'':s).replace(/\u0000/g,''),DEVNOTE_MAX).trim()}
function devNotesLoad(){try{const raw=localStorage.getItem(DEVNOTE_KEY);
    const arr=raw?JSON.parse(raw):[];if(!Array.isArray(arr))return[];
    return arr.filter(n=>n&&typeof n.text==='string'&&n.text.trim())
      .map(n=>({id:String(n.id||''),t:+n.t||0,text:devNoteClean(n.text)}))
      .filter(n=>n.id&&n.text).slice(0,DEVNOTE_LIST_MAX)}catch(e){return[]}}
function devNotesSave(list){try{localStorage.setItem(DEVNOTE_KEY,JSON.stringify(list.slice(0,DEVNOTE_LIST_MAX)));return 1}catch(e){try{errLog(e,'dev-notizen')}catch(x){}return 0}}
function devNoteAdd(text,now){const clean=devNoteClean(text);if(!clean)return{ok:false,grund:'leer'};
  const list=devNotesLoad();const t=now||Date.now();
  const note={id:t.toString(36)+'-'+Math.random().toString(36).slice(2,8),t,text:clean};
  list.unshift(note);if(!devNotesSave(list))return{ok:false,grund:'speicher'};
  try{localStorage.removeItem(DEVNOTE_DRAFT)}catch(e){}
  return{ok:true,note,count:list.length}}
function devNoteRemove(id){const list=devNotesLoad();const next=list.filter(n=>n.id!==String(id));
  if(next.length===list.length)return{ok:false};
  return{ok:!!devNotesSave(next),count:next.length}}
function devNotesClear(){try{localStorage.removeItem(DEVNOTE_KEY);return{ok:true,count:0}}catch(e){return{ok:false}}}
function devNoteDatum(t){try{return new Date(t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
function devNotesText(){return devNotesLoad().map(n=>'['+devNoteDatum(n.t)+'] '+n.text).join('\n\n')}
function devNoteDraft(){try{return devNoteGrapheme(localStorage.getItem(DEVNOTE_DRAFT)||'',DEVNOTE_MAX)}catch(e){return''}}
/* Kleiner Seiten-Knopf, solange Dennis an der App arbeitet: Standard an,
   in den Einstellungen (Entwickler-Notizen-Karte) abschaltbar. Eigener
   Schlüssel, getrennt vom Spielstand. */
function devFabOn(){try{return localStorage.getItem(DEVNOTE_FAB)!=='0'}catch(e){return true}}
function devFabSet(on){try{localStorage.setItem(DEVNOTE_FAB,on?'1':'0')}catch(e){}
  devFabMount();return devFabOn()}
function devFabMount(){try{
  if(typeof document==='undefined'||!document.body||!document.querySelector)return 0;
  const old=document.querySelector('#devnote-fab');
  if(!devFabOn()){if(old&&old.remove)old.remove();devPanelClose();return 0}
  if(old)return 1;
  const b=document.createElement('button');
  b.id='devnote-fab';b.type='button';b.className='devnote-fab';
  b.textContent='✎';b.title='Entwickler-Notizen';
  b.setAttribute('aria-label','Entwickler-Notizen öffnen');
  b.addEventListener('click',()=>devPanelOpen());
  document.body.appendChild(b);return 1}catch(e){return 0}}
function devPanelHtml(){const list=devNotesLoad();
  let h='<div class="devnote-sheet" role="dialog" aria-modal="true" aria-label="Entwickler-Notizen">'+
    '<div class="devnote-head"><h2 class="h">Entwickler-Notizen</h2>'+
    '<button type="button" class="btn sm o devnote-close" id="devnote-quick-close" aria-label="Schließen">✕</button></div>'+
    '<label class="sl" for="devnote-quick-text">Anmerkung</label>'+
    '<textarea id="devnote-quick-text" class="devnote-input" rows="3" placeholder="Was ist dir aufgefallen?">'+esc(devNoteDraft())+'</textarea>'+
    '<div class="btns"><button type="button" class="btn sm" id="devnote-quick-add">Notiz speichern</button>'+
    '<button type="button" class="btn sm o" id="devnote-quick-shot">Screenshot + Anmerkung teilen</button>'+
    (list.length?'<button type="button" class="btn sm o" id="devnote-quick-copy">Alle kopieren</button>':'')+'</div>'+
    '<p class="note">Automatisch an Muse senden kann die App nicht — Teilen öffnet das Handy-Menü, dort den Chat wählen. Seiten-Knopf abschalten: Einstellungen → Entwickler-Notizen.</p>';
  if(!list.length)h+='<p class="note">Noch keine Notizen.</p>';
  else h+='<div class="devnote-list">'+list.map(n=>
    '<article class="devnote-item"><div class="devnote-meta"><small>'+esc(devNoteDatum(n.t))+'</small>'+
    '<button type="button" class="btn sm o devnote-quick-del" data-id="'+esc(n.id)+'" aria-label="Notiz löschen">Löschen</button></div>'+
    '<p>'+esc(n.text)+'</p></article>').join('')+'</div>';
  return h+'</div>'}
function devPanelClose(){try{const o=document.querySelector('#devnote-panel');
  if(o&&o.remove)o.remove()}catch(e){}}
function devPanelOpen(){try{
  if(typeof document==='undefined'||!document.body)return 0;
  devPanelClose();
  const o=document.createElement('div');
  o.id='devnote-panel';o.className='devnote-panel';o.innerHTML=devPanelHtml();
  document.body.appendChild(o);
  const ta=o.querySelector('#devnote-quick-text');
  if(ta){ta.addEventListener('input',()=>{try{localStorage.setItem(DEVNOTE_DRAFT,devNoteGrapheme(ta.value,DEVNOTE_MAX))}catch(e){}});
    setTimeout(()=>{try{ta.focus()}catch(e){}},60)}
  const on=(sel,fn)=>{const el=o.querySelector(sel);if(el)el.addEventListener('click',fn)};
  on('#devnote-quick-close',()=>devPanelClose());
  o.addEventListener('click',e=>{if(e.target===o)devPanelClose()});
  on('#devnote-quick-add',()=>{const r=devNoteAdd(ta?ta.value:'');
    if(!r.ok){toast(r.grund==='leer'?'Erst was eintragen, Kollege.':'Notiz konnte nicht gespeichert werden (Speicher voll?).');return}
    toast('Notiz gespeichert.');devPanelOpen()});
  on('#devnote-quick-shot',()=>devShotShare());
  on('#devnote-quick-copy',()=>{const txt=devNotesText();if(!txt)return;
    try{const pr=navigator.clipboard&&navigator.clipboard.writeText(txt);
      if(pr&&pr.then)pr.then(()=>toast('Notizen kopiert.'),()=>toast('Kopieren ging nicht.'))}catch(e){toast('Kopieren ging nicht.')}});
  o.querySelectorAll('.devnote-quick-del').forEach(el=>el.addEventListener('click',()=>{
    if(devNoteRemove(el.getAttribute('data-id')).ok)toast('Notiz gelöscht.');devPanelOpen()}));
  return 1}catch(e){return 0}}
function devNoteCard(){const list=devNotesLoad();
  let h='<section class="card sc devnote"><h2 class="h">Entwickler-Notizen</h2>'+
    '<p class="note">Nur für dich als Entwickler: Verbesserungen und Anmerkungen direkt hier eintragen. Bleibt auf diesem Handy gespeichert, getrennt vom Spielstand. Automatisch an Muse senden kann die App nicht — über Teilen schickst du Screenshot plus Anmerkung direkt in den Chat.</p>'+
    '<label class="sl" for="devnote-text">Neue Notiz</label>'+
    '<textarea id="devnote-text" class="devnote-input" rows="3" placeholder="z. B. Straßenschild bei langem Namen noch größer …">'+esc(devNoteDraft())+'</textarea>'+
    '<div class="btns">'+btn('devnote_add',null,'Notiz speichern')+
    (list.length?btn('devnote_copy',null,'Alle kopieren','o')+btn('devnote_clear',null,'Alle löschen','o'):'')+'</div>'+
    '<div class="btns">'+btn('devnote_shot',null,'Screenshot + Anmerkung teilen','o')+'<label class="btn sm o devnote-file">Eigenen Screenshot anhängen<input id="devnote-file" type="file" accept="image/*" hidden></label></div>'+
    '<div class="btns">'+btn('devnote_fab',null,'Seiten-Knopf: '+(devFabOn()?'An':'Aus'),'o')+'</div>'+
    '<p class="note">Der kleine ✎-Knopf am rechten Rand öffnet Notizen und Screenshot von überall in der App, solange du an ihr arbeitest. Hier kannst du ihn aus- und wieder einschalten.</p>';
  if(!list.length)h+='<p class="note">Noch keine Notizen.</p>';
  else h+='<div class="devnote-list">'+list.map(n=>
    '<article class="devnote-item"><div class="devnote-meta"><small>'+esc(devNoteDatum(n.t))+'</small>'+
    '<button class="btn sm o devnote-del" data-a="devnote_del" data-g="'+esc(n.id)+'" aria-label="Notiz löschen">Löschen</button></div>'+
    '<p>'+esc(n.text)+'</p></article>').join('')+'</div>';
  return h+'</section>'}
{const _cc=cfgCard;cfgCard=function(){return _cc()+devNoteCard()}}
HOOK.on('render',()=>{try{devFabMount();const el=document.getElementById('devnote-text');
  if(el&&!el.dataset.devnote){el.dataset.devnote='1';
    el.addEventListener('input',()=>{try{localStorage.setItem(DEVNOTE_DRAFT,devNoteGrapheme(el.value,DEVNOTE_MAX))}catch(e){}})}
  const fi=document.getElementById('devnote-file');
  if(fi&&!fi.dataset.devnote){fi.dataset.devnote='1';
    fi.addEventListener('change',()=>{const f=fi.files&&fi.files[0];if(!f)return;
      devShareFile(f,'Lebenslauf v'+APPVER+' Screenshot + Anmerkung: '+devShotText());fi.value=''})}}catch(e){}},90,'dev-notizen');
HOOK.on('act',(id,arg)=>{
  if(id==='devnote_add'){const el=document.getElementById('devnote-text');
    const r=devNoteAdd(el?el.value:'');
    if(!r.ok){toast(r.grund==='leer'?'Erst was eintragen, Kollege.':'Notiz konnte nicht gespeichert werden (Speicher voll?).');return 1}
    toast('Notiz gespeichert.');render();return 1}
  if(id==='devnote_del'){if(devNoteRemove(arg).ok)toast('Notiz gelöscht.');render();return 1}
  if(id==='devnote_clear'){const go=()=>{devNotesClear();toast('Alle Notizen gelöscht.');render()};
    if(typeof dialog==='function')dialog('Alle Notizen löschen?','Das löscht nur deine Entwickler-Notizen, nicht den Spielstand.',[['Löschen',go],['Abbrechen',null]]);
    else go();return 1}
  if(id==='devnote_copy'){const txt=devNotesText();
    if(!txt){toast('Keine Notizen zum Kopieren.');return 1}
    try{const pr=navigator.clipboard&&navigator.clipboard.writeText(txt);
      if(pr&&pr.then)pr.then(()=>toast('Notizen kopiert.'),()=>toast('Kopieren ging nicht — Text steht weiter in der Liste.'));
      else toast('Kopieren geht hier nicht — Text steht weiter in der Liste.')}catch(e){toast('Kopieren ging nicht — Text steht weiter in der Liste.')}
    return 1}
  if(id==='devnote_shot'){devShotShare();return 1}
  if(id==='devnote_fab'){const on=devFabSet(!devFabOn());
    toast(on?'Seiten-Knopf an.':'Seiten-Knopf aus. Hier wieder einschalten.');render();return 1}
  return undefined},35,'dev-notizen');

function devShotText(){const el=document.getElementById('devnote-quick-text')||document.getElementById('devnote-text');
  const draft=devNoteClean(el?el.value:devNoteDraft());
  if(draft)return draft;const list=devNotesLoad();return list.length?list[0].text:'(keine Anmerkung eingetragen)'}
function devShotWrap(ctx,text,x,y,maxW,lh,maxLines){const words=String(text).split(/\s+/);let line='',lines=0;
  for(const w of words){const test=line?line+' '+w:w;
    if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,y);y+=lh;lines++;line=w;if(lines>=maxLines)return y}
    else line=test}
  if(line&&lines<maxLines){ctx.fillText(line,x,y);y+=lh}return y}
function devShotCanvas(){const c=document.createElement('canvas');c.width=1080;c.height=1350;
  const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,1350);
  g.addColorStop(0,'#2b2140');g.addColorStop(1,'#171126');x.fillStyle=g;x.fillRect(0,0,1080,1350);
  let top=70;x.fillStyle='#fff6e8';x.font='bold 54px sans-serif';
  x.fillText('Lebenslauf · Entwickler-Notiz',60,top);top+=64;
  x.font='34px sans-serif';x.fillStyle='#ffd9a0';
  x.fillText('v'+APPVER+' · '+devNoteDatum(Date.now())+(typeof p!=='undefined'&&p?' · Alter '+p.age:''),60,top);top+=50;
  try{const src=document.querySelector('canvas:not(#devnote-shot)');
    if(src&&src.width>50&&src.height>50){const h=Math.min(560,Math.round(960*src.height/src.width));
      x.drawImage(src,60,top,960,h);top+=h+44}}catch(e){}
  x.fillStyle='#fff6e8';x.font='bold 40px sans-serif';x.fillText('Anmerkung:',60,top);top+=58;
  x.font='40px sans-serif';top=devShotWrap(x,devShotText(),60,top,960,54,10);
  x.font='30px sans-serif';x.fillStyle='#cbb8ff';
  x.fillText('Bitte im Chat an Muse schicken — die App sendet nichts automatisch.',60,1280);
  return c}
function devShotDownload(blob,name){try{const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);return 1}catch(e){return 0}}
function devShareFile(file,text){const data={files:[file],title:'Lebenslauf Entwickler-Notiz',text};
  try{if(navigator.canShare&&navigator.canShare(data)&&navigator.share){
    navigator.share(data).then(()=>toast('Geteilt. Jetzt im Chat an Muse schicken.'),
      ()=>{if(devShotDownload(file,file.name))toast('Teilen abgebrochen — Bild heruntergeladen, bitte im Chat anhängen.')});
    return 1}}catch(e){}
  if(devShotDownload(file,file.name)){toast('Bild heruntergeladen — bitte im Chat an Muse anhängen.');return 1}
  toast('Teilen ging hier nicht. Anmerkung steht in der Liste.');return 0}
function devShotShare(){try{const c=devShotCanvas();
  c.toBlob(b=>{if(!b){toast('Screenshot ging nicht.');return}
    devShareFile(new File([b],'lebenslauf-notiz.png',{type:'image/png'}),
      'Lebenslauf v'+APPVER+' Entwickler-Notiz: '+devShotText())},'image/png')}catch(e){toast('Screenshot ging nicht.')}}

devFabMount(); /* schon auf dem Startbildschirm da, nicht erst nach Render */
try{if(typeof window!=='undefined')window.__devnotes={add:devNoteAdd,list:devNotesLoad,remove:devNoteRemove,clear:devNotesClear,card:devNoteCard,text:devNotesText,shotText:devShotText,shotCanvas:devShotCanvas,clean:devNoteClean,key:DEVNOTE_KEY,fabOn:devFabOn,fabSet:devFabSet,fabMount:devFabMount,panelHtml:devPanelHtml,fabKey:DEVNOTE_FAB}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks. */
}
