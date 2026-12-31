// v7.44.1 Overlay-Fix: kein doppeltes Safe-Area, Stadt-Knopf, Zeit-Pille.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const css=fs.readFileSync(path.join(root,'src/css/zzzzzzzzzzzzzzzzzzzz_paket_v742.css'),'utf8');
ok('kein body safe-area padding',!/body\{padding-top:env\(safe-area/.test(css)&&/body\{padding-top:0\}/.test(css));
ok('kein #hd safe-area doppelt',!/#hd,\.appbar\{padding-top:max\(0px,env\(safe-area/.test(css));
ok('Zeitbalken Pille',/\.hi-phone \.dayb\{[^}]*border-radius:999px/.test(css));
ok('Notiz-Tab schmal',/\.devnote-fab\{width:28px/.test(css));
const hs=fs.readFileSync(path.join(root,'src/js/71_handy_startseite.js'),'utf8');
ok('Stadt-Knopf Startseite',/hs-citybtn[^>]*data-a="goto" data-g="stadt"/.test(hs));
const upd=fs.readFileSync(path.join(root,'src/js/29_updates.js'),'utf8');
ok('Version 7.44.1 oben',/CHANGES=\[\s*\{v:'7\.44\.1'/.test(upd));
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
ok('index enthaelt Fix',idx.includes('hs-citybtn')&&idx.includes('7.44.1'));
console.log('overlay_v7441 errors',errs);process.exit(errs?1:0);
