// Prüft v7.24: Spotlight-Tutorial (19 Schritte, Stadt-Sperre) + Balance-Texte.
const fs=require('fs'),path=require('path');
const code=fs.readFileSync(path.join(__dirname,'..','src/js/52_spotlight_tutorial.js'),'utf8');
const cssFile=fs.readdirSync(path.join(__dirname,'..','src/css')).find(f=>f.includes('spotlight'));
const css=fs.readFileSync(path.join(__dirname,'..','src/css',cssFile),'utf8');
const upd=fs.readFileSync(path.join(__dirname,'..','src/js/29_updates.js'),'utf8');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
ok('19 Schritte',(code.match(/phase:/g)||[]).length===19);
['Einstellungen','Untere Leiste','Wichtigste Apps','Stadtfunktionen'].forEach(p=>
  ok('Phase '+p,code.includes("phase:'"+p+"'")));
ok('Ehrliche Aktionen-Erklärung',code.includes('Reich wirst du durch Ausbildung und Job, nicht durch Aktionen'));
ok('Weiter/Zurück/Überspringen',code.includes('Zurück')&&code.includes('Überspringen')&&code.includes('Weiter'));
ok('Fortschritt',code.includes('spot-bar')&&code.includes('Schritt '));
ok('Stadt-Sperre funktional goto',code.includes("id==='goto'&&arg!=='stadt'"));
ok('Stadt-Sperre Klick-Capture',code.includes("addEventListener('click'")&&code.includes('stopPropagation'));
ok('Nur Stadt offen Text',code.includes('nur die Stadt offen'));
ok('Spotlight CSS',css.includes('.spot-on')&&css.includes('.spot-overlay')&&css.includes('.spot-lock'));
ok('Version 7.24',upd.includes("v:'7.24'"));
console.log(errs?errs+' Fehler':'spotlight_tutorial ok');
process.exit(errs?1:0);
