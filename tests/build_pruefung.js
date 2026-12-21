// Prüft die Build-Prüfungen in build.py: guter Stand baut, kaputter Stand
// bricht ab und lässt index.html unverändert. Läuft in einem Temp-Ordner
// mit Mini-Modulen, fasst das echte Spiel nicht an.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
let errors=0;const ok=(c,m)=>{if(!c){errors++;console.log('FEHLER',m)}};
const t=fs.mkdtempSync(path.join(os.tmpdir(),'build-pruefung-'));
fs.mkdirSync(path.join(t,'src','js'),{recursive:true});fs.mkdirSync(path.join(t,'src','css'),{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','build.py'),path.join(t,'build.py'));
const w=(p,s)=>fs.writeFileSync(path.join(t,p),s);
const bau=()=>{try{execFileSync('python3',[path.join(t,'build.py')],{stdio:'pipe'});return 0}
  catch(e){return e.status||1}};
w('src/shell.html','<style>@@CSS@@</style><script>@@JS@@</script>');
w('src/css/a.css','body{margin:0}');
w('src/js/01_a.js','function a(){return 1}\nconst QEV={};QEV.x=()=>1;\n');
w('src/js/02_b.js','function b(){return a()}\nconst o=QEV.x;QEV.x=()=>o();\n'); // Hülle ist erlaubt
ok(bau()===0,'guter Stand muss bauen');
const gut=fs.readFileSync(path.join(t,'index.html'),'utf8');
ok(gut.includes('function b()')&&gut.includes('body{margin:0}'),'index.html enthält CSS und JS');
const kaputt=(datei,inhalt,m)=>{const alt=fs.readFileSync(path.join(t,datei),'utf8');w(datei,inhalt);
  ok(bau()!==0,m+' muss abbrechen');
  ok(fs.readFileSync(path.join(t,'index.html'),'utf8')===gut,m+': index.html darf sich nicht ändern');
  w(datei,alt)};
kaputt('src/js/02_b.js','function a(){return 2}\n','doppelte Funktion');
kaputt('src/js/02_b.js','QEV.x=()=>2;\n','doppeltes Ereignis QEV.x');
kaputt('src/js/02_b.js','const QEV={};\n','doppeltes const (Syntaxprüfung)');
kaputt('src/js/02_b.js','function b( {\n','Syntaxfehler');
kaputt('src/js/02_b.js','  \n','leeres Modul');
kaputt('src/shell.html','<script>@@JS@@</script>','fehlender Platzhalter @@CSS@@');
ok(bau()===0,'nach Reparatur muss der Build wieder laufen');
fs.rmSync(t,{recursive:true,force:true});
console.log('errors',errors);process.exit(errors?1:0);
