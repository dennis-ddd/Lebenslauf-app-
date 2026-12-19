/* ================= Szenen: jede Aktivität als kleine Animation mit Minispiel und Begegnung =================
   Ablauf: Aktion antippen → kleine Szene über der App (deine Figur in deiner gekauften Kleidung) → Minispiel (8–12 s)
   → manchmal läuft jemand Bekanntes vorbei und spricht dich an → Aktion wird ausgeführt, das Ergebnis gibt Bonus oder Malus.
   Angebunden über HOOK.on('act'). Abschaltbar unter Einstellungen → Bedienung. Überspringen jederzeit möglich. */
const SZS={pass:0,open:false,timers:[],raf:0,met:0};
const scnOn=()=>O.scn!==false&&!noDom();
const scnT=(f,ms)=>{const t=setTimeout(f,ms);SZS.timers.push(t);return t};
const scnClear=()=>{SZS.timers.forEach(clearTimeout);SZS.timers=[];if(SZS.raf)cancelAnimationFrame(SZS.raf);SZS.raf=0};
const sEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Figur: Kopf/Oberkörper vom Avatar, Körper in den Farben der gekauften Kleidung ---------- */
function figSvg(P,age,pose,x,ground,flip){const C=avBodyCols(age,P),st=age<3?0:age<10?1:age<16?2:age<70?3:4,sc=[.5,.72,.9,1,.96][st],
  head=avatarSvg(age,60,P).replace('<svg','<svg x="0" y="0" overflow="visible"').replace(/<circle cx="60" cy="60" r="58" fill="url\(#[^)]*bg\)"\/>/,'').replace('<circle cx="60" cy="60" r="58" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>','').replace(/(<clipPath id="[^"]*">)<circle cx="60" cy="60" r="58"\/>/,'$1<rect x="-30" y="-40" width="180" height="170"/>'),pants=st<=1?'#3E5C8A':st===4?'#5B5F6B':'#2F3B52',sh='#2B2B2B',sl=C.jacket||C.top;
  const legs=C.dress?'<g class="lg lgL"><rect x="21" y="92" width="7" height="22" rx="3" fill="'+C.skin+'"/><rect x="19" y="112" width="11" height="6" rx="2" fill="'+sh+'"/></g><g class="lg lgR"><rect x="32" y="92" width="7" height="22" rx="3" fill="'+C.skin+'"/><rect x="30" y="112" width="11" height="6" rx="2" fill="'+sh+'"/></g>'
    :'<g class="lg lgL"><rect x="20" y="82" width="9" height="32" rx="3" fill="'+pants+'"/><rect x="18" y="111" width="12" height="7" rx="2.5" fill="'+sh+'"/></g><g class="lg lgR"><rect x="31" y="82" width="9" height="32" rx="3" fill="'+pants+'"/><rect x="30" y="111" width="12" height="7" rx="2.5" fill="'+sh+'"/></g>';
  const torso=C.dress?'<path d="M18 54 L42 54 L48 98 L12 98Z" fill="'+C.top+'"/>':'<rect x="17" y="52" width="26" height="34" rx="7" fill="'+C.top+'"/>'+(C.jacket?'<rect x="16" y="52" width="9" height="34" rx="4" fill="'+C.jacket+'"/><rect x="35" y="52" width="9" height="34" rx="4" fill="'+C.jacket+'"/>':'');
  const arms='<g class="ar arL"><rect x="10" y="55" width="8" height="28" rx="4" fill="'+sl+'"/><circle cx="14" cy="85" r="4" fill="'+C.skin+'"/></g><g class="ar arR"><rect x="42" y="55" width="8" height="28" rx="4" fill="'+sl+'"/><circle cx="46" cy="85" r="4" fill="'+C.skin+'"/></g>';
  const extra=pose==='bike'?'<g class="bike"><circle class="wh" cx="4" cy="108" r="12" fill="none" stroke="#333" stroke-width="3"/><circle class="wh" cx="58" cy="108" r="12" fill="none" stroke="#333" stroke-width="3"/><path d="M4 108 L26 86 L46 86 L58 108 M26 86 L30 108 L4 108" stroke="#E4572E" stroke-width="3" fill="none"/></g>'
    :pose==='car'?'<g><rect x="-20" y="70" width="100" height="34" rx="10" fill="#D64545"/><rect x="0" y="54" width="52" height="26" rx="8" fill="#9FD3F0" opacity=".85"/><circle class="wh" cx="0" cy="106" r="11" fill="#222"/><circle class="wh" cx="60" cy="106" r="11" fill="#222"/></g>'
    :pose==='lift'?'<g class="bar"><rect x="-6" y="40" width="72" height="5" rx="2" fill="#555"/><rect x="-10" y="33" width="8" height="19" rx="2" fill="#333"/><rect x="62" y="33" width="8" height="19" rx="2" fill="#333"/></g>':'';
  const body=pose==='car'?extra+'<g transform="translate(14,14) scale(.62)">'+head+'</g>':(pose==='bike'?extra:'')+legs+torso+arms+head+(pose==='lift'?extra:'');
  const bob=pose==='sleep'?' transform="rotate(-90 30 70)"':'';
  return '<g class="fig pose-'+pose+'" transform="translate('+x+','+(ground-120*sc)+') scale('+(flip?-sc:sc)+','+sc+')'+(flip?' translate(-60,0)':'')+'"><g class="figb"'+bob+'>'+body+'</g>'+(pose==='sleep'?'<text class="zz" x="40" y="20" font-size="18" fill="#fff">z</text>':'')+'</g>'}

/* ---------- Hintergründe (Kacheln à 360 breit, bewegt oder still) ---------- */
const sTree=(x,y,s)=>'<rect x="'+(x-2*s)+'" y="'+(y-14*s)+'" width="'+4*s+'" height="'+14*s+'" fill="#6B4A2E"/><circle cx="'+x+'" cy="'+(y-22*s)+'" r="'+12*s+'" fill="#3E9A52"/><circle cx="'+(x+7*s)+'" cy="'+(y-17*s)+'" r="'+8*s+'" fill="#4CAF63"/>';
const sLamp=(x,y)=>'<rect x="'+x+'" y="'+(y-46)+'" width="3" height="46" fill="#3A3F4B"/><circle cx="'+(x+1.5)+'" cy="'+(y-48)+'" r="5" fill="#FFE9A8"/>';
const sHouse=(x,y,w,h,c,lit)=>{let s='<rect x="'+x+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';for(let i=6;i<w-8;i+=14)for(let j=10;j<h-8;j+=16)s+='<rect x="'+(x+i)+'" y="'+(y-h+j)+'" width="7" height="9" fill="'+(lit&&((i+j)%3)?'#FFD98A':'#9FC3DE')+'"/>';return s};
const sBooth=(x,y,c)=>'<rect x="'+x+'" y="'+(y-34)+'" width="46" height="34" fill="#8B5A3C"/><path d="M'+(x-4)+' '+(y-34)+' L'+(x+23)+' '+(y-52)+' L'+(x+50)+' '+(y-34)+'Z" fill="'+c+'"/><rect x="'+(x+4)+'" y="'+(y-28)+'" width="38" height="12" fill="#FFE2A8"/>';
const sLights=(y)=>{let s='<path d="M0 '+y+' Q90 '+(y+14)+' 180 '+y+' Q270 '+(y+14)+' 360 '+y+'" stroke="#444" fill="none"/>';for(let i=10;i<360;i+=22)s+='<circle class="blink" cx="'+i+'" cy="'+(y+6+5*Math.sin(i/57))+'" r="2.6" fill="'+['#FFD34D','#FF6B8A','#7FD6FF'][i%3]+'"/>';return s};
const sWin=(x,y,w,h,night)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+(night?'#1C2A4A':'#BFE3F7')+'" stroke="#fff" stroke-width="3"/><path d="M'+(x+w/2)+' '+y+' v'+h+' M'+x+' '+(y+h/2)+' h'+w+'" stroke="#fff" stroke-width="2"/>';
const SZSETS={
 park:{sky:['#8FD3F4','#E6F6FF'],gr:'#7CC36B',far:'hills',tile:x=>sTree(40+x,170,1.4)+sLamp(110+x,172)+sTree(190+x,170,1.1)+'<rect x="'+(250+x)+'" y="156" width="40" height="5" fill="#8B5A3C"/><rect x="'+(252+x)+'" y="161" width="4" height="10" fill="#555"/><rect x="'+(284+x)+'" y="161" width="4" height="10" fill="#555"/>'+sTree(330+x,170,1.3),path:'#D9C9A3'},
 strasse:{sky:['#9CC9EE','#EAF4FB'],gr:'#6E737C',far:'city',tile:x=>sHouse(10+x,160,70,80,'#E8A87C')+sHouse(90+x,160,60,100,'#A3C4BC')+sLamp(160+x,172)+sHouse(175+x,160,80,70,'#F2D0A4')+sHouse(265+x,160,85,95,'#C9B6E4'),path:'#B9BDC4'},
 nacht:{sky:['#0E1630','#2A3560'],gr:'#2E3340',far:'city',night:1,tile:x=>sHouse(10+x,160,70,80,'#3B3F55',1)+sHouse(90+x,160,60,100,'#2E3B4E',1)+sLamp(160+x,172)+sHouse(175+x,160,80,70,'#3A3550',1)+sHouse(265+x,160,85,95,'#2F3A4F',1),path:'#454B5A'},
 spielplatz:{sky:['#8FD3F4','#E6F6FF'],gr:'#7CC36B',far:'hills',tile:x=>'<path d="M'+(40+x)+' 170 L'+(60+x)+' 110 L'+(80+x)+' 170 M'+(60+x)+' 110 L'+(110+x)+' 110 M'+(110+x)+' 110 L'+(130+x)+' 170" stroke="#E4572E" stroke-width="4" fill="none"/><path d="M'+(85+x)+' 110 v40" stroke="#555"/><rect x="'+(78+x)+'" y="150" width="14" height="4" fill="#2B59C3"/><path d="M'+(180+x)+' 170 L'+(180+x)+' 118 L'+(196+x)+' 118 L'+(250+x)+' 170" fill="none" stroke="#F2C14E" stroke-width="6"/><rect x="'+(270+x)+'" y="160" width="60" height="10" fill="#F0D9A0"/>'+sTree(340+x,170,1.1),path:'#D9C9A3'},
 markt:{sky:['#1B2350','#4B3B78'],gr:'#5A5560',far:'city',night:1,tile:x=>sLights(70)+sBooth(10+x,168,'#D64545')+sBooth(100+x,168,'#2F8F5B')+sTree(175+x,170,1.2).replace(/#3E9A52|#4CAF63/g,'#1F6B3A')+sBooth(200+x,168,'#F2C14E')+sBooth(290+x,168,'#D64545'),path:'#77707C'},
 eisbahn:{sky:['#1B2350','#4B3B78'],gr:'#BFE6F5',far:'city',night:1,tile:x=>sLights(70)+sBooth(20+x,150,'#D64545')+sBooth(280+x,150,'#2F8F5B'),path:'#E6F7FF'},
 kirmes:{sky:['#F4A6A0','#FFE1C4'],gr:'#8B8F7A',far:'rad',tile:x=>sBooth(20+x,168,'#7768AE')+sBooth(150+x,168,'#E4572E')+sBooth(280+x,168,'#2B59C3'),path:'#C9BFA8'},
 strand:{sky:['#79C7F2','#E8F7FF'],gr:'#F1DDA4',far:'meer',tile:x=>'<path d="M'+(60+x)+' 172 Q'+(64+x)+' 130 '+(58+x)+' 110" stroke="#8B5A3C" stroke-width="5" fill="none"/><path d="M'+(58+x)+' 110 q-22 -4 -30 10 M'+(58+x)+' 110 q22 -6 32 8 M'+(58+x)+' 110 q-6 -20 -22 -22 M'+(58+x)+' 110 q8 -20 24 -18" stroke="#2F8F5B" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M'+(220+x)+' 172 v-40" stroke="#555" stroke-width="2"/><path d="M'+(196+x)+' 134 Q'+(220+x)+' 110 '+(244+x)+' 134Z" fill="#E4572E"/>',path:'#F7E7BC'},
 bad:{sky:['#79C7F2','#E8F7FF'],gr:'#3FB7E8',far:'hills',tile:x=>'<rect x="'+x+'" y="138" width="360" height="6" fill="#FFFFFF" opacity=".7"/>'+'<rect x="'+(60+x)+'" y="128" width="40" height="10" fill="#E4572E" opacity=".8"/>',path:'#7FD3F2',water:1},
 garten:{sky:['#8FD3F4','#E6F6FF'],gr:'#6DB55E',far:'hills',tile:x=>'<rect x="'+x+'" y="140" width="360" height="30" fill="#3E8A4A"/>'+sTree(80+x,140,1.6)+'<circle cx="'+(76+x)+'" cy="104" r="3" fill="#D64545"/><circle cx="'+(90+x)+'" cy="110" r="3" fill="#D64545"/>'+'<g fill="#F2C14E"><circle cx="'+(200+x)+'" cy="166" r="4"/><circle cx="'+(230+x)+'" cy="168" r="4" fill="#E86AA6"/><circle cx="'+(260+x)+'" cy="165" r="4"/></g>',path:'#A9876A'},
 zimmer:{indoor:'#E9DCC7',gr:'#B98F66',tile:(x,n)=>sWin(40,40,70,60,n)+'<rect x="150" y="50" width="70" height="8" fill="#8B5A3C"/><rect x="155" y="34" width="10" height="16" fill="#2B59C3"/><rect x="168" y="38" width="8" height="12" fill="#E4572E"/><rect x="180" y="36" width="12" height="14" fill="#3BB273"/><rect x="250" y="120" width="90" height="34" rx="10" fill="#7768AE"/><rect x="246" y="110" width="18" height="44" rx="8" fill="#6656A0"/><rect x="326" y="110" width="18" height="44" rx="8" fill="#6656A0"/><circle cx="120" cy="140" r="0"/>'},
 kinderzimmer:{indoor:'#F7E3EC',gr:'#D8B48A',tile:(x,n)=>sWin(30,36,64,56,n)+'<g fill="#F2C14E"><path d="M150 40 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z"/><path d="M200 60 l2 5 5 1 -4 3 1 5 -4 -2 -4 2 1 -5 -4 -3 5 -1z"/></g><rect x="240" y="118" width="100" height="30" rx="6" fill="#7FB7E8"/><rect x="236" y="98" width="14" height="50" rx="4" fill="#5A8FC4"/><rect x="120" y="140" width="22" height="20" fill="#E4572E"/><rect x="146" y="146" width="16" height="14" fill="#3BB273"/>'},
 schule:{indoor:'#EDE6D3',gr:'#A8866A',tile:(x,n)=>'<rect x="70" y="30" width="200" height="70" rx="4" fill="#2F5A45" stroke="#8B5A3C" stroke-width="5"/><text x="90" y="62" fill="#fff" font-size="13" font-family="sans-serif">2 + 2 = 4</text><rect x="20" y="130" width="70" height="8" fill="#B98F66"/><rect x="270" y="130" width="70" height="8" fill="#B98F66"/>'+sWin(300,30,50,50,n)},
 gym:{indoor:'#D9DEE5',gr:'#5A6270',tile:()=>'<rect x="30" y="30" width="120" height="90" fill="#BFD4E6" stroke="#9AA" stroke-width="2"/><rect x="230" y="110" width="8" height="50" fill="#444"/><rect x="290" y="110" width="8" height="50" fill="#444"/><rect x="225" y="112" width="80" height="5" fill="#666"/><text x="180" y="60" font-size="16" fill="#E4572E" font-family="sans-serif" font-weight="800">FIT</text>'},
 praxis:{indoor:'#EEF4F7',gr:'#C9D3D9',tile:()=>'<rect x="40" y="40" width="40" height="40" rx="6" fill="#fff"/><path d="M60 46 v28 M46 60 h28" stroke="#E5484D" stroke-width="8"/><rect x="220" y="120" width="120" height="20" rx="6" fill="#9FC9E8"/><rect x="230" y="140" width="6" height="22" fill="#888"/><rect x="326" y="140" width="6" height="22" fill="#888"/>'},
 cafe:{indoor:'#E8CFA9',gr:'#8B5A3C',tile:(x,n)=>sWin(30,36,90,60,n)+'<rect x="230" y="96" width="120" height="60" fill="#6B4A2E"/><rect x="226" y="90" width="128" height="8" fill="#4A3220"/><circle cx="250" cy="82" r="7" fill="#fff"/><circle cx="290" cy="84" r="6" fill="#F2C14E"/><rect x="140" y="132" width="50" height="6" fill="#4A3220"/><rect x="162" y="138" width="6" height="24" fill="#4A3220"/>'},
 kino:{indoor:'#1E1A2B',gr:'#2B2238',night:1,tile:()=>'<rect x="40" y="20" width="280" height="80" fill="#DDE8FF" opacity=".9"/><rect x="40" y="20" width="280" height="80" fill="url(#scnScr)"/>'+[0,1,2].map(r=>[...Array(8)].map((_,i)=>'<rect x="'+(20+i*42)+'" y="'+(120+r*14)+'" width="34" height="16" rx="5" fill="#8E2F3C"/>').join('')).join('')},
 club:{indoor:'#140F24',gr:'#2A2140',night:1,tile:()=>'<circle cx="180" cy="30" r="14" fill="#C9D3E6"/><g class="spot"><path d="M180 30 L80 170 L140 170Z" fill="#D06BFF" opacity=".25"/><path d="M180 30 L240 170 L300 170Z" fill="#4ED6FF" opacity=".25"/></g>'},
 bank:{indoor:'#E7E1D6',gr:'#9C8F80',tile:()=>'<rect x="40" y="30" width="16" height="130" fill="#F4EFE6"/><rect x="300" y="30" width="16" height="130" fill="#F4EFE6"/><circle cx="180" cy="90" r="40" fill="#8E949C" stroke="#5E646B" stroke-width="6"/><circle cx="180" cy="90" r="8" fill="#5E646B"/><rect x="80" y="120" width="70" height="40" fill="#8B5A3C"/>'},
 laden:{indoor:'#F3F0E8',gr:'#BDB6A8',tile:()=>[0,1,2].map(r=>'<rect x="20" y="'+(40+r*40)+'" width="320" height="5" fill="#8B5A3C"/>'+[...Array(14)].map((_,i)=>'<rect x="'+(26+i*22)+'" y="'+(22+r*40)+'" width="14" height="18" rx="2" fill="'+['#E4572E','#2B59C3','#3BB273','#F2C14E','#7768AE'][(i+r)%5]+'"/>').join('')).join('')}};
function scnFar(k,n){if(k==='hills')return '<path d="M0 150 Q60 105 120 140 T240 135 T360 145 V200 H0Z" fill="'+(n?'#2B4A3A':'#A7D9A0')+'"/><path d="M0 160 Q90 125 180 155 T360 150 V200 H0Z" fill="'+(n?'#22402F':'#8CCB86')+'"/>';
  if(k==='city'){let s='';for(let i=0;i<360;i+=24){const h=40+((i*37)%60);s+='<rect x="'+i+'" y="'+(150-h)+'" width="20" height="'+h+'" fill="'+(n?'#1E2744':'#B8C6D8')+'"/>'}return s}
  if(k==='meer')return '<rect x="0" y="118" width="360" height="40" fill="#3AA8DC"/><path d="M0 120 q15 -5 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#fff" fill="none" opacity=".6"/>';
  if(k==='rad')return '<g class="rad"><circle cx="270" cy="80" r="56" fill="none" stroke="#fff" stroke-width="3"/>'+[...Array(8)].map((_,i)=>{const a=i/8*Math.PI*2;return '<path d="M270 80 L'+(270+56*Math.cos(a))+' '+(80+56*Math.sin(a))+'" stroke="#fff"/><rect x="'+(264+56*Math.cos(a))+'" y="'+(76+56*Math.sin(a))+'" width="12" height="9" fill="'+['#E4572E','#2B59C3','#F2C14E'][i%3]+'"/>'}).join('')+'</g>';return ''}
function scnStage(S,move,night){const n=night||S.night;let h='<defs><linearGradient id="scnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(S.indoor||(n?'#0E1630':S.sky[0]))+'"/><stop offset="1" stop-color="'+(S.indoor?S.indoor:(n?'#2A3560':S.sky[1]))+'"/></linearGradient><linearGradient id="scnScr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FD6FF" stop-opacity=".5"/><stop offset="1" stop-color="#D06BFF" stop-opacity=".4"/></linearGradient></defs><rect width="360" height="200" fill="url(#scnSky)"/>';
  if(S.indoor){h+=S.tile(0,n)+'<rect y="160" width="360" height="40" fill="'+S.gr+'"/><rect y="160" width="360" height="3" fill="rgba(0,0,0,.15)"/>';return h}
  if(n)h+=[...Array(14)].map((_,i)=>'<circle cx="'+((i*61)%360)+'" cy="'+(10+(i*23)%60)+'" r="1.2" fill="#fff" opacity=".8"/>').join('');
  else h+='<circle cx="300" cy="34" r="16" fill="#FFE27A"/>';
  h+='<g class="lay'+(move?' pan far':'')+'">'+scnFar(S.far,n)+'<g transform="translate(360,0)">'+scnFar(S.far,n)+'</g></g>';
  h+='<rect y="168" width="360" height="32" fill="'+S.gr+'"/>'+(S.path?'<rect y="170" width="360" height="12" fill="'+S.path+'"/>':'');
  h+='<g class="lay'+(move?' pan mid':'')+'">'+S.tile(0,n)+S.tile(360,n)+'</g>';
  if(move)h+='<g class="lay pan near">'+[...Array(12)].map((_,i)=>'<rect x="'+i*60+'" y="186" width="26" height="3" fill="rgba(255,255,255,.5)"/>').join('')+'</g>';return h}

/* ---------- Szenen pro Aktivität ---------- */
/* set, pose, move, mg (Minispiel), cfg, hint, b (Bonus bei gutem Ergebnis), enc (Begegnung möglich), risk (bei 0 Punkten abgebrochen) */
const SZ={
 jog:{set:'park',pose:'run',move:1,mg:'takt',hint:'Tippe im Takt, um dein Tempo zu halten!',b:{ge:3},enc:1},
 sport:{set:'gym',pose:'lift',mg:'tippen',hint:'Stemm die Hantel: tippe so schnell du kannst!',b:{ge:2,au:1},enc:1},
 seniorsport:{set:'park',pose:'walk',move:1,mg:'takt',hint:'Bleib im Takt der Gruppe!',b:{ge:3},enc:1},
 fahrrad:{set:'strasse',pose:'bike',move:1,mg:'sprung',cfg:{ob:'🕳️'},hint:'Tippe, um über Schlaglöcher zu springen!',b:{ge:2,gl:1},enc:1},
 race:{set:'nacht',pose:'car',move:1,mg:'sprung',cfg:{ob:'🚧'},hint:'Tippe, um den Absperrungen auszuweichen!',b:{gl:2}},
 spielplatz:{set:'spielplatz',pose:'run',mg:'fangen',cfg:{good:['⚽','🏐','🎈'],bad:['💧']},hint:'Fang die Bälle, nicht die Tropfen!',b:{gl:3,ge:1},enc:1},
 kspielen:{comp:'freund',set:'spielplatz',pose:'run',mg:'fangen',cfg:{good:['⚽','🪁','🏀'],bad:['🐝']},hint:'Fang die Spielsachen! Vorsicht, Bienen.',b:{gl:3},enc:1},
 suess:{set:'strasse',pose:'stand',mg:'fangen',cfg:{good:['🍬','🍭','🍫'],bad:['🥦']},hint:'Schnapp dir die Süßigkeiten!',b:{gl:2},enc:1},
 abhaengen:{set:'strasse',pose:'walk',move:1,mg:'takt',hint:'Skateboard-Tricks: tippe im richtigen Moment!',b:{gl:3},enc:2},
 kino:{set:'kino',pose:'sit',mg:'fangen',cfg:{good:['🍿'],bad:['🥤']},hint:'Fang das Popcorn, ohne die Cola umzukippen!',b:{gl:2},enc:1},
 party:{set:'club',pose:'dance',mg:'takt',hint:'Tanz im Takt der Musik!',b:{gl:3},enc:2},
 geburtstag:{comp:'freund',set:'kinderzimmer',pose:'dance',mg:'suchen',cfg:{pool:['🎁','🎈','🍰','🎉','🧁','🍭','🎀','🪅','🍬','🎂','🥤','🎊'],n:3},hint:'Topfschlagen: Finde die Geschenke!',b:{gl:3},enc:2},
 date:{comp:'date',set:'cafe',pose:'sit',mg:'halten',hint:'Halte den Blickkontakt und lass im richtigen Moment los!',b:{gl:2}},
 lesen:{set:'zimmer',pose:'sit',mg:'suchen',cfg:{pool:['📖','✏️','🔍','📚','🧩','🕯️','☕','🗺️','🔑','🎩','🐉','⭐'],n:3},hint:'Finde die Gegenstände aus der Geschichte!',b:{in:2}},
 lernen:{set:'zimmer',pose:'sit',mg:'merken',hint:'Merk dir die Reihenfolge!',b:{in:3}},
 gedtrain:{set:'zimmer',pose:'sit',mg:'merken',hint:'Gedächtnistraining: Reihenfolge nachtippen!',b:{in:3}},
 medi:{set:'park',pose:'sit',mg:'halten',hint:'Halten zum Einatmen, im grünen Bereich loslassen.',b:{gl:3}},
 memoiren:{set:'zimmer',pose:'sit',mg:'suchen',cfg:{pool:['📷','💌','🎓','💍','👶','🏠','🚗','✈️','🎂','🐶','🎸','⚽'],n:3},hint:'Welche Erinnerungen kommen ins Buch?',b:{in:1,gl:2}},
 pet:{comp:'pet',set:'park',pose:'walk',move:1,mg:'fangen',cfg:{good:['🦴','🥩'],bad:['🍫']},hint:'Fang die Leckerli, Schokolade ist giftig!',b:{gl:3},enc:1},
 kidstime:{comp:'kid',set:'park',pose:'walk',mg:'fangen',cfg:{good:['🫧'],bad:['💧']},hint:'Fang die Seifenblasen!',b:{gl:3},enc:1},
 enkel:{comp:'kid',set:'spielplatz',pose:'walk',mg:'fangen',cfg:{good:['🫧','🎈'],bad:['💧']},hint:'Seifenblasen für die Enkel!',b:{gl:3},enc:1},
 garten:{set:'garten',pose:'stand',mg:'fangen',cfg:{good:['🍎','🍐'],bad:['🐛']},hint:'Ernte das Obst, nicht die Raupen!',b:{gl:2,ge:1},enc:1},
 arzt:{set:'klinikraum',pose:'sit',mg:'halten',hint:'Tief einatmen … und im grünen Bereich ausatmen.',b:{ge:2}},
 op:{set:'klinikraum',pose:'sleep',mg:'halten',hint:'Ruhige Hand: im grünen Bereich loslassen!',b:{au:2}},
 urlaub:{set:'strand',pose:'walk',move:1,mg:'fangen',cfg:{good:['🐚','⭐'],bad:['🦀']},hint:'Sammle Muscheln, weich den Krebsen aus!',b:{gl:3},enc:1},
 lotto:{set:'strasse',pose:'stand',mg:'rubbeln',hint:'Rubbel drei Felder frei!',b:{}},
 zocken:{set:'zimmer',pose:'sit',mg:'sprung',cfg:{ob:'👾'},hint:'Im Spiel: tippe, um über die Monster zu springen!',b:{gl:2}},
 malen:{set:'kinderzimmer',pose:'sit',mg:'merken',hint:'Mal die Farben in der richtigen Reihenfolge!',b:{gl:2,in:1}},
 bilderbuch:{comp:'eltern',set:'kinderzimmer',pose:'sit',mg:'suchen',cfg:{pool:['🐶','🐱','🐰','🦆','🐮','🐷','🐸','🦁','🐘','🐟','🐦','🐻'],n:3},hint:'Wo sind die Tiere?',b:{in:2,gl:1}},
 vorlesen:{comp:'eltern',set:'kinderzimmer',pose:'sit',mg:'suchen',cfg:{pool:['🐉','👑','🏰','⭐','🌙','🧙','🦄','🍄','🗝️','🐸','🌈','🎈'],n:3},hint:'Zeig auf die Dinge aus der Geschichte!',b:{in:2,gl:1}},
 kuscheln:{comp:'eltern',set:'kinderzimmer',pose:'sit',mg:'tippen',hint:'Kitzeln! Tippe ganz schnell.',b:{gl:3}},
 schlaf:{set:'kinderzimmer',pose:'sleep',night:1,mg:'takt',hint:'Schäfchen zählen: tippe, wenn der Strich im Grünen ist.',b:{ge:2}},
 clown:{set:'klassenzimmer',pose:'dance',mg:'takt',hint:'Das Timing macht die Pointe: tippe genau richtig!',b:{gl:2},enc:2},
 schwaenzen:{set:'klassenzimmer',pose:'sneak',mg:'schleichen',hint:'Halten zum Schleichen, nur wenn die Lehrkraft wegschaut!',b:{gl:2},risk:1},
 klau:{set:'laden',pose:'sneak',mg:'schleichen',hint:'Halten zum Schleichen, nur wenn niemand hinsieht!',b:{},risk:1},
 tasche:{set:'strasse',pose:'sneak',move:1,mg:'schleichen',hint:'Näher ran, nur wenn die Person wegschaut!',b:{},risk:1},
 einbruch:{set:'nacht',pose:'sneak',mg:'schleichen',hint:'Halten zum Schleichen, nur wenn die Kamera wegschaut!',b:{},risk:1},
 bankraub:{set:'bank',pose:'sneak',mg:'schleichen',hint:'Zum Tresor schleichen, wenn die Wache wegschaut!',b:{},risk:1},
 hack:{set:'zimmer',pose:'sit',night:1,mg:'merken',hint:'Code knacken: tippe die Folge nach!',b:{},risk:1},
 /* Saison-Events (Aktion 'event') */
 'ev:mandeln':{set:'markt',pose:'stand',mg:'fangen',cfg:{good:['🥜'],bad:['❄️']},hint:'Fang die gebrannten Mandeln!',b:{gl:3},enc:3},
 'ev:gluehwein':{set:'markt',pose:'stand',mg:'halten',hint:'Pusten! Im grünen Bereich loslassen, sonst verbrennst du dich.',b:{gl:2},enc:3},
 'ev:eis':{set:'eisbahn',pose:'skate',move:1,mg:'takt',hint:'Gleiten im Takt der Musik!',b:{gl:2,ge:1},enc:3},
 'ev:geschenke':{set:'markt',pose:'walk',mg:'suchen',cfg:{pool:['🧣','🧤','🎁','🕯️','🧸','📚','☕','🎄','⛸️','🍪','🎅','🔔'],n:3},hint:'Finde die Geschenke von deiner Liste!',b:{gl:2},enc:3},
 'ev:kostuem':{set:'club',pose:'dance',mg:'takt',hint:'Kostümtanz: im Takt bleiben!',b:{gl:3},enc:2},
 'ev:umzug':{set:'strasse',pose:'stand',mg:'fangen',cfg:{good:['🍬','🌼'],bad:['🥚']},hint:'Kamelle! Fang die Bonbons.',b:{gl:3},enc:2},
 'ev:riesenrad':{set:'kirmes',pose:'stand',mg:'deko',hint:'Genieß die Aussicht.',b:{gl:2},enc:2},
 'ev:flohmarkt':{set:'markt',night:0,pose:'walk',mg:'suchen',cfg:{pool:['📻','🧸','📚','🕰️','🎸','🖼️','👢','🧩','💿','🪆','🧺','🎩'],n:3},hint:'Finde die Schnäppchen!',b:{gl:2},enc:2},
 'ev:freibad':{set:'bad',pose:'swim',move:1,mg:'takt',hint:'Kraulen im Takt!',b:{ge:2,gl:1},enc:2},
 'ev:grill':{set:'garten',pose:'stand',mg:'halten',hint:'Wenden, bevor die Wurst verbrennt!',b:{gl:2},enc:2}};
const SZNAME={jog:'Joggen',sport:'Training',seniorsport:'Seniorensport',fahrrad:'Fahrrad fahren',race:'Straßenrennen',spielplatz:'Spielplatz',kspielen:'Mit Freunden spielen',suess:'Süßigkeiten',abhaengen:'Abhängen',kino:'Kino',party:'Feiern',geburtstag:'Geburtstagsfeier',date:'Date',lesen:'Lesen',lernen:'Lernen',gedtrain:'Gedächtnistraining',medi:'Meditieren',memoiren:'Memoiren',pet:'Gassi',kidstime:'Mit den Kindern',enkel:'Mit den Enkeln',garten:'Im Garten',arzt:'Beim Arzt',op:'Schönheits-OP',urlaub:'Urlaub',lotto:'Lotto',zocken:'Zocken',malen:'Malen',bilderbuch:'Bilderbuch',vorlesen:'Vorlesen',kuscheln:'Kuscheln',schlaf:'Mittagsschlaf',clown:'Klassenclown',schwaenzen:'Schwänzen',klau:'Ladendiebstahl',tasche:'Taschendiebstahl',einbruch:'Einbruch',bankraub:'Banküberfall',hack:'Hacken','ev:mandeln':'Gebrannte Mandeln','ev:gluehwein':'Glühwein','ev:eis':'Eislaufen','ev:geschenke':'Geschenke kaufen','ev:kostuem':'Kostümparty','ev:umzug':'Karnevalsumzug','ev:riesenrad':'Riesenrad','ev:flohmarkt':'Flohmarkt','ev:freibad':'Freibad','ev:grill':'Grillparty'};

/* ---------- Minispiele (DOM über der Bühne). Jedes ruft end(0..3) genau einmal auf. ---------- */
const SZMG={
 takt:(G2,end)=>{let hits=0,n=0,t0=performance.now(),zone=.5,zw=.2,sp=1.6;G2.host.innerHTML='<div class="mg-bar"><i class="zone"></i><b class="cur"></b></div><div class="mg-tap">Tippen!</div>';
  const bar=G2.host.querySelector('.mg-bar'),z=bar.querySelector('.zone'),c=bar.querySelector('.cur');const setZ=()=>{zone=.25+Math.random()*.5;z.style.left=(zone-zw/2)*100+'%';z.style.width=zw*100+'%'};setZ();
  const loop=now=>{const pos=(Math.sin((now-t0)/1000*sp*Math.PI)+1)/2;c.style.left=pos*100+'%';c.dataset.p=pos;SZS.raf=requestAnimationFrame(loop)};SZS.raf=requestAnimationFrame(loop);
  G2.tap=()=>{const pos=+c.dataset.p||0,ok=Math.abs(pos-zone)<zw/2;n++;if(ok){hits++;G2.fx('gut')}else G2.fx('daneben');bar.classList.remove('hit','miss');void bar.offsetWidth;bar.classList.add(ok?'hit':'miss');sp+=.25;zw=Math.max(.12,zw-.015);setZ();
    if(n>=5){cancelAnimationFrame(SZS.raf);end(hits>=5?3:hits>=4?2:hits>=2?1:0)}}},
 tippen:(G2,end)=>{let n=0;const kid=p.age<10,tg=kid?[8,14,20]:[10,18,26];G2.host.innerHTML='<div class="mg-big"><b>0</b><small>6 Sekunden</small></div>';const b=G2.host.querySelector('b');
  G2.tap=()=>{n++;b.textContent=n;G2.fig.classList.remove('rep');void G2.fig.getBBox;G2.fig.classList.add('rep')};scnT(()=>end(n>=tg[2]?3:n>=tg[1]?2:n>=tg[0]?1:0),6000)},
 fangen:(G2,end,cfg)=>{const H=G2.host;H.innerHTML='<div class="mg-bask">🧺</div>';const bk=H.querySelector('.mg-bask');let bx=.5,good=0,bad=0,spawned=0,live=[];
  const mv=e=>{const r=H.getBoundingClientRect(),x=((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width;bx=Math.max(.06,Math.min(.94,x));bk.style.left=bx*100+'%'};H.addEventListener('pointerdown',mv);H.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv(e)});
  const spawn=()=>{if(spawned>=11)return;spawned++;const isBad=Math.random()<.25,el=document.createElement('span');el.className='mg-fall';el.textContent=pick(isBad?cfg.bad:cfg.good);const x=.08+Math.random()*.84;el.style.left=x*100+'%';H.appendChild(el);live.push({el,x,y:-.1,bad:isBad,v:.45+Math.random()*.25});scnT(spawn,700+Math.random()*250)};spawn();
  let last=performance.now();const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;live.forEach(o=>{o.y+=o.v*dt;o.el.style.top=o.y*100+'%';if(!o.done&&o.y>.78&&o.y<.92&&Math.abs(o.x-bx)<.11){o.done=1;o.el.classList.add('got');if(o.bad){bad++;G2.fx('autsch')}else{good++;G2.fx('+1')}}if(o.y>1.05&&!o.gone){o.gone=1;o.el.remove()}});
    live=live.filter(o=>!o.gone);if(spawned>=11&&!live.length){end(Math.max(0,(good>=7?3:good>=5?2:good>=3?1:0)-bad));return}SZS.raf=requestAnimationFrame(loop)};SZS.raf=requestAnimationFrame(loop);G2.tap=null},
 sprung:(G2,end,cfg)=>{const H=G2.host;let hits=0,cnt=0,jump=0,obs=[];H.innerHTML='';G2.tap=()=>{if(jump)return;jump=1;G2.fig.classList.add('jump');scnT(()=>{jump=0;G2.fig.classList.remove('jump')},650)};
  const spawn=()=>{if(cnt>=6)return;cnt++;const el=document.createElement('span');el.className='mg-ob';el.textContent=cfg.ob||'🪨';H.appendChild(el);obs.push({el,x:1.05});scnT(spawn,1150+Math.random()*600)};scnT(spawn,400);
  let last=performance.now();const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;obs.forEach(o=>{o.x-=.62*dt;o.el.style.left=o.x*100+'%';if(!o.chk&&o.x<.3&&o.x>.2){if(!jump){o.chk=1;hits++;o.el.classList.add('hit');G2.fx('autsch')}else if(o.x<.22){o.chk=1;G2.fx('gut')}}if(o.x<-.1&&!o.gone){o.gone=1;o.el.remove()}});
    obs=obs.filter(o=>!o.gone);if(cnt>=6&&!obs.length){const ok=6-hits;end(ok>=6?3:ok>=5?2:ok>=3?1:0);return}SZS.raf=requestAnimationFrame(loop)};SZS.raf=requestAnimationFrame(loop)},
 schleichen:(G2,end)=>{const H=G2.host;H.innerHTML='<div class="mg-eye">👁️</div><div class="mg-prog"><i></i></div><button class="mg-hold" type="button">Halten zum Schleichen</button>';const eye=H.querySelector('.mg-eye'),pr=H.querySelector('.mg-prog i'),hb=H.querySelector('.mg-hold');
  let open=true,warn=false,hold=false,prog=0,strikes=0,t0=performance.now(),last=t0,caughtThis=false;const tog=()=>{if(open){open=false;eye.textContent='😌';caughtThis=false;scnT(()=>{warn=true;eye.textContent='👀';scnT(()=>{warn=false;open=true;eye.textContent='👁️';scnT(tog,700+Math.random()*900)},420)},900+Math.random()*900)}};scnT(tog,900);
  const dn=e=>{e.preventDefault();hold=true;G2.fig.classList.add('move')},up=()=>{hold=false;G2.fig.classList.remove('move')};hb.addEventListener('pointerdown',dn);['pointerup','pointerleave','pointercancel'].forEach(k=>hb.addEventListener(k,up));
  const loop=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(hold){prog+=dt*.17;if(open&&!caughtThis){caughtThis=true;strikes++;G2.fx('erwischt?!');eye.classList.add('alarm');scnT(()=>eye.classList.remove('alarm'),400)}}pr.style.width=Math.min(100,prog*100)+'%';
    if(strikes>=3){end(0);return}if(prog>=1){end(strikes===0?3:strikes===1?2:1);return}if(now-t0>13000){end(prog>.6?1:0);return}SZS.raf=requestAnimationFrame(loop)};SZS.raf=requestAnimationFrame(loop);G2.tap=null},
 suchen:(G2,end,cfg)=>{const pool=cfg.pool.slice().sort(()=>Math.random()-.5),tg=pool.slice(0,cfg.n||3);let found=0,wrong=0;
  G2.host.innerHTML='<div class="mg-want">Finde: '+tg.join(' ')+'</div><div class="mg-grid">'+pool.slice().sort(()=>Math.random()-.5).map(e=>'<button type="button" data-e="'+e+'">'+e+'</button>').join('')+'</div>';
  G2.host.querySelectorAll('.mg-grid button').forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;if(tg.includes(b.dataset.e)){b.disabled=true;b.classList.add('ok');found++;G2.fx('gefunden!');if(found>=tg.length){end(wrong<=1?3:2)}}else{wrong++;b.classList.add('no');scnT(()=>b.classList.remove('no'),300)}}));
  scnT(()=>end(Math.max(0,found-(wrong>2?1:0))),9000);G2.tap=null},
 merken:(G2,end)=>{const cols=['#E4572E','#2B59C3','#3BB273','#F2C14E'];G2.host.innerHTML='<div class="mg-mem">'+cols.map((c,i)=>'<button type="button" data-i="'+i+'" style="background:'+c+'"></button>').join('')+'</div><div class="mg-msg">Schau genau hin …</div>';
  const B=[...G2.host.querySelectorAll('.mg-mem button')],msg=G2.host.querySelector('.mg-msg');let round=0,seq=[],inp=[],ready=false;
  const show=()=>{ready=false;msg.textContent='Schau genau hin …';seq=[...Array(3+round)].map(()=>Math.floor(Math.random()*4));inp=[];seq.forEach((k,i)=>{scnT(()=>{B[k].classList.add('on');scnT(()=>B[k].classList.remove('on'),320)},500+i*520)});scnT(()=>{ready=true;msg.textContent='Jetzt du!'},560+seq.length*520)};
  B.forEach(b=>b.addEventListener('click',()=>{if(!ready)return;const i=+b.dataset.i;b.classList.add('on');scnT(()=>b.classList.remove('on'),150);inp.push(i);if(seq[inp.length-1]!==i){G2.fx('falsch');end(round);return}if(inp.length===seq.length){round++;G2.fx('richtig!');if(round>=3){end(3);return}scnT(show,500)}}));show();G2.tap=null},
 halten:(G2,end)=>{G2.host.innerHTML='<div class="mg-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="12"/><circle class="tgt" cx="50" cy="50" r="40" fill="none" stroke="#3BB273" stroke-width="12" stroke-dasharray="45 251" transform="rotate('+(-90+.68*360)+' 50 50)"/><circle class="val" cx="50" cy="50" r="40" fill="none" stroke="#F2C14E" stroke-width="7" stroke-dasharray="0 251" transform="rotate(-90 50 50)"/></svg><b>Halten</b></div><div class="mg-msg">Versuch 1 von 3</div>';
  const ring=G2.host.querySelector('.mg-ring'),val=ring.querySelector('.val'),msg=G2.host.querySelector('.mg-msg');let v=0,hold=false,tries=0,hits=0,last=0;
  const dn=e=>{e.preventDefault();if(tries>=3)return;hold=true;v=0;last=performance.now();const lp=now=>{if(!hold)return;v+=(now-last)/1700;last=now;if(v>1.05)v=0;val.setAttribute('stroke-dasharray',(v*251)+' 251');SZS.raf=requestAnimationFrame(lp)};SZS.raf=requestAnimationFrame(lp)};
  const up=()=>{if(!hold)return;hold=false;tries++;const ok=v>=.68&&v<=.86;if(ok){hits++;G2.fx('perfekt!')}else G2.fx(v<.68?'zu früh':'zu spät');msg.textContent=tries<3?'Versuch '+(tries+1)+' von 3':'';if(tries>=3)scnT(()=>end(hits),400)};
  ring.addEventListener('pointerdown',dn);['pointerup','pointerleave','pointercancel'].forEach(k=>ring.addEventListener(k,up));G2.tap=null},
 rubbeln:(G2,end)=>{const sym=['🍀','⭐','💰','🍋'],res=[...Array(9)].map(()=>pick(sym));let got=[];G2.host.innerHTML='<div class="mg-grid g3">'+res.map((e,i)=>'<button type="button" data-i="'+i+'">?</button>').join('')+'</div>';
  G2.host.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(b.disabled||got.length>=3)return;b.disabled=true;b.textContent=res[+b.dataset.i];b.classList.add('ok');got.push(res[+b.dataset.i]);if(got.length===3){const same=got[0]===got[1]&&got[1]===got[2],pair=new Set(got).size===2;scnT(()=>end(same?3:pair?1:0),500)}}));G2.tap=null},
 deko:(G2,end)=>{G2.host.innerHTML='';scnT(()=>end(2),3200);G2.tap=null}};

/* ---------- Begegnungen ---------- */
function scnPeople(key){const L=[],kid=p.age<14,D=SZ[key]||{};
  (typeof fkList==='function'?fkList():p.fk||[]).forEach(f=>{if(!f||!f.n||f.dead)return;const old=f.since!=null&&f.since<12;L.push({id:'fk:'+f.id,n:f.n,g:f.g,kind:'fk',ref:f,chat:'fk_'+f.id,w:(D.enc===3&&old?4:1)+(f.cl||50)/60,line:old?'„'+p.first+'?! Wir waren doch zusammen '+(f.from||'in der Schule')+'!“':'„Hey '+p.first+'! Was machst du denn hier?“'})});
  (p.sibs||[]).forEach((s,i)=>{if(s.n)L.push({id:'sib:'+i,n:s.n,g:s.g,kind:'sib',ref:s,chat:'sib'+i,w:.8,line:'„Na, '+(p.g==='w'?'Schwesterherz':'Brüderchen')+'! Zufall, oder?“'})});
  if(p.partner&&p.partner.name&&!kid)L.push({id:'partner',n:p.partner.name,g:p.partner.g,kind:'partner',ref:p.partner,chat:'partner',w:.7,line:'„Da bist du ja! Ich hab dich schon gesucht.“'});
  (p.kids||[]).forEach((k,i)=>{if(k.alive!==false&&k.n&&p.age-k.b>=4)L.push({id:'kid:'+i,n:k.n,g:k.g,kind:'kid',ref:k,chat:null,w:.6,age:p.age-k.b,line:'„'+(p.g==='w'?'Mama':'Papa')+'! Schau mal, wer hier ist: ich!“'})});
  const M=p.scnMet||{};return L.filter(x=>M[x.id]!==p.age)}
function scnPickEnc(key){const D=SZ[key];if(!D||!D.enc||p.age<4)return null;const chance=D.enc===3?.55:D.enc===2?.45:.3;if(Math.random()>chance)return null;
  const L=scnPeople(key);if(!L.length||Math.random()<.18){const g=pick(['w','m']);return {id:'neu',n:pick(g==='w'?FN:MN),g,kind:'neu',line:'„Entschuldigung, bist du nicht … ach, egal. Ich bin '+'%N'+'. Kommst du öfter her?“'}}
  const tot=L.reduce((s,x)=>s+x.w,0);let r=Math.random()*tot;for(const x of L){r-=x.w;if(r<=0)return x}return L[0]}
function npcP(e){const h=hsh(e.n+e.id);return {g:e.g||'w',skin:h%5,hair:(h>>3)%6,st:{gl:75,ge:80},look:{}}}
function scnEncApply(e,choice,key){const nm=SZNAME[key]||'unterwegs',R0=[];p.scnMet=p.scnMet||{};p.scnMet[e.id]=p.age;
  const rel=(d)=>{if(e.kind==='fk'){e.ref.cl=clamp((e.ref.cl||50)+d,0,100)}else if(e.kind==='partner'||e.kind==='kid'||e.kind==='sib'){e.ref.rel=clamp((e.ref.rel||60)+d,0,100)}};
  if(choice==='talk'){rel(8);add('gl',2);R0.push('Ihr redet eine halbe Ewigkeit.');if(e.kind==='fk'){try{fkMem(e.ref,'Zufällig getroffen: '+nm)}catch(x){errLog(x)}}
    if(e.kind==='neu'){if(Math.random()<.55){try{const f=fkMake('getroffen: '+nm);f.n=e.n;f.g=e.g;f.cl=52;fkAdd(f);R0.push(e.n+' ist jetzt in deinem Freundeskreis.')}catch(x){errLog(x)}}else R0.push('Nett, aber ihr seht euch wohl nicht wieder.')}
    if(e.chat&&p.chats&&p.chats[e.chat])scnT(()=>{try{msg(e.chat,pick(['Schön, dich vorhin getroffen zu haben! Wiederholen wir das?','Hat mich so gefreut, dich zu sehen 😊','Sowas! Ausgerechnet da treffen wir uns. Nächste Woche wieder?']))}catch(x){errLog(x)}},50);
    log('Begegnung ('+nm+'): '+e.n+'.')}
  else if(choice==='wave'){rel(2);R0.push('Ein kurzes Winken. Mehr Zeit war nicht.')}
  else{rel(-6);R0.push('Du schaust weg.');if(e.chat&&p.chats&&p.chats[e.chat]&&Math.random()<.5)scnT(()=>{try{msg(e.chat,'Hast du mich vorhin nicht gesehen? 🤨')}catch(x){errLog(x)}},50)}
  return R0.join(' ')}

function scnComp(D,move){if(!D.comp)return '';const fx=move?20:258,fl=!move;
  if(D.comp==='pet'){const pt=((p.pets||[])[0]||{}).t||'hund';return '<text class="petw" x="'+(move?150:230)+'" y="174" font-size="30" transform="scale(-1,1)" transform-origin="'+(move?165:245)+' 160">'+({katze:'🐈',hamster:'🐹',hase:'🐇',vogel:'🐦',fisch:'🐟',pferd:'🐎'}[pt]||'🐕')+'</text>'}
  if(D.comp==='date'){const pn=p.partner&&p.partner.name,g=pn?(FN.includes(pn)?'w':'m'):(p.g==='w'?'m':'w');return figSvg(npcP({n:pn||'Date',id:'date',g}),p.age,'sit',fx,176,fl)}
  if(D.comp==='kid'){const K=(p.kids||[]).filter(k=>k.alive!==false&&k.n),k=K.length?K[0]:{n:'Kind',g:'w'},a=p.age>=60?6:Math.max(2,Math.min(12,p.age-(k.b||p.age-6)));return figSvg(npcP({n:k.n,id:'kid',g:k.g||'w'}),a,'walk',fx,176,fl)}
  if(D.comp==='eltern'){const g=p.age<4?'w':'m';return figSvg(npcP({n:'Eltern',id:'el'+p.first,g}),34,'sit',fx,176,fl)}
  if(D.comp==='freund'){const L=typeof fkList==='function'?fkList():[],f=L[0]||{n:'Freund',g:'m'};return figSvg(npcP({n:f.n,id:'fr',g:f.g}),p.age,'dance',fx,176,fl)}return ''}
/* ---------- Ablauf ---------- */
const SZSCORE=['Das ging daneben.','Geht so.','Gut gemacht!','Perfekt!'];
function scnBonus(D,sc){const out={};const b=D.b||{};Object.keys(b).forEach(k=>{const v=sc>=3?b[k]:sc===2?Math.ceil(b[k]/2):0;if(v){add(k,v);out[k]=v}});if(sc===0&&!D.risk){add('gl',-1);out.gl=(out.gl||0)-1}return out}
function scnPlay(key,run){if(SZS.open)return false;const D=SZ[key];if(!D)return false;SZS.open=true;scnClear();
  const setKey=key==='lernen'?(p.school?'klassenzimmer':typeof studyScene==='function'&&studyScene()?studyScene():'zimmer'):D.set,S=SZSETS[setKey]||SZSETS.park,hr=typeof cityHour==='function'?cityHour():null,night=D.night!=null?D.night:(hr!=null&&(hr>=20||hr<6)),pose=p.age<3&&D.pose!=='sleep'?'sit':D.pose,move=!!D.move&&pose!=='sit';
  const el=document.createElement('div');el.id='scn';el.className='scn';const title=SZNAME[key]||'Aktivität';
  const figX=pose==='car'?70:pose==='sleep'?262:move?78:150;
  el.innerHTML='<div class="scn-card'+(move?' moving':'')+'"><div class="scn-top"><b>'+sEsc(title)+'</b><button type="button" class="scn-skip">Überspringen</button></div><div class="scn-stage"><svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice">'+scnStage(S,move,night)+scnComp(D,move)+'<g class="scn-me">'+figSvg(p,p.age,pose,figX,pose==='swim'?186:pose==='sleep'?128:176)+'</g><g class="scn-npc"></g></svg><div class="scn-game"></div><div class="scn-fx"></div></div><div class="scn-hint">'+sEsc(D.hint)+'</div></div>';
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
  const host=el.querySelector('.scn-game'),fxh=el.querySelector('.scn-fx'),fig=el.querySelector('.scn-me .fig'),hint=el.querySelector('.scn-hint');
  const G2={host,fig,tap:null,fx:t=>{const s=document.createElement('span');s.textContent=t;fxh.appendChild(s);setTimeout(()=>s.remove(),700)}};
  let ended=false;const close=()=>{scnClear();el.classList.remove('on');setTimeout(()=>el.remove(),250);SZS.open=false};
  const finish=(sc,skipped)=>{if(ended)return;ended=true;scnClear();host.innerHTML='';
    if(D.risk&&sc===0&&!skipped){hint.innerHTML='<b>Abgebrochen.</b> Zu riskant, du lässt es lieber.';fig.classList.add('sad');result(null,sc,'');return}
    const enc=skipped?null:scnPickEnc(key);if(enc){enc.n=enc.n||'Jemand';enc.line=enc.line.replace('%N',enc.n);encounter(enc,sc)}else result(run,sc,'')};
  const encounter=(e,sc)=>{const npcAge=e.age||(e.kind==='kid'?Math.max(4,p.age-25):p.age);el.querySelector('.scn-npc').innerHTML='<g class="npc-in">'+figSvg(npcP(e),npcAge,'walk',250,176,true)+'</g>';
    hint.innerHTML='<div class="scn-bub"><b>'+sEsc(e.n)+'</b> '+sEsc(e.line)+'</div><div class="scn-opts"><button type="button" data-c="talk">Stehen bleiben und quatschen</button><button type="button" data-c="wave">Kurz winken</button><button type="button" data-c="ignore">So tun, als hättest du nichts gesehen</button></div>';
    el.querySelector('.scn-card').classList.remove('moving');hint.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{const txt=scnEncApply(e,b.dataset.c,key);result(run,sc,txt)}))};
  const result=(fn,sc,extra)=>{const a0=p.act,m0=p.money;let ran=false;if(fn){fn();ran=true}const ok=!fn||(key.startsWith('ev:')?once('ev_'+key.slice(3)):(p.act!==a0||p.money!==m0||unl()));const B=ran&&ok?scnBonus(D,sc):{};
    const chips=Object.keys(B).map(k=>'<i class="'+(B[k]>0?'up':'dn')+'">'+(STAT[k]||k)+' '+(B[k]>0?'+':'')+B[k]+'</i>').join('');
    hint.innerHTML='<div class="scn-res"><span class="stars">'+'★'.repeat(sc)+'<s>'+'★'.repeat(3-sc)+'</s></span><b>'+SZSCORE[sc]+'</b>'+(extra?'<p>'+sEsc(extra)+'</p>':'')+(chips?'<div class="chips">'+chips+'</div>':'')+'</div><button type="button" class="scn-go">Weiter</button>';
    el.querySelector('.scn-skip').style.visibility='hidden';hint.querySelector('.scn-go').addEventListener('click',()=>{close();save();render()});if(ran)save()};
  el.querySelector('.scn-skip').addEventListener('click',()=>finish(2,true));
  el.querySelector('.scn-stage').addEventListener('pointerdown',e=>{if(G2.tap&&!e.target.closest('button'))G2.tap()});
  scnT(()=>{try{(SZMG[D.mg]||SZMG.deko)(G2,sc=>finish(clamp(sc|0,0,3)),D.cfg||{})}catch(x){errLog(x,'scn:'+key);finish(2,true)}},700);return true}

/* ---------- Anbindung an die Aktionen ---------- */
HOOK.on('act',(id,arg)=>{if(SZS.pass||!scnOn()||!p||!p.alive||p.prison)return;let key=null;
  if(ACTS[id]&&SZ[id]){if(!can(id)||(p.act<=0&&!unl()))return;key=id}
  else if(id==='event'&&SZ['ev:'+arg]){const S=season(),e=S.a.find(x=>x[0]===arg);if(!e||once('ev_'+arg)||p.money<px$(e[2]))return;key='ev:'+arg}
  if(!key)return;const ok=scnPlay(key,()=>{SZS.pass=1;try{act(id,arg)}finally{SZS.pass=0}});return ok?1:undefined},20,'szenen');
/* Schalter steht unter Einstellungen → Bedienung → Rückmeldung (Karte im fx-Modul) */
HOOK.on('act',(id,arg)=>{if(id==='fxopt'&&arg==='scn'){O.scn=O.scn===false;saveO();render();return 1}},45,'szenen-opt');
