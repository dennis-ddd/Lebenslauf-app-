/* ================= Marke v7.15: Stadt bei Sonnenuntergang =================
   Eigener Auftritt zur Abgrenzung: Baum, Skyline mit Kirchturm und warmen
   Fenstern, „Lebenslauf – Eine Familiengeschichte“, „Deine Leute vergessen
   nichts.“ Die Silhouette kommt aus dem Seed des aktiven Lebens (gleiche
   Stadt = gleiche Skyline), Jahreszeit und Großprojekte des aktiven Lebens
   werden gezeigt. Ohne aktives Leben: stimmige generische Silhouette.
   Nur Darstellung, keine Save-Änderung (außer der Namens-Migration unten:
   gespeicherte Alt-Namen werden auf die neuen Namen abgebildet). */
function markeCity(old){if(!old)return '';const n=old.cityN&&old.cityNS===old.seed?old.cityN:cityName(old.seed||0);
  return n==='Nordhafen'?'Westhafen':n}
function markeSeason(old){const year=old?((old.cy0||1990)+(old.age||0)):2026,seed=old?(old.seed||1):7;
  const si=((year+((seed%4)+4))%4+4)%4;return CW_SEASONS[si]}
function markeProjects(old){const L=old&&old.leg;if(!L||!L.proj)return [];
  return VM_PROJ.filter(x=>L.proj[x.id]).map(x=>({n:x.n,ico:x.ico,fertig:L.proj[x.id].state==='fertig'}))}
function markeSkyline(old){const seed=old?(old.seed||1):7,r=rng(seed*31+17),season=markeSeason(old);
  const B=[];let x=-4;while(x<356){const w=26+Math.floor(r()*26),h=34+Math.floor(r()*58);B.push([x,w,h]);x+=w+2}
  let wins='';B.forEach(([bx,bw,bh])=>{for(let wy=132-bh+8;wy<124;wy+=11)for(let wx=bx+5;wx<bx+bw-6;wx+=10)
    if(r()<.42)wins+='<rect x="'+wx+'" y="'+wy+'" width="4.5" height="6" rx="1"/>'});
  const roofs=season==='winter'?B.map(([bx,bw,bh])=>'<rect x="'+bx+'" y="'+(132-bh-2)+'" width="'+bw+'" height="3.5" rx="1.5" fill="#EAF2F7"/>').join(''):'';
  let dots='';if(season!=='sommer'){const col=season==='winter'?'#FFFFFF':season==='herbst'?'#F2A65A':'#F6C6D8';
    for(let i=0;i<26;i++)dots+='<circle cx="'+Math.floor(r()*360)+'" cy="'+Math.floor(r()*86)+'" r="'+(season==='winter'?1.8:2.4)+'" fill="'+col+'" opacity=".75"/>'}
  const proj=markeProjects(old),crane=proj.some(x=>!x.fertig)
    ?'<g stroke="#FFC24D" stroke-width="3" fill="none"><path d="M318 132V44M292 44h52M338 44v16"/></g><rect x="332" y="60" width="12" height="9" fill="#FFC24D"/>':'';
  const gold=proj.some(x=>x.fertig)?'<circle cx="52" cy="34" r="5" fill="#FFC24D"/><path d="M52 39v10" stroke="#FFC24D" stroke-width="2.5"/>':'';
  return '<svg class="marke-sky" viewBox="0 0 360 132" preserveAspectRatio="none" aria-hidden="true">'
    +'<circle cx="238" cy="86" r="34" fill="#FFD27A" opacity=".92"/>'+dots
    +'<g fill="#241633">'+B.map(([bx,bw,bh])=>'<rect x="'+bx+'" y="'+(132-bh)+'" width="'+bw+'" height="'+bh+'"/>').join('')
    +'<rect x="282" y="48" width="22" height="84"/><path d="M274 48 L293 8 L312 48 Z"/><rect x="291.5" y="0" width="3" height="12"/></g>'
    +roofs+'<g fill="#FFD27A">'+wins+'</g>'+crane+gold+'</svg>'}
function markeBrandHtml(old){const season=markeSeason(old),proj=markeProjects(old),city=markeCity(old);
  const meta=old?('<span class="marke-chip">📍 '+esc(city)+' · '+CW_SEASON_N[season]+'</span>'
      +proj.map(x=>'<span class="marke-chip">'+(x.fertig?x.ico:'🏗️')+' '+esc(x.n)+'</span>').join(''))
    :'<span class="marke-chip">🧸 Spielzeugkiste</span><span class="marke-chip">🎒 Schulranzen</span>'
      +'<span class="marke-chip">📱 Kinderhandy</span><span class="marke-chip">🌳 Generationen</span>';
  return '<section class="marke marke-'+season+'" aria-label="Lebenslauf – Eine Familiengeschichte">'
    +(old?'<span class="marke-av">'+avatarSvg(old.age,52,old)+'</span>':'')
    +'<svg class="marke-tree" viewBox="0 0 100 92" aria-hidden="true"><g fill="#FFF1D6">'
    +'<circle cx="50" cy="30" r="24"/><circle cx="30" cy="46" r="18"/><circle cx="70" cy="46" r="18"/><circle cx="50" cy="50" r="20"/></g>'
    +'<rect x="47" y="58" width="6" height="30" rx="3" fill="#FFF1D6"/></svg>'
    +'<h1 class="marke-titel">Lebenslauf</h1><div class="marke-sub">Eine Familiengeschichte</div>'
    +'<div class="marke-slogan">Deine Leute vergessen nichts.</div>'
    +markeSkyline(old)+'<div class="marke-meta">'+meta+'</div></section>'}
{const _rs=renderStart;renderStart=function(){const r=_rs.apply(this,arguments);
  try{const app=document.getElementById('app');if(!app||!app.querySelector)return r;
    const start=app.querySelector('.start');if(!start||start.querySelector('.marke'))return r;
    const old=typeof load==='function'?load():null;
    const d=document.createElement('div');d.innerHTML=markeBrandHtml(old&&old.alive?old:null);
    const brand=d.firstChild;start.classList.add('marke-start');
    const hero=start.querySelector('.hero'),h2t=start.querySelector('.h2t'),h2av=start.querySelector('.h2av');
    if(hero&&hero.replaceWith)hero.replaceWith(brand);
    else if(h2t&&h2t.replaceWith){h2t.replaceWith(brand);if(h2av&&h2av.remove)h2av.remove()}
    else start.insertBefore(brand,start.firstChild)}
  catch(e){errLog(e,'marke-start')}
  return r}}
/* Ladebildschirm: gleiche Marke statt altem Cover-Bild. */
try{const sp=typeof document!=='undefined'&&document.getElementById&&document.getElementById('splash');
  if(sp&&sp.querySelector){const img=sp.querySelector('.splimg');
    if(img&&img.replaceWith){const old=typeof load==='function'?load():null;
      const d=document.createElement('div');d.innerHTML=markeBrandHtml(old&&old.alive?old:null);
      img.replaceWith(d.firstChild);sp.classList.add('marke-splash')}}}catch(e){errLog(e,'marke-splash')}
/* Gespeicherte Alt-Namen auf neue Namen abbilden (nur Anzeige-Felder). */
HOOK.on('prerender',()=>{try{if(!p)return;
  if(p.cityN==='Nordhafen')p.cityN='Westhafen';
  if(p.spo&&p.spo.club==='SC '+'Nordhafen')p.spo.club='SV Hafenblick';
  if(p.sm&&p.sm.agency&&p.sm.agency.n==='Hype '+'Agency')p.sm.agency.n='Hype Management';
}catch(e){errLog(e,'marke-namen')}},65,'marke-namen');
/* Die schließende Klammer des Gesamt-Blocks steht am Ende von 47_marke.js. */
}
