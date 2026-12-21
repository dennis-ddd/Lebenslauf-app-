/* ================= v7.8: Handy-Handling =================
   Die Seite scrollt nicht mehr aus dem Bildschirm; Kopf und
   Tab-Leiste stehen fest, der Inhalt scrollt innen (Startansicht:
   im Handy-Rahmen). Hier steht nur das Verhalten dazu:
   - Scroll-Position im Handy bleibt erhalten, wenn sich die
     Startansicht neu zeichnet (z. B. Ordner öffnen/schließen).
   - Beim Tab-Wechsel und bei Aktionen, die früher per
     window.scrollTo(0,0) nach oben sprangen, beginnt der interne
     Scroll-Bereich wieder oben.
   - Das Ordner-Blatt wird an #app gehängt, damit es fest in der
     Bildschirmmitte steht und alle Apps ohne Scrollen zeigt —
     egal, wie weit das Handy innen gescrollt ist.
   - Ordner: Fokus auf den Schließen-Knopf, Escape und Tippen
     daneben schließen ihn.
   Kein Save-Eingriff, keine Balance-Änderung. */
let handyTab=null,handyTop=false,handyFold=null;
const HANDY_TOP=['goto','chat','spgo','stock','biztab','prop'];
function handyScrollEl(){try{return document.querySelector?document.querySelector('#view .phone'):null}catch(e){return null}}
{const _r=render;render=function(){
  const same=handyTab!=null&&handyTab===tab&&!handyTop;
  let phSt=0,vSt=0;
  try{const ph=handyScrollEl();if(ph)phSt=ph.scrollTop||0;
    const v=document.getElementById('view');if(v)vSt=v.scrollTop||0}catch(e){errLog(e,'handy-scroll')}
  const r=_r.apply(this,arguments);
  try{
    const app=document.getElementById('app');
    /* Altes Blatt an #app entfernen (es überlebt sonst das Neuzeichnen
       von #view), dann das frische Blatt aus dem Handy herausheben. */
    if(app&&document.querySelectorAll)document.querySelectorAll('.fsheet').forEach(s=>{
      if(s.parentNode===app&&s.remove)s.remove()});
    const fs=document.querySelector?document.querySelector('.fsheet'):null;
    if(fs&&app&&typeof app.appendChild==='function'&&fs.parentNode!==app)app.appendChild(fs);
    const v=document.getElementById('view'),v2=document.getElementById('view2');
    if(same){
      if(v&&vSt)v.scrollTop=vSt;
      const ph=handyScrollEl();if(ph&&phSt)ph.scrollTop=phSt;
    }else{
      if(v)v.scrollTop=0;
      if(v2)v2.scrollTop=0;
    }
  }catch(e){errLog(e,'handy-render')}
  handyTop=false;
  handyTab=(p&&p.alive)?tab:null;
  return r}}
{const f=act;act=function(id,arg){
  if(HANDY_TOP.includes(id))handyTop=true;
  const r=f(id,arg);
  handyTop=false;
  try{
    if(id==='hfold'&&typeof document.querySelector==='function'){
      if(arg){handyFold=arg;
        const x=document.querySelector('.fsheet .xbtn');
        if(x&&x.focus)x.focus({preventScroll:true});
      }else if(handyFold){
        const b=document.querySelector('.fold[data-g="'+handyFold+'"]');
        handyFold=null;
        if(b&&b.focus)b.focus({preventScroll:true});
      }
    }
  }catch(e){errLog(e,'handy-fold')}
  return r}}
if(document.addEventListener){
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&typeof homeF!=='undefined'&&homeF)act('hfold','')});
  document.addEventListener('click',e=>{
    try{
      if(typeof homeF==='undefined'||!homeF||!e.target.closest)return;
      if(e.target.closest('.fsheet')||e.target.closest('.fold'))return;
      act('hfold','');
    }catch(err){errLog(err,'handy-outside')}});
}
