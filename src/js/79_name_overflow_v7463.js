/* v7.46.3: Ladenname als erste Frage beim Kauf + später ändern.
   Dennis: Kiosk gekauft, Name einstellen/ändern, erste Frage beim Kauf.
   Bestand: frontNames + Schild/Fassade (v7.36/7.38), Rename-Karte war in
   der Reiter-Ansicht (viewBiz Segmente) unsichtbar. Jetzt: Kauf-Dialog
   zuerst, Rename-Knopf direkt an der aufgeklappten Ladenkarte, Name in
   Liste/Übersicht/Karte. Grapheme-sicher (Emoji/Familien), max 28. */
function v7463Clean(s){
  s=String(s||'').replace(/\s+/g,' ').trim();
  try{if(typeof Intl!=='undefined'&&Intl.Segmenter)
    return [...new Intl.Segmenter('de',{granularity:'grapheme'}).segment(s)]
      .slice(0,28).map(x=>x.segment).join('').trim()}catch(e){}
  return [...s].slice(0,28).join('').trim();
}
function v7463SetName(k,name){
  p.biz.frontNames=p.biz.frontNames||{};
  const n=v7463Clean(name);
  p.biz.frontNames[k]=n||null;
  return n;
}
function v7463NameDialog(k,mode){
  const F=FR[k];if(!F)return;
  const cur=(p.biz.frontNames||{})[k]||'';
  const d=document.getElementById('dlg'),m=document.getElementById('modal');
  if(!d||!m)return;
  d.className='dlg fname-dlg';
  d.innerHTML='<h2>'+(mode==='buy'?'Wie soll dein Laden heißen?':'Ladenname ändern')+'</h2>'+
    '<p>'+esc(F.n)+' · '+eur(F.cost)+'. Der Name steht auf dem Schild an der Fassade in der Stadt. Leer lassen = '+esc(F.n)+'.</p>'+
    '<div class="fname-sign"><span id="fnamePrev">'+esc(cur||F.n)+'</span><small>So steht es auf dem Geschäft</small></div>'+
    '<input class="fname-in" id="fnameIn" type="text" autocomplete="off" '+
    'placeholder="z. B. '+esc(p.last)+'s Kiosk" value="'+esc(cur)+'" aria-label="Ladenname">'+
    '<div class="ch">'+
    '<button class="btn o" data-fname="ok">'+(mode==='buy'?'Kaufen & Name übernehmen':'Name übernehmen')+'</button>'+
    (mode==='buy'?'<button class="btn g" data-fname="skip">Ohne eigenen Namen kaufen</button>':'')+
    '<button class="btn g" data-fname="cancel">Abbrechen</button></div>';
  m.classList.add('on');d.scrollTop=0;
  const inp=d.querySelector('#fnameIn'),prev=d.querySelector('#fnamePrev');
  if(inp){inp.addEventListener('input',()=>{
      const n=v7463Clean(inp.value);
      if(prev)prev.textContent=n||F.n;
    });
    try{inp.focus()}catch(e){}}
  d.querySelectorAll('[data-fname]').forEach(b=>b.onclick=()=>{
    const what=b.dataset.fname;
    m.classList.remove('on');d.className='dlg';
    if(what==='cancel'){render();return}
    if(mode==='buy'){
      if(p.biz.fronts.includes(k)||p.prison)return;
      if(p.money<F.cost){toast(F.n+' kostet '+eur(F.cost)+'.');render();return}
      p.money-=F.cost;p.biz.fronts.push(k);
      const n=what==='ok'?v7463SetName(k,inp?inp.value:''):null;
      done((n||F.n)+' gehört jetzt dir.'+(n?' Der Name steht auf dem Schild.':''),'buy');
    }else{
      const n=v7463SetName(k,inp?inp.value:'');
      done(n?'Laden heißt jetzt: '+n+'. Schild in der Stadt aktualisiert.'
            :'Eigener Name entfernt. Schild zeigt wieder: '+F.n+'.');
    }
  });
}
/* Kauf abfangen: erste Frage ist der Name, Kauf erst danach.
   Bauplatz-Weg (bp_start_front) hat sein Namensfeld im Overlay. */
HOOK.on('act',(id,arg)=>{
  if(id==='front'){
    const F=FR[arg];
    if(!F||!p.biz||!p.biz.co||p.biz.fronts.includes(arg)||p.prison)return undefined;
    if(p.money<F.cost){toast(F.n+' kostet '+eur(F.cost)+'.');return 1}
    v7463NameDialog(arg,'buy');return 1;
  }
  if(id==='front_rename'){
    if(!p.biz||!p.biz.fronts.includes(arg))return 1;
    v7463NameDialog(arg,'rename');return 1;
  }
  if(id==='sellfront'&&p.biz&&p.biz.fronts.includes(arg)){
    const nm=typeof frontName==='function'?frontName(arg):FR[arg].n;
    p.biz.fronts=p.biz.fronts.filter(k=>k!==arg);
    const v=Math.round(FR[arg].cost*.7);p.money+=v;
    if(p.biz.frontNames)delete p.biz.frontNames[arg];
    done(nm+' für '+eur(v)+' verkauft.','sell');return 1;
  }
  return undefined;
},5,'name-v7463');
/* Rename-Knopf direkt an der aufgeklappten Ladenkarte (fb-Zeile) */
{const _br=bizRaw;bizRaw=function(){let h=_br();try{
  h=h.replace(/(<button class="btn sm g" data-a="sellfront" data-g="(\w+)"[^>]*>[\s\S]*?<\/button>)/g,
    (m,btnHtml,k)=>btnHtml+btn('front_rename',k,'✎ Name ändern','g'));
 }catch(e){errLog(e,'v7463-biz')}return h}}
try{if(typeof window!=='undefined')window.__v7463={clean:v7463Clean,
  dialog:v7463NameDialog,setName:v7463SetName}}catch(e){errLog(e)}
/* Die schließende Klammer des Gesamt-Blocks. */
}
