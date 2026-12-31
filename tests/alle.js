// Führt alle Tests aus und fasst zusammen:  node tests/alle.js
// Zufallsabhängige Tests laufen mit festem Seed (tests/lib/zufall.js), Erkundungstests mit wechselndem Seed.
// Die Tests laufen parallel in eigenen Prozessen (Standard: bis zu 4 gleichzeitig,
// TEST_PARALLEL=1 erzwingt die alte Reihenfolge nacheinander). Jeder Test ist ein
// eigener Prozess mit eigenem Seed; geteilte Dateien schreibt keiner (namen_export.js
// und spielweisen.js schreiben nur ihre eigenen Ausgabedateien). Abdeckung bleibt gleich:
// es laufen immer alle tests/*.js außer dieser Datei.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
// Vorab: Namenskollisionen. Bei einem Treffer laufen die Tests gar nicht erst los.
{const K=require('./lib/kollision')();if(K.length){console.log('Namenskollisionen gefunden:\n'+K.map(x=>'  '+x).join('\n'));process.exit(1)}console.log('ok   Namenskollisionen: keine')}
const dir=__dirname,alle=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f!=='alle.js'&&f!=='schnell.js').sort();
// Längste Tests zuerst starten, sonst hängt am Ende ein einzelner langer Test
// (simulation.js braucht allein länger als alle anderen zusammen).
const LANG=['simulation.js','immobilien.js','kindheit.js','kriminalitaet.js','politik.js','schicksal.js','geschaefte.js','zusammen_alter.js','fehlerprotokoll.js','leben.js','wiederkehr.js','zufallsklicks.js'];
const files=LANG.filter(f=>alle.includes(f)).concat(alle.filter(f=>!LANG.includes(f)));
const PAR=Math.max(1,Math.min(files.length,+process.env.TEST_PARALLEL||Math.min(4,os.cpus().length||1)));
const bad=[];let next=0,running=0,done=0;const t0=Date.now();
function runOne(f){return new Promise(res=>{const s=Date.now();let out='';
  const ch=spawn('node',[path.join(dir,f)],{stdio:['ignore','pipe','pipe']});
  const kill=setTimeout(()=>ch.kill('SIGKILL'),600000);
  ch.stdout.on('data',d=>out+=d);ch.stderr.on('data',d=>out+=d);
  ch.on('error',e=>{clearTimeout(kill);res({f,ok:false,out:String(e)})});
  ch.on('close',code=>{clearTimeout(kill);res({f,ok:code===0,out,sek:(Date.now()-s)/1000})})})}
function pump(){while(running<PAR&&next<files.length){running++;runOne(files[next++]).then(r=>{running--;done++;
  if(r.ok)console.log('ok   '+r.f+' ('+r.sek.toFixed(1)+' s)');
  else{bad.push(r.f);console.log('FAIL '+r.f+'\n'+r.out.split('\n').filter(l=>/FEHLER|SEED=|Error|errors/.test(l)).slice(0,6).map(l=>'     '+l).join('\n'))}
  if(done===files.length){bad.sort();
    console.log('\n'+(files.length-bad.length)+' von '+files.length+' Tests grün in '+((Date.now()-t0)/1000).toFixed(0)+' s'+(PAR>1?' ('+PAR+' parallel)':'')+(bad.length?' · rot: '+bad.join(', '):''));
    process.exit(bad.length?1:0)}
  pump()})}}
pump();
