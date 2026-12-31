// Prüft die Build-Prüfungen in build.py: guter Stand baut in der festen
// Reihenfolge aus src/manifest.json, kaputter Stand bricht ab
// und lässt index.html unverändert. Läuft in einem Temp-Ordner mit
// Mini-Modulen unter den echten Dateinamen, fasst das echte Spiel nicht an.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
let errors=0;const ok=(c,m)=>{if(!c){errors++;console.log('FEHLER',m)}};
const t=fs.mkdtempSync(path.join(os.tmpdir(),'build-pruefung-'));
fs.mkdirSync(path.join(t,'src','js'),{recursive:true});fs.mkdirSync(path.join(t,'src','css'),{recursive:true});
const buildPy=fs.readFileSync(path.join(__dirname,'..','build.py'),'utf8');
fs.writeFileSync(path.join(t,'build.py'),buildPy);
fs.copyFileSync(path.join(__dirname,'..','src','manifest.json'),path.join(t,'src','manifest.json'));
// Feste Reihenfolge aus dem Manifest lesen, damit der Test nie veraltet.
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'..','src','manifest.json'),'utf8'));
const cssListe=manifest.css,jsListe=manifest.js;
ok(cssListe.length>0&&jsListe.length>0,'Reihenfolge-Listen im Manifest gefunden');
ok(manifest.bundleBudgetBytes>0,'Bundle-Budget im Manifest');
ok(new Set(cssListe).size===cssListe.length&&new Set(jsListe).size===jsListe.length,'keine Dopplungen in den Listen');
const w=(p,s)=>fs.writeFileSync(path.join(t,p),s);
const bau=()=>{try{execFileSync('python3',[path.join(t,'build.py')],{stdio:'pipe'});return 0}
  catch(e){return e.status||1}};
w('src/shell.html','<style>@@CSS@@</style><script>@@JS@@</script>');
cssListe.forEach((f,i)=>w('src/css/'+f,'.css-marker-'+i+'{--f:"'+f+'"}'+(i===0?'body{margin:0}':'')+'\n'));
jsListe.forEach((f,i)=>w('src/js/'+f,'//JS:'+f+'\n'+
  (i===0?'function a(){return 1}\nconst QEV={};QEV.x=()=>1;\n':
   i===1?'function b(){return a()}\nconst o=QEV.x;QEV.x=()=>o();\n':''))); // Hülle ist erlaubt
ok(bau()===0,'guter Stand muss bauen');
const gut=fs.readFileSync(path.join(t,'index.html'),'utf8');
ok(gut.includes('function b()')&&gut.includes('body{margin:0}'),'index.html enthält CSS und JS');
// Reihenfolge-Beweis: Marker stehen exakt in Listen-Reihenfolge, nicht alphabetisch geraten.
const inReihenfolge=(marker,liste)=>{let pos=-1;
  for(const f of liste){const p=gut.indexOf(marker+f);if(p<0||p<pos)return false;pos=p}return true};
ok(inReihenfolge('--f:"',cssListe),'CSS steht in fester Reihenfolge (Marker ist Regel, kein Kommentar: CSS-Diaet strippt Kommentare)');
ok(inReihenfolge('//JS:',jsListe),'JS steht in fester Reihenfolge');
const zweites='src/js/'+jsListe[1];
const kaputt=(datei,inhalt,m)=>{const alt=fs.readFileSync(path.join(t,datei),'utf8');w(datei,inhalt);
  ok(bau()!==0,m+' muss abbrechen');
  ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,m+': index.html darf sich nicht ändern');
  w(datei,alt)};
kaputt(zweites,'function a(){return 2}\n','doppelte Funktion');
kaputt(zweites,'QEV.x=()=>2;\n','doppeltes Ereignis QEV.x');
kaputt(zweites,'const QEV={};\n','doppeltes const (Syntaxprüfung)');
kaputt(zweites,'function b( {\n','Syntaxfehler');
kaputt(zweites,'  \n','leeres Modul');
kaputt('src/shell.html','<script>@@JS@@</script>','fehlender Platzhalter @@CSS@@');
// Neues Modul ohne Listeneintrag darf nie still alphabetisch einsortiert werden.
w('src/js/99_nicht_eingetragen.js','function c(){return 3}\n');
ok(bau()!==0,'Modul ohne Listeneintrag muss abbrechen');
ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,'ohne Listeneintrag: index.html darf sich nicht ändern');
fs.rmSync(path.join(t,'src/js/99_nicht_eingetragen.js'));
// Listeneintrag ohne Datei muss ebenfalls abbrechen.
fs.renameSync(path.join(t,zweites),path.join(t,'weggelegt.js'));
ok(bau()!==0,'fehlende Datei zum Listeneintrag muss abbrechen');
ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,'fehlende Datei: index.html darf sich nicht ändern');
fs.renameSync(path.join(t,'weggelegt.js'),path.join(t,zweites));
ok(bau()===0,'nach Reparatur muss der Build wieder laufen');
ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,'Build-Ergebnis bleibt bit-identisch');
// Bundle-Budget: Mini-Budget muss abbrechen und index.html unverändert lassen.
{const mp=path.join(t,'src','manifest.json'),alt=fs.readFileSync(mp,'utf8');
 const mm=JSON.parse(alt);mm.bundleBudgetBytes=10;fs.writeFileSync(mp,JSON.stringify(mm));
 ok(bau()!==0,'Bundle-Budget muss abbrechen');
 ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,'Budget: index.html darf sich nicht ändern');
 fs.writeFileSync(mp,alt);ok(bau()===0,'nach Budget-Reparatur baut es wieder')}
fs.rmSync(t,{recursive:true,force:true});
console.log('errors',errors);process.exit(errors?1:0);
