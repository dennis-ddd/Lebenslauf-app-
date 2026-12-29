/* Großes Paket 2 v7.39: Bürgermeister vertieft, Jobbahnen intensiv, Klick verbunden.
   Additiv p.gp8. Bestehende Wahl/Karrieren/Klick bleiben; hier nur neue Schicht. */
const GP8_LAWS=[
 {id:'polizei',n:'Mehr Polizei',cost:180000,d:'Kriminalität sinkt, Bande wird sauer',pop:3},
 {id:'nacht',n:'Nachtleben fördern',cost:120000,d:'Club/Klick boomen, Anwohner meckern',pop:1},
 {id:'steuer',n:'Firmensteuer senken',cost:0,d:'Börse/Firmen rauf, Budget runter',pop:-1},
 {id:'gruen',n:'Grüne Stadt',cost:150000,d:'Parks, Gesundheit, Immobilien rauf',pop:4},
 {id:'miete',n:'Mietbremse',cost:60000,d:'Bürger froh, Vermieter sauer',pop:5}];
const GP8_BUILDS=[
 {id:'park',n:'Park',cost:250000,c:0x3BB273,h:1,pop:4},
 {id:'schule',n:'Schule',cost:900000,c:0xF2C14E,h:5,pop:5},
 {id:'polizei',n:'Polizeiwache',cost:700000,c:0x3A6EA5,h:6,pop:2},
 {id:'stadion',n:'Stadion',cost:2500000,c:0xE4572E,h:7,pop:6},
 {id:'denkmal',n:'Denkmal',cost:500000,c:0xC9A227,h:9,pop:2}];
const GP8_STREETS=['Hauptstraße','Bahnhofstraße','Marktplatz','Flussufer','Altstadtgasse'];
function gp8Ensure(){if(!p)return null;if(!p.gp8||typeof p.gp8!=='object')p.gp8={};
 const S=p.gp8;if(S.budget==null)S.budget=1200000;if(!S.laws)S.laws={};
 if(!Array.isArray(S.builds))S.builds=[];if(!S.streets)S.streets={};
 if(S.eventY==null)S.eventY=-99;if(!S.klickY)S.klickY={};if(!Array.isArray(S.hist))S.hist=[];
 return S}
function gp8Hist(t){const S=gp8Ensure();if(S){S.hist.unshift({a:p.age,t});S.hist=S.hist.slice(0,12)}}
function gp8Head(t,x){try{srHeadline(t,x||'','leute')}catch(e){try{news(t,'lokal',x||'')}catch(e2){}}}
function gp8Mayor(){try{return nkIsMayor()}catch(e){return !!(p.pol&&p.pol.lvl===2)}}
function gp8Pop(n){if(p.pol)p.pol.pop=clamp((p.pol.pop||50)+n,0,100)}
function gp8Law(id){const S=gp8Ensure(),L=GP8_LAWS.find(x=>x.id===id);if(!L)return{ok:false,txt:'Unbekannt'};
 if(!gp8Mayor())return{ok:false,txt:'Nur als Bürgermeister/in.'};
 const on=!S.laws[id];if(on&&S.budget<L.cost)return{ok:false,txt:'Stadtbudget reicht nicht: '+eur(S.budget)};
 if(on)S.budget-=L.cost;S.laws[id]=on;gp8Pop(on?L.pop:-L.pop);
 if(id==='polizei'&&on&&p.crime)p.crime.rival=clamp((p.crime.rival||20)+8,0,100);
 if(id==='steuer'&&on){S.budget-=200000;if(p.biz&&p.biz.firm)p.biz.firm.val=Math.round((p.biz.firm.val||0)*1.05)}
 gp8Head((on?'Neues Gesetz: ':'Gesetz gestrichen: ')+L.n,L.d+'. Bürgerstimmung '+(on?L.pop:-L.pop)+'.');
 gp8Hist('Gesetz '+L.n+' '+(on?'an':'aus'));save();render();
 return{ok:true,txt:L.n+' ist jetzt '+(on?'aktiv':'aus')+'. '+L.d}}
function gp8Build(id){const S=gp8Ensure(),B=GP8_BUILDS.find(x=>x.id===id);if(!B)return{ok:false};
 if(!gp8Mayor())return{ok:false,txt:'Nur als Bürgermeister/in.'};
 if(S.builds.some(x=>x.id===id))return{ok:false,txt:B.n+' steht schon.'};
 if(S.budget<B.cost)return{ok:false,txt:'Stadtbudget reicht nicht.'};
 S.budget-=B.cost;S.builds.push({id,n:B.n,y:p.age});gp8Pop(B.pop);
 if(id==='stadion'&&p.spo)p.spo.fans=Math.round((p.spo.fans||0)*1.1+500);
 gp8Head(B.n+' eröffnet in '+((p.cityS&&p.cityS.name)||'der Stadt'),'Sichtbar in der Stadt: '+B.n+' steht jetzt da. Bürgerstimmung +'+B.pop+'.');
 gp8Hist(B.n+' gebaut');save();render();return{ok:true,txt:B.n+' gebaut und in der Stadt sichtbar.'}}
function gp8Demolish(id){const S=gp8Ensure();if(!gp8Mayor())return{ok:false,txt:'Nur als Bürgermeister/in.'};
 const i=S.builds.findIndex(x=>x.id===id);if(i<0)return{ok:false,txt:'Steht nicht.'};
 const B=S.builds.splice(i,1)[0];gp8Pop(-3);gp8Head(B.n+' abgerissen','Bagger in der Stadt: '+B.n+' ist weg. Nicht alle freuen sich.');
 save();render();return{ok:true,txt:B.n+' abgerissen.'}}
function gp8Street(idx){const S=gp8Ensure();if(!gp8Mayor())return{ok:false,txt:'Nur als Bürgermeister/in.'};
 const alt=GP8_STREETS[idx];if(!alt)return{ok:false};
 const neu=(p.last||'Deine')+'straße';S.streets[alt]=neu;gp8Pop(1);
 gp8Head(alt+' heißt jetzt '+neu,'Neues Straßenschild in der Stadt. Familie stolz, Gegner spottet auf Klick.');
 try{bzRemember('mama','Eine Straße trägt jetzt euren Namen: '+neu,2)}catch(e){}
 save();render();return{ok:true,txt:alt+' → '+neu+' (Schild in der Stadt, nah zoomen).'}}
/* Jobbahnen: max 1 großes Erlebnis/Jahr */
function gp8Path(){const j=p.job&&p.job.id;
 if(gp8Mayor())return'buergermeister';
 if(j==='influ'||(p.sm&&(p.sm.fol||0)>=50000))return'influencer';
 if(j==='sport'||j==='profi'||(p.spo&&p.job&&p.job.id==='trainer'))return'sport';
 if(p.crime&&p.crime.in&&!p.crime.clean)return'krimi';
 if(p.biz&&(p.biz.firm||p.biz.bank))return'business';
 if(p.nkar&&p.nkar.hw&&p.nkar.hw.betrieb)return'handwerk';
 if(j==='arzt'||j==='pflege')return'medizin';return null}
const GP8_EVENTS={
 buergermeister:['Wahlkampf-Endspurt','Gegner, Plakate, Bürgerfragen. Deine Entscheidungen zählen.'],
 influencer:['Tour & Fan-Treffen','Deine Stadt sieht dich live. Sponsor schaut genau hin.'],
 sport:['Derby-Tag','Stadion voll, Zeitung da, ein Moment entscheidet.'],
 krimi:['Die große Tour','Plan, Verrat-Gefahr, Flucht durch deine Straßen.'],
 business:['Börsengang oder Pleite','Investoren, Presse, deine Firma am Scheideweg.'],
 handwerk:['Großbaustelle','Dein Schild hängt am Gerüst der ganzen Stadt.'],
 medizin:['Notfallnacht','Klinik voll, du entscheidest unter Druck.']};
function gp8Event(){const S=gp8Ensure(),path=gp8Path();
 if(!path)return{ok:false,txt:'Erst eine Jobbahn: Bürgermeister, Influencer, Sport, Krimi, Business, Handwerk oder Medizin.'};
 if(S.eventY===p.age)return{ok:false,txt:'Großes Erlebnis dieses Jahr schon gehabt.'};
 if(p.prison)return{ok:false,txt:'Im Gefängnis geht das nicht.'};
 if(!useAct())return{ok:false,txt:'Keine Aktion mehr übrig.'};
 S.eventY=p.age;const E=GP8_EVENTS[path];let txt=E[1];
 if(path==='buergermeister'){const good=(p.pol.pop||50)>=55;gp8Pop(good?6:-6);txt+=good?' Bürger stehen hinter dir: Wiederwahl-Chance steigt.':' Stimmung kippt: Wiederwahl wird eng.'}
 if(path==='influencer'&&p.sm){const g=Math.round((p.sm.fol||1000)*.08);smGain(g);txt+=' +'+kfmt(g)+' Follower.'}
 if(path==='sport'&&p.spo){p.spo.fans=Math.round((p.spo.fans||0)*1.12+300);add('gl',6);txt+=' Fans feiern dich.'}
 if(path==='krimi'){const win=ch(.55);p.money+=win?80000:-20000;if(p.crime)p.crime.rep=clamp((p.crime.rep||0)+(win?6:-4),0,100);txt+=win?' Sauber durch: +80.000 €.':' Knapp entkommen: -20.000 €, Ruf leidet.'}
 if(path==='business'&&p.biz&&p.biz.firm){const up=ch(.6);p.biz.firm.val=Math.round((p.biz.firm.val||100000)*(up?1.25:.7));txt+=up?' Investoren jubeln, Firma +25 %.':' Presse zerreißt dich, Firma -30 %.'}
 if(path==='handwerk'&&p.nkar.hw.betrieb){const B=p.nkar.hw.betrieb;B.ruf=clamp((B.ruf||50)+8,0,100);p.money+=60000;txt+=' Auftrag fertig: +60.000 €, Ruf steigt.'}
 if(path==='medizin'){addRuf(6);add('gl',5);txt+=' Du rettest die Nacht. Ruf steigt.'}
 gp8Head(E[0]+': '+p.first+' '+p.last,txt);gp8Hist(E[0]);log(E[0]+': '+txt);
 dialog('★ '+E[0],txt,[['Weiter',null]]);save();render();return{ok:true,txt,path}}
/* Klick verbunden, freiwillig, kein Gesamt-Like */
function gp8Klick(art){const S=gp8Ensure();
 if(!p.sm)return{ok:false,txt:'Erst Klick-Konto.'};if(p.age<14)return{ok:false,txt:'Ab 14.'};
 if(S.klickY[art]===p.age)return{ok:false,txt:'Dieses Jahr schon gemacht.'};
 S.klickY[art]=p.age;let txt='';
 if(art==='live'){txt='Live aus der Stadt: Bürger/Fans schauen zu.';if(gp8Mayor())gp8Pop(2)}
 if(art==='umfrage'){const yes=R(35,85);txt='Umfrage: '+yes+' % stehen hinter dir.';if(gp8Mayor())gp8Pop(yes>=55?3:-3)}
 if(art==='geruecht'){txt='Gerücht richtiggestellt, bevor es groß wird.';if(p.sm)p.sm.trust=clamp((p.sm.trust||50)+4,10,100)}
 if(art==='skandal'){txt='Skandal-Clip taucht auf. Du reagierst ruhig.';if(p.sm)p.sm.trust=clamp((p.sm.trust||50)-2,10,100);gp8Pop(-2)}
 if(art==='kollabo'){txt='Kollabo mit Freund/Familie, nur für Follower sichtbar.';if(p.sm)smGain(Math.round((p.sm.fol||1000)*.03))}
 if(art==='baustelle'){txt='Baustellen-Story: Leute kommentieren dein Schild/Gebäude.';addRuf(2)}
 log('Klick: '+txt);save();render();return{ok:true,txt}}
/* Jahreswirkungen Gesetze/Budget */
HOOK.on('year',()=>{try{const S=gp8Ensure();if(!S||!gp8Mayor())return;
 S.budget+=S.laws.steuer?100000:350000;
 if(S.laws.polizei&&p.crime)p.crime.rival=clamp((p.crime.rival||20)-3,0,100);
 if(S.laws.gruen)add('ge',1);
 if(S.laws.miete)gp8Pop(1);
 if(S.laws.nacht&&p.sm)smGain(Math.round((p.sm.fol||0)*.02));
 }catch(e){errLog(e,'gp8-year')}},75,'gp8');
/* UI Karten */
function gp8MayorCard(){const S=gp8Ensure();if(!S||p.age<18)return'';
 let h=row('🏛️ Stadtbudget',gp8Mayor()?'Du bist Bürgermeister/in · Bürger '+(p.pol?p.pol.pop:50)+' %':'Bürgermeister-Weg über Politik/Karriere','<b class="num">'+eur(S.budget)+'</b>');
 h+='<p class="note">Gesetze wirken auf Kriminalität, Börse, Klick, Immobilien und Wiederwahl. Bauen ist sichtbar in der Stadt.</p><div class="btns">'+
  GP8_LAWS.map(L=>btn('gp8_law',L.id,(S.laws[L.id]?'✓ ':'')+L.n,'o',!gp8Mayor())).join('')+'</div><div class="btns">'+
  GP8_BUILDS.map(B=>S.builds.some(x=>x.id===B.id)?btn('gp8_demo',B.id,B.n+' abreißen','g',!gp8Mayor()):btn('gp8_build',B.id,B.n+' · '+eur(B.cost),'o',!gp8Mayor()||S.budget<B.cost)).join('')+'</div><div class="btns">'+
  GP8_STREETS.map((s,i)=>btn('gp8_street',i,(S.streets[s]||s)+' umbenennen','g',!gp8Mayor())).join('')+'</div>';
 return card('🏛️ Bürgermeister & Stadtplanung',h)}
function gp8JobCard(){const S=gp8Ensure(),path=gp8Path();if(!path)return'';
 const E=GP8_EVENTS[path];
 return card('★ Jobbahn intensiv',row(E[0],E[1],'')+'<div class="btns">'+btn('gp8_event',null,S.eventY===p.age?'Erlebnis ✓ dieses Jahr':'Großes Erlebnis starten','o',S.eventY===p.age||!!p.prison)+'</div><p class="note">Max. 1 großes Erlebnis pro Jahr, mit Zeitung/Klick/Familie verbunden.</p>')}
function gp8KlickCard(){if(!p.sm||p.age<14)return'';const S=gp8Ensure();
 const A=[['live','Live aus der Stadt'],['umfrage','Bürger/Fan-Umfrage'],['geruecht','Gerücht richtigstellen'],['skandal','Skandal reagieren'],['kollabo','Kollabo Freund/Familie'],['baustelle','Baustellen-Story']];
 return card('📱 Klick verbunden','<p class="note">Freiwillig posten, kein Gesamt-Like-Zähler. Wirkt auf Wahl, Ruf und Vertrauen.</p><div class="btns">'+
  A.map(a=>btn('gp8_klick',a[0],(S.klickY[a[0]]===p.age?'✓ ':'')+a[1],'o',S.klickY[a[0]]===p.age)).join('')+'</div>')}
HOOK.on('view:app',(h,id)=>{try{
 if(id==='jobs'){const c=gp8MayorCard()+gp8JobCard();if(c)return c+h}
 if(id==='klick'){const c=gp8KlickCard();if(c)return c+h}
 }catch(e){errLog(e,'gp8-view')}return undefined},45,'gp8');
HOOK.on('act',(id,arg)=>{try{let r=null;
 if(id==='gp8_law')r=gp8Law(arg);else if(id==='gp8_build')r=gp8Build(arg);
 else if(id==='gp8_demo')r=gp8Demolish(arg);else if(id==='gp8_street')r=gp8Street(+arg);
 else if(id==='gp8_event')r=gp8Event();else if(id==='gp8_klick')r=gp8Klick(arg);
 else return undefined;
 if(r&&r.txt&&id!=='gp8_event')toast(r.txt);return 1}catch(e){errLog(e,'gp8-act');return 1}},26,'gp8');
/* 3D: Bürgermeister-Bauten + Straßenschilder sichtbar, Zoom näher */
function gp8Tex(txt){const c=document.createElement('canvas');
 c.width=1024;c.height=192;const x=c.getContext('2d');
 /* Echtes deutsches Straßenschild: schmal, blau/weiß, weißer Rand,
    keine große Tafel — wie an der Straßenecke. */
 const g=x.createLinearGradient(0,0,0,192);
 g.addColorStop(0,'#1450b4');g.addColorStop(1,'#0b3d91');
 x.fillStyle=g;x.fillRect(0,0,1024,192);
 x.strokeStyle='#fff';x.lineWidth=10;x.strokeRect(10,10,1004,172);
 x.fillStyle='rgba(255,255,255,.85)';
 [[44,44],[980,44],[44,148],[980,148]].forEach(([a,b])=>{
   x.beginPath();x.arc(a,b,11,0,7);x.fill()});
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 /* Straßenname IMMER passend (Dennis): Schrift schrumpft, langes Wort
    bricht graphem-sicher auf 2 Zeilen, … nur als letzte Rettung. */
 const t=(typeof fasNameClean==='function'?fasNameClean(txt,64):String(txt))||'Straße';
 const mess=(z,fs)=>{x.font='800 '+fs+'px Nunito,system-ui,sans-serif';
   return x.measureText(z).width};
 const fit=(typeof fasTextFit==='function')
   ?fasTextFit(t,mess,900,92,30,68):{zeilen:[t],fs:88};
 x.font='800 '+fit.fs+'px Nunito,system-ui,sans-serif';
 x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=6;x.shadowOffsetY=3;
 fit.zeilen.forEach((z,k)=>x.fillText(z,512,
   fit.zeilen.length>1?58+k*76:98));
 const tex=(typeof G!=='undefined'&&G)?keep(new THREE.CanvasTexture(c)):new THREE.CanvasTexture(c);
 if(THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;
 try{tex.anisotropy=Math.min(8,G.r.capabilities.getMaxAnisotropy())}
 catch(e){tex.anisotropy=4}
 return tex}
/* Schild beidseitig lesbar: zwei Flächen Rücken an Rücken statt
   DoubleSide (das spiegelt die Schrift von hinten). */
function gp8Schild(txt,w,h){const grp=new THREE.Group();
 const mat=keep(new THREE.MeshBasicMaterial({map:gp8Tex(txt)}));
 [0,Math.PI].forEach(ry=>{const m=new THREE.Mesh(
   keep(new THREE.PlaneGeometry(w,h)),mat);
   m.rotation.y=ry;m.position.z=ry?-.035:.035;m.renderOrder=4;grp.add(m)});
 const ruecken=new THREE.Mesh(keep(new THREE.BoxGeometry(w,h,.05)),
   keep(new THREE.MeshLambertMaterial({color:0x9aa3ad})));
 grp.add(ruecken);return grp}
{const _bs=buildScene;buildScene=function(){const r=_bs.apply(this,arguments);try{
 if(G&&G.scene&&G.L&&typeof THREE!=='undefined'){const S=gp8Ensure();
  const cells=G.L.cells.filter(c=>!c.place&&c.zone!=='W');
  S.builds.forEach((b,k)=>{const B=GP8_BUILDS.find(x=>x.id===b.id);const cell=cells[(k*17+11)%cells.length];if(!B||!cell)return;
   const m=new THREE.Mesh(keep(new THREE.BoxGeometry(7,B.h,7)),keep(new THREE.MeshLambertMaterial({color:B.c})));
   m.position.set(cell.x,B.h/2,cell.z);G.scene.add(m);
   const sign=new THREE.Mesh(keep(new THREE.PlaneGeometry(6,1.5)),keep(new THREE.MeshBasicMaterial({map:gp8Tex(B.n)})));
   sign.position.set(cell.x,B.h+1,cell.z+3.6);G.scene.add(sign)});
  GP8_STREETS.forEach((s,k)=>{const cell=cells[(k*23+5)%cells.length];if(!cell)return;
   /* Kreuzungsschild: zwei Schilder im Winkel wie an echter Ecke,
      Mast mit Sockel und Kappe, beide Seiten lesbar. */
   const px=cell.x+4,pz=cell.z+4,postMat=keep(new THREE.MeshLambertMaterial({color:0x39414E}));
   const post=new THREE.Mesh(keep(new THREE.CylinderGeometry(.07,.10,3.4,8)),postMat);
   post.position.set(px,1.7,pz);G.scene.add(post);
   const sockel=new THREE.Mesh(keep(new THREE.CylinderGeometry(.22,.34,.5,8)),postMat);
   sockel.position.set(px,.25,pz);G.scene.add(sockel);
   const kappe=new THREE.Mesh(keep(new THREE.SphereGeometry(.14,8,6)),postMat);
   kappe.position.set(px,3.48,pz);G.scene.add(kappe);
   const sign=gp8Schild(S.streets[s]||s,3.6,.68);
   sign.position.set(px,2.95,pz);sign.rotation.y=.78;G.scene.add(sign);
   const quer=GP8_STREETS[(k+1)%GP8_STREETS.length];
   const sign2=gp8Schild(S.streets[quer]||quer,3.6,.68);
   sign2.position.set(px,2.18,pz);sign2.rotation.y=.78+Math.PI/2;G.scene.add(sign2)})}
 }catch(e){errLog(e,'gp8-szene')}return r}}
try{if(typeof window!=='undefined')window.__gp8={ensure:gp8Ensure,law:gp8Law,build:gp8Build,demolish:gp8Demolish,street:gp8Street,event:gp8Event,klick:gp8Klick,path:gp8Path,mayorCard:gp8MayorCard,schildBild:t=>gp8Tex(t).image.toDataURL()}}catch(e){}

/* Die schließende Klammer des Gesamt-Blocks. */
}
