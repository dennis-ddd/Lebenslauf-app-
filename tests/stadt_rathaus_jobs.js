const {T,ok,finish,adult,casinoCheat}=require('./lib/gp_harness');
let p=adult(40);p.money=500000;
const RH=global.window.__rathaus;
ok('Modul geladen',!!RH);
ok('Cheat unverändert',casinoCheat()===true);
ok('24 Orte unverändert',T.PLACES.length===24);
ok('Alter Save ohne rh bekommt Defaults',RH.ensure().demoY===-99&&Array.isArray(RH.ensure().hist));
ok('Hansebank Stufe 1 (Übersicht)',RH.tier1.includes('bank')&&RH.tier1.includes('jobcenter'));
/* Jobs geordnet + ☆-Detail für alle */
RH.setMayorDetail(false);RH.setFilter('alle');RH.setJobDetail(null);
let board=RH.jobsBoard();
ok('Board mit Bürgermeister kompakt',/Bürgermeister\/in &amp; Stadtplanung/.test(board)&&/rh_star_mayor/.test(board));
ok('Stadtplanung nicht riesig zu Beginn',!/Mehr Polizei/.test(board));
RH.setMayorDetail(true);
ok('☆ öffnet Stadtplanung-Detail',/Mehr Polizei/.test(RH.jobsBoard()));
RH.setMayorDetail(false);
ok('Alle 23 Jobs im Board',T.PLACES.length===24&&
  ['Zeitungszusteller/in','Kassierer/in','Bankkaufmann/-frau','Ärztin/Arzt','Influencer/in','Profisportler/in']
  .every(t=>board.includes(t)));
ok('☆ an jedem Job (23 Basis + Wärter/Berater)',(board.match(/data-a="rh_job_info"/g)||[]).length>=23);
const arzt={id:'arzt',t:'Ärztin/Arzt',pay:90000,min:24,deg:'Medizin'};
ok('Job-Detail Arbeitsplatz+Voraussetzung',/Klinikum/.test(RH.jobDetail(arzt))&&/Studium Medizin/.test(RH.jobDetail(arzt)));
RH.setFilter('studium');board=RH.jobsBoard();
ok('Filter Studium ordnet',board.includes('Ärztin/Arzt')&&!board.includes('Kassierer/in'));
RH.setFilter('alle');
let jobsHtml=T.viewApp('jobs');
ok('Jobs-App transformiert (keine alte fdj-Karte)',/rh-jobs/.test(jobsHtml)&&!/card fdj/.test(jobsHtml));
ok('Jobs-App ☆-Details',(jobsHtml.match(/data-a="rh_job_info"/g)||[]).length>=23);
/* Stadt/Rathaus in der Ansicht */
RH.setOpen(false);
ok('Stadt zeigt Rathaus-Karte',/Rathaus/.test(T.viewApp('stadt'))&&/rh_open/.test(T.viewApp('stadt')));
RH.setOpen(true);
let card=RH.card();
ok('Rathaus-Karte Heiraten/Kandidieren/Protest',/Heiraten/.test(card)&&/Bürgermeister/.test(card)&&/Proteste/.test(card));
RH.setOpen(false);
/* Kandidieren über bestehende Wege */
p.pol=null;ok('Ohne Partei: Weg starten',RH.cand().ok);
p.pol={party:0,lvl:1,pop:55,camp:0,next:null};
ok('Stadtrat kandidiert als Bürgermeister',RH.cand().ok&&p.pol.next===p.age+1);
ok('Doppel-Kandidatur abgelehnt',!RH.cand().ok);
p.pol.next=null;
/* Heiraten im Rathaus */
p.partner={name:'Alex Sommer',rel:100,mar:false};p.sk.charme=100;const m0=p.money;
ok('Heiraten im Rathaus',RH.marry().ok&&p.partner.mar===true&&p.money<m0);
ok('Doppelt heiraten abgelehnt',!RH.marry().ok);
/* Protest-Chain */
ok('Ungültiges Thema abgelehnt',!RH.protestStart('Quatsch').ok);
let r=RH.protestStart(RH.themes[0]);
ok('Protest angemeldet',r.ok&&RH.ensure().protest.thema===RH.themes[0]);
ok('Zweiter Protest parallel abgelehnt',!RH.protestStart(RH.themes[1]).ok);
const leute0=RH.ensure().protest.leute;
p.sm={h:'@kim',fol:20000,likes:0,posts:[],nposts:0,trust:80,active:true};
for(const k of['freunde','familie','klick','zeitung'])
  ok('Chain-Schritt '+k,RH.protestStep(k).ok);
ok('Chain wächst Leute',RH.ensure().protest.leute>leute0+50);
ok('Chain-Schritt doppelt abgelehnt',!RH.protestStep('klick').ok);
ok('Klick-Post entstanden',p.sm.posts.length===1&&/Protest/.test(p.sm.posts[0].cap));
ok('Zeitung berichtet',p.news.some(n=>/Protest angemeldet/.test(n.t)));
ok('Freunde/Familie angeschrieben',
  (p.chats.freund.msgs||[]).some(m=>/Protest/.test(m.t))&&
  (p.chats.mama.msgs||[]).some(m=>/Protest/.test(m.t)));
r=RH.protestGo();
ok('Zum eigenen Protest gehen',r.ok&&RH.ensure().protest===null&&RH.ensure().demoY===p.age);
ok('Zweiter Protestgang im Jahr abgelehnt',!RH.demoGo().ok);
p.age++;ok('Nächstes Jahr zu Protest gehen',RH.demoGo().ok);
p.age=15;ok('Protest anmelden erst ab 16',!RH.protestStart(RH.themes[2]).ok);p.age=41;
/* Akzentfarbe pro App über Render-Hook */
T.act('goto','jobs');
ok('App-Akzent gesetzt',global.document.body.dataset.rhapp==='jobs');
ok('Save JSON Rundreise',JSON.parse(JSON.stringify(p.rh)).demoY===RH.ensure().demoY);
finish();
