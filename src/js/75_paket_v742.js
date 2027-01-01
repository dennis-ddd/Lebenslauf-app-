/* Paket v7.42: Avatar/Kleidung, Klick individuell, Hater, Tutorial-Ereignisse.
   Additiv p.v742, keine Jobkleidung an/aus, Cheat/24 Orte unberührt. */
function v742Ensure(){if(!p)return null;if(!p.v742||typeof p.v742!=='object'||Array.isArray(p.v742))p.v742={};
 const S=p.v742;S.seen=Array.isArray(S.seen)?S.seen.slice(-80):[];S.tut=Array.isArray(S.tut)?S.tut.slice(-30):[];
 S.tutY=+S.tutY||0;S.charAge=[8,16,30,55].includes(+S.charAge)?+S.charAge:30;
 if(!S.hater||typeof S.hater!=='object')S.hater={lvl:0,heat:0,y:0,n:0,exit:false};
 S.hater.lvl=clamp(Math.round(+S.hater.lvl||0),0,5);S.hater.heat=clamp(Math.round(+S.hater.heat||0),0,100);
 S.hater.n=clamp(Math.round(+S.hater.n||0),0,9);if(S.hater.y!==p.age){S.hater.y=p.age;S.hater.n=0}
 return S}
const V742_OUTFITS=[
 ['anzug','Bewerbung/Wahl','mehr Gehalt-Chance und Stimmen'],['sport','Derby/Training','Ruf und Form'],['creator','Klick','Reichweite und Sponsor'],['buehne','Auftritt','Live-Wirkung'],['hoodie','Krimi/Nacht','weniger erkannt, mehr Risiko'],['date','Date','Liebe-Chance'],['hochzeit','Hochzeit','Familie und Foto'],['trauer','Trauer','Respekt'],['winter','Winter','Gesundheit'],['sommer','Stadtfest','Stimmung'],['luxus','Status','Ruf, Neid, Diebstahl-Risiko'],['kaputt','Kaputt','schlechter Eindruck, Mitleid'],['uniform','Ordnung','Kriminalität runter, Hater'],['schule','Schule','Lehrer-Respekt'],['pyjama','Schlaf','Erholung, peinlich gesehen'],['kostuem','Fest','Klick viral'],['regen','Regen','trocken und gesund'],['strand','Urlaub','Erholung und Foto'],['business','Firma','Investoren-Vertrauen'],['alltag','Alltag','neutral und bequem']];
function v742Style(){const L=p&&p.look||{};return String(L.top||L.o||'alltag')}
function v742Bonus(ctx){const s=v742Style(),L=p&&p.look||{};let b=0;
 if(ctx==='job'&&s==='anzug')b+=.08;if(ctx==='wahl'&&s==='anzug')b+=3;if(ctx==='klick'&&['designer','abendkleid','kostuem'].includes(s))b+=.15;
 if(ctx==='sport'&&s==='sport')b+=3;if(ctx==='liebe'&&['date','hochzeit'].includes(s))b+=3;if(ctx==='krimi'&&s==='hoodie')b+=.05;
 if(L.wa==='luxusuhr')b+=ctx==='status'?3:0;return b}
/* Avatar: Winken/Jubeln als leichte SVG-Hand, Atmen/Blinzeln existieren */
{const _av=avatarSvg;avatarSvg=function(age,size,P,look){let h=_av(age,size,P,look);if(!h||!h.includes('av2'))return h;
 const cheer=P&&P.st&&P.st.gl>=75;const hand='<g class="v742-hand '+(cheer?'cheer':'wave')+'"><path d="M92 78 Q104 66 102 50" fill="none" stroke="#C98E62" stroke-width="7" stroke-linecap="round"/><circle cx="102" cy="47" r="6" fill="#EBC09A"/></g>';
 return h.replace('</svg>',hand+'</svg>')}}
const V742_CHARS=[['Mia',2,'locken','braun','designer'],['Jonas',0,'kurz','blond','sport'],['Sara',3,'zoepfe','schwarz','designer'],['Karl',1,'kurz','grau','anzug'],['Lena',0,'lang','rot','abendkleid'],['Deniz',4,'kurz','schwarz','hoodie']];
function v742CharCard(){const S=v742Ensure();let h='<div class="v742-chars">'+V742_CHARS.map((c,i)=>'<button data-a="v742_char" data-g="'+i+'">'+avatarSvg(S.charAge,76,Object.assign({},p,{skin:c[1]}),{top:c[4],hs:c[2],hc:c[3],acc:[]})+'<b>'+c[0]+'</b><small>'+c[4]+'</small></button>').join('')+'</div>';
 h+='<div class="btns">'+[8,16,30,55].map(a=>btn('v742_age',a,'Alter '+a,S.charAge===a?'o':'g')).join('')+'</div>';
 h+='<p class="note">Kleidung wirkt automatisch im passenden Moment — keine Jobkleidung an- und ausziehen. Anzug hilft bei Bewerbung/Wahl, Creator bei Klick, Sport beim Derby.</p>';
 h+='<details><summary>20 Outfit-Wirkungen</summary>'+V742_OUTFITS.map(o=>row(o[0]+' · '+o[1],o[2],'')).join('')+'</details>';
 return card('👤 Charakter & Kleidung',h)}
function v742ShopCard(){const t=typeof phoneTier==='function'?phoneTier():0;const names=['Smartphone','Smartphone Pro','Ultra Fold'];
 if(t>=3)return card('📱 Neuestes Handy',row('Ultra Fold','Du hast schon das neueste Handy','<span class="chip">Besitz</span>'));
 const id=['handy','handy2','handy3'][t];const it=(typeof SHOP!=='undefined'?SHOP:[]).find(x=>x.id===id);
 return card('📱 Neuestes Handy hier kaufen',row(names[t],it?eur(it.pr)+' · mehr Speicher, bessere Kamera':'Im Shop unten','')+'<p class="note">Shop → Technik. Kleidung: Freizeit → Kleiderschrank/Shop, Anprobe live am Avatar.</p>')}
/* Klick: Start im Feed, alte Karte entfernen, individuelle Feed-Karten ohne Wiederholung */
const V742_KLICK=[
 ['stadt','Deine Straße heute','Ein Blick aus deinem Viertel — so sieht dein Leben gerade aus.'],['job','Arbeitstag','Nicht jeder Tag ist groß, aber dieser zählt.'],['familie','Familienmoment','Kleine Momente, große Erinnerung.'],['outfit','Neuer Look','Outfit sitzt. Was sagt ihr?'],['stadtfest','Stadtfest','Musik, Leute, Lichter — deine Stadt lebt.'],['regen','Regentag','Manchmal ist drinnen am besten.'],['sport','Training','Schweiß heute, Stolz morgen.'],['wahl','Rathaus','Deine Stadt, deine Stimme.'],['bau','Baustelle','Hier wächst etwas Neues.'],['nacht','Nacht in der Stadt','Lichter an, Kopf aus.'],['kaffee','Kaffee','Pause muss sein.'],['hund','Tiermoment','Bester Begleiter.']];
function v742KlickCards(){const S=v742Ensure();if(!p.sm)return'';
 const fresh=V742_KLICK.filter(x=>!S.seen.includes(x[0]+':'+p.age));
 const pick=fresh.slice(0,2);if(!pick.length)return'';
 return pick.map(x=>'<article class="post kl-post v742-feed"><header><span class="kl-ring sm"><i>'+esc((p.first||'D')[0])+'</i></span><span class="kl-ph"><b>@'+esc(String(p.first||'du').toLowerCase())+'</b><small>Für dich · aus deinem Leben</small></span></header><div class="pbody"><b>'+esc(x[1])+'</b><p>'+esc(x[2])+'</p><div class="btns">'+btn('v742_post',x[0],'Freiwillig posten','o')+btn('v742_skip',x[0],'Nicht zeigen','g')+'</div></div></article>').join('')}
/* v7.46.2: sechs Aktionen als Feed-Karten, max. 2 rotierend */
const V7462_ACTIONS=[
 ['live','Live aus der Stadt','Bürger und Fans schauen zu — freiwillig live gehen?'],
 ['umfrage','Bürger/Fan-Umfrage','Frag deine Leute direkt, wie sie zu dir stehen.'],
 ['geruecht','Gerücht richtigstellen','Ein Gerücht geht rum. Stell es klar, bevor es groß wird.'],
 ['skandal','Skandal reagieren','Ein Clip sorgt für Wirbel. Ruhig reagieren hilft dem Vertrauen.'],
 ['kollabo','Kollabo Freund/Familie','Gemeinsam mit deinen Leuten — nur für Follower sichtbar.'],
 ['baustelle','Baustellen-Story','Zeig, was in deiner Stadt gerade wächst.']];
function v7462ActionCards(){const S=v742Ensure();if(!p.sm||p.age<14)return'';
 const done=(p.gp8&&p.gp8.klickY)||{};
 const open=V7462_ACTIONS.filter(a=>done[a[0]]!==p.age&&!S.seen.includes('gp8-'+a[0]+':'+p.age));
 if(!open.length)return'';
 const off=((p.age%3)+3)%3*2;
 const pick=open.slice(off,off+2).concat(open.slice(0,Math.max(0,off+2-open.length))).slice(0,2);
 return pick.map(a=>'<article class="post kl-post v742-feed v7462-action"><header><span class="kl-ring sm"><i>'+esc((p.first||'D')[0])+'</i></span><span class="kl-ph"><b>@'+esc(String(p.first||'du').toLowerCase())+'</b><small>Für dich · freiwillig</small></span></header><div class="pbody"><b>'+esc(a[1])+'</b><p>'+esc(a[2])+'</p><div class="btns">'+btn('gp8_klick',a[0],a[1],'o')+btn('v742_skip','gp8-'+a[0],'Nicht zeigen','g')+'</div></div></article>').join('')}
/* Karten nie vor die App-Leiste (Handy-Zurück sonst begraben) */
function v7462AfterAppbar(h,insert){
 const i=h.indexOf('<div class="appbar">');
 if(i<0)return insert+h;
 const j=h.indexOf('</div>',i);
 if(j<0)return insert+h;
 const bar=h.slice(i,j+6).replace('class="appbar"','class="appbar klick-appbar"');
 return h.slice(0,i)+bar+insert+h.slice(j+6)}
const V742_HATER=[['Miese Kommentare','Kommentare unter fremden Posts'],['Antworten & Ignorieren','Streit in den Kommentaren'],['Hater-Attacken','E-Mails fluten, Gerüchte streuen'],['Live-Konfrontation','Öffentlich eskalieren'],['Anzeige & echtes Leben','Polizei, Zeitung, Selbstjustiz-Gefahr']];
function v742HaterCard(){const S=v742Ensure();if(!p.sm||p.age<14)return'';const H=S.hater;
 let h=row('Grad '+H.lvl+' von 5','Hitze '+H.heat+' % · '+H.n+'/2 Aktionen dieses Jahr','');
 h+='<div class="btns">'+V742_HATER.map((x,i)=>btn('v742_hater',i+1,(i+1<=H.lvl?'✓ ':'')+x[0],'o',i+1>H.lvl+1||H.n>=2||H.exit)).join('')+'</div>';
 h+='<p class="note">Dunkle Bahn: erst Kommentare, dann Attacken und E-Mail-Fluten, später Anzeige und Gefahr im echten Leben. Ausstieg ist möglich, aber schwer.</p>';
 if(H.lvl>0&&!H.exit)h+='<div class="btns">'+btn('v742_hater_exit',null,'Ausstieg versuchen','g')+'</div>';
 return card('😈 Hater-Karriere',h)}
function v742Hater(lvl){const S=v742Ensure(),H=S.hater;if(!p.sm||lvl>H.lvl+1||H.n>=2||H.exit)return{ok:false,txt:'Noch gesperrt.'};
 H.n++;H.lvl=Math.max(H.lvl,lvl);H.heat=clamp(H.heat+12+lvl*7,0,100);
 const fol=Math.round((p.sm.fol||0)*(.01*lvl));if(fol&&typeof smGain==='function')smGain(fol);
 if(p.sm.trust!=null)p.sm.trust=clamp(p.sm.trust-lvl*2,0,100);
 let txt=V742_HATER[lvl-1][0]+': +'+fol+' Follower, Glaubwürdigkeit -'+(lvl*2)+', Hitze '+H.heat+' %.';
 if(lvl>=4&&typeof news==='function')news('Hater-Eskalation um '+p.first+' '+p.last+' — Zeitung und Polizei schauen hin','klatsch');
 if(lvl>=5){add('gl',-8);txt+=' Anzeige droht, Leute suchen dich im echten Leben. Glück -8.';log('Hater-Bahn eskaliert: Anzeige und Selbstjustiz-Gefahr.')}
 log('Hater-Grad '+lvl+': '+V742_HATER[lvl-1][1]+'.');save();render();return{ok:true,txt}}
/* Tutorial-Ereignisse + Freischalten */
const V742_TUT=[
 ['job','Erster Job',()=>!!p.job,'Gehalt kommt automatisch. Leistung und Outfit können helfen.'],['wohnung','Erste Wohnung',()=>p.home&&p.home!=='eltern','Miete, Einrichtung und Nachbarn laufen jetzt über Wohnen.'],['klick','Klick',()=>!!p.sm,'Du startest im Feed. Posten ist freiwillig, kein Gesamt-Like.'],['wahl','Bürgermeister',()=>p.pol&&p.pol.lvl>=1,'Gesetze und Bauen wirken auf Stadt, Börse und Wiederwahl.'],['kind','Kind',()=>p.kids&&p.kids.length,'Familie, Zeit und Geld hängen jetzt zusammen.'],['krimi','Krimi',()=>(p.crimes||0)>0,'Risiko bleibt: Polizei, Zeitung und Familie erinnern sich.'],['boerse','Börse',()=>p.sh&&Object.keys(p.sh).some(k=>p.sh[k]>0),'Kurse schwanken. Nicht alles auf eine Aktie.'],['bau','Bauplatz',()=>p.props&&p.props.length,'Lage und Fassade bestimmen Preis und Ruf.']];
function v742TutCard(){const S=v742Ensure();if(S.tutY===p.age)return'';
 const t=V742_TUT.find(x=>!S.tut.includes(x[0])&&x[2]());if(!t)return'';
 return card('💡 Neu: '+t[1],'<p class="note">'+esc(t[3])+'</p><div class="btns">'+btn('v742_tut',t[0],'Verstanden','o')+btn('v742_tut_later',t[0],'Später','g')+'</div>')}
function v742UnlockCard(){const next=[[13,'Klick, Liebe, Jobs'],[16,'Bank, Börse, Wohnen'],[18,'Geschäfte, Casino, Bürgermeister']].find(x=>p.age<x[0]);
 return next?card('🔓 Bald freigeschaltet',row('Ab '+next[0],next[1],'')+'<p class="note">Funktionen kommen nach und nach, damit du nicht überrannt wirst.</p>'):''}
function v742NamesCard(){const places=(typeof PLACES!=='undefined'?PLACES:[]).map(x=>x.n).join(', ');
 const apps=(typeof APPS!=='undefined'?APPS:[]).map(x=>x[1]).join(', ');
 return card('🏷️ Namen-Liste zum Ändern','<p class="note"><b>Gebäude:</b> '+esc(places)+', Rathaus</p><p class="note"><b>Apps:</b> '+esc(apps)+'</p><p class="note"><b>Titel:</b> Für dich, Gefolgt, Reels, Superfans, Hater, Stadtplanung, Vermächtnis, Kleine Momente, Hanse-Index</p>')}
HOOK.on('view:app',(h,id)=>{try{v742Ensure();
 if(id==='klick'){return v7462AfterAppbar(h,v742KlickCards()+v7462ActionCards()+v742HaterCard())}
 if(id==='freizeit')return v7462AfterAppbar(h,v742CharCard());
 if(id==='shop')return v7462AfterAppbar(h,v742ShopCard());
 if(id==='einst')return h+v742NamesCard();
 if(id==='leben')return v7462AfterAppbar(h,v742TutCard()+v742UnlockCard());
 }catch(e){errLog(e,'v742-view')}return undefined},20,'v742');
HOOK.on('act',(id,arg)=>{try{const S=v742Ensure();if(!S)return undefined;
 if(id==='goto'&&arg==='klick'&&typeof smTab!=='undefined')smTab='feed';
 if(id==='v742_age'){S.charAge=+arg;save();render();return 1}
 if(id==='v742_char'){const c=V742_CHARS[+arg];if(!c)return 1;p.skin=c[1];p.look=p.look||{o:null,acc:[]};p.look.hs=c[2];p.look.hc=c[3];p.look.top=c[4];p.look.o=null;save();render();toast(c[0]+'-Look übernommen.');return 1}
 if(id==='v742_skip'){S.seen.push(arg+':'+p.age);save();render();return 1}
 if(id==='v742_post'){S.seen.push(arg+':'+p.age);const x=V742_KLICK.find(y=>y[0]===arg);
   if(typeof kldOwnPost==='function'&&x){const r=kldOwnPost('meme',x[2],1+v742Bonus('klick'));save();render();toast('Gepostet: '+r.likes+' Likes an diesem Post.')}else{save();render()}return 1}
 if(id==='v742_hater'){const r=v742Hater(+arg);toast(r.txt);return 1}
 if(id==='v742_hater_exit'){const H=S.hater;if(ch(.65-H.heat/250)){H.exit=true;H.heat=Math.max(0,H.heat-40);toast('Ausstieg geschafft. Die Hitze sinkt.')}else{H.heat=clamp(H.heat+15,0,100);toast('Ausstieg gescheitert. Noch mehr Hitze.')}save();render();return 1}
 if(id==='v742_tut'){S.tut.push(arg);S.tutY=p.age;save();render();return 1}
 if(id==='v742_tut_later'){S.tutY=p.age;save();render();return 1}
 }catch(e){errLog(e,'v742-act');return 1}return undefined},15,'v742');
/* Stadt verschieben: Zeiger sauber zurücksetzen, sonst hängt Pan nach Pinch/Cancel */
if(typeof bindPointers==='function'){bindPointers=function(el){el.style.touchAction='none';let pinch=null;
 const reset=o=>{if(o){o.px=o.x;o.py=o.y}};
 el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}
  G.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY});
  if(G.ptr.size===2){const[a,b]=[...G.ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,rot:0,ang:Math.atan2(b.y-a.y,b.x-a.x),goal:G.distGoal!=null?G.distGoal:G.dist};G.down=Object.assign(G.down||{},{mv:99})}
  else if(G.ptr.size===1)G.down={x:e.clientX,y:e.clientY,t:performance.now(),mv:0}});
 el.addEventListener('pointermove',e=>{const o=G.ptr.get(e.pointerId);if(!o)return;o.x=e.clientX;o.y=e.clientY;
  const k=2*G.dist*Math.tan(22.5*Math.PI/180)/Math.max(320,el.clientHeight||800),sy=Math.sin(G.yaw),cy=Math.cos(G.yaw),lim=G.L.ext/2;
  if(G.ptr.size===2&&pinch){const[a,b]=[...G.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
   if(d>24&&pinch.d>24){pinch.goal=clamp(pinch.goal*pinch.d/d,14,205);G.distGoal=pinch.goal}
   const dx=mx-pinch.mx,dy=my-pinch.my;G.tgt.x=clamp(G.tgt.x-(cy*dx+sy*dy)*k,-lim,lim);G.tgt.z=clamp(G.tgt.z-(-sy*dx+cy*dy)*k,-lim,lim);G.goal=null;
   let da=Math.atan2(b.y-a.y,b.x-a.x)-pinch.ang;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;pinch.rot+=da;pinch.ang=Math.atan2(b.y-a.y,b.x-a.x);
   if(Math.abs(pinch.rot)>.18&&cityMode!=='2d'){G.yaw-=(pinch.rot-(pinch.rot>0?.18:-.18));pinch.rot=pinch.rot>0?.18:-.18;G.yawGoal=null}
   pinch.d=d;pinch.mx=mx;pinch.my=my;reset(a);reset(b);return}
  if(G.ptr.size!==1)return;const ddx=e.clientX-o.px,ddy=e.clientY-o.py;reset(o);
  if(G.down)G.down.mv+=Math.abs(ddx)+Math.abs(ddy);
  G.tgt.x=clamp(G.tgt.x-(cy*ddx+sy*ddy)*k,-lim,lim);G.tgt.z=clamp(G.tgt.z-(-sy*ddx+cy*ddy)*k,-lim,lim);G.goal=null});
 const up=e=>{const had=G.ptr.has(e.pointerId);G.ptr.delete(e.pointerId);
  G.ptr.forEach(reset);if(G.ptr.size<2)pinch=null;
  if(had&&!G.ptr.size&&G.down&&G.down.mv<10&&performance.now()-G.down.t<500){const rc=el.getBoundingClientRect();
   G.ray.setFromCamera({x:(e.clientX-rc.left)/rc.width*2-1,y:-(e.clientY-rc.top)/rc.height*2+1},G.cam);
   const hit=G.ray.intersectObjects(G.pick,false)[0];if(hit)selectPlace(hit.object.userData.place)}
  if(!G.ptr.size)G.down=null;G.ck=null};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
 el.addEventListener('wheel',e=>{e.preventDefault();const base=G.distGoal!=null?G.distGoal:G.dist;G.distGoal=clamp(base*Math.exp(Math.sign(e.deltaY)*.12),14,205)},{passive:false})}}
if(typeof window!=='undefined')window.__v742={ensure:v742Ensure,bonus:v742Bonus,outfits:V742_OUTFITS,hater:v742Hater,klick:V742_KLICK};
/* Gesamt-Block-Klammer steht am Ende von 76_dev_sprache.js. */
