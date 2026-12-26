/* ---------- Social Media (Klick) ---------- */
const LV=[[0,'Neuling'],[1000,'Aufsteiger/in'],[10000,'Micro-Influencer/in'],[100000,'Influencer/in'],[1e6,'Star'],[1e7,'Megastar']];
const lvIdx=f=>{let i=0;LV.forEach((l,k)=>{if(f>=l[0])i=k});return i};
const POSTT={
selfie:{n:'Selfie',st:'au',tag:'#selfie',ic:'<circle cx="12" cy="9" r="4"/><path d="M5 21c0-4 3-6 7-6s7 2 7 6"/>',cap:['Guten Morgen, Welt','Neuer Haarschnitt. Wie findet ihr ihn?','Einfach mal lächeln','Sonntagslaune','Heute fühlt sich alles leicht an','Kleines Update von mir','So sehe ich aus, wenn der Kaffee wirkt','Neuer Tag, neue Energie']},
food:{n:'Essen',st:'gl',tag:'#lecker',ic:'<circle cx="12" cy="13" r="7"/><path d="M5 13h14M9 4v4M12 3v5M15 4v4"/>',cap:['Heute selbst gekocht','Bestes Frühstück der Stadt','Pizza-Freitag!','Omas Rezept, mein Versuch','Das hat besser geschmeckt, als es aussieht','Küchen-Experiment geglückt','Wer will probieren?','Sonntagsessen wie bei Oma']},
reise:{n:'Reise',st:'gl',tag:'#fernweh',cost:300,ic:'<path d="M3 18h18M6 18l4-9 3 5 2-3 3 7"/><circle cx="17" cy="6" r="2"/>',cap:['Strand statt Alltag','Hier könnte ich für immer bleiben','Sonnenuntergang deluxe','Koffer gepackt, Kopf frei','Neue Stadt, neues Glück','Dieser Ausblick!','Unterwegs und glücklich','Postkarte an mich selbst']},
workout:{n:'Workout',st:'ge',tag:'#fitness',ic:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',cap:['Kein Tag ohne Training','Beine-Tag überlebt','Neuer Rekord!','5 Uhr morgens, ab ins Gym','Schweiß ist nur Schwäche, die den Körper verlässt','Heute war hart. Morgen wieder.','Form kommt nicht von allein','Training erledigt, Kopf frei']},
meme:{n:'Meme',st:'in',tag:'#meme',ic:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',cap:['Ich, wenn der Wecker klingelt','Montag. Schon wieder.','Hausaufgaben um 23:59','Wenn das WLAN weg ist','Ich so: noch fünf Minuten','Mein Akku und ich: beide leer','Erwachsen sein ist ein Scam','Wenn der Kühlschrank leer ist']},
haustier:{n:'Haustier',st:'gl',tag:'#tierliebe',need:()=>p.pets.length>0,ic:'<circle cx="12" cy="13" r="6"/><path d="M7 9L6 4l4 3M17 9l1-5-4 3"/>',cap:['Darf ich vorstellen: {pet}','{pet} hat heute die Couch erobert','Mein ganzer Stolz: {pet}']},
paar:{n:'Pärchen',st:'au',tag:'#couplegoals',need:()=>!!p.partner,ic:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',cap:['Mit {partner} unterwegs','Mein Lieblingsmensch: {partner}','Jahrestag mit {partner}']}};
const TRENDS=['selfie','food','reise','workout','meme','haustier','paar'];
const VIDT={
gaming:{n:'Gaming',st:'in',c:'#6C5CE7',need:()=>p.items.includes('konsole')||p.items.includes('laptop'),needN:'Spielkonsole oder Laptop',t:['Ich spiele 10 Stunden am Stück','Der schwerste Level aller Zeiten','Neues Spiel: Ersteindruck']},
vlog:{n:'Vlog',st:'gl',c:'#F08A24',t:['Ein Tag in meinem Leben','Ich ziehe um!','Mein ehrliches Jahresfazit']},
comedy:{n:'Comedy',st:'gl',c:'#E5527A',t:['Typen von Leuten im Bus','Wenn Eltern Technik erklären','Ich versuche, ernst zu bleiben']},
tutorial:{n:'Tutorial',st:'in',c:'#2B59C3',t:['Lernen wie ein Profi: 5 Tricks','So sparst du Geld als Schüler','Kochen für Anfänger']},
style:{n:'Beauty & Style',st:'au',c:'#C2408C',t:['Mein Outfit der Woche','Schnelle Frisur in 5 Minuten','Haul: Was ich gekauft habe']},
fit:{n:'Fitness',st:'ge',c:'#2FA88F',t:['20 Minuten Workout für zuhause','Was ich an einem Tag esse','30-Tage-Challenge: Ergebnis']}};
const FANS=['@sonnenkind','@pixelpaul','@lisa.liebt','@max_macht','@kaffeekatze','@nordlicht','@die.jule','@tom.on.tour','@mila.mag','@ben_bastelt'];
const COMS=['Wie schön!','Mega!!','Will ich auch','Bester Account','Wo ist das?','Haha, zu gut','So inspirierend','Folge dir seit Tag 1','Krass','Mehr davon!','Du machst mir echt gute Laune','Wann kommt das nächste Video?'];
const BRANDS=[['FitFuel','Proteinriegel'],['Glanz Kosmetik','Gesichtscreme'],['Brausebude','Limonade'],['Pixelhaus Games','ihr neues Spiel'],['NordWind Energie','Ökostrom'],['Ökofarm','Müsli'],['Hansebank','ein Girokonto'],['TurboNet','einen Handytarif'],['Schuhwerk','Sneaker']];
let smTab='profil',chatSel=null;
const kfmt=n=>{n=Math.round(n);return n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.',',')+' Mio.':n>=10000?Math.round(n/1000)+' Tsd.':n.toLocaleString('de-DE')};
function smGain(f){if(f>0)f=f/(1+p.sm.fol/1500000);const o=lvIdx(p.sm.fol);p.sm.fol=Math.max(0,Math.round(p.sm.fol+f));const n=lvIdx(p.sm.fol);
  if(n>o){log('Klick: Du bist jetzt '+LV[n][1]+'!');toast('Neues Level: '+LV[n][1]);msg('freund','Du bist jetzt '+LV[n][1]+'?! Ich kenn dich noch von früher, haha.')}
  if(p.sm.fol>=10000)ach('micro');if(p.sm.fol>=1e6)ach('star')}
const fillT=t=>t.replace('{pet}',p.pets[0]?p.pets[0].n:'').replace('{partner}',p.partner?p.partner.name:'');
/* ---------- Prozedurale Klick-Bilder ----------
   Szenen werden deterministisch aus Typ + Seed (Post-ID bzw. Video-/Kanaldaten)
   abgeleitet: gleicher Post = gleiches Bild, nichts davon landet im Save. */
function klHash(s){s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function klRng(seed){let a=klHash(seed)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const KLPAL={ /* [Verlauf von, Verlauf bis, Akzent] je Thema */
selfie:[['#FFB199','#E5527A','#FFE39A'],['#A8D8FF','#6C5CE7','#FFD6F2'],['#FFD6A5','#F08A24','#FFF3E0'],['#B8F1CC','#2FA88F','#FFF7AE']],
food:[['#FFE7C2','#FFC27A','#E4572E'],['#FFF3D6','#F2C14E','#B5541E'],['#FFE0E6','#FF9EBB','#C2337A'],['#E4F5D0','#9BCB6B','#3E7C3A']],
reise:[['#FFB86B','#E5527A','#FFE39A'],['#7ED6F2','#2B7BC3','#FFF3B0'],['#C9B8F5','#5B4B9E','#FFD6F2'],['#FFD9A0','#E4572E','#FFF7AE']],
workout:[['#5B9BE6','#2FA88F','#FFE39A'],['#2B59C3','#6C5CE7','#7DF9D4'],['#F08A24','#E4572E','#FFF3E0'],['#1F7A6D','#14532D','#B8F1CC']],
meme:[['#1B1F2A','#3A3F4B','#FFD23F'],['#2A1450','#5B2A86','#FFD6F2'],['#0F2E3D','#14586E','#7DF9D4'],['#3D0F24','#7A2E5A','#FFE39A']],
haustier:[['#C6E39A','#7FD1C9','#FFF7AE'],['#FFE0C2','#FFB199','#8A5A2B'],['#D6E8FF','#9DB8F2','#FFF3E0'],['#F2D6F5','#C79BEA','#FFF7AE']],
paar:[['#FFB3C7','#C79BEA','#E5527A'],['#FFD6A5','#FF8FA3','#C2337A'],['#B8C6F5','#8E63D6','#FFD6F2'],['#FFC9C9','#E5527A','#FFF3E0']],
outfit:[['#D9C6F5','#8E63D6','#E5407A'],['#FFE0E6','#FF8FA3','#5B2A86'],['#C2E8FF','#5B9BE6','#FFD23F'],['#FFF0C2','#F2A93B','#C2337A']],
luxus:[['#2A2F3A','#5A4A1E','#E7C14B'],['#1B1F2A','#3D348B','#FFD23F'],['#2E1A12','#7A4A21','#FFE39A'],['#101820','#14586E','#E7C14B']],
party:[['#3A1458','#C2337A','#FFD23F'],['#12002E','#5B2A86','#4DD8E6'],['#4A0E2E','#E5407A','#FFE39A'],['#0B2E4F','#2B59C3','#FF8FA3']],
gaming:[['#241B4D','#6C5CE7','#4DD8E6'],['#0F2027','#2C5364','#7DF9D4'],['#2E0A3D','#8E2A9E','#FFD23F'],['#1B1F2A','#3A3F4B','#FF4D6D']],
vlog:[['#FFD9A0','#F08A24','#FFF7AE'],['#A8D8FF','#5B9BE6','#FFE39A'],['#FFC9D6','#E5527A','#FFF3E0'],['#C6E39A','#3BB273','#FFF7AE']],
comedy:[['#FFE39A','#F08A24','#C2337A'],['#FFB3C7','#E5527A','#FFF7AE'],['#A8E6FF','#2B9ED8','#FFD23F'],['#D6F5C2','#6FBF73','#E4572E']],
tutorial:[['#C2D8FF','#2B59C3','#FFE39A'],['#D6F5E8','#2FA88F','#FFF7AE'],['#E8D6FF','#6C5CE7','#FFD6F2'],['#FFE7C2','#E08A2E','#FFF3E0']],
style:[['#FFD6F2','#C2408C','#FFE39A'],['#E8D6FF','#8E63D6','#FFD6F2'],['#FFE0E6','#E5527A','#FFF7AE'],['#C2F0FF','#2B9ED8','#FFD6F2']],
chat:[['#B8E6FF','#2B7BC3','#FFF7AE'],['#FFD6A5','#E5527A','#FFF3E0'],['#C6F5D6','#2FA88F','#FFE39A'],['#E0D6FF','#6C5CE7','#FFD6F2']],
musik:[['#2A1450','#C2337A','#4DD8E6'],['#0F2E3D','#14586E','#FFD23F'],['#3D0F24','#E5407A','#FFE39A'],['#1B1F2A','#5B2A86','#7DF9D4']],
kunst:[['#FFE7C2','#F08A24','#2B59C3'],['#D6F5FF','#2B9ED8','#E5527A'],['#F2D6F5','#8E63D6','#F2C14E'],['#E4F5D0','#6FBF73','#E4572E']]};
KLPAL.fit=KLPAL.workout;KLPAL.sport=KLPAL.workout;KLPAL.kochen=KLPAL.food;
const klHeart=(x,y,s,c,o)=>'<path d="M0 10 C-14 2 -12 -10 -4 -10 C-1 -10 0 -7 0 -5 C0 -7 1 -10 4 -10 C12 -10 14 2 0 10Z" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+' transform="translate('+x+' '+y+') scale('+s+')"/>';
const klStar=(x,y,s,c,o)=>'<path d="M0 -10 L2.6 -3 L10 -3 L4 1.6 L6 9 L0 4.6 L-6 9 L-4 1.6 L-10 -3 L-2.6 -3Z" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+' transform="translate('+x+' '+y+') scale('+s+')"/>';
const klSpark=(x,y,s,c,o)=>'<path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z" fill="'+c+'"'+(o?' opacity="'+o+'"':'')+' transform="translate('+x+' '+y+') scale('+s+')"/>';
/* Szene in 100x62-Koordinaten; c = {r Zufall, pk Auswahl, rr Bereich, ri Ganzzahl, acc Akzent} */
function klScene(ty,seed,uid,age){
  const P=KLPAL[ty]||KLPAL.selfie,r=klRng(ty+':'+seed);
  const pk=a=>a[Math.floor(r()*a.length)],rr=(a,b)=>Math.round((a+r()*(b-a))*10)/10,ri=(a,b)=>a+Math.floor(r()*(b-a+1));
  const pal=pk(P),acc=pal[2],c={r,pk,rr,ri,acc};
  const ang=ri(0,3)*45;
  let h='<defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="'+(ang===90?0:1)+'" y2="'+(ang===0?0:1)+'"><stop offset="0" stop-color="'+pal[0]+'"/><stop offset="1" stop-color="'+pal[1]+'"/></linearGradient></defs><rect width="100" height="62" fill="url(#'+uid+')"/>';
  /* Deko: Kreise, Funken, Konfetti oder Sterne */
  const deco=ri(0,3),dn=ri(6,13);
  for(let i=0;i<dn;i++){const x=rr(3,97),y=rr(3,59),s=rr(.35,1.05);
    if(deco===0)h+='<circle cx="'+x+'" cy="'+y+'" r="'+rr(1.2,3.6)+'" fill="#fff" opacity="'+rr(.14,.4)+'"/>';
    else if(deco===1)h+=klSpark(x,y,s,acc,rr(.35,.85));
    else if(deco===2)h+='<rect x="'+x+'" y="'+y+'" width="'+rr(2,4.4)+'" height="1.5" rx=".7" fill="'+pk([acc,'#fff','#FFD23F','#4DD8E6','#FF8FA3'])+'" opacity=".8" transform="rotate('+ri(0,170)+' '+x+' '+y+')"/>';
    else h+=klStar(x,y,s*.8,'#fff',rr(.25,.6));}
  const flip=r()<.5?' transform="translate(100 0) scale(-1 1)"':'';
  const cx=rr(42,58),cy=rr(28,34);
  const M={
  selfie:()=>{const ax=rr(30,44);return '<circle cx="'+(ax+13)+'" cy="31" r="'+rr(24,29)+'" fill="#fff" opacity=".28"/><circle cx="'+(ax+13)+'" cy="31" r="'+rr(19,22)+'" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>'+
    '<g transform="translate('+ax+' 5) scale(.52)">'+avatarSvg(age==null?(typeof p!=='undefined'&&p?p.age:25):age,100)+'</g>'+
    klHeart(rr(8,20),rr(10,20),rr(.7,1.1),'#fff',.9)+klSpark(rr(80,93),rr(8,18),rr(.8,1.3),acc)+klSpark(rr(82,94),rr(42,54),rr(.6,1),'#fff',.8)},
  food:()=>{const v=ri(0,2);if(v===0){let t='';const cols=['#E4572E','#F2C14E','#3BB273','#C2337A','#8E63D6'];for(let i=0;i<ri(5,8);i++)t+='<circle cx="'+rr(cx-13,cx+13)+'" cy="'+rr(cy-9,cy+9)+'" r="'+rr(2.6,4.6)+'" fill="'+pk(cols)+'"/>';
      return '<ellipse cx="'+cx+'" cy="'+(cy+15)+'" rx="24" ry="4" fill="#000" opacity=".14"/><circle cx="'+cx+'" cy="'+cy+'" r="19" fill="#fff"/><circle cx="'+cx+'" cy="'+cy+'" r="14.5" fill="#F6F1E9"/>'+t+
      '<path d="M'+(cx-30)+' '+(cy-10)+' v20 M'+(cx-34)+' '+(cy-10)+' v7 M'+(cx-26)+' '+(cy-10)+' v7" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".9"/>'}
    if(v===1)return '<ellipse cx="'+cx+'" cy="'+(cy+16)+'" rx="23" ry="4" fill="#000" opacity=".14"/><path d="M'+(cx-20)+' '+(cy+2)+' Q'+cx+' '+(cy-22)+' '+(cx+20)+' '+(cy+2)+'Z" fill="#F2B25C"/>'+
      [0,1,2,3,4].map(i=>'<ellipse cx="'+(cx-12+i*6)+'" cy="'+(cy-8+Math.abs(i-2)*2.4)+'" rx="1.7" ry="1" fill="#FFF3D6" transform="rotate('+ri(-30,30)+' '+(cx-12+i*6)+' '+(cy-8)+')"/>').join('')+
      '<path d="M'+(cx-21)+' '+(cy+3)+' q5 5 10 0 q5 5 11 0 q5 5 10 0 q5 5 11 0" stroke="#3BB273" stroke-width="3.4" fill="none" stroke-linecap="round"/><rect x="'+(cx-20)+'" y="'+(cy+7)+'" width="40" height="5" rx="2.5" fill="#8A5A2B"/><path d="M'+(cx-20)+' '+(cy+13)+' h40 q0 6 -8 6 h-24 q-8 0 -8 -6Z" fill="#F2B25C"/>';
    return '<ellipse cx="'+cx+'" cy="'+(cy+17)+'" rx="20" ry="3.6" fill="#000" opacity=".14"/><path d="M'+(cx-18)+' '+(cy-14)+' L'+(cx+18)+' '+(cy-14)+' L'+cx+' '+(cy+16)+'Z" fill="#F6C453"/><path d="M'+(cx-18)+' '+(cy-14)+' h36" stroke="#D98E32" stroke-width="5" stroke-linecap="round"/>'+
      [0,1,2].map(i=>'<circle cx="'+(cx-9+i*9)+'" cy="'+(cy-6+i*5)+'" r="3.6" fill="#C93B2E"/>').join('')+'<ellipse cx="'+(cx+3)+'" cy="'+(cy-9)+'" rx="3.4" ry="1.8" fill="#3BB273" transform="rotate(-25 '+(cx+3)+' '+(cy-9)+')"/>'},
  reise:()=>{const v=ri(0,2),sx=rr(14,86),sy=rr(10,18);
    if(v===0)return '<circle cx="'+sx+'" cy="'+sy+'" r="7.5" fill="#FFE39A"/><rect y="40" width="100" height="22" fill="#2B7BC3" opacity=".88"/>'+
      [46,53].map(y=>'<path d="M0 '+y+' Q12 '+(y-3)+' 25 '+y+' T50 '+y+' T75 '+y+' T100 '+y+'" fill="none" stroke="#9FD0F5" stroke-width="1.8"/>').join('')+
      '<path d="M'+(cx-26)+' 62 Q'+(cx-24)+' 42 '+(cx-20)+' 30" stroke="#6B4A2B" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M'+(cx-20)+' 30 q-11 -4 -16 3 M'+(cx-20)+' 30 q-3 -11 -13 -11 M'+(cx-20)+' 30 q7 -9 16 -5 M'+(cx-20)+' 30 q11 0 14 9" stroke="#2F8F4E" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
    if(v===1)return '<circle cx="'+sx+'" cy="'+sy+'" r="7" fill="#FFE39A"/>'+
      '<path d="M-4 62 L26 18 L48 62Z" fill="#4A5A7A" opacity=".85"/><path d="M30 62 L58 10 L88 62Z" fill="#33415E"/><path d="M58 10 L66 24 L58 20 L50 25Z" fill="#fff"/>'+
      '<path d="M64 62 L86 30 L104 62Z" fill="#4A5A7A" opacity=".8"/>'+[0,1,2].map(i=>'<path d="M'+(8+i*38)+' 62 l4 -11 l4 11Z" fill="#2F8F4E"/>').join('');
    return '<circle cx="'+sx+'" cy="'+sy+'" r="6.5" fill="#FFE39A"/>'+
      [[2,26,16],[20,16,14],[36,30,18],[56,12,15],[73,24,14],[89,18,13]].map(b=>{let w='';for(let i=0;i<7;i++)w+='<rect x="'+(b[0]+2+ri(0,Math.max(1,b[2]-6)))+'" y="'+(62-b[1]+3+ri(0,Math.max(1,b[1]-9)))+'" width="2.4" height="3" fill="#FFE39A" opacity="'+rr(.5,1)+'"/>';
        return '<rect x="'+b[0]+'" y="'+(62-b[1])+'" width="'+b[2]+'" height="'+b[1]+'" rx="1.5" fill="#26324E" opacity=".92"/>'+w}).join('')},
  workout:()=>{const v=ri(0,1),rot=ri(-24,24);
    if(v===0)return '<g transform="rotate('+rot+' '+cx+' '+cy+')"><rect x="'+(cx-26)+'" y="'+(cy-2.5)+'" width="52" height="5" rx="2.5" fill="#2A2F3A"/><rect x="'+(cx-34)+'" y="'+(cy-13)+'" width="9" height="26" rx="3.5" fill="#1B1F2A"/><rect x="'+(cx+25)+'" y="'+(cy-13)+'" width="9" height="26" rx="3.5" fill="#1B1F2A"/><rect x="'+(cx-40)+'" y="'+(cy-9)+'" width="6.5" height="18" rx="3" fill="#3A3F4B"/><rect x="'+(cx+34)+'" y="'+(cy-9)+'" width="6.5" height="18" rx="3" fill="#3A3F4B"/></g>'+
      '<path d="M'+(cx-18)+' '+(cy+20)+' h36" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
    return '<path d="M'+(cx-11)+' '+(cy-6)+' a11 10 0 0 1 22 0" fill="none" stroke="#1B1F2A" stroke-width="5"/><circle cx="'+cx+'" cy="'+(cy+9)+'" r="16" fill="#1B1F2A"/><circle cx="'+cx+'" cy="'+(cy+9)+'" r="16" fill="none" stroke="'+acc+'" stroke-width="2.4" stroke-dasharray="4 5"/>'+
      '<path d="M'+(cx-30)+' '+cy+' h9 l3 -6 l4 11 l3 -5 h8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'},
  meme:()=>'<circle cx="'+cx+'" cy="'+cy+'" r="17" fill="#FFD23F"/><circle cx="'+(cx-6)+'" cy="'+(cy-4)+'" r="2.2" fill="#1B1F2A"/><circle cx="'+(cx+6)+'" cy="'+(cy-4)+'" r="2.2" fill="#1B1F2A"/><path d="M'+(cx-8)+' '+(cy+4)+' Q'+cx+' '+(cy+13)+' '+(cx+8)+' '+(cy+4)+'" fill="none" stroke="#1B1F2A" stroke-width="2.6" stroke-linecap="round"/>',
  haustier:()=>{const v=ri(0,2),fur=pk(['#C98E5A','#9AA5B8','#E8E2D6','#6B4A2B','#E8A15C']),dark=fur==='#E8E2D6'?'#B8AFA0':'#1B1F2A';
    const ears=v===0?'<path d="M'+(cx-15)+' '+(cy-10)+' L'+(cx-17)+' '+(cy-26)+' L'+(cx-4)+' '+(cy-16)+'Z M'+(cx+15)+' '+(cy-10)+' L'+(cx+17)+' '+(cy-26)+' L'+(cx+4)+' '+(cy-16)+'Z" fill="'+fur+'"/>':
      v===1?'<ellipse cx="'+(cx-16)+'" cy="'+(cy-6)+'" rx="6" ry="13" fill="'+fur+'" transform="rotate(18 '+(cx-16)+' '+(cy-6)+')"/><ellipse cx="'+(cx+16)+'" cy="'+(cy-6)+'" rx="6" ry="13" fill="'+fur+'" transform="rotate(-18 '+(cx+16)+' '+(cy-6)+')"/>':
      '<ellipse cx="'+(cx-8)+'" cy="'+(cy-22)+'" rx="4.6" ry="13" fill="'+fur+'" transform="rotate(-9 '+(cx-8)+' '+(cy-22)+')"/><ellipse cx="'+(cx+8)+'" cy="'+(cy-22)+'" rx="4.6" ry="13" fill="'+fur+'" transform="rotate(9 '+(cx+8)+' '+(cy-22)+')"/><ellipse cx="'+(cx-8)+'" cy="'+(cy-22)+'" rx="2.2" ry="9" fill="#FFB3C7" transform="rotate(-9 '+(cx-8)+' '+(cy-22)+')"/><ellipse cx="'+(cx+8)+'" cy="'+(cy-22)+'" rx="2.2" ry="9" fill="#FFB3C7" transform="rotate(9 '+(cx+8)+' '+(cy-22)+')"/>';
    return ears+'<circle cx="'+cx+'" cy="'+cy+'" r="17" fill="'+fur+'"/><ellipse cx="'+cx+'" cy="'+(cy+8)+'" rx="8.5" ry="6" fill="#fff" opacity=".55"/>'+
      '<circle cx="'+(cx-6.5)+'" cy="'+(cy-3)+'" r="2.3" fill="#1B1F2A"/><circle cx="'+(cx+6.5)+'" cy="'+(cy-3)+'" r="2.3" fill="#1B1F2A"/>'+
      (v===2?'<path d="M'+(cx-2.6)+' '+(cy+5)+' h5.2 l-2.6 3Z" fill="#E5527A"/><rect x="'+(cx-2.4)+'" y="'+(cy+9)+'" width="4.8" height="4.4" rx="1" fill="#fff"/>':
        '<ellipse cx="'+cx+'" cy="'+(cy+4.5)+'" rx="2.8" ry="2.1" fill="#1B1F2A"/><path d="M'+cx+' '+(cy+6.5)+' q0 3 -4 3 M'+cx+' '+(cy+6.5)+' q0 3 4 3" fill="none" stroke="'+dark+'" stroke-width="1.6" stroke-linecap="round"/>')+
      klHeart(rr(78,92),rr(10,18),rr(.6,1),'#fff',.9)},
  paar:()=>{let s=klHeart(cx-11,cy,1.55,'#E5527A')+klHeart(cx+13,cy+4,1.15,'#fff',.94);
    for(let i=0;i<ri(3,6);i++)s+=klHeart(rr(6,94),rr(7,54),rr(.35,.7),pk(['#fff',acc,'#FF8FA3']),rr(.45,.9));return s},
  outfit:()=>{const col=pk(['#fff','#FFD23F','#4DD8E6','#FF8FA3','#B8F1CC','#FFB199']),v=ri(0,1);
    let s='<path d="M'+(cx-13)+' '+(cy-20)+' L'+cx+' '+(cy-15)+' L'+(cx+13)+' '+(cy-20)+' L'+(cx+27)+' '+(cy-9)+' L'+(cx+19)+' '+(cy+1)+' L'+(cx+14)+' '+(cy-3)+' L'+(cx+14)+' '+(cy+22)+' L'+(cx-14)+' '+(cy+22)+' L'+(cx-14)+' '+(cy-3)+' L'+(cx-19)+' '+(cy+1)+' L'+(cx-27)+' '+(cy-9)+'Z" fill="'+col+'"/>'+
      '<path d="M'+(cx-6)+' '+(cy-18)+' Q'+cx+' '+(cy-10)+' '+(cx+6)+' '+(cy-18)+'" fill="none" stroke="'+acc+'" stroke-width="2.6"/>';
    if(v===0)s+=klStar(cx,cy+8,1,acc);else s+=[-8,0,8].map(d=>'<path d="M'+(cx+d-4)+' '+(cy+16)+' h8" stroke="'+acc+'" stroke-width="2.6" stroke-linecap="round"/>').join('')+klHeart(cx,cy+4,.75,acc);
    return s+klSpark(rr(10,20),rr(10,18),1,acc)+klSpark(rr(80,92),rr(38,50),.8,'#fff',.85)},
  luxus:()=>{const v=ri(0,2);
    if(v===0)return klStar(cx,cy,2.1,'#E7C14B')+klStar(cx,cy,1.25,'#FFE39A')+klSpark(rr(12,24),rr(10,18),1.1,'#fff')+klSpark(rr(76,90),rr(40,52),.9,'#fff',.85);
    if(v===1)return '<path d="M'+(cx-17)+' '+(cy-12)+' L'+(cx-7)+' '+(cy-20)+' L'+cx+' '+(cy-12)+' L'+(cx+7)+' '+(cy-20)+' L'+(cx+17)+' '+(cy-12)+' L'+(cx+13)+' '+(cy+8)+' L'+(cx-13)+' '+(cy+8)+'Z" fill="#E7C14B"/><rect x="'+(cx-13)+'" y="'+(cy+10)+'" width="26" height="5" rx="2" fill="#C9A227"/>'+
      [-8,0,8].map(d=>'<circle cx="'+(cx+d)+'" cy="'+(cy-1)+'" r="2.6" fill="'+pk(['#E5407A','#4DD8E6','#B8F1CC'])+'"/>').join('')+klSpark(rr(80,92),rr(8,16),1,'#fff');
    return '<path d="M'+(cx-16)+' '+(cy-10)+' L'+(cx+16)+' '+(cy-10)+' L'+cx+' '+(cy+19)+'Z" fill="#9FE8F5"/><path d="M'+(cx-16)+' '+(cy-10)+' L'+(cx-6)+' '+(cy-19)+' L'+(cx+6)+' '+(cy-19)+' L'+(cx+16)+' '+(cy-10)+'Z" fill="#D6F5FF"/><path d="M'+(cx-16)+' '+(cy-10)+' h32 M'+(cx-6)+' '+(cy-19)+' L'+cx+' '+(cy+19)+' M'+(cx+6)+' '+(cy-19)+' L'+cx+' '+(cy+19)+'" stroke="#fff" stroke-width="1.4" fill="none" opacity=".8"/>'+klSpark(rr(12,22),rr(38,50),.9,'#fff')},
  party:()=>{const v=ri(0,1);
    if(v===0){let s='<path d="M'+cx+' 0 v8" stroke="#fff" stroke-width="1.6" opacity=".7"/><circle cx="'+cx+'" cy="'+(cy-4)+'" r="15" fill="#C9D4E8"/>';
      for(let i=0;i<12;i++)s+='<rect x="'+rr(cx-13,cx+10)+'" y="'+rr(cy-17,cy+7)+'" width="4" height="3.4" fill="'+pk(['#FFD23F','#4DD8E6','#FF8FA3','#B8F1CC','#fff'])+'" opacity="'+rr(.55,1)+'"/>';
      return s+'<path d="M'+(cx-15)+' '+(cy-4)+' h30 M'+cx+' '+(cy-19)+' v30" stroke="#8A97B5" stroke-width="1" opacity=".6"/><circle cx="'+cx+'" cy="'+(cy-4)+'" r="15" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>'}
    return '<path d="M'+(cx-13)+' '+(cy-18)+' L'+(cx+13)+' '+(cy-18)+' L'+(cx+3)+' '+(cy-2)+' L'+(cx+3)+' '+(cy+14)+' M'+(cx-13)+' '+(cy-18)+' L'+(cx-3)+' '+(cy-2)+' L'+(cx-3)+' '+(cy+14)+' M'+(cx-10)+' '+(cy+16)+' h20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>'+
      '<path d="M'+(cx-10.5)+' '+(cy-13)+' h21 L'+(cx+2)+' '+(cy-3)+' h-4Z" fill="'+acc+'" opacity=".9"/>'+
      [0,1,2,3].map(i=>'<circle cx="'+rr(cx-7,cx+7)+'" cy="'+rr(cy-16,cy-6)+'" r="'+rr(.9,1.8)+'" fill="#fff" opacity=".85"/>').join('')+
      '<path d="M'+(cx+16)+' '+(cy-22)+' v14 M'+(cx+16)+' '+(cy-22)+' q7 -2 7 4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="'+(cx+13)+'" cy="'+(cy-7)+'" r="3.4" fill="#fff"/>'},
  gaming:()=>{const v=ri(0,1);
    if(v===0)return '<rect x="'+(cx-24)+'" y="'+(cy-13)+'" width="48" height="27" rx="13" fill="#1B1F2A"/><path d="M'+(cx-15)+' '+(cy-5)+' v10 M'+(cx-20)+' '+cy+' h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+
      [[13,-5,'#FF4D6D'],[19,1,'#FFD23F'],[7,1,'#4DD8E6'],[13,7,'#7DF9D4']].map(b=>'<circle cx="'+(cx+b[0])+'" cy="'+(cy+b[1])+'" r="2.7" fill="'+b[2]+'"/>').join('');
    let s='';for(let i=0;i<9;i++)s+='<rect x="'+rr(8,88)+'" y="'+rr(6,50)+'" width="'+rr(3,6)+'" height="'+rr(3,6)+'" fill="'+pk([acc,'#FFD23F','#FF4D6D','#fff'])+'" opacity="'+rr(.5,1)+'"/>';
    return s+'<path d="M'+(cx-16)+' '+(cy+14)+' v-9 h7 v-7 h9 v-9 h13 v9 h9 v7 h7 v9Z" fill="#fff"/><rect x="'+(cx-6)+'" y="'+(cy-6)+'" width="4" height="5" fill="#1B1F2A"/><rect x="'+(cx+5)+'" y="'+(cy-6)+'" width="4" height="5" fill="#1B1F2A"/>'},
  vlog:()=>'<rect x="'+(cx-21)+'" y="'+(cy-12)+'" width="42" height="26" rx="6" fill="#1B1F2A"/><rect x="'+(cx-13)+'" y="'+(cy-18)+'" width="14" height="7" rx="3" fill="#1B1F2A"/><circle cx="'+cx+'" cy="'+(cy+1)+'" r="8.5" fill="#2B59C3"/><circle cx="'+cx+'" cy="'+(cy+1)+'" r="4.6" fill="#9FD0F5"/><circle cx="'+(cx+16)+'" cy="'+(cy-6)+'" r="2.2" fill="#FF4D6D"/>'+
    '<path d="M'+(cx+27)+' '+(cy-8)+' q6 9 0 18 M'+(cx+33)+' '+(cy-13)+' q9 14 0 28" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>',
  comedy:()=>'<circle cx="'+cx+'" cy="'+cy+'" r="18" fill="#FFD23F"/><path d="M'+(cx-11)+' '+(cy-6)+' q3.5 -3.5 7 0 M'+(cx+4)+' '+(cy-6)+' q3.5 -3.5 7 0" fill="none" stroke="#1B1F2A" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M'+(cx-10)+' '+(cy+3)+' Q'+cx+' '+(cy+16)+' '+(cx+10)+' '+(cy+3)+' Q'+cx+' '+(cy+8)+' '+(cx-10)+' '+(cy+3)+'Z" fill="#1B1F2A"/><circle cx="'+(cx-13)+'" cy="'+(cy+3)+'" r="3" fill="#FF8FA3" opacity=".7"/><circle cx="'+(cx+13)+'" cy="'+(cy+3)+'" r="3" fill="#FF8FA3" opacity=".7"/>'+
    '<text x="'+rr(76,86)+'" y="'+rr(14,22)+'" font-size="15" font-weight="900" fill="#fff" opacity=".9">?!</text>',
  tutorial:()=>{const v=ri(0,1);
    if(v===0)return '<path d="M'+cx+' '+(cy-13)+' q-13 -6 -24 -2 v27 q11 -4 24 2 q13 -6 24 -2 v-27 q-11 -4 -24 2Z" fill="#fff"/><path d="M'+cx+' '+(cy-13)+' v27" stroke="#C9D4E8" stroke-width="2"/>'+
      [-19,-19,5,5].map((d,i)=>'<path d="M'+(cx+d)+' '+(cy-6+(i%2)*8)+' h13" stroke="'+acc+'" stroke-width="2.4" stroke-linecap="round"/>').join('');
    return '<circle cx="'+cx+'" cy="'+(cy-4)+'" r="13" fill="#FFE39A"/><path d="M'+(cx-5)+' '+(cy+8)+' h10 M'+(cx-4)+' '+(cy+13)+' h8" stroke="#8A97B5" stroke-width="3.4" stroke-linecap="round"/>'+
      [0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3+rr(0,.5);return '<path d="M'+(cx+Math.cos(a)*17)+' '+(cy-4+Math.sin(a)*17)+' l'+(Math.cos(a)*5)+' '+(Math.sin(a)*5)+'" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'}).join('')},
  style:()=>{const v=ri(0,1);
    if(v===0)return '<rect x="'+(cx-6)+'" y="'+cy+'" width="12" height="17" rx="2.5" fill="#1B1F2A"/><rect x="'+(cx-6)+'" y="'+(cy-4)+'" width="12" height="5" fill="#E7C14B"/><path d="M'+(cx-4.5)+' '+(cy-4)+' v-13 q0 -4 4.5 -4 l4.5 3 v14Z" fill="#E5407A"/>'+klSpark(rr(74,88),rr(10,18),1,acc);
    return M.outfit()},
  chat:()=>{const col=pk(['#fff','#FFE39A','#B8F1CC','#FFD6F2']);
    return '<path d="M'+(cx-24)+' '+(cy-17)+' h48 a6 6 0 0 1 6 6 v19 a6 6 0 0 1 -6 6 h-30 l-12 10 v-10 h-6 a6 6 0 0 1 -6 -6 v-19 a6 6 0 0 1 6 -6Z" fill="'+col+'"/>'+
      [-13,0,13].map(d=>'<circle cx="'+(cx+d)+'" cy="'+(cy-2)+'" r="3.4" fill="#2B59C3"/>').join('')},
  musik:()=>{let s='';const cols=['#fff',acc,'#FFD23F','#4DD8E6'];
    for(let i=0;i<ri(3,5);i++){const x=rr(14,86),y=rr(16,44),sc=rr(.8,1.5);
      s+='<g transform="translate('+x+' '+y+') scale('+sc+')"><path d="M4 -13 v17 M4 -13 q8 -2 8 5" fill="none" stroke="'+pk(cols)+'" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="0" cy="5" rx="4.6" ry="3.6" fill="'+pk(cols)+'" transform="rotate(-18)"/></g>'}
    return s},
  kunst:()=>{const cols=['#E5407A','#F2C14E','#2B59C3','#3BB273','#8E63D6'];
    let s='<path d="M'+(cx-22)+' '+(cy-14)+' a23 17 0 1 0 12 31 q-4 -7 4 -9 q10 -2 12 -10 q2 -12 -28 -12Z" fill="#F6E8D8"/>';
    cols.forEach((col,i)=>{const a=i/cols.length*Math.PI*1.5-2.4;s+='<circle cx="'+(cx+Math.cos(a)*14)+'" cy="'+(cy+Math.sin(a)*10)+'" r="4" fill="'+col+'"/>'});
    return s+'<path d="M'+(cx+14)+' '+(cy+16)+' L'+(cx+30)+' '+(cy-16)+'" stroke="#8A5A2B" stroke-width="3.4" stroke-linecap="round"/><path d="M'+(cx+30)+' '+(cy-16)+' l4 -7 l1 8Z" fill="'+pk(cols)+'"/>'}};
  M.fit=M.workout;M.sport=M.workout;M.kochen=M.food;
  return h+'<g'+flip+'>'+(M[ty]||M.selfie)()+'</g>';
}
function klSvg(ty,seed,uid,cls,age){return '<svg viewBox="0 0 100 62" preserveAspectRatio="xMidYMid slice" class="'+cls+'" aria-hidden="true">'+klScene(ty,seed,uid,age)+'</svg>'}
/* Banner für Profil/Kanal: zwei Szenen nebeneinander, Seed = Handle bzw. Kanalname+Thema */
function klBanner(ty,seed,uid){return '<div class="kl-banner" aria-hidden="true"><svg viewBox="0 0 200 62" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
  klScene(ty,seed+'#a',uid+'a')+'<g transform="translate(100 0)">'+klScene(ty,seed+'#b',uid+'b')+'</g></svg></div>'}
function postArt(po){const ty=po.ty,seed=po.id!=null?po.id:(po.cap||'')+'|'+po.a+'|'+po.likes;
  if(ty==='meme'){const pal=pk0(KLPAL.meme,seed),hh=klHash(seed),ang=(hh>>3)%4*45,r=klRng('meme:'+seed);
    const dots=[0,1,2].map(()=>{const x=Math.round(r()*92+4),y=Math.round(r()*84+8),s=Math.round(r()*46+22);
      return 'radial-gradient(circle at '+x+'% '+y+'%,'+pal[2]+'33 0 '+s+'px,transparent '+(s+1)+'px)'}).join(',');
    return '<div class="art meme" style="background:'+dots+',linear-gradient('+ang+'deg,'+pal[0]+','+pal[1]+')"><span>'+esc(po.cap.split(' #')[0])+'</span></div>'}
  return klSvg(ty,seed,'a'+klHash(ty+seed),'art',po.a);
}
function pk0(arr,seed){return arr[klHash(seed)%arr.length]}
const HEART='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#E5527A"/></svg>';
/* Aktions-Icons wie in bekannten Social Apps: Herz, Kommentar, Teilen, Speichern */
const KL_IC={
heart:'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
comment:'M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z',
share:'M22 2L11 13M22 2l-7 20-4-9-9-4z',
save:'M6 3h12v18l-6-4.5L6 21z',
play:'M8 5v14l11-7z',
grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'};
function klIc(n,filled){return '<svg class="kl-ic'+(filled?' on':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+KL_IC[n]+'"/></svg>'}
function klSaved(key){return !!(p.sm&&p.sm.priv&&p.sm.priv.saved&&p.sm.priv.saved[key])}
/* Aktionszeile unter jedem Post/Reel. Herz ist bei fremden Posts der
   Reagieren-Knopf (Beziehung), Teilen/Speichern wirken wirklich (Toast bzw.
   gespeicherter Zustand), Kommentar zeigt die Zahl pro Post. */
function klActions(o){const saved=klSaved(o.key);
  const heart=o.heartAct?'<button class="kl-act" data-a="'+o.heartAct+'" data-g="'+esc(o.heartArg)+'" aria-label="Reagieren" aria-pressed="'+!!o.liked+'"'+(o.liked||p.prison?' disabled':'')+'>'+klIc('heart',o.liked)+'</button>'
    :'<span class="kl-act" aria-hidden="true">'+klIc('heart',o.liked)+'</span>';
  return '<div class="kl-actions">'+heart+
    '<span class="kl-act" aria-label="'+o.comments+' Kommentare">'+klIc('comment')+'<small>'+kfmt(o.comments)+'</small></span>'+
    '<button class="kl-act" data-a="klshare" data-g="'+esc(o.key)+'" aria-label="Teilen">'+klIc('share')+'</button>'+
    '<button class="kl-act kl-save" data-a="klsave" data-g="'+esc(o.key)+'" aria-label="'+(saved?'Gespeichert':'Speichern')+'" aria-pressed="'+saved+'">'+klIc('save',saved)+'</button></div>'}
const klWhen=a=>a===p.age?'dieses Jahr':'mit '+a+' Jahren';
function postCard(po,inDlg){const com=po.com||[];
  return '<article class="post kl-post'+(inDlg?' dlgpost':'')+'"><header><span class="kl-ring sm"><i>'+avatarSvg(po.a,34)+'</i></span><span class="kl-ph"><b>'+esc(p.sm.h)+(po.viral?' <span class="kl-viral">viral</span>':'')+'</b><small>'+klWhen(po.a)+'</small></span><span class="kl-dots" aria-hidden="true">•••</span></header>'+postArt(po)+
  '<div class="pbody">'+klActions({key:'post:'+(po.id!=null?po.id:po.cap),liked:true,comments:com.length})+
  '<div class="likes"><b>'+kfmt(po.likes)+' Likes</b></div><p><b>'+esc(p.sm.h)+'</b> '+esc(po.cap)+'</p>'+
  com.map(c=>'<p class="com"><b>'+esc(c[0])+'</b> '+esc(c[1])+'</p>').join('')+'</div></article>'}
function vidRow(v){const V=VIDT[v.g],seed=v.g+'|'+v.t+'|'+v.a+'|'+v.views;
  return '<div class="vrow"><div class="thumb">'+klSvg(v.g,seed,'v'+klHash(seed),'thumbart')+
  '<svg class="thumbplay" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#000" opacity=".38"/><path d="M10 8l6 4-6 4z" fill="#fff"/></svg><span>'+V.n+'</span></div><div><b>'+esc(v.t)+'</b><small>'+kfmt(v.views)+' Aufrufe · +'+kfmt(v.ns)+' Abos · Alter '+v.a+(v.viral?' · viral':'')+'</small></div></div>'}

function ensureNew(){
  if(p.skin==null){p.skin=R(0,4);p.hair=R(0,5);p.beard=ch(.5);p.bald=ch(.4);p.glasses=ch(.5)}
  if(!p.friend)p.friend=pick(FN.concat(MN));if(!p.pa)p.pa=R(24,36);if(!p.chats)p.chats={};if(!p.yr)p.yr={social:0,casino:0};ensureBiz();ensureEcon();
  if(p.m0==null)p.m0=p.money;if(!p.trend)p.trend=pick(TRENDS.slice(0,5));if(!p.seenJobs)p.seenJobs=[];if(p.sm===undefined)p.sm=null;ensureLife();
}
function newJobs(){return JOBS.filter(j=>!canJob(j)&&!p.seenJobs.includes(j.id)).length}

