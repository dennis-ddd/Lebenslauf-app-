/* ================= Stadt-Namen, Rathaus & Jobs (v7.40-Scheibe) =================
   Additiv, Zustand nur in p.rh. Bestehendes wird umhüllt, nicht ersetzt:
   - Pins (16/32i/32x/49): Namensschilder zoomabhängig in 3 Stufen, Rathaus
     wird vom Deko-Span zum klickbaren, immer findbaren Schild.
   - Rathaus: heiraten (bestehendes 'propose'), Bürgermeister kandidieren
     (bestehende po_cand/nk_po_ort-Wege), Protest anmelden mit Chain zu
     Freunde/Familie/Klick/Zeitung, zu Protesten gehen.
   - Bürgermeister/Stadtplanung (68): kompakte Auswahl, ☆ öffnet die volle
     Karte erst auf Wunsch. Alle Jobs (61/43/33) geordnet mit ☆-Detail.
   - Apps bekommen Akzentfarben (body[data-rhapp], CSS-Datei daneben).
   Cheat und die 24 Orte (PLACES) bleiben unangetastet. */
const RH_TIER1=['home','bank','boerse','klinik','makler','casino','park','jobcenter'];
const RH_TIER2=['schule','uni','bschule','buero','mall','polizei','autohaus','fitness','club','reise'];
const RH_MUST=['home','bank','jobcenter'];
const RH_THEMES=['Bezahlbare Mieten','Sichere Radwege','Mehr Grün in der Stadt','Faire Löhne','Gute Busse & Bahnen'];
const RH_JOBORT={zeitung:'Stadtpark & Viertel',baby:'Wohnviertel',cafe:'Einkaufszentrum',kellner:'Club Nachtfalter & Lokale',
 kasse:'Einkaufszentrum',lager:'Hafen & Gewerbegebiet',paket:'Ganze Stadt',bus:'Bahnhof & Linien',friseur:'Geschäftsviertel',
 koch:'Einkaufszentrum',buero:'Büropark',mecha:'Autohaus',pflege:'Klinikum',bankkfm:'Hansebank',polizei:'Polizei & Gericht',
 pilot:'Flughafen (außerhalb)',lehrer:'Schule',architekt:'Büropark',info:'Büropark',jura:'Polizei & Gericht',
 arzt:'Klinikum',influ:'Klick & Ganze Stadt',profi:'Stadion & Verein'};
let rhOpen=false,rhMayorDetail=false,rhJobOpenId=null,rhJobFilter='alle';
function rhEnsure(){if(!p)return null;if(!p.rh||typeof p.rh!=='object')p.rh={};
 const S=p.rh;if(!Array.isArray(S.hist))S.hist=[];if(S.demoY==null)S.demoY=-99;
 if(S.protest&&typeof S.protest!=='object')S.protest=null;
 if(S.protest&&(!S.protest.steps||typeof S.protest.steps!=='object'))S.protest.steps={};
 return S}
function rhHist(t){const S=rhEnsure();if(S){S.hist.unshift({a:p.age,t:String(t).slice(0,140)});S.hist=S.hist.slice(0,12)}}
function rhHead(t,x){try{srHeadline(t,x||'','stadt')}catch(e){try{news(t,'lokal',x||'')}catch(e2){}}}
function rhMayor(){try{return gp8Mayor()}catch(e){return !!(p.pol&&p.pol.lvl===2&&p.job&&p.job.id==='pol')}}
function rhMayorName(){try{return nkMayorName()}catch(e){return null}}
function rhStar(open,actId,arg,label){return '<button class="btn sm g rh-star" data-a="'+actId+'"'+
 (arg!=null?' data-g="'+esc(arg)+'"':'')+' aria-expanded="'+(!!open)+'" aria-label="'+esc(label||'Nähere Informationen')+
 '" title="Nähere Informationen">'+(open?'★':'☆')+'</button>'}
/* ---------- Bürgermeister: kompakt statt riesig, ☆ = Detail ---------- */
function rhMayorStatus(){const S=rhEnsure();if(!S)return'';
 if(p.age<18)return'Ab 18 geht es los: Ortsbeirat → Stadtrat → Bürgermeister/in.';
 if(rhMayor()){const G=typeof gp8Ensure==='function'?gp8Ensure():null;
  return'Du bist Bürgermeister/in · Bürger '+(p.pol?p.pol.pop:50)+' %'+(G?' · Stadtbudget '+eur(G.budget):'')}
 const amt=rhMayorName();
 if(p.pol&&p.pol.next)return'Wahl läuft: '+POLO[Math.min(POLO.length-1,p.pol.lvl+1)][0]+' — gewählt wird nächstes Jahr.';
 if(p.pol&&p.pol.lvl>=2)return'Du bist '+POLO[p.pol.lvl][0]+'. '+(amt?esc(amt)+' ist Bürgermeister/in.':'');
 if(p.pol&&p.pol.lvl===1)return'Du bist Stadtrat. Bürgermeister-Kandidatur ab 25 Jahren'+(amt?' gegen '+esc(amt):'')+'.';
 if(p.pol){const ort=typeof nkPo==='function'&&nkPo()&&nkPo().ort;
  return ort?'Du sitzt im Ortsbeirat — Stadtrat geht schon ab 18.':'Partei-Mitglied. Erster Schritt: Ortsbeirat (ab 18).'}
 return'Weg ins Rathaus: Partei → Ortsbeirat → Stadtrat → Bürgermeister/in.'+(amt?' Aktuell im Amt: '+esc(amt)+'.':'')}
function rhCompactMayor(){if(!p||p.age<16)return'';
 return '<section class="card rh-mayor"><div class="row" style="border:0;padding:0"><div class="t">'+
  '<b>🏛️ Bürgermeister/in &amp; Stadtplanung</b><small>'+rhMayorStatus()+'</small></div>'+
  rhStar(rhMayorDetail,'rh_star_mayor',null,'Bürgermeister und Stadtplanung: nähere Informationen')+'</div>'+
  (rhMayorDetail?'<p class="note">☆ zeigt alles: Gesetze, Bauen, Straßen und dein Stadtbudget. '+
   'Ohne ☆ bleibt es bei dieser einen Zeile.</p>':'')+'</section>'}
function rhCand(){if(!p||p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 if(p.age<18)return{ok:false,txt:'Ämter gibt es ab 18 Jahren.'};
 if(rhMayor())return{ok:false,txt:'Du bist schon Bürgermeister/in.'};
 if(!p.pol){karTab='politik';tab='wege';render();
  return{ok:true,txt:'Erst einer Partei beitreten — du bist jetzt in der Karriere-App, Reiter Politik.'}}
 if(p.pol.next)return{ok:false,txt:'Die Wahl läuft schon. Mach Wahlkampf statt neu zu kandidieren.'};
 if(p.pol.lvl===0){const ort=typeof nkPo==='function'&&nkPo()&&nkPo().ort;
  if(ort||p.age>=21){act('po_cand');return{ok:true,txt:'Kandidatur für den Stadtrat läuft.'}}
  act('nk_po_ort');return{ok:true,txt:'Kandidatur für den Ortsbeirat läuft.'}}
 if(p.pol.lvl===1){if(p.age<25)return{ok:false,txt:'Bürgermeister-Kandidatur ab 25 Jahren — du bist '+p.age+'.'};
  act('po_cand');return{ok:true,txt:'Du kandidierst als Bürgermeister/in! Gewählt wird nächstes Jahr.'}}
 return{ok:false,txt:'Du bist schon weiter: '+POLO[p.pol.lvl][0]+'.'}}
function rhCandBtn(){if(!p||p.age<18||rhMayor())return'';
 const lock=!!p.prison;
 if(!p.pol)return btn('rh_cand',null,'Weg ins Rathaus starten','o',lock);
 if(p.pol.next)return'<span class="chip">Wahl läuft</span>';
 if(p.pol.lvl===0){const ort=typeof nkPo==='function'&&nkPo()&&nkPo().ort;
  return btn('rh_cand',null,ort||p.age>=21?'Für Stadtrat kandidieren':'Für Ortsbeirat kandidieren','o',lock)}
 if(p.pol.lvl===1)return btn('rh_cand',null,'Als Bürgermeister/in kandidieren','o',lock||p.age<25);
 return''}
/* ---------- Heiraten im Rathaus (bestehender Antrag, kein Doppel-System) ---------- */
function rhMarry(){if(!p.partner)return{ok:false,txt:'Erst brauchst du eine/n Partner/in.'};
 if(p.partner.mar)return{ok:false,txt:'Ihr seid schon verheiratet.'};
 if(p.age<18)return{ok:false,txt:'Heiraten geht ab 18 Jahren.'};
 if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 act('propose'); /* Kosten, Chance, Erfolg und Nachricht wie bisher */
 if(p.partner&&p.partner.mar){rhHist('Im Rathaus geheiratet: '+p.partner.name);
  rhHead('Hochzeit im Rathaus: '+p.first+' '+p.last+' & '+p.partner.name,'Ja-Wort unterm Rathausturm. Die ganze Stadt gratuliert.');save()}
 return{ok:true,txt:p.partner&&p.partner.mar?'Verheiratet!':'Der Antrag ist raus.'}}
/* ---------- Protest: anmelden, Leute sammeln, hingehen ---------- */
function rhProtestStart(thema){const S=rhEnsure();if(!S)return{ok:false};
 if(!RH_THEMES.includes(thema))return{ok:false,txt:'Unbekanntes Thema.'};
 if(p.age<16)return{ok:false,txt:'Protest anmelden geht ab 16 Jahren.'};
 if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 if(S.protest)return{ok:false,txt:'Es läuft schon ein Protest: '+S.protest.thema+'. Erst den zu Ende bringen.'};
 if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
 S.protest={thema,y:p.age,leute:Math.round(20+(p.sk.charme||0)/2),steps:{}};
 rhHist('Protest angemeldet: '+thema);log('Du meldest im Rathaus einen Protest an: '+thema+'.');
 save();render();return{ok:true,txt:'Protest angemeldet: '+thema+'. Jetzt Leute sammeln — Freunde, Familie, Klick, Zeitung.'}}
function rhProtestStep(kind){const S=rhEnsure(),P=S&&S.protest;
 if(!P)return{ok:false,txt:'Kein Protest angemeldet.'};
 if(P.steps[kind])return{ok:false,txt:'Das hast du für diesen Protest schon gemacht.'};
 let txt='',plus=0;
 if(kind==='freunde'){const cs=typeof contacts==='function'?contacts():[];
  if(cs.some(c=>c.id==='freund'))msg('freund','Ich hab einen Protest angemeldet: '+P.thema+'. Kommst du mit zum Rathausplatz? ✊');
  if(p.partner)msg('partner','Protest am Rathausplatz: '+P.thema+'. Bist du dabei? ✊');
  try{bzRemember('freund','Du hast ihn/sie zu deinem Protest eingeladen: '+P.thema,2)}catch(e){}
  plus=Math.round(15+((p.rel&&p.rel.freund)||0)/4);txt='Freunde eingeladen — Nachrichten sind raus.'}
 else if(kind==='familie'){let wen=[];
  if(!p.parentsGone){msg('mama','Mama, ich organisiere einen Protest: '+P.thema+'. Kommst du?');wen.push('Mama');
   msg('papa','Papa, Protest am Rathausplatz: '+P.thema+'. Bist du dabei?');wen.push('Papa');
   try{bzRel('mama',3)}catch(e){}}
  else if((p.kids||[]).length&&p.age-p.kids[0].b>=14){msg('kid0','Protest am Rathausplatz: '+P.thema+'. Kommst du mit?');wen.push(p.kids[0].n)}
  if(!wen.length)return{ok:false,txt:'Gerade ist keine Familie erreichbar.'};
  plus=14;txt='Familie eingeladen: '+wen.join(' und ')+'.'}
 else if(kind==='klick'){if(!p.sm)return{ok:false,txt:'Dafür brauchst du ein Klick-Konto (ab 13, in der Klick-App).'};
  if(p.age<14)return{ok:false,txt:'Klick geht ab 14.'};
  ensureSm();const likes=Math.round((p.sm.fol||0)*.06)+R(12,42),nf=Math.round(likes*.02);
  p.sm.posts.unshift({ty:'reise',cap:'✊ Protest: '+P.thema+' — wir treffen uns am Rathausplatz. Kommt alle! #'+
   P.thema.split(' ').slice(-1)[0].toLowerCase(),likes,nf,a:p.age,viral:false,id:R(1,1e9),
   com:shuffle(FANS.slice()).slice(0,2).map(f=>[f,pick(COMS)])});
  p.sm.posts=p.sm.posts.slice(0,15);p.sm.nposts++;p.sm.likes+=likes;p.sm.active=true;smGain(nf);
  plus=Math.min(140,Math.round((p.sm.fol||0)/400)+12);
  txt='Auf Klick gepostet: '+kfmt(likes)+' Likes, +'+kfmt(nf)+' Follower.'}
 else if(kind==='zeitung'){rhHead('Protest angemeldet: '+P.thema,
   p.first+' '+p.last+' ruft zum Protest am Rathausplatz auf. Das Rathaus beobachtet die Lage.');
  plus=28;txt='Die Stadtzeitung berichtet — jetzt weiß es die ganze Stadt.'}
 else return{ok:false,txt:'Unbekannter Schritt.'};
 P.steps[kind]=1;P.leute+=plus;rhHist('Protest '+P.thema+': '+kind+' (+'+plus+' Leute)');
 save();render();return{ok:true,txt:txt+' Jetzt ca. '+P.leute+' Leute.'}}
function rhProtestGo(){const S=rhEnsure(),P=S&&S.protest;
 if(!P)return{ok:false,txt:'Kein eigener Protest angemeldet.'};
 if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
 const leute=P.leute,thema=P.thema,win=ch(clamp(.32+leute/320,.1,.92));
 S.protest=null;S.demoY=p.age;add('gl',win?8:4);addRuf(win?6:3);
 if(p.pol)p.pol.pop=clamp((p.pol.pop||50)+(rhMayor()?(win?2:-4):(win?4:1)),0,100);
 const txt=leute+' Leute am Rathausplatz für „'+thema+'“. '+(win?
  'Das Rathaus lenkt ein: Es gibt einen runden Tisch und erste Zusagen. Dein Name steht in der Zeitung.':
  'Friedlich, laut, aber das Rathaus bleibt stur. Trotzdem: Die Stadt hat dich gehört.');
 rhHead((win?'Protest wirkt: ':'Protest am Rathausplatz: ')+thema,txt);
 rhHist('Protest durchgeführt: '+thema+' ('+leute+' Leute)');log('Protest: '+txt);
 save();render();return{ok:true,txt,leute,win}}
function rhDemoTheme(){const r=rng((p.seed||7)*131+p.age*17);return RH_THEMES[Math.floor(r()*RH_THEMES.length)]}
function rhDemoGo(){const S=rhEnsure();if(!S)return{ok:false};
 if(p.age<14)return{ok:false,txt:'Zu Protesten gehen geht ab 14 Jahren.'};
 if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 if(S.protest)return{ok:false,txt:'Dein eigener Protest läuft — geh zu dem.'};
 if(S.demoY===p.age)return{ok:false,txt:'Dieses Jahr warst du schon auf einem Protest.'};
 if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
 S.demoY=p.age;const thema=rhDemoTheme();add('gl',4);addRuf(2);
 if(p.pol)p.pol.pop=clamp((p.pol.pop||50)+1,0,100);
 let extra='';if(p.age>=6&&ch(.6)){msg('freund','War stark heute am Rathausplatz, oder? ✊');
  extra=' Dein/e Freund/in war auch da.';try{bzRemember('freund','Gemeinsam auf dem Protest: '+thema,1)}catch(e){}}
 const txt='Du gehst zum Protest „'+thema+'“ am Rathausplatz. Schilder, Reden, gute Leute.'+extra;
 rhHist('Auf Protest gewesen: '+thema);log(txt);save();render();return{ok:true,txt,thema}}
/* ---------- Rathaus-Karte ---------- */
function rhCard(){const S=rhEnsure();if(!S||!p.alive)return'';
 const lock=!!p.prison;let h='';
 h+='<section class="card rh-card"><div class="listseg"><h2 class="h" style="margin:0">🏛️ Rathaus · '+
  esc(cityName(p.seed))+'</h2><button class="xbtn" data-a="rh_close" aria-label="Rathaus schließen">×</button></div>'+
  '<p class="note">'+rhMayorStatus()+'</p>';
 /* Heiraten */
 if(p.partner&&p.partner.mar)h+=row('💍 Verheiratet','mit '+esc(p.partner.name),' <span class="chip">✓</span>');
 else if(p.partner)h+=row('💍 Im Rathaus heiraten','Antrag an '+esc(p.partner.name)+
   ' · bei Ja kostet die Hochzeit 8.000 € · 1 Aktion',
   btn('rh_marry',null,'Heiraten','o',lock||p.age<18||p.act<=0));
 else h+=row('💍 Heiraten','Erst eine/n Partner/in finden, dann hier das Ja-Wort',
   btn('goto','liebe','Liebe öffnen','g',lock));
 /* Kandidieren */
 const cb=rhCandBtn();
 if(cb||rhMayor())h+=row('🗳️ Bürgermeister/in werden',
   rhMayor()?'Du hast das Amt. Stadtplanung steht unten bei ☆.':'Kandidatur über den echten Weg: Partei, Ortsbeirat, Stadtrat.',cb);
 h+='</section>';
 h+=rhCompactMayor();
 if(rhMayorDetail&&typeof gp8MayorCard==='function'&&p.age>=18)h+=gp8MayorCard();
 /* Protest */
 let ph='';
 if(S.protest){const P=S.protest,st=P.steps;
  ph+=row('✊ Dein Protest: '+esc(P.thema),'Angemeldet · ca. '+P.leute+' Leute · Chain: Freunde → Familie → Klick → Zeitung → hingehen',
   '<span class="chip">'+Object.keys(st).length+'/4</span>');
  ph+='<div class="btns rh-chain">'+
   btn('rh_pstep','freunde',(st.freunde?'✓ ':'')+'Freunde einladen','o',!!st.freunde||lock)+
   btn('rh_pstep','familie',(st.familie?'✓ ':'')+'Familie einladen','o',!!st.familie||lock)+
   btn('rh_pstep','klick',(st.klick?'✓ ':'')+'Auf Klick posten','o',!!st.klick||lock||!p.sm)+
   btn('rh_pstep','zeitung',(st.zeitung?'✓ ':'')+'Zeitung informieren','o',!!st.zeitung||lock)+'</div>';
  ph+='<div class="btns">'+btn('rh_pgo',null,'✊ Zum Protest gehen (1 Aktion)','o',lock||p.act<=0)+'</div>'}
 else{ph+='<p class="note">Protest anmelden (ab 16, 1 Aktion), dann Freunde, Familie, Klick und Zeitung in die Chain holen — mehr Leute, mehr Wirkung.</p>'+
   '<div class="btns rh-themes">'+RH_THEMES.map(t=>btn('rh_pstart',t,t,'g',lock||p.age<16||p.act<=0)).join('')+'</div>'}
 ph+=row('✊ Zu einem Protest gehen','Dieses Jahr: „'+rhDemoTheme()+'“ am Rathausplatz · 1 Aktion',
   S.demoY===p.age?'<span class="chip">✓ dieses Jahr</span>':
   btn('rh_demo',null,'Hingehen','o',lock||p.age<14||p.act<=0||!!S.protest));
 if(S.hist.length)ph+='<p class="note">Zuletzt: '+S.hist.slice(0,3).map(x=>esc(x.t)).join(' · ')+'</p>';
 h+=card('✊ Proteste',ph);
 return h}
function rhOpenRathaus(){rhOpen=true;tab='stadt';sel=null;
 if(typeof cityMode!=='undefined'&&cityMode==='list'&&typeof G!=='undefined'&&G)cityMode='3d';
 render();
 try{if(typeof G!=='undefined'&&G&&G.L){const c=G.L.cells.find(x=>x.sd==='rathaus');
  if(c){G.goal=new THREE.Vector3(c.x,0,c.z);G.distGoal=58;G.elGoal=.68}}}catch(e){errLog(e,'rh-fly')}
 return{ok:true,txt:'Rathaus'}}
/* ---------- Jobs: geordnet, ☆-Detail für jeden Job ---------- */
function rhJobCat(j){if(j.part)return'Teilzeit & Einstieg';if(j.deg)return'Studium & Spitze';
 if(j.id==='influ'||j.id==='profi')return'Spezial';if(j.aus)return'Ausbildung & Fachkräfte';return'Einstieg & Alltag'}
function rhJobReq(j){const L=['ab '+j.min+' Jahren'+(j.max?' bis '+j.max:'')];
 if(j.edu)L.push(j.edu===2?'Abitur':'Schulabschluss');if(j.aus)L.push('Ausbildung');
 if(j.deg)L.push('Studium '+j.deg);if(j.fol)L.push(kfmt(j.fol)+' Follower auf Klick');
 for(const k of['ge','in','au'])if(j[k])L.push(STAT[k]+' '+j[k]+' %');
 if(!j.part)L.push('nicht neben Schule/Studium/Ausbildung');return L}
function rhJobDetail(j){const why=canJob(j),cur=p.job&&p.job.id===j.id;
 return '<div class="rh-detail" role="region" aria-label="Details: '+esc(j.t)+'">'+
  row('Gehalt',j.id==='influ'?'Einkommen aus Klick, 1,5× Reichweite':eur(j.pay)+' pro Jahr'+(j.part?' (Teilzeit)':' (Vollzeit)'),' ')+
  row('Arbeitsplatz',RH_JOBORT[j.id]||'Büropark',' ')+
  row('Voraussetzungen',rhJobReq(j).join(' · '),why?'<span class="chip">'+esc(why)+'</span>':'<span class="chip">✓ möglich</span>')+
  row('Aufstieg','Rang 1–4: '+RANKN.join(' → ')+' · gute Leistung bringt Beförderung mit +20 % Gehalt',' ')+
  (cur?row('Dein Job','Du arbeitest hier · Rang '+(p.job.rank||1)+' von 4 · Leistung '+(p.job.perf==null?50:p.job.perf)+' %',' '):'')+
  '<p class="note">Bewerbung kostet 1 Aktion und läuft über ein kurzes Gespräch. '+
  (j.id==='arzt'||j.id==='pflege'?'Medizin-Bahn: Notfallnächte als großes Erlebnis.':
   j.id==='influ'?'Influencer-Bahn: Touren, Sponsoren, Klick verbunden.':
   j.id==='profi'?'Sport-Bahn: Derby-Tage, Fans, Zeitung.':
   'Kollegen, Mentor und Arbeitsplatz-Ziel stehen oben in der Jobs-App.')+'</p></div>'}
function rhJobRow(j){const why=canJob(j),cur=p.job&&p.job.id===j.id,open=rhJobOpenId===j.id;
 let h='<div class="row rh-job'+(why?' rh-locked':'')+'"><div class="t"><b>'+esc(j.t)+(j.part?' (Teilzeit)':'')+
  (cur?' · dein Job':'')+'</b><small>'+(j.id==='influ'?'Einkommen aus Klick':eur(j.pay)+' pro Jahr')+
  ' · '+esc(RH_JOBORT[j.id]||'')+(why?' · '+esc(why):'')+'</small></div>'+
  rhStar(open,'rh_job_info',j.id,'Details zu '+j.t)+
  (cur?'<span class="chip">aktiv</span>':why?'<span class="chip">später</span>':
   btn('apply',j.id,'Bewerben','o',p.act<=0||!!p.prison))+'</div>';
 if(open)h+=rhJobDetail(j);return h}
function rhJobsBoard(){const S=rhEnsure();if(!S)return'';
 const F=[['alle','Alle'],['moeglich','Für mich möglich'],['teilzeit','Teilzeit'],
  ['ausbildung','Ausbildung'],['studium','Studium'],['top','Top-Gehalt']];
 let h='<section class="card rh-jobs"><h2 class="h">💼 Jobs — geordnet</h2>'+
  '<p class="note">☆ bei jedem Job zeigt Gehalt, Arbeitsplatz, Voraussetzungen und Aufstieg. '+
  'Handwerk, Sport, Politik und Musik laufen über die Karriere-App.</p>'+
  '<div class="seg full rh-jobfilter" role="group" aria-label="Jobs filtern">'+
  F.map(([k,l])=>'<button data-a="rh_job_filter" data-g="'+k+'" aria-pressed="'+(rhJobFilter===k)+'">'+l+'</button>').join('')+'</div>';
 h+=rhCompactMayor();
 if(rhMayorDetail&&typeof gp8MayorCard==='function'&&p.age>=18)h+=gp8MayorCard();
 const all=JOBS.slice().sort((a,b)=>b.pay-a.pay);
 const match=j=>rhJobFilter==='alle'?true:rhJobFilter==='moeglich'?!canJob(j):
  rhJobFilter==='teilzeit'?!!j.part:rhJobFilter==='ausbildung'?!!j.aus:
  rhJobFilter==='studium'?!!j.deg:rhJobFilter==='top'?j.pay>=55000:true;
 if(rhJobFilter!=='alle'){const L=all.filter(match);
  h+='<h3 class="rh-group">'+esc(F.find(x=>x[0]===rhJobFilter)[1])+' ('+L.length+')</h3>'+
   (L.length?L.map(rhJobRow).join(''):'<p class="note">Keine Jobs in dieser Auswahl.</p>')}
 else{const cats=['Teilzeit & Einstieg','Einstieg & Alltag','Ausbildung & Fachkräfte','Studium & Spitze','Spezial'];
  cats.forEach(c=>{const L=all.filter(j=>rhJobCat(j)===c&&!canJob(j));
   if(L.length)h+='<h3 class="rh-group">'+c+' — für dich möglich ('+L.length+')</h3>'+L.map(rhJobRow).join('')});
  const locked=all.filter(j=>canJob(j)&&!(p.job&&p.job.id===j.id));
  if(locked.length)h+='<details class="rh-lockedbox"><summary><b>Noch nicht möglich</b> <span class="chip">'+
   locked.length+'</span> <small>☆ zeigt, was fehlt</small></summary>'+locked.map(rhJobRow).join('')+'</details>'}
 h+='<div class="btns">'+btn('goto','wege','Karriere-App: Handwerk, Sport, Politik','g')+
  btn('rh_open',null,'🏛️ Rathaus öffnen','g')+'</div></section>';
 return h}
function rhTransformJobs(h){try{
  const mc=typeof gp8MayorCard==='function'&&p.age>=18?gp8MayorCard():'';
  if(mc)h=h.split(mc).join(''); /* kompakt kommt im Board, ☆ öffnet sie dort */
  let board=rhJobsBoard(),placed=false;
  h=h.replace(/<section class="card fdj">[\s\S]*?<\/section>/,()=>{placed=true;return board});
  h=h.replace(/<details class="card fold2[^"]*">[\s\S]*?<\/details>/g,'');
  if(!placed)h+=board;
 }catch(e){errLog(e,'rh-jobs')}return h}
function rhTransformWege(h){try{
  const nc=typeof nkPolCard==='function'?nkPolCard():'';
  if(nc&&h.includes(nc)){const det=rhMayorDetail?
    ((typeof gp8MayorCard==='function'&&p.age>=18?gp8MayorCard():'')+nc):'';
   h=h.split(nc).join(rhCompactMayor()+det)}
 }catch(e){errLog(e,'rh-wege')}return h}
/* ---------- Stadt-Namen: Zoom-Stufen + Rathaus-Schild ---------- */
function rhTierOf(b){const g=b.dataset.g;
 if(b.classList.contains('rathaus')||RH_TIER1.includes(g))return 1;
 if(b.classList.contains('plot'))return 3;
 if(b.classList.contains('own')&&!b.dataset.rhown)return 1;
 if(RH_TIER2.includes(g))return 2;return 3}
{const _pb=pinsBuild;pinsBuild=function(){const r=_pb.apply(this,arguments);
 try{const el=document.getElementById('pins');if(!el)return r;
  el.querySelectorAll('.pinm.lm').forEach(b=>{if(b.classList.contains('rathaus'))return;
   if((b.textContent||'').trim()!=='Rathaus')return;
   const nb=document.createElement('button');
   nb.className='pinm lm own rathaus rh-t1';nb.dataset.a='rh_open';nb.dataset.g='rathaus';
   nb.dataset.ci=b.dataset.ci;nb.dataset.rhtier='1';nb.dataset.rhown='1';
   nb.setAttribute('aria-label','Rathaus öffnen');
   nb.innerHTML='<span class="plb">🏛 Rathaus</span>'+PINSVG;
   if(b.parentNode)b.parentNode.replaceChild(nb,b)});
  el.querySelectorAll('.pinm').forEach(b=>{if(b.classList.contains('dl'))return;
   const t=rhTierOf(b);b.dataset.rhtier=String(t);b.classList.add('rh-t'+t);
   if(t===1&&!b.classList.contains('own')){b.classList.add('own');b.dataset.rhown='1'}
   if(RH_MUST.includes(b.dataset.g))b.dataset.rhmust='1'});
 }catch(e){errLog(e,'rh-pins')}return r}}
{const _pp=pinsProject;pinsProject=function(){
 const dist=(typeof G!=='undefined'&&G)?G.dist:999;let fake=false;
 /* Mittlerer Zoom: Platzierung wie nah rechnen (Kollisionsschutz des
    Originals), danach Stufe 3 ausblenden. So kommen Stufe-2-Namen wie
    Schule/Polizei früher, ohne dass alles übereinander liegt. */
 if(typeof G!=='undefined'&&G&&dist>95&&dist<=155){G.dist=100;fake=true}
 try{_pp.apply(this,arguments)}finally{if(fake)G.dist=dist}
 try{const el=document.getElementById('pins');if(!el)return;
  const w=el.clientWidth||412,hh=el.clientHeight||600;
  el.querySelectorAll('.pinm').forEach(b=>{if(b.classList.contains('dl'))return;
   const t=+(b.dataset.rhtier||3);
   if(b.classList.contains('rathaus')){b.classList.remove('fh');
    const m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(b.style.transform||'');
    if(m&&+m[1]>-30&&+m[1]<w+30&&+m[2]>-10&&+m[2]<hh+50)b.style.display='';
    if(dist>95)b.classList.remove('nolbl');return}
   if(dist>155&&t>1)b.classList.add('nolbl');
   else if(dist>95&&t>2)b.classList.add('nolbl');
   if(dist>155&&b.dataset.rhmust&&!b.classList.contains('fh'))b.classList.remove('nolbl')});
 }catch(e){errLog(e,'rh-pins-project')}}}
/* ---------- Hooks: Ansicht, Aktionen, Render (Akzente), Jahr ---------- */
HOOK.on('view:app',(h,id)=>{try{
  if(id==='jobs')return rhTransformJobs(h);
  if(id==='wege')return rhTransformWege(h);
  if(id==='stadt'){const cardHtml=rhOpen?rhCard():
    '<section class="card rh-mini"><div class="row" style="border:0;padding:0"><div class="t">'+
    '<b>🏛️ Rathaus</b><small>Heiraten, kandidieren, Protest anmelden</small></div>'+
    btn('rh_open',null,'Öffnen','o',!!p.prison)+'</div></section>';
   const i=h.indexOf('</div>');return i>=0?h.slice(0,i+6)+cardHtml+h.slice(i+6):cardHtml+h}
 }catch(e){errLog(e,'rh-view')}return undefined},47,'stadt-rathaus-jobs');
HOOK.on('act',(id,arg)=>{if(!p||!String(id).startsWith('rh_'))return undefined;
 try{let r=null;
  if(id==='rh_open')r=rhOpenRathaus();
  else if(id==='rh_close'){rhOpen=false;render();r={ok:true}}
  else if(id==='rh_marry')r=rhMarry();
  else if(id==='rh_cand')r=rhCand();
  else if(id==='rh_star_mayor'){rhMayorDetail=!rhMayorDetail;render();r={ok:true}}
  else if(id==='rh_job_info'){rhJobOpenId=rhJobOpenId===arg?null:arg;render();r={ok:true}}
  else if(id==='rh_job_filter'){rhJobFilter=['alle','moeglich','teilzeit','ausbildung','studium','top'].includes(arg)?arg:'alle';render();r={ok:true}}
  else if(id==='rh_pstart')r=rhProtestStart(arg);
  else if(id==='rh_pstep')r=rhProtestStep(arg);
  else if(id==='rh_pgo')r=rhProtestGo();
  else if(id==='rh_demo')r=rhDemoGo();
  else return undefined;
  if(r&&r.txt&&(id==='rh_pgo'||id==='rh_demo'))
   htmlDialog('<h2>✊ Protest</h2><p>'+esc(r.txt)+'</p>','Weiter');
  else if(r&&r.txt&&id!=='rh_open')toast(r.txt);
  return 1}catch(e){errLog(e,'rh-act');return 1}},24,'stadt-rathaus-jobs');
HOOK.on('render',()=>{try{
  if(document.body&&document.body.dataset)
   document.body.dataset.rhapp=p&&p.alive?tab:'';
  if(tab==='stadt'&&p&&p.alive){const f=document.getElementById('cflt');
   if(f&&!f.querySelector('.rh-find')){const b=document.createElement('button');
    b.className='rh-find';b.dataset.a='rh_open';b.textContent='🏛 Rathaus';
    b.setAttribute('aria-label','Rathaus finden und öffnen');f.appendChild(b)}}
 }catch(e){errLog(e,'rh-render')}},90,'stadt-rathaus-jobs');
HOOK.on('year',()=>{try{const S=rhEnsure();if(!S)return;
  if(S.protest&&p.age>S.protest.y+1){log('Dein Protest „'+S.protest.thema+'“ hat sich verlaufen — zu lange her.');
   rhHist('Protest verlaufen: '+S.protest.thema);S.protest=null}
 }catch(e){errLog(e,'rh-year')}},76,'stadt-rathaus-jobs');
try{if(typeof window!=='undefined')window.__rathaus={ensure:rhEnsure,card:rhCard,
 compactMayor:rhCompactMayor,mayorStatus:rhMayorStatus,cand:rhCand,marry:rhMarry,
 protestStart:rhProtestStart,protestStep:rhProtestStep,protestGo:rhProtestGo,
 demoGo:rhDemoGo,demoTheme:rhDemoTheme,jobsBoard:rhJobsBoard,jobDetail:rhJobDetail,
 jobRow:rhJobRow,open:rhOpenRathaus,tier1:RH_TIER1,themes:RH_THEMES,
 state:()=>({open:rhOpen,mayorDetail:rhMayorDetail,jobDetail:rhJobOpenId,filter:rhJobFilter}),
 setMayorDetail:v=>{rhMayorDetail=!!v},setJobDetail:v=>{rhJobOpenId=v},
 setFilter:v=>{rhJobFilter=v},setOpen:v=>{rhOpen=!!v}}}catch(e){errLog(e)}
/* Gesamt-Block: schließende Klammer steht nach Integration am Ende des
   letzten neuen Moduls (siehe Integrations-Hooks im Bericht). */
/* Gesamt-Block-Klammer steht jetzt am Ende von 73_klick_design.js. */
