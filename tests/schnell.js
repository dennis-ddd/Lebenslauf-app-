// Schnelle Kern-Tests fuer PR/Push (CI-Gate). Volle Suite: node tests/alle.js
// (Nightly/manuell in der CI). Auswahl bewusst klein und relevant:
// Build/Manifest/Budget, Save-Schema, Spielstaende, Handy, Stadt, Klick, Sprache.
const {spawnSync}=require('child_process'),path=require('path');
const KERN=['build_pruefung.js','tech_v744.js','spielstaende.js','speichern_feedback.js','handy.js','stadt.js','klick_design.js','dev_sprache.js','paket_v742.js','zoom_fix.js','overlay_v7441.js','stadt_v745.js','stadt_v746.js','klick_v7462.js','overflow_v7463.js','balken_v7464.js','fehler_v7465.js','ui_v7466.js','stadt_v74610.js'];
let bad=0;const t0=Date.now();
for(const f of KERN){const s=Date.now();const r=spawnSync('node',[path.join(__dirname,f)],{encoding:'utf8',timeout:180000});
  if(r.status===0)console.log('ok   '+f+' ('+((Date.now()-s)/1000).toFixed(1)+' s)');
  else{bad++;console.log('FAIL '+f+'\n'+String(r.stdout+r.stderr).split('\n').filter(l=>/FEHLER|Error|errors/.test(l)).slice(0,8).join('\n'))}}
console.log('\n'+(KERN.length-bad)+' von '+KERN.length+' Kern-Tests gruen in '+((Date.now()-t0)/1000).toFixed(0)+' s');
process.exit(bad?1:0);
