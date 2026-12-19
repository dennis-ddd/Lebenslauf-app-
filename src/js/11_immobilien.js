/* ================= Immobilien-Investments ================= */
const PT={wohnung:{n:'Eigentumswohnung',u:1,b:180000,gl:3,sl:5,bld:['solar','fassade'],ic:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>'},
haus:{n:'Einfamilienhaus',u:1,b:420000,gl:5,sl:8,bld:['dach','anbau','solar','fassade'],ic:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'},
laden:{n:'Ladenlokal',u:1,b:350000,gl:0,sl:0,com:1,bld:['fassade','solar'],ic:'<path d="M4 10h16l-1-5H5zM5 10v9h14v-9M9 19v-5h6v5"/>'},
buero:{n:'Büroetage',u:4,b:900000,gl:0,sl:0,com:1,bld:['aufstock','solar','fassade'],ic:'<rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 9h5a1 1 0 0 1 1 1v11H14M7 7h4M7 11h4M7 15h4"/>'},
mfh:{n:'Mehrfamilienhaus',u:8,b:1600000,gl:4,sl:9,bld:['dach','aufstock','anbau','solar','fassade'],ic:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M7 7h2M11 7h2M15 7h2M7 11h2M11 11h2M15 11h2M7 15h2M15 15h2M11 21v-5h2v5"/>'},
flaeche:{n:'Baugrundstück',u:0,b:150000,gl:0,sl:0,land:1,bld:[],ic:'<path d="M3 20h18M5 20l3-8h8l3 8M12 4v8M9 7l3-3 3 3"/>'}};
const DIST=[['Altstadt',1.3,.035],['Seeviertel',1.6,.045],['Neubaugebiet',1,.03],['Südstadt',.8,.02],['Hafen',1.1,.05],['Vorstadt',.9,.025]];
const TEN={zuv:['Zuverlässig',.9,.02,0],norm:['Normal',1,.06,1],schw:['Schwierig',1.15,.18,3]};
const TN_RES=['Familie Novak','Eine Studenten-WG','Ein junges Paar','Rentnerin Hilde','Familie Yilmaz','Ein Lehrer','Eine Pflegerin','Familie Costa','Ein Musiker'];
const TN_COM=['Ein Start-up','Eine Arztpraxis','Ein Steuerbüro','Ein Café','Eine Werbeagentur','Ein Friseursalon','Eine Anwaltskanzlei'];
const BLD={dach:['Dachgeschoss ausbauen','Aus dem Speicher werden Zimmer mit Dachfenstern.',.06,1,8,10,2,1],aufstock:['Aufstockung','Ein ganzes Stockwerk mehr.',.12,2,15,0,0,2],
anbau:['Anbau','Mehr Fläche zur Seite raus.',.09,1,10,6,1,1],solar:['Solaranlage','Strom vom eigenen Dach. Mieter zahlen gern etwas mehr.',.02,1,3,3,1,0],fassade:['Neue Fassade','Neuer Putz in deiner Farbe. Sieht aus wie neu.',.015,1,2,0,1,0]};
const COLORS=[['Weiß','#F4F2EE'],['Hellgrau','#C9CDD4'],['Ocker','#D9A441'],['Ziegelrot','#B4533B'],['Anthrazit','#3A3F4B']];
const USES=[['self','Selbst wohnen'],['rent','Vermieten'],['versteck','Versteck'],['lager','Lager'],['leer','Leer']];
const LANDB={haus:[300000,2],mfh:[1400000,3],buero:[800000,2]};
const DISTC=['#B4533B','#3E7CB1','#3BB273','#8E63D6','#F28C28','#5B7CE6'];
let propSel=null,fassCol=0,immoEq=30,immoSort='preis',immoDist=-1;
const FIN_YEARS=25;
function propNorm(pr){pr.bd=pr.bd||{};pr.jobs=pr.jobs||[];pr.ten=pr.ten||[];if(pr.equity==null)pr.equity=pr.paid||0;
  if(!pr.hist||!pr.hist.length)pr.hist=[{age:p.age,val:propVal(pr)}];return pr}
const rentEstOf=(t,val,cond)=>PT[t].land?0:Math.round(val*.045*(.75+.25*(cond==null?80:cond)/100)*(PT[t].com?1.1:1));
function finQuote(price,eqPct,rentEst){const eq=Math.round(price*eqPct/100),amt=price-eq;
  if(amt<=0)return{eq:price,amt:0,rate:0,pay:0,ok:true,why:''};
  const rate=loanRate(),pay=mkLoan(amt,rate,FIN_YEARS).pay,bon=bonitaet(),inc=(p.job?p.job.pay:0)+(p.pension||0);
  const limit=Math.round((inc+(rentEst||0))*.5);
  if(bon<30)return{eq,amt,rate,pay,ok:false,why:'Bank lehnt ab: deine Bonität ist zu schwach ('+bonTxt(bon)+'). Mehr Eigenkapital oder erst Bonität aufbauen.'};
  if(pay>limit&&p.money<price)return{eq,amt,rate,pay,ok:false,why:'Bank lehnt ab: die Rate von '+eur(pay)+' im Jahr ist zu hoch für dein Einkommen plus Miete (max. etwa '+eur(limit)+'). Mehr Eigenkapital senkt die Rate.'};
  return{eq,amt,rate,pay,ok:true,why:''}}
function propCF(pr){propNorm(pr);const rent=pr.use==='rent'?pr.ten.reduce((t,x)=>t+x.rent,0):0,up=Math.round(pr.val*.008),rate=pr.loan?pr.loan.pay:0;
  const cf=rent-up-rate,eq=Math.max(1,pr.equity);return{rent,up,rate,cf,eq,rend:cf/eq*100}}
const cfTag=(cf,eq)=>'<span class="tag '+(cf>=0?'g':'w')+'">Cashflow '+(cf>=0?'+':'−')+kfmt(Math.abs(cf))+' €/Jahr</span><span class="tag '+(cf>=0?'g':'w')+'">Rendite aufs Eigenkapital '+(cf>=0?'+':'−')+Math.abs(cf/eq*100).toFixed(1).replace('.',',')+' %</span>';
function propSvg(o){const T=PT[o.t],cond=o.cond==null?80:o.cond,dc=DISTC[o.d]||'#5B7CE6';
  const fac=o.col!=null?COLORS[o.col][1]:({wohnung:'#E8DCC8',haus:'#F2D8B8',laden:'#F7EFE2',buero:'#D8DEEA',mfh:'#EAD9C2',flaeche:'#8FD6A0'})[o.t];
  const bad=cond<55,good=cond>=85;
  const sky='<rect width="360" height="150" fill="#BFE0F7"/><circle cx="316" cy="30" r="17" fill="#FFD66B"/><ellipse cx="58" cy="30" rx="30" ry="11" fill="#fff" opacity=".85"/><ellipse cx="150" cy="20" rx="22" ry="8" fill="#fff" opacity=".7"/>';
  const ground='<rect y="150" width="360" height="34" fill="#8FD6A0"/><path d="M0 150h360" stroke="#6FBF73" stroke-width="3"/>';
  const tree=(x,y,sc)=>'<g transform="translate('+x+' '+y+') scale('+sc+')"><rect x="-3" y="-26" width="6" height="26" fill="#7A5A3A"/><circle cx="0" cy="-40" r="17" fill="#3BB273"/><circle cx="-13" cy="-30" r="11" fill="#2F8F4E"/><circle cx="13" cy="-30" r="11" fill="#57C785"/></g>';
  const win=(x,y,w,h,lit,broken)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+(broken?'#4A4A52':lit?'#FFE9A8':'#DFF2FF')+'" stroke="#fff" stroke-width="2"/>'+(broken?'<path d="M'+x+' '+y+'l'+w+' '+h+'M'+(x+w)+' '+y+'l-'+w+' '+h+'" stroke="#222" stroke-width="1.6"/>':'');
  const solar=(x,y,w)=>o.bd&&o.bd.solar?'<g transform="translate('+x+' '+y+')"><rect width="'+w+'" height="16" rx="2" fill="#2B59C3" stroke="#1B3A7A" stroke-width="2"/><path d="M'+w/3+' 0v16M'+2*w/3+' 0v16M0 8h'+w+'" stroke="#7FA8E8" stroke-width="1.6"/></g>':'';
  const cracks=bad?'<path d="M118 92l8 12-6 10 9 12M238 78l-7 14 8 9-5 13" fill="none" stroke="#6B5A4A" stroke-width="2"/><rect x="128" y="118" width="34" height="20" fill="#9A8C7E" opacity=".55"/><rect x="214" y="96" width="26" height="16" fill="#9A8C7E" opacity=".45"/><path d="M96 150l4-12M104 150l-2-10M262 150l4-12" stroke="#4E7A3A" stroke-width="2.5"/>':'';
  const sparkle=good&&!T.land?'<path d="M96 62l2.5 6 6 2.5-6 2.5L96 79l-2.5-6-6-2.5 6-2.5Z" fill="#FFD66B"/><circle cx="104" cy="162" r="4" fill="#E5527A"/><circle cx="258" cy="166" r="4" fill="#F2994A"/><circle cx="276" cy="158" r="4" fill="#E5527A"/>':'';
  const scaffold=o.jobs&&o.jobs.length?'<g stroke="#8A6D3B" stroke-width="3"><path d="M86 150V58M274 150V58M86 84h188M86 116h188M86 58l188 58M274 58L86 116" opacity=".8"/></g><rect x="80" y="80" width="200" height="6" fill="#C9A47A"/><rect x="80" y="112" width="200" height="6" fill="#C9A47A"/>':'';
  let b='';
  if(o.t==='flaeche'){
    b='<path d="M70 150 L110 108h140l40 42Z" fill="#A8E0B0" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/>'+
      [86,130,174,218,262].map(x=>'<rect x="'+x+'" y="132" width="5" height="20" fill="#B5651D"/>').join('')+'<path d="M84 140h188" stroke="#B5651D" stroke-width="4"/>'+
      '<rect x="160" y="82" width="6" height="42" fill="#7A5A3A"/><rect x="112" y="56" width="102" height="30" rx="4" fill="#fff" stroke="'+dc+'" stroke-width="4"/><text x="163" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#333" font-family="Nunito,sans-serif">Zu verkaufen</text>'+
      tree(48,152,.95)+tree(316,152,.8);
  }else if(o.t==='haus'){
    b='<rect x="112" y="84" width="136" height="66" fill="'+fac+'"/><path d="M100 86 L180 44 L260 86Z" fill="'+(bad?'#8A6A5E':'#C0504D')+'"/>'+solar(150,58,60)+
      '<rect x="166" y="112" width="28" height="38" rx="3" fill="#7A5A3A"/><circle cx="188" cy="132" r="2.4" fill="#FFD66B"/>'+
      win(122,96,26,24,1,bad)+win(212,96,26,24,0,false)+'<rect x="228" y="52" width="14" height="26" fill="#B5651D"/>'+
      tree(52,152,1.05)+tree(312,152,.85)+'<path d="M166 184 L176 150h8l10 34Z" fill="#E8DCC8"/>';
  }else if(o.t==='laden'){
    b='<rect x="84" y="66" width="192" height="84" fill="'+fac+'"/><rect x="78" y="56" width="204" height="14" rx="3" fill="'+dc+'"/>'+solar(140,38,80)+
      '<path d="M92 96h176l-10 18H102Z" fill="'+dc+'" opacity=".9"/><path d="M124 96l-4 18M180 96v18M236 96l4 18" stroke="#fff" stroke-width="3"/>'+
      win(100,118,52,30,1,bad)+win(208,118,52,30,0,false)+'<rect x="164" y="116" width="32" height="34" fill="#7A5A3A"/>'+tree(46,152,.8)+tree(320,152,.75);
  }else{const tall=o.t==='buero',wide=o.t==='mfh';
    const x=wide?64:tall?128:96,w=wide?232:tall?104:168,y=tall?26:wide?40:48,h=150-y;
    b='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fac+'"/><rect x="'+(x-6)+'" y="'+(y-6)+'" width="'+(w+12)+'" height="8" rx="3" fill="'+dc+'"/>'+solar(x+w/2-36,y-24,72);
    const cols=wide?6:tall?3:4,rows=tall?5:wide?4:3;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const wx=x+16+c*((w-32)/Math.max(1,cols-1))-10,wy=y+16+r*((h-52)/Math.max(1,rows-1));
      b+=win(Math.round(wx),Math.round(wy),20,16,(r*cols+c)%3===0,bad&&r===0&&c===cols-1);
      if(wide&&r<rows-1)b+='<rect x="'+Math.round(wx-3)+'" y="'+Math.round(wy+17)+'" width="26" height="4" fill="#8A93A6"/>'}
    if(o.t==='wohnung')b+='<rect x="'+(x+w-52)+'" y="'+(y+12)+'" width="34" height="24" rx="3" fill="none" stroke="#F28C28" stroke-width="3.5"/>';
    b+='<rect x="166" y="124" width="28" height="26" rx="3" fill="#7A5A3A"/>'+tree(40,152,.9)+tree(324,152,.8)}
  return '<svg viewBox="0 0 360 184" class="propimg" role="img" aria-label="'+esc(T.n)+' '+(DIST[o.d]?DIST[o.d][0]:'')+'">'+sky+ground+b+cracks+sparkle+scaffold+
    '<rect x="10" y="10" width="14" height="14" rx="4" fill="'+dc+'"/></svg>'}
const distChip=d=>'<span class="tag"><i class="distdot" style="background:'+DISTC[d]+'"></i>'+DIST[d][0]+'</span>';
const propVal=pr=>Math.round(pr.val*(.7+.3*pr.cond/100));
function unitRent(pr){const T=PT[pr.t];return pr.val*.045/Math.max(1,pr.units)*(.75+.25*pr.cond/100)*(1+.15*(pr.lvl-1))*pr.rb*(T.com?1.1:1)}
function mkTenant(pr,r){const T=PT[pr.t],k=r()<.35?'zuv':r()<.75?'norm':'schw';return {n:pick2(r,T.com?TN_COM:TN_RES),k,rent:Math.round(unitRent(pr)*TEN[k][1]),y:0}}
function listings(){const r=rng(p.seed%100000+p.age*977),L=[];const keys=['wohnung','wohnung','haus','haus','laden','buero','mfh','flaeche','flaeche'];
  for(let i=0;i<6;i++){const t=pick2(r,keys),d=Math.floor(r()*DIST.length),D=DIST[d];const val=Math.round(PT[t].b*D[1]*p.econ.idx*(.85+r()*.3)*(1+distW(d)*.12)/1000)*1000;
    const cond=PT[t].land?100:R0i(r,55,100);L.push({id:p.age+'-'+i,t,d,val,cond,price:Math.round(val*(.7+.3*cond/100)/1000)*1000,occ:PT[t].land?0:r()})}
  return L.filter(x=>!(p.boughtL||[]).includes(x.id))}
function R0i(r,a,b){return a+Math.floor(r()*(b-a+1))}
const propName=pr=>{const d=DIST[pr.d][0];return PT[pr.t].n+' '+(d==='Hafen'?'am ':['Altstadt','Südstadt','Vorstadt'].includes(d)?'in der ':'im ')+d};
function rentIncome(){return (p.props||[]).reduce((s,pr)=>s+(pr.use==='rent'?pr.ten.reduce((t,x)=>t+x.rent,0):0),0)}
function propsValue(){return (p.props||[]).reduce((s,pr)=>s+propVal(pr),0)}
function setEigenHome(pr){const T=PT[pr.t];HOMES.eigen={n:propName(pr),ar:'Dein eigenes '+T.n.replace('Eigentumswohnung','Zuhause'),c:Math.round(pr.val*.006/p.econ.idx),gl:T.gl+pr.lvl+(pr.bd.fassade?1:0),sl:T.sl+(pr.bd.anbau?2:0)+(pr.bd.dach?1:0),min:18}}
function propYear(){const out={rent:0,cost:0,rate:0,warn:0,zwang:0};if(!p.props)return out;const infl=curInfl();
  p.props.forEach(pr=>{propNorm(pr);const D=DIST[pr.d];
    // Bauaufträge
    pr.jobs=pr.jobs.filter(j=>{if(p.age<j.done)return true;
      if(j.k==='san'){pr.lvl++;pr.val=Math.round(pr.val*1.2);pr.cond=100;pr.rb*=1;log('Sanierung fertig: '+propName(pr)+' ist jetzt Stufe '+pr.lvl+'.')}
      else if(j.k.startsWith('land_')){const t=j.k.slice(5);pr.t=t;pr.units=PT[t].u;pr.val=Math.round(pr.val+j.cost*1.15);pr.cond=100;log('Bau fertig: '+propName(pr)+'.')}
      else{const B=BLD[j.k];pr.bd[j.k]=1;pr.val=Math.round(pr.val*(1+B[4]/100));pr.rb*=1+B[5]/100;if(B[7]&&pr.t==='mfh'||B[7]&&pr.t==='buero')pr.units+=B[7];if(j.k==='fassade')pr.col=j.col;log(B[0]+' fertig: '+propName(pr)+'. Die neue Miete gilt ab dem nächsten Jahr.')}
      pr.reprice=true;return false});
    // Wert und Zustand
    pr.val=Math.round(pr.val*(1+D[2]+(Math.random()*.08-.03)+infl/100*.6+distW(pr.d)*.025));
    pr.cond=clamp(pr.cond-R(2,5)*(p.staff&&p.staff.haus?.5:1)-(pr.use==='rent'?pr.ten.filter(x=>x.k==='schw').length:0),20,100);
    const up=Math.round(pr.val*.008);out.cost+=up;
    if(pr.use==='rent'){pr.ten=pr.ten.filter(x=>{x.y++;if(ch(TEN[x.k][2])){if(x.k==='schw'&&ch(.5)){const dmg=Math.round(x.rent*.5*(p.staff&&p.staff.haus?.5:1));out.cost+=dmg;log(x.n+' hat in deinem '+PT[pr.t].n+' Schaden angerichtet: '+eur(dmg)+'.')}else log(x.n+' hat die Miete nicht gezahlt.');return true}
        out.rent+=Math.round(x.rent*(pr.jobs.length?.85:1));if(x.y>2&&ch(.1)){log(x.n+' ist ausgezogen.');return false}return true})}
    if(pr.reprice){pr.ten.forEach(x=>x.rent=Math.round(unitRent(pr)*TEN[x.k][1]));pr.reprice=false}
    if(pr.use==='self')setEigenHome(pr);
    pr.hist.push({age:p.age,val:propVal(pr)});if(pr.hist.length>40)pr.hist.shift()});
  p.money+=out.rent-out.cost;
  // Kreditraten: zahlen, sonst Warnung mit Karenzjahr, dann Zwangsverkauf
  [...p.props].forEach(pr=>{const l=pr.loan;if(!l||l.amt<=0)return;const z=Math.round(l.amt*l.rate/100),due=Math.min(l.pay,l.amt+z);
    if(p.money>=due){p.money-=due;out.rate+=due;l.amt=l.amt+z-due;pr.equity=(pr.equity||0)+(due-z);l.left--;l.miss=0;
      if(l.amt<=0){pr.loan=null;log('Kredit abbezahlt: '+propName(pr)+' gehört jetzt ganz dir.')}return}
    l.amt+=z;l.miss=(l.miss||0)+1;
    if(l.miss<2){out.warn++;p.bon=Math.max(0,(p.bon==null?70:p.bon)-8);
      log('Warnung der Bank: Die Rate für '+propName(pr)+' ('+eur(due)+') konnte nicht abgebucht werden. Zahlst du nächstes Jahr wieder nicht, wird das Objekt zwangsverkauft. Restschuld: '+eur(l.amt)+'.');return}
    out.zwang++;const price=Math.round(propVal(pr)*.85),net=price-l.amt;p.money+=net;p.bon=Math.max(0,(p.bon==null?70:p.bon)-15);
    if(pr.use==='self')p.home=p.age>=18?'wg':'eltern';
    p.props=p.props.filter(x=>x!==pr);if(propSel===pr.id)propSel=null;
    log('Zwangsverkauf: '+propName(pr)+' wurde für '+eur(price)+' verkauft (15 % Abschlag). Nach Abzug der Restschuld von '+eur(l.amt)+' '+(net>=0?'bleiben dir '+eur(net)+'.':'musst du noch '+eur(-net)+' draufzahlen.'))});
  return out;
}
function viewImmo(){const lock=!!p.prison;
  if(propSel!=null){const pr=p.props.find(x=>x.id===propSel);if(pr)return viewProp(pr,lock);propSel=null}
  let h='';const tv=propsValue(),ri=rentIncome(),bought=(p.props||[]).reduce((s,x)=>s+x.paid,0),debt=(p.props||[]).reduce((s,x)=>s+(x.loan?x.loan.amt:0),0);
  h+='<div class="bizsum"><div><b>'+kfmt(tv)+' €</b><small>'+(p.props.length)+' Objekt(e) · '+(tv>=bought?'+':'−')+kfmt(Math.abs(tv-bought))+' € seit Kauf'+(debt?' · '+kfmt(debt)+' € Restschuld':'')+'</small></div><div><b class="up">'+kfmt(ri)+' €</b><small>Mieteinnahmen im Jahr</small></div></div>';
  if(p.props.length)h+=p.props.map(pr=>{propNorm(pr);const T=PT[pr.t],occ=pr.units?pr.ten.length/pr.units:0,v=propVal(pr),cf=propCF(pr);
    return '<button class="card prow" data-a="prop" data-g="'+pr.id+'"><span class="prowmain"><span class="pthumb">'+propSvg(pr)+'</span><span class="pt"><b>'+propName(pr)+'</b><small>'+(pr.jobs.length?'Baustelle · ':'')+(T.land?'unbebaut':pr.use==='rent'?pr.ten.length+' von '+pr.units+' vermietet':USES.find(u=>u[0]===pr.use)[1])+'</small>'+
      (pr.loan&&pr.loan.miss?'<small class="down">⚠ Rate verpasst – nächstes Jahr Zwangsverkauf!</small>':'')+
      (T.land?'':'<span class="occ"><i style="width:'+occ*100+'%"></i></span>')+
      '</span><span class="pv"><b>'+kfmt(v)+' €</b><small class="'+(v>=pr.paid?'up':'down')+'">'+(v>=pr.paid?'+':'−')+kfmt(Math.abs(v-pr.paid))+' €</small>'+(pr.loan?'<small class="down">Restschuld '+kfmt(pr.loan.amt)+' €</small>':'')+'</span></span><span class="tags" style="margin-top:8px">'+cfTag(cf.cf,cf.eq)+'</span></button>'}).join('');
  else h+=card('','<p class="note">Du besitzt noch keine Immobilien. Kauf eine Wohnung, ein Haus oder ein Grundstück, vermiete sie und lass den Wert wachsen.</p>');
  h+='<h3 class="sec">Auf dem Markt</h3>';
  if(p.age<18)return h+card('','<p class="note">Immobilien kaufen kannst du ab 18 Jahren.</p>');
  h+='<section class="card"><b>Eigenkapital beim Kauf</b><p class="note" style="margin:2px 0 8px">Den Rest finanziert die Bank: gleiche Rate jedes Jahr, nach '+FIN_YEARS+' Jahren schuldenfrei. Zins hängt an deiner Bonität ('+bonTxt(bonitaet())+': '+pc1(loanRate())+').</p>'+
    '<div class="amts">'+[20,30,40,50,100].map(v=>'<button class="amt" data-a="immoeq" data-g="'+v+'" aria-pressed="'+(immoEq===v)+'">'+(v===100?'Bar zahlen':v+' %')+'</button>').join('')+'</div>'+
    '<div class="amts" style="margin-top:8px">'+[['preis','Preis ↑'],['rendite','Rendite ↓']].map(([k,l])=>'<button class="amt" data-a="immosort" data-g="'+k+'" aria-pressed="'+(immoSort===k)+'">'+l+'</button>').join('')+
    '<button class="amt" data-a="immodist" data-g="-1" aria-pressed="'+(immoDist===-1)+'">Alle Viertel</button>'+
    DIST.map((D,i)=>'<button class="amt" data-a="immodist" data-g="'+i+'" aria-pressed="'+(immoDist===i)+'"><i class="distdot" style="background:'+DISTC[i]+'"></i>'+D[0]+'</button>').join('')+'</div></section>';
  let L=listings().map(x=>{const re=rentEstOf(x.t,x.val,x.cond),q=finQuote(x.price,immoEq,re);
    const cf=re-Math.round(x.val*.008)-q.pay;return Object.assign({},x,{re,q,cf,rend:cf/Math.max(1,q.eq)*100})});
  if(immoDist>=0)L=L.filter(x=>x.d===immoDist);
  L.sort((a,b)=>immoSort==='rendite'?b.rend-a.rend:a.price-b.price);
  if(!L.length)h+=card('','<p class="note">In diesem Viertel gibt es dieses Jahr keine Angebote.</p>');
  h+=L.map(x=>{const T=PT[x.t],D=DIST[x.d],q=x.q,can=p.money>=q.eq&&(q.amt===0||q.ok)&&!lock;
    return '<section class="card propcard">'+propSvg(x)+'<div class="fh"><div><div class="lbl">'+D[0].toUpperCase()+'</div><b>'+T.n+'</b><small>'+(T.land?'Baugrund, bereit für ein Haus, Mehrfamilienhaus oder Büros':T.u+' Einheit(en) · Zustand '+x.cond+' % · '+Math.round(x.occ*T.u)+' vermietet')+'</small></div></div>'+
      '<div class="tags">'+distChip(x.d)+'<span class="tag g">Wertzuwachs ~'+Math.round(D[2]*100)+' %/Jahr</span>'+(T.land?'<span class="tag">keine Miete, nur Wertzuwachs</span>':'<span class="tag">Miete ~'+kfmt(x.re)+' €/Jahr</span>'+cfTag(x.cf,q.eq))+'</div>'+
      (q.amt?'<p class="note" style="margin:8px 0 0">Eigenkapital <b>'+eur(q.eq)+'</b> · Kredit '+eur(q.amt)+' zu '+pc1(q.rate)+' · Rate <b>'+eur(q.pay)+'/Jahr</b> über '+FIN_YEARS+' Jahre'+(q.ok?'':'<br><span class="down">'+q.why+'</span>')+'</p>'
        :'<p class="note" style="margin:8px 0 0">Barzahlung, kein Kredit, keine Rate.</p>')+
      (p.money<q.eq?'<p class="note down" style="margin:4px 0 0">Dir fehlen '+eur(q.eq-p.money)+' Eigenkapital.</p>':'')+
      '<div class="fb"><b>'+eur(x.price)+'</b>'+btn('buyprop',x.id,q.amt?'Kaufen · '+kfmt(q.eq)+' € Eigenkapital':'Kaufen (bar)','o',!can)+'</div></section>'}).join('')+
    '<p class="note" style="text-align:center">Jedes Jahr kommen neue Angebote. Cashflow und Rendite sind Schätzungen bei voller Vermietung, nach Unterhalt und Rate.</p>';
  return h;
}
function loanCard(pr,lock){if(!pr.loan)return '';const l=pr.loan;
  return '<h3 class="sec">Finanzierung</h3><section class="card">'+
   (l.miss?'<p class="warn">⚠ Letzte Rate verpasst! Kannst du die nächste Rate ('+eur(l.pay)+') auch nicht zahlen, wird das Objekt zwangsverkauft – mit 15 % Abschlag.</p>':'')+
   '<div class="kv2"><div><small>Restschuld</small><b class="down">'+eur(l.amt)+'</b><small>Eigenkapital bisher '+eur(pr.equity)+'</small></div>'+
   '<div><small>Rate im Jahr</small><b>'+eur(l.pay)+'</b><small>'+pc1(l.rate)+' Zins · noch '+l.left+' Jahr(e)</small></div></div>'+
   '<p class="note" style="margin:8px 0">Gleiche Rate jedes Jahr, sie wird automatisch abgebucht. Sondertilgung senkt die Rate.</p>'+
   '<div class="btns">'+btn('proppay','10000','Sondertilgung 10.000 €','g',p.money<10000||lock)+btn('proppay','all','Kredit ablösen ('+eur(l.amt)+')','g',p.money<l.amt||lock)+'</div></section>'}
function histCard(pr){const hs=pr.hist||[];if(hs.length<2)return '<h3 class="sec">Wertverlauf</h3>'+card('','<p class="note">Ab nächstem Jahr siehst du hier, wie sich der Wert entwickelt. Aktuell: '+eur(propVal(pr))+'. Gekauft für '+eur(pr.paid)+'.</p>');
  const vals=hs.map(x=>x.val),first=vals[0],last=vals[vals.length-1];
  return '<h3 class="sec">Wertverlauf</h3><section class="card">'+lineSvg(vals,90,true)+
   '<div class="xl"><span>mit '+hs[0].age+': '+kfmt(first)+' €</span><span class="'+(last>=first?'up':'down')+'">heute '+kfmt(last)+' € ('+(last>=first?'+':'−')+kfmt(Math.abs(last-first))+' €)</span></div></section>'}
function sellBtn(pr){const v=Math.round(propVal(pr)*.97),debt=pr.loan?pr.loan.amt:0,net=v-debt;
  return '<button class="btn g big sell" data-a="sellprop">Verkaufen für '+eur(v)+(debt?' · nach Ablösung der Restschuld '+(net>=0?'bleiben dir '+eur(net):'zahlst du noch '+eur(-net)+' drauf'):'')+'</button>'}
function viewProp(pr,lock){propNorm(pr);const T=PT[pr.t],v=propVal(pr),busy=pr.jobs.length>0;
  const cf=propCF(pr);
  let h='<button class="btn g sm" data-a="prop" data-g="">← Alle Immobilien</button><section class="card propcard">'+propSvg(pr)+'<div class="fh"><div><div class="lbl">'+DIST[pr.d][0].toUpperCase()+'</div><b>'+propName(pr)+'</b>'+(pr.col!=null?'<small>Fassade: '+COLORS[pr.col][0]+'</small>':'')+'</div></div>'+
    '<div class="tags">'+distChip(pr.d)+(pr.loan&&pr.loan.miss?'<span class="tag w">⚠ Rate verpasst</span>':'')+cfTag(cf.cf,cf.eq)+'</div>'+
    '<p class="note" style="margin:6px 0 0">Cashflow = Miete ('+eur(cf.rent)+') minus Unterhalt ('+eur(cf.up)+')'+(cf.rate?' minus Rate ('+eur(cf.rate)+')':'')+' pro Jahr. Rendite bezieht sich auf dein eingesetztes Eigenkapital ('+eur(cf.eq)+').</p>'+
    '<div class="kv2"><div><small>Wert</small><b>'+kfmt(v)+' €</b><small class="up">gekauft für '+kfmt(pr.paid)+' €</small></div><div><small>Ausbau</small><b>'+(T.land?'–':pr.lvl+' von 3')+'</b><small class="'+(pr.cond>=70?'up':'down')+'">Zustand '+Math.round(pr.cond)+' %</small></div></div></section>'+loanCard(pr,lock)+histCard(pr);
  if(T.land){h+=card('Bebauen','<p class="note" style="margin-bottom:6px">Auf deinem Grundstück kannst du bauen lassen. Danach kannst du es vermieten oder selbst einziehen.</p>'+(busy?row('Baustelle','fertig, wenn du '+pr.jobs[0].done+' bist'):Object.keys(LANDB).map(k=>{const c=px$(LANDB[k][0]);return row(PT[k].n,LANDB[k][1]+' Jahre Bauzeit · '+PT[k].u+' Einheit(en)',btn('landbuild',k,eur(c),'o',p.money<c||lock))}).join('')));
    return h+sellBtn(pr)}
  h+='<h3 class="sec">Nutzung</h3><div class="amts">'+USES.map(([k,l])=>'<button class="amt" data-a="propuse" data-g="'+k+'" aria-pressed="'+(pr.use===k)+'"'+(k==='self'&&(T.com||p.age<18)?' disabled':'')+'>'+l+'</button>').join('')+'</div><p class="note" style="margin-top:6px">'+
    ({self:'Du wohnst selbst hier, ohne Miete. Komfort hängt von Haus und Ausbau ab.',rent:'Mieter zahlen jedes Jahr. Zuverlässige zahlen etwas weniger, schwierige mehr, dafür fällt die Miete öfter aus und es gibt Schäden.',versteck:'Hier lagert dein Schwarzgeld. Bei einer Razzia wird nur halb so viel beschlagnahmt.',lager:'Lagerraum für deine Geschäfte: +10 % Gewinn in allen Läden.',leer:'Steht leer. Kostet nur Unterhalt.'})[pr.use]+'</p>';
  if(pr.use==='rent'){const free=pr.units-pr.ten.length;
    h+='<h3 class="sec">Mieter · '+pr.ten.length+' von '+pr.units+'</h3>'+pr.ten.map((x,i)=>'<section class="card trow"><span class="cav" style="background:'+(x.k==='zuv'?'#1E9E6A':x.k==='schw'?'#D9483B':'#5B7CE6')+'">'+esc(x.n.split(' ').pop()[0])+'</span><div class="ct"><b>'+esc(x.n)+'</b><small>'+TEN[x.k][0]+' · '+eur(x.rent)+'/Jahr · seit '+x.y+' Jahr(en)</small></div>'+btn('evict',i,'Kündigen','g')+'</section>').join('');
    if(free>0){const r=rng(pr.id*13+p.age);const apps=[0,1,2].map(()=>mkTenant(pr,r));
      h+=card('Freie Einheit · Bewerbungen',apps.map((x,i)=>row(esc(x.n),TEN[x.k][0]+' · '+eur(x.rent)+' im Jahr · Ausfallrisiko '+Math.round(TEN[x.k][2]*100)+' %',btn('tenant',i,'Einziehen lassen','o',lock))).join(''))}}
  // Pflege
  const rc=Math.round(pr.val*(100-pr.cond)/100*.15);
  h+='<h3 class="sec">Pflege</h3>'+card('',row('Reparieren','Zustand '+Math.round(pr.cond)+' % auf 100 %. Verfall drückt Wert und Miete.',btn('repair',null,eur(rc),'o',pr.cond>=99||p.money<rc||lock))+
    (pr.lvl<3?row('Sanieren auf Stufe '+(pr.lvl+1),'Neue Bäder, Böden, Fenster: +20 % Wert, +15 % Miete. Dauert 1 Jahr.',btn('sanieren',null,eur(pr.val*.25*pr.lvl),'o',busy&&pr.jobs.some(j=>j.k==='san')||p.money<pr.val*.25*pr.lvl||lock)):row('Voll saniert','Stufe 3 erreicht','')));
  // Bauaufträge
  const running=pr.jobs.map(j=>row(j.k==='san'?'Sanierung':BLD[j.k][0],'fertig, wenn du '+j.done+' bist (noch '+(j.done-p.age)+' Jahr(e)) · während der Bauzeit −15 % Miete, neue Miete ab dem Jahr danach','<span class="chip">Baustelle</span>')).join('');
  const doneB=Object.keys(pr.bd).map(k=>'<span class="tag g">✓ '+BLD[k][0]+'</span>').join('');
  h+='<h3 class="sec">Bauaufträge</h3>'+(running?card('',running):'')+(doneB?'<div class="tags">'+doneB+'</div>':'');
  h+=T.bld.filter(k=>!pr.bd[k]&&!pr.jobs.some(j=>j.k===k)).map(k=>{const B=BLD[k],c=Math.round(pr.val*B[2]*archF());
    return '<section class="card"><b style="font-size:16px">'+B[0]+'</b><p class="note" style="margin:2px 0 8px">'+B[1]+'</p><div class="tags" style="margin:0 0 10px"><span class="tag">'+archT(B[3])+' Jahr(e)</span><span class="tag g">+'+B[4]+' % Wert</span>'+(B[5]?'<span class="tag g">+'+B[5]+' % Miete</span>':'')+(B[6]?'<span class="tag">+'+B[6]+' Glück</span>':'')+(B[7]&&(pr.t==='mfh'||pr.t==='buero')?'<span class="tag">+'+B[7]+' Einheit(en)</span>':'')+'</div>'+
      (k==='fassade'?'<div class="amts" style="margin-bottom:10px">'+COLORS.map((c,i)=>'<button class="amt colb" data-a="fasscol" data-g="'+i+'" aria-pressed="'+(fassCol===i)+'"><i style="background:'+c[1]+'"></i>'+c[0]+'</button>').join('')+'</div>':'')+
      btn('build',k,'Beauftragen für '+eur(c)+', fertig mit '+(p.age+B[3]),'o',p.money<c||lock)+'</section>'}).join('');
  return h+sellBtn(pr);
}
function act3(id,arg){const pr=propSel!=null&&p.props?p.props.find(x=>x.id===propSel):null;
  switch(id){
  case 'prop':propSel=arg?+arg:null;render();window.scrollTo(0,0);return 1;
  case 'immoeq':immoEq=+arg;render();return 1;
  case 'immosort':immoSort=arg;render();return 1;
  case 'immodist':immoDist=+arg;render();return 1;
  case 'proppay':{if(!pr||!pr.loan||p.prison)return 1;const l=pr.loan,a=arg==='all'?l.amt:Math.min(+arg,l.amt);
    if(a<=0||p.money<a)return 1;p.money-=a;l.amt-=a;pr.equity=(pr.equity||0)+a;
    if(l.amt<=0){pr.loan=null;done('Kredit abgelöst: '+propName(pr)+' gehört jetzt ganz dir.','sell')}
    else{l.pay=mkLoan(l.amt,l.rate,Math.max(1,l.left)).pay;done(eur(a)+' sondergetilgt. Neue Rate: '+eur(l.pay)+' im Jahr, Restschuld '+eur(l.amt)+'.','buy')}return 1}
  case 'buyprop':{const L=listings().find(x=>x.id===arg);if(!L||p.age<18||p.prison)return 1;
    const q=finQuote(L.price,immoEq,rentEstOf(L.t,L.val,L.cond));
    if(p.money<q.eq||(q.amt>0&&!q.ok))return 1;
    p.money-=q.eq;(p.boughtL=p.boughtL||[]).push(L.id);
    const nid=R(1,1e9),T=PT[L.t],np={id:nid,t:L.t,d:L.d,val:L.val,paid:L.price,cond:L.cond,lvl:1,units:T.u,rb:1,ten:[],use:T.land?'leer':'rent',bd:{},jobs:[],col:null,equity:q.eq,hist:[{age:p.age,val:Math.round(L.val*(.7+.3*L.cond/100))}]};
    if(q.amt>0)np.loan=Object.assign(mkLoan(q.amt,q.rate,FIN_YEARS),{miss:0});
    const r=rng(nid);const n=Math.round(L.occ*T.u);for(let i=0;i<n;i++)np.ten.push(mkTenant(np,r));p.props.push(np);propSel=nid;ach('haus');
    done(propName(np)+' gekauft.'+(q.amt?' Eigenkapital '+eur(q.eq)+', Kredit '+eur(q.amt)+' zu '+pc1(q.rate)+', Rate '+eur(q.pay)+' im Jahr über '+FIN_YEARS+' Jahre.':' Bar bezahlt: '+eur(L.price)+'.'),'buy');return 1}
  case 'propuse':{if(!pr)return 1;if(arg==='self'){if(PT[pr.t].com||p.age<18)return 1;p.props.forEach(x=>{if(x.use==='self')x.use='leer'});setEigenHome(pr);p.home='eigen';if(pr.ten.length){log('Deine Mieter in '+propName(pr)+' mussten ausziehen.');pr.ten=[]}}
    else if(pr.use==='self'){p.home=p.age>=18?'wg':'eltern'}
    if(arg!=='rent'&&pr.ten.length&&arg!=='self'){pr.ten=[];log('Alle Mieter in '+propName(pr)+' sind ausgezogen.')}
    pr.use=arg;done(propName(pr)+': '+USES.find(u=>u[0]===arg)[1]+'.');return 1}
  case 'tenant':{if(!pr||pr.ten.length>=pr.units)return 1;const r=rng(pr.id*13+p.age);const apps=[0,1,2].map(()=>mkTenant(pr,r));pr.ten.push(apps[+arg]);done(apps[+arg].n+' zieht ein.');return 1}
  case 'evict':{if(!pr)return 1;const x=pr.ten.splice(+arg,1)[0];if(x)done('Vertrag mit '+x.n+' gekündigt.');return 1}
  case 'repair':{if(!pr)return 1;const c=Math.round(pr.val*(100-pr.cond)/100*.15);if(p.money<c)return 1;p.money-=c;pr.cond=100;done('Repariert: Zustand 100 %.');return 1}
  case 'sanieren':{if(!pr||pr.lvl>=3||pr.jobs.some(j=>j.k==='san'))return 1;const c=Math.round(pr.val*.25*pr.lvl);if(p.money<c)return 1;p.money-=c;pr.jobs.push({k:'san',done:p.age+1});done('Sanierung beauftragt. Fertig, wenn du '+(p.age+1)+' bist.');return 1}
  case 'fasscol':fassCol=+arg;render();return 1;
  case 'build':{if(!pr)return 1;const B=BLD[arg],c=Math.round(pr.val*B[2]*archF());if(pr.bd[arg]||p.money<c)return 1;p.money-=c;pr.jobs.push({k:arg,done:p.age+archT(B[3]),col:arg==='fassade'?fassCol:null});if(B[6])add('gl',B[6]);done(B[0]+' beauftragt. Fertig, wenn du '+(p.age+archT(B[3]))+' bist.'+(perk('Architektur')?' Du hast selbst geplant: 25 % günstiger.':''));return 1}
  case 'landbuild':{if(!pr||!PT[pr.t].land||pr.jobs.length)return 1;const c=px$(LANDB[arg][0]);if(p.money<c)return 1;p.money-=c;pr.jobs.push({k:'land_'+arg,done:p.age+LANDB[arg][1],cost:c});done('Bau eines '+PT[arg].n+' beauftragt.');return 1}
  case 'sellprop':{if(!pr||p.prison)return 1;const v=Math.round(propVal(pr)*.97),debt=pr.loan?pr.loan.amt:0,net=v-debt;
    if(pr.use==='self')p.home=p.age>=18?'wg':'eltern';p.money+=net;p.props=p.props.filter(x=>x!==pr);propSel=null;
    done(propName(pr)+' für '+eur(v)+' verkauft.'+(debt?' Restschuld '+eur(debt)+' abgelöst, '+(net>=0?eur(net)+' bleiben dir.':'du zahlst noch '+eur(-net)+' drauf.'):''),'sell');return 1}
  }return 0;
}

