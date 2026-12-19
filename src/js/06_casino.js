/* ---------- Casino ---------- */
/* Automat: Gewichte und Auszahlungen sind so abgestimmt, dass die
   Auszahlungsquote (RTP) bei rund 93 % liegt:
   Drillinge zusammen 45,03 % + Paar (Einsatz zurück) 48,15 % = 93,18 %.
   Vorher waren es 80,13 % (nur genau zwei Kirschen zahlten 2×). */
const SYMS=[{k:'kirsche',w:30,x:6},{k:'zitrone',w:25,x:8},{k:'glocke',w:18,x:12},{k:'bar',w:12,x:20},{k:'stern',w:10,x:40},{k:'sieben',w:5,x:150}];
const SYMSVG={kirsche:'<path d="M12 4c-2 3-3 6-3 9M12 4c2 2 3 5 4 9" stroke="#2F8F4E" stroke-width="2" fill="none"/><circle cx="8.5" cy="16" r="4" fill="#E4243B"/><circle cx="16" cy="16" r="4" fill="#C81D33"/>',
zitrone:'<ellipse cx="12" cy="13" rx="8" ry="6" fill="#F7D33C"/><path d="M4 13l-1.5 1M20 13l1.5-1" stroke="#E8B820" stroke-width="2"/>',
glocke:'<path d="M12 3a6 6 0 0 1 6 6v5l2 3H4l2-3V9a6 6 0 0 1 6-6z" fill="#F2B532"/><circle cx="12" cy="19.5" r="2" fill="#C98A12"/>',
bar:'<rect x="2.5" y="7" width="19" height="10" rx="2.5" fill="#1B1F2A"/><text x="12" y="15.2" font-size="7.5" font-weight="900" text-anchor="middle" fill="#fff" font-family="Nunito,sans-serif">BAR</text>',
stern:'<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#8E63D6"/>',
sieben:'<text x="12" y="20" font-size="21" font-weight="900" text-anchor="middle" fill="#E4243B" font-family="Nunito,sans-serif">7</text>'};
const symSvg=k=>'<svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">'+SYMSVG[k]+'</svg>';
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],rcol=n=>n===0?'gruen':RED.includes(n)?'rot':'schwarz';
const RLB={rot:['Rot',2],schwarz:['Schwarz',2],gerade:['Gerade',2],ungerade:['Ungerade',2],tief:['1 bis 18',2],hoch:['19 bis 36',2],zahl:['Einzelne Zahl',36]};
/* Zahlenfolge auf dem europäischen Roulette-Rad */
const RLORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','B','D','K'];
let casTab='automat',casBet=100,casBusy=false,casMsg='',casMsgK='',slotRes=['sieben','stern','bar'],rlBet='rot',rlNum=7,rlLast=null,rlHist=[],bj=null;
let casSess=0,rlRot=0,rlBall=0,casSpin=null,casRl=null,casWinLine=false;
function wsym(){let t=Math.random()*100,a=0;for(const s of SYMS){a+=s.w;if(t<a)return s.k}return 'kirsche'}
const casLess=()=>{try{return typeof lessMotion==='function'&&lessMotion()}catch(e){return true}};
const casLimit=()=>(p&&p.casino&&+p.casino.limit)||0;
function betOk(){if(casBusy)return false;if(p.age<18||p.prison)return false;if(casBet<=0||p.money<casBet){toast('Nicht genug Geld für diesen Einsatz.');return false}
  const lim=casLimit();if(lim>0&&((p.yr&&p.yr.casino)||0)-casBet<-lim){toast('Dein Verlustlimit lässt dieses Jahr noch '+eur(Math.max(0,lim+((p.yr&&p.yr.casino)||0)))+' zu.');return false}return true}
function casSettle(win,bet){const net=win-bet;p.money+=win;casSess+=net;if(!p.casino)p.casino={won:0,lost:0};if(!p.yr)p.yr={social:0,casino:0};
  if(net>0)p.casino.won+=net;else{p.casino.lost+=-net;if(-net>Math.max(1000,p.money*.2))add('gl',-2)}p.yr.casino+=net;if(net>=100000)log('Casino: '+eur(net)+' gewonnen!')}

/* Animation über requestAnimationFrame. Wird die Ansicht verlassen
   (Element weg), endet die Animation sofort und das Ergebnis wird
   trotzdem genau einmal verbucht. Bei reduzierter Bewegung oder ohne
   DOM (Tests) läuft alles synchron. Ein Wachhund-Timer stellt sicher,
   dass auch bei pausiertem rAF (Tab im Hintergrund) verbucht wird. */
let casAnimTok=0;
function casAnimate(dur,aliveId,frame,done){const tok=++casAnimTok;let fin=false,watch=null;
  const finish=()=>{if(fin)return;fin=true;if(watch)clearTimeout(watch);done()};
  if(casLess()||typeof requestAnimationFrame!=='function'||dur<=0){frame(1);finish();return}
  watch=setTimeout(()=>{frame(1);finish()},dur+600);
  let t0=null;const step=ts=>{if(fin||tok!==casAnimTok)return;
    if(aliveId&&!document.getElementById(aliveId)){frame(1);finish();return}
    if(t0==null)t0=ts;const k=Math.min(1,(ts-t0)/dur);frame(k);
    if(k>=1)finish();else requestAnimationFrame(step)};
  requestAnimationFrame(step)}
const easeOut=k=>1-Math.pow(1-k,4);

/* Gewinn-Feedback: Münzen bei Gewinn, Konfetti bei großem Gewinn,
   Jackpot-Bühne bei 777 und sehr großem Gewinn. Verlust bleibt dezent. */
let casJackT=null;
/* Gewinn-Klang abgestuft wie die Optik: Paar = dezent, kleiner Gewinn =
   Münze, ab 5x Einsatz groß, Jackpot/20x = Fanfare. Verlust bleibt stumm.
   Läuft unabhängig von der Animation (auch bei reduzierter Bewegung). */
function casFb(win,bet,kind){const net=win-bet;
  if(kind==='pair'){fb('ok');return}
  if(net<=0)return;
  fb(kind==='jackpot'||net>=bet*20?'jackpot':net>=bet*5?'big':'coin')}
function casCelebrate(win,bet,kind){casFb(win,bet,kind);
  if(casLess()||typeof document==='undefined'||!document.querySelector('.cas-hero'))return;
  const net=win-bet;
  if(kind==='pair'){if(typeof coinBurst==='function')coinBurst(4);return}
  if(net<=0)return;
  if(typeof coinBurst==='function')coinBurst(Math.min(26,10+Math.round(net/Math.max(1,bet))*2));
  const big=kind==='jackpot'||net>=bet*20;
  if((big||net>=bet*5)&&typeof confetti==='function')confetti();
  if(big){const old=document.querySelector('.cas-jackpot');if(old)old.remove();if(casJackT)clearTimeout(casJackT);
    const o=document.createElement('div');o.className='cas-jackpot';o.setAttribute('role','status');
    o.innerHTML='<div class="cj-card"><small>'+(kind==='jackpot'?'JACKPOT':'GROSSER GEWINN')+'</small><b>+'+eur(net)+'</b><span>Tippen zum Weiterspielen</span></div>';
    const weg=()=>{if(casJackT)clearTimeout(casJackT);o.remove()};o.onclick=weg;document.body.appendChild(o);casJackT=setTimeout(weg,3000)}}

/* ---------- Automat: scrollende Walzen ---------- */
const REELH=96;
function reelHtml(i){let cells,off;
  if(casSpin){cells=casSpin.strips[i];off=-(cells.length-1)*REELH}
  else{cells=['kirsche',slotRes[i]];off=-REELH}
  return '<div class="reel'+(casWinLine&&!casSpin?' win':'')+'"><div class="strip" id="strip'+i+'" style="transform:translateY('+off+'px)">'+
    cells.map(k=>'<div class="cell">'+symSvg(k)+'</div>').join('')+'</div></div>'}
function spin(){if(!betOk())return;casBusy=true;const bet=casBet;p.money-=bet;casWinLine=false;casMsg='Die Walzen drehen sich …';casMsgK='';
  let r=[wsym(),wsym(),wsym()];if(p.cheat){const k=pick(['glocke','bar','stern','stern','sieben']);r=[k,k,k]}
  /* Streifen von oben nach unten: Füller, Ergebnis, Zufallssymbole, bisheriges Symbol.
     Gestartet wird beim bisherigen Symbol, gestoppt wird exakt auf dem Ergebnis. */
  const strips=r.map((fin,i)=>{const cells=[wsym(),fin];for(let j=0;j<9+i*4;j++)cells.push(wsym());cells.push(slotRes[i]);return cells});
  casSpin={res:r,bet,strips};render();
  const durs=[950,1350,1750];
  casAnimate(durs[2],'reels',k=>{const t=k*durs[2];
    strips.forEach((cells,i)=>{const el=document.getElementById('strip'+i);if(!el)return;
      const kk=Math.min(1,t/durs[i]),from=-(cells.length-1)*REELH;
      el.style.transform='translateY('+(from+(-REELH-from)*(1-Math.pow(1-kk,3)))+'px)';
      if(kk>=1&&el.parentElement&&!el.parentElement.classList.contains('stop'))el.parentElement.classList.add('stop')})},
  ()=>{slotRes=r;casSpin=null;let win=0,kind='lose';
    if(r[0]===r[1]&&r[1]===r[2]){win=bet*SYMS.find(s=>s.k===r[0]).x;kind=r[0]==='sieben'?'jackpot':'win'}
    else if(r[0]===r[1]||r[1]===r[2]||r[0]===r[2]){win=bet;kind='pair'}
    casWinLine=win>0;casSettle(win,bet);
    casMsg=kind==='jackpot'?'JACKPOT! '+eur(win)+'!':kind==='win'?'Gewinn: '+eur(win)+'!':kind==='pair'?'Paar! Einsatz zurück.':'Leider nichts. Nochmal?';
    casMsgK=kind;casBusy=false;save();render();casCelebrate(win,bet,kind);
    if(kind==='jackpot'){try{ach('casino')}catch(e){errLog(e)}}});
}

/* ---------- Roulette: drehendes Rad mit Kugel ---------- */
function rlWheelSvg(){const step=360/37,rot=casRl?casRl.rot:rlRot,ba=casRl?casRl.ball:rlBall,br=casRl?casRl.ballR:77;
  const pt=(r,a)=>{const rad=a*Math.PI/180;return (100+r*Math.sin(rad)).toFixed(1)+' '+(100-r*Math.cos(rad)).toFixed(1)};
  let s='<svg class="rlwheel" viewBox="0 0 200 200" role="img" aria-label="Roulette-Rad">';
  s+='<circle cx="100" cy="100" r="98" fill="#3A2410"/><circle cx="100" cy="100" r="95" fill="none" stroke="#C9A227" stroke-width="2.5"/>';
  s+='<g id="rlwheel" transform="rotate('+rot.toFixed(2)+' 100 100)">';
  RLORDER.forEach((n,i)=>{const a=i*step,a0=a-step/2,a1=a+step/2,col=n===0?'#1E9E6A':rcol(n)==='rot'?'#D7263D':'#232733';
    s+='<path d="M'+pt(93,a0)+' A93 93 0 0 1 '+pt(93,a1)+' L'+pt(60,a1)+' A60 60 0 0 0 '+pt(60,a0)+' Z" fill="'+col+'" stroke="#C9A227" stroke-width=".6"/>';
    s+='<text transform="rotate('+a.toFixed(2)+' 100 100)" x="100" y="24" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">'+n+'</text>'});
  s+='<circle cx="100" cy="100" r="59" fill="#0E3D27"/><circle cx="100" cy="100" r="59" fill="none" stroke="#C9A227" stroke-width="2"/>';
  for(let i=0;i<4;i++)s+='<rect x="97.5" y="46" width="5" height="108" rx="2.5" fill="#C9A227" opacity=".55" transform="rotate('+(i*45)+' 100 100)"/>';
  s+='<circle cx="100" cy="100" r="17" fill="#C9A227"/><circle cx="100" cy="100" r="13" fill="#0E3D27"/></g>';
  const bx=100+br*Math.sin(ba*Math.PI/180),by=100-br*Math.cos(ba*Math.PI/180);
  if(casRl||rlLast!=null)s+='<circle id="rlball" cx="'+bx.toFixed(1)+'" cy="'+by.toFixed(1)+'" r="5" fill="#fff" stroke="#B9BEC9" stroke-width="1"/>';
  s+='<path d="M100 0l7 11h-14z" fill="#F6D365"/>';
  s+='<text id="rlhub" x="100" y="100" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="900" fill="#F6D365" font-family="Nunito,sans-serif">'+(casRl?'…':rlLast==null?'?':rlLast)+'</text>';
  return s+'</svg>'}
function rlWins(n,b){if(b==='zahl')return n===rlNum;if(n===0)return false;return b==='rot'?rcol(n)==='rot':b==='schwarz'?rcol(n)==='schwarz':b==='gerade'?n%2===0:b==='ungerade'?n%2===1:b==='tief'?n<=18:n>=19}
function rlSpin(){if(!betOk())return;casBusy=true;const bet=casBet,b=rlBet;p.money-=bet;let n=R(0,36);
  if(p.cheat){const ok=[];for(let i=0;i<=36;i++)if(rlWins(i,b))ok.push(i);n=pick(ok)}
  casMsg='Die Kugel rollt …';casMsgK='';
  const step=360/37,idx=RLORDER.indexOf(n),from=rlRot;
  /* Zielwinkel: Die gezogene Zahl landet exakt oben unter dem Zeiger. */
  const base=from+360*5,to=base+(((-idx*step-base)%360)+360)%360;
  const ballFrom=rlBall,ballTo=ballFrom-(((ballFrom%360)+360)%360)-360*7;
  casRl={n,bet,b,rot:from,ball:ballFrom,ballR:90};render();
  casAnimate(3400,'rlwheel',k=>{const e=easeOut(k);
    casRl.rot=from+(to-from)*e;casRl.ball=ballFrom+(ballTo-ballFrom)*e;
    const drop=clamp((k-.7)/.3,0,1);casRl.ballR=90-13*(drop*drop*(3-2*drop))+(k>.7&&k<1?Math.sin(k*90)*1.2*(1-k):0);
    const w=document.getElementById('rlwheel');if(w)w.setAttribute('transform','rotate('+casRl.rot.toFixed(2)+' 100 100)');
    const bl=document.getElementById('rlball');if(bl){const rad=casRl.ball*Math.PI/180;
      bl.setAttribute('cx',(100+casRl.ballR*Math.sin(rad)).toFixed(1));bl.setAttribute('cy',(100-casRl.ballR*Math.cos(rad)).toFixed(1))}},
  ()=>{rlRot=((to%360)+360)%360;rlBall=0;casRl=null;
    const w=rlWins(n,b)?bet*RLB[b][1]:0;casSettle(w,bet);rlHist.unshift(n);rlHist=rlHist.slice(0,12);rlLast=n;
    casMsg=(w?'Gewinn: '+eur(w)+'!':'Verloren.')+' Die Kugel liegt auf '+n+(n?' '+(rcol(n)==='rot'?'Rot':'Schwarz'):'')+'.';
    casMsgK=w?'win':'lose';casBusy=false;save();render();casCelebrate(w,bet,w?'win':'lose')});
}

/* ---------- Blackjack: Tisch, Fächer, Umdrehen, sichtbares Ziehen ---------- */
const cval=c=>c.r==='A'?11:['B','D','K','10'].includes(c.r)?10:+c.r;
function hval(h){let t=h.reduce((s,c)=>s+cval(c),0),a=h.filter(c=>c.r==='A').length;while(t>21&&a){t-=10;a--}return t}
function newDeck(){const d=[];for(let k=0;k<4;k++)for(const s of SUITS)for(const r of RANKS)d.push({r,s});return shuffle(d)}
function take(pred){const i=bj.deck.findIndex(pred);return i>=0?bj.deck.splice(i,1)[0]:bj.deck.pop()}
const bjDrawDealer=()=>p.cheat?take(c=>hval(bj.dh.concat([c]))>21):bj.deck.pop();
function bjDeal(){if(bj&&bj.st!=='done')return;if(!betOk())return;p.money-=casBet;
  bj={deck:newDeck(),ph:[],dh:[],bet:casBet,st:'play',flip:false,flipOpen:false,seenP:0,seenD:0,settled:false};casMsg='';casMsgK='';
  if(p.cheat){bj.dh=[take(c=>c.r==='6'),take(c=>cval(c)===10)];bj.ph=[take(c=>cval(c)===10),take(c=>['8','9','A'].includes(c.r))]}
  else{bj.ph.push(bj.deck.pop());bj.dh.push(bj.deck.pop());bj.ph.push(bj.deck.pop());bj.dh.push(bj.deck.pop())}
  if(hval(bj.ph)===21)return bjEnd();save();render()}
function bjHit(){if(!bj||bj.st!=='play')return;bj.ph.push(p.cheat?take(c=>hval(bj.ph.concat([c]))<=21):bj.deck.pop());if(hval(bj.ph)>21)return bjEnd();if(hval(bj.ph)===21)return bjStand();render()}
function bjDouble(){if(!bj||bj.st!=='play'||bj.ph.length!==2||p.money<bj.bet)return;
  const lim=casLimit();if(lim>0&&((p.yr&&p.yr.casino)||0)-bj.bet*2<-lim){toast('Dein Verlustlimit lässt das Verdoppeln nicht zu.');return}
  p.money-=bj.bet;bj.bet*=2;bj.ph.push(p.cheat?take(c=>hval(bj.ph.concat([c]))<=21):bj.deck.pop());if(hval(bj.ph)>21)return bjEnd();bjStand()}
function bjStand(){if(!bj||bj.st!=='play')return;
  if(casLess()){bj.flip=true;bj.flipOpen=true;while(hval(bj.dh)<17)bj.dh.push(bjDrawDealer());bjEnd();return}
  bj.st='dealer';casBusy=true;bj.flip=true;bj.flipOpen=false;render();
  /* Verdeckte Karte dreht sich um, dann zieht die Bank Karte für Karte. */
  requestAnimationFrame(()=>requestAnimationFrame(()=>{if(bj){bj.flipOpen=true;const el=document.getElementById('bjhole');if(el)el.classList.add('open')}}));
  const step=()=>{if(!bj||bj.st!=='dealer')return;
    if(!document.getElementById('bjtable')){while(hval(bj.dh)<17)bj.dh.push(bjDrawDealer());bjEnd();return}
    if(hval(bj.dh)<17){bj.dh.push(bjDrawDealer());render();casAnimate(750,'bjtable',()=>{},step)}
    else bjEnd()};
  casAnimate(850,'bjtable',()=>{},step)}
function bjEnd(){if(!bj||bj.settled)return;bj.settled=true;bj.st='done';casBusy=false;
  if(!bj.flip){bj.flip=true;bj.flipOpen=casLess()}
  const pv=hval(bj.ph),dv=hval(bj.dh),pbj=pv===21&&bj.ph.length===2,dbj=dv===21&&bj.dh.length===2;let w=0,t;
  if(pv>21)t='Überkauft mit '+pv+'. Die Bank gewinnt.';else if(pbj&&!dbj){w=bj.bet*2.5;t='Blackjack!'}else if(dv>21){w=bj.bet*2;t='Die Bank hat sich überkauft. Du gewinnst!'}
  else if(pv>dv){w=bj.bet*2;t='Du gewinnst mit '+pv+' gegen '+dv+'!'}else if(pv===dv){w=bj.bet;t='Unentschieden. Einsatz zurück.'}else t='Die Bank gewinnt mit '+dv+' gegen '+pv+'.';
  casSettle(w,bj.bet);casMsg=t+(w>bj.bet?' +'+eur(w-bj.bet):'');casMsgK=w>bj.bet?'win':w===bj.bet?'pair':'lose';save();render();
  if(!bj.flipOpen&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(()=>{if(bj){bj.flipOpen=true;const el=document.getElementById('bjhole');if(el)el.classList.add('open')}}));
  casCelebrate(w,bj.bet,casMsgK)}
const cardH=(c,hid)=>hid?'<span class="pcard back"></span>':'<span class="pcard'+(c.s==='♥'||c.s==='♦'?' red':'')+'"><b>'+c.r+'</b><i>'+c.s+'</i></span>';
function bjHandHtml(hand,seen,isDealer){const n=hand.length;let delay=0;
  const h=hand.map((c,i)=>{const r=((i-(n-1)/2)*5).toFixed(1),y=(Math.abs(i-(n-1)/2)*3).toFixed(1);
    const neu=i>=seen,dl=neu?' deal" style="--r:'+r+'deg;--y:'+y+'px;animation-delay:'+(delay++*160)+'ms':'" style="--r:'+r+'deg;--y:'+y+'px';
    if(isDealer&&i===1)return '<span class="pcard hole'+(bj.flipOpen?' open':'')+dl+'" id="bjhole"><span class="face fback"></span><span class="face ffront'+(c.s==='♥'||c.s==='♦'?' red':'')+'"><b>'+c.r+'</b><i>'+c.s+'</i></span></span>';
    return '<span class="pcard'+(c.s==='♥'||c.s==='♦'?' red':'')+dl+'"><b>'+c.r+'</b><i>'+c.s+'</i></span>'}).join('');
  return h}

/* ---------- Einsatz-Schnellwahl und Verlustlimit ---------- */
function casPctBet(pct){const raw=Math.max(0,p.money)*pct/100,step=raw>=10000?1000:raw>=1000?100:raw>=100?10:1;
  return Math.max(1,Math.min(Math.floor(Math.max(0,p.money))||1,Math.max(10,Math.round(raw/step)*step)))}
HOOK.on('act',(id,arg)=>{
  if(id==='betpct'){if(casBusy||(bj&&bj.st==='play'))return 1;casBet=casPctBet(+arg);render();return 1}
  if(id==='caslimit'){if(casBusy||!p)return 1;const steps=[0,1000,5000,25000,100000],cur=casLimit(),nx=steps[(steps.indexOf(cur)+1)%steps.length];
    if(!p.casino)p.casino={won:0,lost:0};p.casino.limit=nx;save();render();
    toast(nx?'Verlustlimit: '+eur(nx)+' pro Jahr':'Verlustlimit aus');return 1}
},50,'casino');

function viewCasino(){
  let h='<section class="cas-hero"><button class="cas-logo" data-a="cheat">Casino Goldküste'+(p.cheat?'<i class="cstar" aria-hidden="true">★</i>':'')+'</button>';
  if(p.age<18)return h+'<p>Zutritt ab 18 Jahren.</p></section>';
  if(p.prison)return h+'<p>Aus dem Gefängnis kommst du hier nicht rein.</p></section>';
  const yr=(p.yr&&p.yr.casino)||0,sgn=v=>(v>0?'+':'')+eur(v),cls=v=>v>0?'pos':v<0?'neg':'';
  h+='<div class="cas-bal"><small>Dein Geld</small><b>'+eur(p.money)+'</b></div>'+
    '<div class="cas-sess"><span>Diese Sitzung <b class="'+cls(casSess)+'">'+sgn(casSess)+'</b></span><span>Dieses Jahr <b class="'+cls(yr)+'">'+sgn(yr)+'</b></span></div>'+
    '<div class="cas-st"><span>Gewonnen <b>'+eur(p.casino.won)+'</b></span><span>Verloren <b>'+eur(p.casino.lost)+'</b></span></div></section>';
  h+='<div class="seg cas-tabs">'+[['automat','Automat'],['roulette','Roulette'],['blackjack','Blackjack']].map(([k,l])=>'<button data-a="castab" data-g="'+k+'" aria-pressed="'+(casTab===k)+'">'+l+'</button>').join('')+'</div>';
  const bets=[10,100,1000,10000,100000];const playing=casTab==='blackjack'&&bj&&bj.st==='play';
  h+='<div class="chips">'+bets.map(b=>'<button class="chipb'+(casBet===b?' on':'')+'" data-a="bet" data-g="'+b+'"'+(playing?' disabled':'')+'>'+(b>=1000?(b/1000)+' Tsd.':b)+'</button>').join('')+'<button class="chipb'+(casBet===Math.floor(p.money)&&casBet>0?' on':'')+'" data-a="bet" data-g="all"'+(playing?' disabled':'')+'>Alles</button></div>';
  h+='<div class="cas-pct"><span>Anteil vom Geld</span>'+[1,5,10].map(pc=>'<button class="pctb'+(casBet===casPctBet(pc)?' on':'')+'" data-a="betpct" data-g="'+pc+'"'+(playing||casBusy?' disabled':'')+'>'+pc+' %<small>'+eur(casPctBet(pc))+'</small></button>').join('')+'</div>';
  const lim=casLimit();
  h+='<p class="note cas-betline">Einsatz: <b>'+eur(casBet)+'</b> · Verlustlimit pro Jahr: <button class="cas-limb" data-a="caslimit"'+(casBusy?' disabled':'')+'>'+(lim?eur(lim):'Aus')+'</button>'+(lim?' <span>(noch '+eur(Math.max(0,lim+yr))+' übrig)</span>':'')+'</p>';
  const msgCls='cmsg'+(casMsg&&casMsgK?' '+casMsgK:'');
  if(casTab==='automat'){
    h+='<section class="card slot"><div class="reels" id="reels"><div class="payline'+(casWinLine&&!casSpin?' on':'')+'"></div>'+[0,1,2].map(reelHtml).join('')+'</div><p class="'+msgCls+'">'+esc(casMsg||'Drei gleiche gewinnen. Ein Paar gibt den Einsatz zurück.')+'</p><button class="btn o big" data-a="spin"'+(casBusy?' disabled':'')+'>Drehen · '+eur(casBet)+'</button>'+
      '<div class="pay">'+SYMS.slice().reverse().map(s=>'<span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'+SYMSVG[s.k]+'</svg>×3 = '+s.x+'×</span>').join('')+'<span>Paar = Einsatz zurück</span></div></section>';
  }
  if(casTab==='roulette'){
    h+='<section class="card rl"><div class="rlwrap">'+rlWheelSvg()+'</div><div class="rlhist">'+rlHist.map(n=>'<i class="c-'+rcol(n)+'">'+n+'</i>').join('')+'</div><p class="'+msgCls+'">'+esc(casMsg||'Worauf setzt du?')+'</p>'+
      '<div class="rlbets">'+Object.keys(RLB).map(k=>'<button class="rlb b-'+k+'" data-a="rlbet" data-g="'+k+'" aria-pressed="'+(rlBet===k)+'">'+RLB[k][0]+'<small>'+RLB[k][1]+'×</small></button>').join('')+'</div>'+
      (rlBet==='zahl'?'<div class="numpick">'+btn('rlnum',rlNum-1,'−','g',rlNum<=0)+'<b class="rlsmall c-'+rcol(rlNum)+'">'+rlNum+'</b>'+btn('rlnum',rlNum+1,'+','g',rlNum>=36)+'</div>':'')+
      '<button class="btn o big" data-a="rl"'+(casBusy?' disabled':'')+'>Kugel werfen · '+eur(casBet)+'</button></section>';
  }
  if(casTab==='blackjack'){
    const play=bj&&bj.st==='play',dealer=bj&&bj.st==='dealer';
    h+='<section class="card bjt" id="bjtable">';
    if(bj){const dVal=play?'Bank':'Bank · '+hval(bj.dh);
      h+='<div class="bjfelt"><div class="bjrow"><small>'+dVal+'</small><div class="hand">'+bjHandHtml(bj.dh,bj.seenD||0,true)+'</div></div>'+
        '<div class="bjpot"><span class="potchips" aria-hidden="true"><i></i><i></i><i></i></span><b>'+eur(bj.bet)+'</b><small>Einsatz</small></div>'+
        '<div class="bjrow"><small>Du · '+hval(bj.ph)+'</small><div class="hand">'+bjHandHtml(bj.ph,bj.seenP||0,false)+'</div></div></div>';
      bj.seenD=bj.dh.length;bj.seenP=bj.ph.length;
    }
    else h+='<p class="cmsg">Komm so nah wie möglich an 21, ohne drüber zu gehen. Die Bank zieht bis 17. Blackjack zahlt 3 zu 2.</p>';
    if(casMsg&&bj&&!play)h+='<p class="'+msgCls+'">'+esc(casMsg)+'</p>';
    h+=play?'<div class="btns" style="justify-content:center">'+btn('bjhit',null,'Karte','o')+btn('bjstand',null,'Halten','')+btn('bjdouble',null,'Verdoppeln','g',bj.ph.length!==2||p.money<bj.bet)+'</div>'
      :dealer?'<p class="cmsg">Die Bank zieht …</p>'
      :'<button class="btn o big" data-a="bjdeal">Austeilen · '+eur(casBet)+'</button>';
    h+='</section>';
  }
  return h+'<p class="note" style="text-align:center">Im echten Leben gewinnt auf Dauer immer das Casino.</p>';
}
