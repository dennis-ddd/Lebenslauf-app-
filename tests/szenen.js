// Szenen v7.0: jede Aktivität hat eine Szene, Kleidung aus dem Shop an der Figur, Begegnungen, Bonus, HOOK bleibt im Test aus.
require('./lib/zufall').seed();
global.setInterval=()=>({});global.clearInterval=()=>{};global.setTimeout=()=>0;global.clearTimeout=()=>{};global.console.warn=()=>{};
const store={};const els={};function el(id){return els[id]||(els[id]={id,innerHTML:'',style:{},children:[],addEventListener(){},classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)},toggle(){}},querySelectorAll:()=>[],querySelector:()=>({focus(){},click(){},addEventListener(){}}),insertAdjacentHTML(){},setAttribute(){},dataset:{},value:''})}
global.document={getElementById:el,addEventListener(){},createElement:()=>({getContext:()=>null}),querySelector:()=>null,body:el('body')};global.window={scrollTo(){}};global.localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}};
const fs=require('fs'),path=require('path');let src=(s=>s.split('<script>')[1].split('</script>')[0])(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8')).trim();
src=src.replace(/^\{/,'').replace(/\}\s*$/,'')+';global.T={SZ,ACTS,SZSETS,SZMG,figSvg,avBodyCols,scnBonus,scnPeople,scnEncApply,scnPickEnc,season,newLife,applyCfg,act,O,HOOK,BUEHNENART,JOBSCENE,JOBS,mgScene,dialogScene,catScene,SCENES,sceneOf,studyScene,buehneHead,setDialog:f=>dialog=f,setStage:f=>stageDialog=f,get p(){return p}};';
eval(src);T.setDialog(()=>{});T.setStage(()=>{});let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
// 1) Abdeckung: jede ACTS-Aktivität und jedes Saison-Event hat eine Szene mit gültigem Set und Minispiel
const ACT_SKIP=[];const miss=Object.keys(T.ACTS).filter(k=>!T.SZ[k]&&!ACT_SKIP.includes(k));ok('Szenen fehlen für '+miss.join(','),!miss.length);
const evs=['kostuem','gluehwein','mandeln','eis','geschenke','umzug','riesenrad','flohmarkt','freibad','grill'];evs.forEach(e=>ok('Event '+e,!!T.SZ['ev:'+e]));
Object.entries(T.SZ).forEach(([k,d])=>{ok('Set '+k,!!T.SZSETS[d.set]);ok('Minispiel '+k,!!T.SZMG[d.mg]);ok('Hinweis '+k,typeof d.hint==='string'&&d.hint.length<80)});
// 2) Gekaufte Kleidung landet an der Figur
T.newLife('Kim','Berger','w',25,false);T.applyCfg({act:6,clock:false,ev:'aus'});const P=T.p;P.look=Object.assign({},P.look,{o:'kleid'});
let c=T.avBodyCols(25,P);ok('Kleid erkannt',c.dress===true);const svg=T.figSvg(P,25,'run',80,176);ok('Kleid gezeichnet',svg.includes('M18 54 L42 54')&&svg.includes(c.top));
P.look.o=undefined;P.look.top='hoodie';c=T.avBodyCols(25,P);const s2=T.figSvg(P,25,'walk',80,176);ok('Oberteilfarbe an der Figur',s2.includes(c.top));ok('kein undefined',!/undefined|NaN/.test(s2));
['run','walk','bike','sit','sleep','dance','lift','swim','skate','car','sneak','stand'].forEach(po=>[1,6,14,40,80].forEach(a=>{const h=T.figSvg(P,a,po,80,176);ok('Figur '+po+' '+a,h.startsWith('<g class="fig')&&!/undefined|NaN/.test(h))}));
// 3) Hintergründe rendern ohne Fehler (Tag und Nacht)
Object.entries(T.SZSETS).forEach(([k,S])=>{const t=S.tile(0,1)+S.tile(0,0);ok('Set '+k,!/undefined|NaN/.test(t))});
// 4) Im Test (kein DOM) übernimmt die Szene nicht: act läuft direkt
const a0=T.p.act;T.act('jog');ok('ohne DOM direkt ausgeführt',T.p.act===a0-1);
// 5) Bonus: 3 Sterne voll, 2 halb, 1 nichts, 0 Glück -1
const g0=T.p.st.ge;let b=T.scnBonus({b:{ge:3}},3);ok('Bonus 3',b.ge===3&&T.p.st.ge===Math.min(100,g0+3));b=T.scnBonus({b:{ge:3}},2);ok('Bonus 2',b.ge===2);b=T.scnBonus({b:{ge:3}},1);ok('Bonus 1',!b.ge);b=T.scnBonus({b:{ge:3}},0);ok('Malus 0',b.gl===-1);b=T.scnBonus({b:{},risk:1},0);ok('kein Malus bei Risiko',!b.gl);
// 6) Begegnungen: Kindheitsfreund auf dem Weihnachtsmarkt bevorzugt, gleiche Person max. 1× pro Jahr
T.newLife('Kim','Berger','w',8,false);const p=T.p;p.fk=p.fk||[];p.fk.push({id:'x1',n:'Lena',g:'w',cl:60,since:6,from:'im Kindergarten',mem:[],tr:'treu',d:0,met:5,st:{mar:0,kids:0,far:0}},{id:'x2',n:'Tom',g:'m',cl:60,since:7,mem:[],tr:'treu',d:0,met:5,st:{mar:0,kids:0,far:0}});
let L=T.scnPeople('ev:mandeln');const lena=L.find(x=>x.n==='Lena');ok('Kindheitsfreundin dabei',!!lena&&lena.w>3);ok('Satz erinnert an früher',/Kindergarten/.test(lena.line));
p.chats['fk_x1']=p.chats['fk_x1']||{msgs:[],un:0};const cl0=p.fk[0].cl;T.scnEncApply(lena,'talk','ev:mandeln');ok('Reden stärkt Freundschaft',p.fk[0].cl===cl0+8);
L=T.scnPeople('ev:mandeln');ok('dieses Jahr nicht nochmal',!L.find(x=>x.n==='Lena'));
const tom=T.scnPeople('jog').find(x=>x.n==='Tom');T.scnEncApply(tom,'ignore','jog');ok('Ignorieren kostet',p.fk[1].cl===54);
const n0=(p.fk||[]).length;let added=0;for(let i=0;i<20;i++){p.scnMet={};const r=T.scnEncApply({id:'neu',n:'Mia'+i,g:'w',kind:'neu',line:''},'talk','jog');if(/Freundeskreis/.test(r))added++}ok('Fremde werden manchmal Freunde',added>3&&added<20);
let hits=0;for(let i=0;i<400;i++){p.scnMet={};if(T.scnPickEnc('jog'))hits++}ok('Begegnung beim Joggen ca. jedes 3. Mal ('+hits+'/400)',hits>80&&hits<180);
ok('keine Begegnung beim Lernen',!T.scnPickEnc('lernen'));
// 7) Szenen-Hintergründe: Bühnen für Beruf/Schule/Minispiele, deterministisch, ohne Save-Daten
const BK=Object.keys(T.BUEHNENART);ok('mindestens 12 Bühnen',BK.length>=12);
BK.forEach(k=>{const svg=T.SCENES[k];ok('Bühne '+k,!!svg&&svg.includes('aria-hidden="true"')&&!/undefined|NaN/.test(svg));
  ok('Bühnen-Set '+k,!!T.SZSETS[k]&&!/undefined|NaN/.test(T.SZSETS[k].tile(0,0)));
  ok('Kopfbereich '+k,T.buehneHead(k).includes('class="scene buehne"'))});
ok('kein Kopfbereich ohne Ort',T.buehneHead(null)===''&&T.buehneHead('gibtsnicht')==='');
T.JOBS.forEach(j=>ok('Berufsbühne '+j.id,!!T.SCENES[T.JOBSCENE[j.id]]));
['sport','pol'].forEach(id=>ok('Karrierebühne '+id,!!T.SCENES[T.JOBSCENE[id]]));
T.newLife('Kim','Berger','w',30,false);const pp=T.p;pp.job={id:'mecha',t:'Mechatroniker/in',pay:38000,part:false,yrs:2,perf:50};
ok('Schicht Werkstatt',T.mgScene('auto','Schicht: Werkstatt')==='werkstatt');
pp.job={id:'koch',t:'Koch/Köchin',pay:32000,part:false,yrs:2,perf:50};
ok('Schicht Küche trotz Folge-Typ',T.mgScene('folge','Schicht: Arbeitsschritte')==='kueche');
pp.job={id:'polizei',t:'Polizist/in',pay:45000,part:false,yrs:2,perf:50};
ok('Verfolgung Wache',T.mgScene('route','Verfolgung')==='wache');ok('Zellenkontrolle Knast',T.mgScene('streit','Zellenkontrolle')==='knast');
pp.job=null;pp.school='Gymnasium';pp.study=null;
ok('Quiz in der Schule Klassenzimmer',T.mgScene('quiz','Quiz')==='klassenzimmer');
ok('Prüfung Schule Klassenzimmer',T.mgScene('quiz','Semesterprüfung')==='klassenzimmer');
pp.school=null;pp.study={f:'Medizin',left:2,sc:[]};
ok('Medizin-Prüfung Labor',T.mgScene('quiz','Semesterprüfung')==='labor'&&T.studyScene()==='labor');
pp.study={f:'Architektur',left:2,sc:[]};ok('Architektur Baustelle',T.studyScene()==='baustelle');pp.study=null;
ok('Praktische Prüfung Fahrt',T.mgScene('reakt','Praktische Prüfung')==='fahrt');
ok('Spieltag Stadion',T.mgScene('elfer','Spieltag')==='stadion');
ok('explizite Bühne gewinnt',T.mgScene('auto','Schicht: Werkstatt',{buehne:'labor'})==='labor');
ok('Dialog Schichtende Beruf',T.dialogScene('Schicht beendet')===null||!!T.SCENES[T.dialogScene('Schicht beendet')]);
pp.job={id:'pflege',t:'Pflegefachkraft',pay:39000,part:false,yrs:1,perf:50};
ok('Dialog Schichtende Klinikraum',T.dialogScene('Schicht beendet')==='klinikraum');
ok('Interview-Bühne nach Beruf',T.dialogScene('Vorstellungsgespräch: Mechatroniker/in')==='werkstatt');
ok('Karriere-Ereignis Berufsraum',T.catScene({cat:'Karriere',t:'Ärger',x:'Im Team'})==='klinikraum');
ok('Gesundheit Behandlungsraum',T.catScene({cat:'Gesundheit',t:'Warnschuss',x:'Beim Arzt'})==='klinikraum');
ok('Gesundheit Notfall Klinik außen',T.catScene({cat:'Gesundheit',t:'Notfall',x:'Ins Krankenhaus'})==='klinik');
ok('Jugend Schule Klassenzimmer',T.catScene({cat:'Jugend',t:'Ärger',x:'Der Lehrer in der Schule'})==='klassenzimmer');
ok('Stichwort Werkstatt',T.sceneOf({t:'Auto kaputt',x:'In der Werkstatt'})==='werkstatt');
ok('Stichwort Baustelle',T.sceneOf({t:'Lärm',x:'Die Baustelle vor dem Haus'})==='baustelle');
ok('Arzt-Szene Klinikraum',T.SZ.arzt.set==='klinikraum'&&T.SZ.clown.set==='klassenzimmer');
console.log('Szenen',Object.keys(T.SZ).length,'Sets',Object.keys(T.SZSETS).length,'Minispiele',Object.keys(T.SZMG).length);console.log('errors',errs);process.exit(errs?1:0);
