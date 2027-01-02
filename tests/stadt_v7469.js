const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let errs=0;const ok=(n,c)=>{if(!c){errs++;console.log('FEHLER',n)}};
const d=fs.readFileSync(path.join(root,'src/js/49_stadt_design.js'),'utf8');
const s=fs.readFileSync(path.join(root,'src/js/16_stadt_3d.js'),'utf8');
const b=fs.readFileSync(path.join(root,'src/js/16b_gebaeude.js'),'utf8');
const upd=fs.readFileSync(path.join(root,'src/js/29_updates.js'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const man=JSON.parse(fs.readFileSync(path.join(root,'src/manifest.json'),'utf8'));
ok('Version 7.46.11 oben',/CHANGES=\[\s*\{v:'7\.46\.11'/.test(upd)&&idx.includes('7.46.11'));
ok('sdUmland vorhanden und genutzt',d.includes('function sdUmland')&&d.includes('sdUmland(box,put,tree,half,R,det)'));
ok('warmes Licht',s.includes('0xFFD29A')&&s.includes('0xFFF3E4')&&s.includes('0x7C9E58'));
ok('24 IDs',["bank:'bank'","boerse:'boerse'","casino:'casino'","jva:'jva'","villa:'villa'"].every(x=>b.includes(x)));
// Umland-Logik wie im ZIP-Test: deterministisch, nichts in Stadt/Fluss
const F=eval('('+d.slice(d.indexOf('function sdUmland'),d.indexOf('function sdDraw'))+')');
for(const det of[0,1]){const run=()=>{let k=7;const R=()=>(k=(k*16807)%2147483647)/2147483647,A=[];
 const put=(t,x,y,z,sx,sy,sz)=>A.push([x,y,z,sx,sy,sz]),box=(x,y,z,w,h,dd)=>put('b',x,y,z,w,h,dd);
 F(box,put,(x,z)=>{put('t',x,0,z,1,1,1);put('t',x,0,z,1,1,1)},58,R,det);return A};
 const A=run();ok('deterministisch det'+det,JSON.stringify(A)===JSON.stringify(run()));
 ok('endlich det'+det,A.every(a=>a.every(Number.isFinite)));
 ok('nicht in Stadt det'+det,A.every(a=>Math.abs(a[0])>=58||Math.abs(a[2])>=58));
 ok('nicht im Fluss det'+det,A.every(a=>a[2]<=59||a[2]>=128));
 console.log('umland det='+det,A.length,'Instanzen')}
ok('Budget',Buffer.byteLength(idx)<=man.bundleBudgetBytes);
console.log('stadt_v7469 errors',errs);process.exit(errs?1:0);
