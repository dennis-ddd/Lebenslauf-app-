/* ================= Gebäudegenerator für die 3D-Stadt =================
   Ersetzt die frühere Funktion bld() in buildScene() (16_stadt_3d.js) und die Ort-Details für Bank, Uni, Casino
   und den Hafenkran. Jedes Grundstück aus layout() ({x,z,w,d,h,col,kind,roof,place,shop,own,tower}) wird über
   buildBuilding() aus Modulen zusammengesetzt: Sockel, Fassade, Gesimse, Dach, Eingang, Dachaufbauten.
   v7.46.7: ruhigere Farben, Börse eigene Glas-Fassade mit Ticker statt Bank-Kopie,
   JVA mit Sockel/Gesims/Tor, Casino-Neon schmaler, Nachtfenster weniger und wärmer.
   Alle IDs, own-Marker, Instancing und Rückgabewerte bleiben unverändert.

   Performance:
   - Alles läuft weiter über den Instanz-Sammler put(): gleiche Bauteile teilen sich eine Geometrie und ein Material
     und werden mit EINEM Draw-Call gezeichnet (InstancedMesh). Ein Gebäude ist nur eine Liste von Einträgen.
   - Texturen entstehen einmal pro Szene prozedural (DataTexture, 256 × 256) und werden im Weltraum projiziert.
     Dadurch verzerren sie bei unterschiedlich skalierten Instanzen nicht.
   - Fenster, Rahmen, Simse und Sockel zeichnet der Fassaden-Shader, nicht einzelne Meshes.
   - Schatten werfen nur große Bauteile. Kleinteile entfallen auf schwacher Grafik (q.det = 0). */

/* ---------- Prozedurale Texturen ---------- */
const TXN=256;
const txH=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
function txNoise(x,y,sc){const gx=x/sc,gy=y/sc,i=Math.floor(gx),j=Math.floor(gy),fx=gx-i,fy=gy-j,n=TXN/sc,
  a=txH(i%n,j%n),b=txH((i+1)%n,j%n),c=txH(i%n,(j+1)%n),d=txH((i+1)%n,(j+1)%n),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const txFbm=(x,y)=>txNoise(x,y,64)*.5+txNoise(x,y,32)*.3+txNoise(x,y,16)*.2;
/* Muster liefern einen Grauwert 0–255; ~210 = Fläche, dunkler = Fuge/Rille */
const TXP={
  putz:(x,y)=>208+30*(txFbm(x,y)-.5)+10*(txNoise(x,y,4)-.5),
  ziegel:(x,y)=>{const r=Math.floor(y/32),o=r%2?32:0,bx=(x+o)%64,by=y%32;if(bx<3||by<3)return 150+10*txNoise(x,y,8);return 196+34*txH(r,Math.floor((x+o)/64)%4)+14*(txNoise(x,y,8)-.5)},
  stein:(x,y)=>{const r=Math.floor(y/64),o=r%2?64:0,bx=(x+o)%128,by=y%64;if(bx<3||by<3)return 158;return 206+24*txH(r+7,Math.floor((x+o)/128)%2)+16*(txFbm(x*2,y*2)-.5)+(by<7?14:0)},
  welle:(x,y)=>205+38*Math.sin(x/TXN*16*Math.PI*2)+6*(txNoise(x,y,32)-.5),
  beton:(x,y)=>(x%128<2||y%128<2)?165:202+26*(txFbm(x,y)-.5),
  holz:(x,y)=>{const bx=x%32;if(bx<2)return 140;return 188+30*txH(Math.floor(x/32),3)+12*Math.sin(y*.21+txNoise(x,y,16)*6)},
  ziegeldach:(x,y)=>{const r=Math.floor(y/16),o=r%2?16:0,bx=(x+o)%32,by=y%16;if(bx<2)return 150;return 184+48*(by/16)-(by>13?52:0)+18*(txH(r,Math.floor((x+o)/32)%8)-.5)},
  streifen:x=>Math.floor(x/32)%2?255:178};
function txData(fns){const D=new Uint8Array(TXN*TXN*4);for(let y=0;y<TXN;y++)for(let x=0;x<TXN;x++){const i=(y*TXN+x)*4;
  for(let ch=0;ch<4;ch++){const f=fns[ch]||fns[0];D[i+ch]=f?Math.max(0,Math.min(255,f(x,y))):255}}return D}
function txMake(D){const t=new THREE.DataTexture(D,TXN,TXN,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return keep(t)}
/* Fassade: R Putz, G Ziegel, B Naturstein, A Wellblech. Übrige Texturen grau. */
function bldTex(){if(G.btx)return G.btx;const gray=f=>txMake(txData([f,f,f,()=>255]));
  return G.btx={fac:txMake(txData([TXP.putz,TXP.ziegel,TXP.stein,TXP.welle])),stein:gray(TXP.stein),dach:gray(TXP.ziegeldach),welle:gray(TXP.welle),beton:gray(TXP.beton),holz:gray(TXP.holz),streifen:gray(TXP.streifen)}}

/* ---------- Materialien ---------- */
const WV='#ifdef USE_INSTANCING\nmat4 mmx=modelMatrix*instanceMatrix;\n#else\nmat4 mmx=modelMatrix;\n#endif\n';
/* Weltraum-Textur (triplanar): keine UV-Verzerrung bei skalierten Instanzen, wirkt wie Bump durch Fugen und Rillen */
function wtMat(tex,sc,std){const m=keep(std?new THREE.MeshStandardMaterial(Object.assign({color:0xffffff},std)):new THREE.MeshLambertMaterial({color:0xffffff}));
  m.onBeforeCompile=sh=>{sh.uniforms.uT={value:tex};sh.uniforms.uS={value:sc};
    sh.vertexShader='varying vec3 vWP2;varying vec3 vWN2;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+WV+'vWP2=(mmx*vec4(transformed,1.)).xyz;vWN2=normalize(mat3(mmx)*objectNormal);');
    sh.fragmentShader='uniform sampler2D uT;uniform float uS;varying vec3 vWP2;varying vec3 vWN2;\n'+sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nvec3 n2=abs(vWN2);vec2 tc=n2.y>.8?vWP2.xz:(n2.x>n2.z?vWP2.zy:vWP2.xy);float tv=texture2D(uT,tc*uS).r;diffuseColor.rgb*=.42+.7*tv;diffuseColor.rgb*=mix(.7,1.,smoothstep(0.,2.4,vWP2.y));')};
  m.customProgramCacheKey=()=>'wt'+(std?'s':'l');return m}
/* Fassade: Fenster an der Gebäudekante ausgerichtet, Rahmen, Fensterbank, Geschoss-Simse, Sockel, Oberflächenstruktur, Licht bei Nacht.
   aKind: 0 ohne Fenster, 1 Wohnen, 2 Büro-Raster, 3 Laden (Schaufenster unten), 4 geschlossen
   aMat:  0 Putz, 1 Ziegel, 2 Naturstein, 3 Wellblech, 4 Glasfassade, 5 Beton */
function facadeMat2(){const m=keep(new THREE.MeshLambertMaterial({color:0xffffff})),tex=bldTex().fac;
  m.onBeforeCompile=sh=>{sh.uniforms.uNight=G.uni.night;sh.uniforms.uDet={value:tex};
    sh.vertexShader='attribute float aKind;attribute float aMat;\nvarying vec3 vWP;varying vec3 vLoc;varying vec3 vSz;varying vec3 vON;varying float vKind;varying float vMat;\n'+sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+WV+'vWP=(mmx*vec4(transformed,1.)).xyz;vSz=vec3(length(mmx[0].xyz),length(mmx[1].xyz),length(mmx[2].xyz));vLoc=transformed*vSz;vON=objectNormal;vKind=aKind;vMat=aMat;');
    sh.fragmentShader='uniform float uNight;uniform sampler2D uDet;\nvarying vec3 vWP;varying vec3 vLoc;varying vec3 vSz;varying vec3 vON;varying float vKind;varying float vMat;\nfloat h21(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}\n'+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat win=0.,lit=0.,frm=0.;float warm=0.;\n'+
        'if(abs(vON.y)<.5){bool sx=abs(vON.x)>.5;float al=sx?vLoc.z:vLoc.x,wd=sx?vSz.z:vSz.x,y=vWP.y-.44;'+
        'vec4 dt=texture2D(uDet,vec2(al,y)*.55);float det=vMat<.5?dt.r:vMat<1.5?dt.g:vMat<2.5?dt.b:vMat<3.5?dt.a:vMat<4.5?1.:mix(dt.r,dt.b,.5);'+
        'diffuseColor.rgb*=.58+.5*det;'+
        'float bw=vKind>1.5&&vKind<2.5?.95:1.2,nb=max(1.,floor(wd/bw)),pos=(al+wd*.5)/(wd/nb),u=fract(pos),v=fract(y/1.3);'+
        'float inWin=step(.26,u)*step(u,.74)*step(.36,v)*step(v,.8)*step(.95,y)*step(y,vSz.y-.35);'+
        'float inGl=step(.31,u)*step(u,.69)*step(.41,v)*step(v,.76);'+
        'float sill=step(.22,u)*step(u,.78)*step(.31,v)*step(v,.36)*step(.95,y)*step(y,vSz.y-.35);'+
        'if(vKind>.5&&vKind<1.5){win=inWin*inGl;frm=max(inWin*(1.-inGl),sill);}'+
        'else if(vKind>1.5&&vKind<2.5){float v2=fract(y/1.2),u2=fract(pos);win=step(.14,v2)*step(v2,.86)*step(.06,u2)*step(u2,.94)*step(.7,y);frm=(1.-win)*step(.7,y)*.5;}'+
        'else if(vKind>2.5&&vKind<3.5){float n2=max(1.,floor(wd/2.6)),u3=fract((al+wd*.5)/(wd/n2));if(y<1.9){win=step(.07,u3)*step(u3,.93)*step(.18,y)*step(y,1.62);frm=step(1.62,y)*step(y,1.9);}else{win=inWin*inGl;frm=inWin*(1.-inGl);}}'+
        'float flr=(vMat<2.5&&vKind>.5&&vKind<3.5&&y>1.3)?(1.-step(.05,v))*step(.95,y):0.;'+
        'vec3 gl=mix(vec3(.14,.22,.34),vec3(.46,.59,.72),smoothstep(0.,40.,y)*.7+.18*h21(floor(vec2(pos,y/1.3))));'+
        'if(vMat>3.5&&vMat<4.5){gl=mix(gl,vec3(.32,.46,.58),.42);}'+
        'if(vKind>3.5){float b=step(y,1.6)*step(.1,y);diffuseColor.rgb=mix(diffuseColor.rgb*.72,vec3(.5,.42,.33),b*.9);}'+
        'else{diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.90,.85),frm*.85);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.14+.03,flr);diffuseColor.rgb=mix(diffuseColor.rgb,gl,win*.9);}'+
        'float soc=step(y,.68)*step(vMat,2.5)*(1.-step(2.5,vKind)*step(vKind,3.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.44,.42)*(.7+.4*dt.b),soc*.85);'+
        'float cid=h21(floor(vec2(pos,y/1.3))+floor(vWP.xz*.09)*7.);float flk=h21(floor(vec2(y/1.3,pos*3.))+floor(vWP.xz*.11)*13.);'+
        'lit=win*step(vKind>1.5&&vKind<2.5?.66:.54,cid)*mix(.65,1.,flk);warm=step(.35,flk);diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,2.8,y));}\n'+
        'else if(vON.y<-.5)diffuseColor.rgb*=.58;')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mix(vec3(.95,.82,.62),vec3(1.02,.68,.38),warm)*lit*uNight;')};
  m.customProgramCacheKey=()=>'fassade2_r2';return m}
/* Bauteil-Arten des Generators: [Geometrie, Material, wirft Schatten] */
const BKIND={stone:['box','stein',1],trim:['box','stein',0],colm:['col','stein',1],ped:['gable','stein',1],plat:['box','beton',1],conc:['box','beton',1],
  roof:['gable','dach',1],roofm:['gable','welle',1],corr:['box','welle',1],wood:['box','holz',1],awn:['box','streifen',0],dark:['box','lam',0],
  metal:['box','metal',0],pole:['col','metal',0],glass:['box','glas',0],gold:['dome','gold',1],domeS:['dome','lam',1],pyr:['pyr','dach',1],disc:['col','lam',0]};
function bldGeoMat(k){const D=BKIND[k];if(!D)return null;G.bk=G.bk||{};const T=bldTex();
  const geo=G.bk['g'+D[0]]||(G.bk['g'+D[0]]=keep(D[0]==='box'?new THREE.BoxGeometry(1,1,1):D[0]==='col'?new THREE.CylinderGeometry(.5,.5,1,12):D[0]==='gable'?gableGeo():
    D[0]==='dome'?new THREE.SphereGeometry(.5,22,10,0,Math.PI*2,0,Math.PI/2):(()=>{const g=new THREE.ConeGeometry(.7071,1,4);g.rotateY(Math.PI/4);g.translate(0,.5,0);return g})()));
  const mt=G.bk['m'+D[1]]||(G.bk['m'+D[1]]=D[1]==='lam'?keep(new THREE.MeshLambertMaterial({color:0xffffff})):D[1]==='metal'?keep(new THREE.MeshStandardMaterial({color:0xffffff,metalness:.42,roughness:.44})):
    D[1]==='glas'?keep(new THREE.MeshStandardMaterial({color:0xffffff,metalness:.22,roughness:.14})):D[1]==='gold'?keep(new THREE.MeshStandardMaterial({color:0xffffff,metalness:.68,roughness:.28,emissive:0x2a1a00})):
    wtMat(T[D[1]],D[1]==='dach'?.75:D[1]==='streifen'?1.1:D[1]==='welle'?.5:.36));return [geo,mt,!!D[2]]}

/* ---------- Generator ---------- */
const ROOFC=[0x9B503B,0x844536,0x69554C,0x555E68,0x8F6348];
const darken=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
const lighten=(c,k)=>new THREE.Color(c).lerp(new THREE.Color(0xffffff),k).getHex();
/* Welches Modul baut dieses Grundstück? */
function bldType(l,c){if(l.tower)return 'turm';const pl=l.place,zn=c.zone;
  const M={bank:'bank',boerse:'boerse',casino:'casino',hafen:'hafen',schule:'schule',bschule:'schule',uni:'uni',klinik:'klinik',buero:'amt',jobcenter:'amt',makler:'amt',polizei:'polizei',
    mall:'mall',club:'club',netcafe:'club',fitness:'halle',tierheim:'scheune',autohaus:'showroom',reise:'laden',kiosk:'laden',jva:'jva',park:'pavillon',villa:'villa'};
  if(pl==='home')return zn==='C'?(l.h>=12?'turm':'mfh'):l.roof==='gable'?'haus':'mfh';if(pl&&M[pl])return M[pl];
  if(zn==='R')return l.roof==='gable'?'haus':'mfh';if(zn==='V')return 'villa';if(zn==='C')return l.roof==='gable'?'haus':l.h>=12?'turm':'amt';if(zn==='B'||zn==='W')return 'laden';
  if(zn==='I')return 'fabrik';if(zn==='H')return 'hafen';if(zn==='T')return 'bahnhof';return 'allg'}
/* buildBuilding(lot, zelle, X)  X = {put, ao, q} aus buildScene. Rückgabe: höchster Punkt (für Pins und Beschriftungen). */
function buildBuilding(l,c,X){if(!l.tower&&l.h>9)l.h=9;const t=bldType(l,c),f=(!l.place&&c.zone==='R')?(Math.sign(l.z-c.cz)||1):1,{w,d,h}=l,y0=.44,det=!!X.q.det,R=rng(hsh(Math.round(l.x*13)+':'+Math.round(l.z*7)+':'+t)); /* Vorderseite: Einzelbauten zeigen zur Straße mit Parkplatz/Hof (+z), Reihenhäuser im Wohnviertel nach außen */
  const P=(k,lx,y,lz,sx,sy,sz,col,ry,kind,mt,rx)=>X.put(k,l.x+lx,y,l.z+f*lz,sx,sy,sz,col,ry||0,kind||0,mt||0,(rx||0)*f);
  const B=(k,lx,yb,lz,bw,bh,bd,col,kind,mt,ry,rx)=>P(k,lx,yb+bh/2,lz,bw,bh,bd,col,ry,kind,mt,rx);
  const ctx={l,c,t,w,d,h,y0,det,R,P,B,X,top:y0+h};X.ao(l.x,l.z,w,d);
  let top=(BMOD[t]||BMOD.allg)(ctx);
  if(det) { bldFacadeDetails(ctx); bldExtraArchitecture(ctx); }
  {const F=d/2;
/* Altstadtlook: Ziegeldach, Schornstein, gestreifte Markise, Blumenkästen */
    if((t==='amt'||t==='mfh'||t==='laden'||t==='turm')&&!l.tower&&!l.own){const n=Math.abs(Math.round(l.x*3+l.z*7)),rc=[0xC4553B,0xA8412F,0xD0704A,0x55697C][n%4],mk=[0xD9483B,0x2F7D6D,0x2457A6,0xE3A32B][(n>>1)%4];
      for(let i=0;i<5;i++)B('trim',0,y0+h+.35+i*.42,0,w*(1.1-i*.07),.42,d*(1.1-i*.22),rc);
      B('stone',w*.28,y0+h+1.4,0,.6,1.7,.6,0x8A4B3A);
      if(t==='laden')for(let i=0;i<6;i++)B('trim',-w*.375+i*w*.15,y0+2.25,F+.55,w*.15,.16,1.05,i%2?0xFFF6E8:mk); /* Markise nur am Laden, nicht vor Wohnungs-/Amtstüren */
      for(let y=y0+3.4;y<y0+h-.6;y+=2.2){B('trim',0,y,F+.18,w*.82,.2,.26,0x6B4A35);for(let i=0;i<6;i++)P('glow',-w*.34+i*w*.136,y+.3,F+.2,.34,.24,.24,i%2?0xE0567A:0x5FA04E)}}
    /* Eigene Silhouetten der großen Gebäude */
    {const p=l.place,T=y0+h+.45,Z=d/2,row=(n,fn)=>{for(let i=0;i<n;i++)fn(-w/2+w*(i+.5)/n,i)},
      dach=(c,n)=>{for(let i=0;i<n;i++)B('trim',0,T+i*.45,0,w*(1.06-i*.06),.45,d*(1.06-i*.2),c)};
    if(p==='boerse'){P('colm',0,T+.5,0,w*.7,1,d*.7,0xE9E2D6);P('gold',0,T+1,0,w*.66,w*.6,d*.66,0x6FC3E8);P('pole',0,T+w*.5+1.6,0,.14,2.4,.14,0xD9B13B);row(5,x=>P('colm',x,y0+1.7,Z+.9,.45,3.4,.45,0xF6F0E2));B('stone',0,y0+3.4,Z+.6,w,.45,1.1,0xF6F0E2)}
    if(p==='klinik'){P('colm',w*.2,T+.15,0,w*.52,.3,w*.52,0x47525E);[-.7,.7].forEach(x=>B('trim',w*.2+x,T+.3,0,.35,.06,2,0xFFFFFF));B('trim',w*.2,T+.3,0,1.4,.07,.35,0xFFFFFF);
      B('trim',-w*.28,T,0,.8,2.6,.5,0xE0312F);B('trim',-w*.28,T+.9,0,2.4,.8,.5,0xE0312F);
      [-1,1].forEach(k=>{B('trim',k*w*.28,y0+.35,Z+2,2,1.1,1,0xFFFFFF);B('trim',k*w*.28,y0+.75,Z+2,2.04,.25,1.04,0xE0312F);P('glow',k*w*.28,y0+1.62,Z+2,.5,.25,.4,0x4FA8FF)})}
    if(p==='schule'||p==='bschule'){dach(0xB8452F,5);B('stone',0,T,Z*.35,2.2,4.2,2.2,0xF4E4C6);for(let i=0;i<4;i++)B('trim',0,T+4.2+i*.45,Z*.35,2.6-i*.6,.45,2.6-i*.6,0x3F6E63);P('glow',0,T+3.2,Z*.35+1.14,1,1,.08,0xFFF7E0);row(4,(x,i)=>B('trim',x,y0+.1,Z+2,1.2,.08,1.2,[0xF2C14E,0x4FA8FF,0xE0567A,0x5FA04E][i]))}
    if(p==='uni'){P('colm',0,T+.6,0,w*.42,1.2,w*.42,0xEDE3D0);P('gold',0,T+1.2,0,w*.4,w*.42,w*.4,0x5FAE93);row(7,x=>P('colm',x*.9,y0+1.9,Z+1,.42,3.8,.42,0xF6F0E2));for(let i=0;i<4;i++)B('stone',0,y0+3.8+i*.4,Z+.6,w*(1-i*.2),.4,1.2,0xE8DCC2)}
    if(p==='mall'){row(4,x=>{B('glass',x,T,0,w*.18,.7,d*.8,0x8FD3EA);B('glass',x,T+.7,0,w*.09,.5,d*.8,0x8FD3EA)});row(10,(x,i)=>P('glow',x,y0+h-.5,Z+.14,w*.08,.55,.08,[0xFF5A8A,0xFFC93C,0x4DD6E3][i%3]))}
    if(p==='buero'){row(5,x=>[-1,1].forEach(k=>B('dark',x,T,k*d*.22,w*.15,.25,d*.3,0x274B7A)))}
    if(p==='fitness'){for(let i=0;i<5;i++)B('metal',0,T+i*.4,0,w,.4,d*Math.cos(i*.28),0x8FA6B8);B('trim',0,y0+h-.4,Z+.16,w*.6,.35,.1,0xFF7A1A)}
    if(p==='polizei'){P('pole',-w*.3,T+2.6,0,.18,5.2,.18,0xC8CDD2);P('glow',-w*.3,T+5.3,0,.4,.4,.4,0xFF5A4F);[-1,1].forEach(k=>{B('trim',k*w*.3,y0+.35,Z+2,1.9,.7,1,0xF4F6F8);B('trim',k*w*.3,y0+.6,Z+2,1.94,.25,1.04,0x2457A6);B('glass',k*w*.3,y0+1.05,Z+2,1,.5,.9,0x9FC3D6)})}
    if(p==='club'||p==='netcafe'){[0,1,2].forEach(i=>{const c=[0xFF3FA4,0x7B5CFF,0x35E0E8][i];[-1,1].forEach(k=>{P('glow',0,T+i*.55,k*d*(.4-i*.1),w*(.9-i*.2),.16,.16,c);P('glow',k*w*(.45-i*.1),T+i*.55,0,.16,.16,d*(.8-i*.2),c)})})}}
    if(t==='bank'){B('trim',0,y0+h-.5,0,w+.5,.3,d+.5,0xD9B13B);[-1,1].forEach(s=>{B('stone',s*w*.38,y0,F+1.7,.8,.8,.8,0xB9B0A1);P('gold',s*w*.38,y0+1.15,F+1.7,.8,.8,.8,0xD9B13B)})}
    if(t==='boerse'){for(let i=0;i<9;i++)P('glow',-w*.44+i*w*.11,y0+3,F+.12,w*.08,.3,.06,i%3?0x4DE38A:0xFF6B5E);B('stone',w*.28,y0,F+2,1.8,.4,1,0x6E6A66);B('metal',w*.28,y0+.4,F+2,1.3,.7,.6,0x9A6B3A);B('metal',w*.28+.8,y0+.8,F+2,.5,.5,.5,0x9A6B3A)}
    if(t==='polizei'){B('trim',0,y0+2.9,0,w+.3,.45,d+.3,0x2457A6);[-1,1].forEach(s=>P('glow',s*.5,y0+h+.8,F-.4,.7,.35,.35,0x4FA8FF))}}
  if(l.own){const tp=y0+h;P('pole',w/2-.3,tp+1.6,d/2-.3,.12,3.2,.12,0x444444);P('glow',w/2+.25,tp+2.8,d/2-.3,1,.6,.08,0xF0B44C)}
  return Math.max(top||0,y0+h)}
/* Bausteine */
const BB={
  sockel:(C,hh,col)=>C.B('stone',0,C.y0,0,C.w+.18,hh||.5,C.d+.18,col||0xA49C91),
  koerper:(C,col,kind,mt,o)=>{o=o||{};C.B('wall',o.x||0,C.y0+(o.y||0),o.z||0,o.w||C.w,o.h||C.h,o.d||C.d,col,kind,mt)},
  sims:(C,y,col,o)=>{o=o||{};C.B('trim',o.x||0,y-.12,o.z||0,(o.w||C.w)+.3,.24,(o.d||C.d)+.3,col||0xE9E2D6)},
  /* Flachdach: Kiesfläche plus umlaufende Attika (4 schmale Ränder statt einer vollen Platte) */
  attika:(C,col,o)=>{o=o||{};const tp=o.top||C.y0+C.h,w=(o.w||C.w)+.22,d=(o.d||C.d)+.22,x=o.x||0,z=o.z||0,cl=col||lighten(darken(C.l.col,.85),.25),t=.24;
    C.B('conc',x,tp+.12,z,w-.1,.06,d-.1,0x87847F);C.B('trim',x,tp,z+d/2-t/2,w,.42,t,cl);C.B('trim',x,tp,z-d/2+t/2,w,.42,t,cl);C.B('trim',x+w/2-t/2,tp,z,t,.42,d-2*t,cl);C.B('trim',x-w/2+t/2,tp,z,t,.42,d-2*t,cl);return tp+.42},
  dachProps:(C,tp,o)=>{if(!C.det)return;o=o||{};const w=(o.w||C.w),d=(o.d||C.d),R=C.R;const n=1+Math.floor(R()*3);
    for(let k=0;k<n;k++)C.B('metal',(R()-.5)*w*.6+(o.x||0),tp,(R()-.5)*d*.6+(o.z||0),.9,.55,.7,0xB2B7BD);if(R()<.45)C.B('pole',(o.x||0)+w*.3,tp,(o.z||0)-d*.3,.7,1.1,.7,0x929BA5);
    if(R()<.35)C.P('pole',(o.x||0)-w*.32,tp+1.2,(o.z||0)+d*.25,.06,2.4,.06,0x707070)},
  satteldach:(C,col,o)=>{o=o||{};const w=o.w||C.w,d=o.d||C.d,tp=o.top||C.y0+C.h,ry=w>d?Math.PI/2:0,rw=(w>d?d:w)+.5,rd=(w>d?w:d)+.4,rh=Math.min(w,d)*(o.steil||.48);
    C.P('roof',o.x||0,tp,o.z||0,rw,rh,rd,col,ry);
    if(C.det&&!o.ohneGaube&&Math.max(w,d)>=3.2){const n=Math.max(w,d)>=5?2:1;for(let k=0;k<n;k++){const off=n===2?(k?.22:-.22)*Math.max(w,d):0,gx=w>d?off:0,gz=w>d?0:off;
      const lz=(w>d?d:w)*.2;C.B('wall',(o.x||0)+gx,tp+rh*.12,(o.z||0)+gz+lz,.8,.75,.7,lighten(C.l.col,.2),1,0);C.P('roof',(o.x||0)+gx,tp+rh*.12+.75,(o.z||0)+gz+lz,.8+.2,.38,.9,col,0)}}
    if(!o.ohneKamin)C.B('stone',(o.x||0)+(w>d?w*.28:w*.22),tp+rh*.35,(o.z||0)-(w>d?d*.12:d*.2),.42,rh*.75+.4,.42,0x855541,0,1);return tp+rh},
  tuer:(C,lx,bw,bh,col)=>{C.B('dark',lx,C.y0,C.d/2+.02,bw,bh,.08,col||0x44362D);C.B('trim',lx,C.y0+bh,C.d/2+.06,bw+.2,.14,.12,0xE8E1D5)},
  vordach:(C,lx,bw,dep,y,col)=>{C.B('trim',lx,y,C.d/2+dep/2,bw,.14,dep,col||0xDFD9CD)},
  markise:(C,y,col)=>{const n=Math.max(1,Math.floor(C.w/2.3)),sw=C.w/n;for(let k=0;k<n;k++){const cl=Array.isArray(col)?col[k%col.length]:col;C.P('awn',-C.w/2+sw*(k+.5),y,C.d/2+.42,sw-.12,.06,.95,cl,0,0,0,.38)}},
  schild:(C,txtCol,y,bw)=>{C.B('trim',0,y,C.d/2+.08,bw||C.w*.55,.5,.12,0x28262F);C.P('glow',0,y+.25,C.d/2+.15,(bw||C.w*.55)*.82,.2,.04,txtCol||0xFFD27A)},
  saeulen:(C,pw,ch,lz,n,col)=>{for(let k=0;k<n;k++){const x=-pw/2+.35+k*(pw-.7)/(n-1);C.B('trim',x,C.y0+.45,lz,.62,.18,.62,col);C.P('colm',x,C.y0+.63+ch/2,lz,.42,ch,.42,col);C.B('trim',x,C.y0+.63+ch,lz,.62,.18,.62,col)}}};
BB.treppe=(C,bw,dep,n)=>{for(let i=0;i<n;i++){const dd=dep-i*dep/n;C.B('stone',0,C.y0+i*.15,C.d/2+dd/2,bw-i*.25,.15,dd,0xD2CCC0)}};
/* Portikus: Treppe, Säulen, Gebälk, Dreiecksgiebel */
function portikus(C,pw,n,col){const ch=Math.min(C.h*.72,4.4),dep=1.9;BB.treppe(C,pw+1.1,dep,3);BB.saeulen(C,pw,ch,C.d/2+1.15,n,col);
  const ey=C.y0+.81+ch;C.B('trim',0,ey,C.d/2+.85,pw+.5,.55,1.75,col);C.P('ped',0,ey+.55,C.d/2+.85,pw+.5,Math.min(1.4,pw*.2),1.75,col);return {ey,ch}}
const BMOD={
  bank:C=>{const col=lighten(C.l.col,.35);BB.sockel(C,.7,0xA9A193);BB.koerper(C,col,1,2);BB.sims(C,C.y0+C.h*.55,0xE8E1D2);BB.sims(C,C.y0+C.h,0xE8E1D2);const tp=BB.attika(C,0xE0D8C7);
    const pw=Math.min(C.w*.82,6.2),{ey}=portikus(C,pw,6,0xEEE8DB);C.P('glow',0,ey+.28,C.d/2+1.74,pw*.42,.22,.04,0xF5D27A);BB.dachProps(C,tp);return Math.max(tp,ey+1.9)},
  boerse:C=>{const col=lighten(C.l.col,.18);BB.sockel(C,.85,0x8F8A82);BB.koerper(C,col,2,4);BB.sims(C,C.y0+C.h*.32,0xD8D4CC);BB.sims(C,C.y0+C.h,0xE6E2D8);const tp=BB.attika(C,0xB9B5AC);
    C.B('trim',0,C.y0+C.h-.65,C.d/2+.08,C.w*.88,.42,.12,0x262B33);C.P('glow',0,C.y0+C.h-.44,C.d/2+.15,C.w*.82,.14,.04,0xE5C158);BB.dachProps(C,tp,{w:C.w*.65,d:C.d*.65});return tp},
  casino:C=>{const col=0x392248,gold=0xCBA632;BB.sockel(C,.5,0x261E2C);BB.koerper(C,col,3,0);BB.sims(C,C.y0+C.h,gold);const tp=BB.attika(C,0x61432A);
    [[.38,0xF24A98],[.72,0xF5C947]].forEach(([k,cl])=>{const y=C.y0+C.h*k;C.P('glow',0,y,C.d/2+.04,C.w*.96,.12,.05,cl);C.P('glow',0,y,-C.d/2-.04,C.w*.96,.12,.05,cl);C.P('glow',C.w/2+.04,y,0,.05,.12,C.d*.96,cl);C.P('glow',-C.w/2-.04,y,0,.05,.12,C.d*.96,cl)});
    const dr=Math.min(C.w,C.d)*.58;C.P('colm',0,tp+.5,0,dr,1,dr,0x826126);C.P('gold',0,tp+1,0,dr*1.04,dr*.78,dr*1.04,gold);C.P('pole',0,tp+1+dr*.39+.5,0,.14,1,.14,gold);C.P('glow',0,tp+1+dr*.39+1.05,0,.35,.35,.35,0xFFE08A);
    C.B('trim',0,C.y0+2.1,C.d/2+1.25,C.w*.62,.2,2.5,0xDFBA54);C.P('glow',0,C.y0+2.06,C.d/2+1.25,C.w*.58,.05,2.3,0xFFE7A0);[-1,1].forEach(s=>C.B('pole',s*C.w*.29,C.y0,C.d/2+2.4,.12,2.1,.12,gold));
    C.B('dark',0,C.y0,C.d/2+1.25,1.3,.03,2.5,0xA82436);C.B('dark',C.w/2-.45,C.y0+C.h,C.d/2-.45,.5,3.2,.5,0x201827);C.P('glow',C.w/2-.45,C.y0+C.h+1.6,C.d/2-.18,.28,2.6,.05,0xF24A98);/* Casino-Ausbau: Glasetage, Goldlamellen, Lichterkranz, Freitreppe, Palmen */
    const top=C.y0+C.h,F=C.d/2;C.B('glass',0,C.y0+C.h*.44,F+.03,C.w*.86,C.h*.22,.05,0x7FB6C9);
    for(let z=-F+.5;z<F;z+=.9)[-1,1].forEach(s=>C.B('trim',s*(C.w/2+.09),C.y0+.5,z,.1,C.h-.6,.16,gold));
    [-1,1].forEach(s=>{C.B('trim',s*(C.w/2-.15),C.y0,F+.1,.34,C.h+.5,.22,gold);C.P('glow',s*(C.w/2-.15),top+.65,F+.1,.3,.3,.3,0xFFE08A);
      C.P('colm',s*(C.w/2-.6),C.y0+.35,F+2.2,.8,.7,.8,0x2D2236);C.P('pole',s*(C.w/2-.6),C.y0+1.6,F+2.2,.16,2,.16,0x8A6A42);
      [[.5,0],[-.5,0],[0,.5],[0,-.5]].forEach(p=>C.B('dark',s*(C.w/2-.6)+p[0],C.y0+2.5,F+2.2+p[1],p[0]?.9:.3,.14,p[1]?.9:.3,0x3F8F52))});
    for(let x=-C.w*.29;x<=C.w*.3;x+=C.w*.097)C.P('glow',x,C.y0+2.2,F+2.52,.14,.14,.08,0xFFF1B8);
    for(let i=0;i<3;i++)C.B('stone',0,C.y0+i*.1,F+2.9-i*.22,C.w*.5,.1,.5,0xE3D7C2);
    for(let k=0;k<8;k++){const a=k*Math.PI/4;C.P('glow',Math.cos(a)*dr*.5,tp+.55,Math.sin(a)*dr*.5,.22,.5,.22,0xFFE7A0)}
    return tp+1+dr*.39+1.3},
  hafen:C=>{const col=C.l.place?0x697E90:[0x758592,0x877460,0x68786C][Math.floor(C.R()*3)];BB.koerper(C,col,0,3);C.B('glass',0,C.y0+C.h-.75,C.d/2+.02,C.w*.9,.45,.05,0x547087);
    const tp=C.y0+C.h,ry=C.w>C.d?Math.PI/2:0;C.P('roofm',0,tp,0,(C.w>C.d?C.d:C.w)+.4,.9,(C.w>C.d?C.w:C.d)+.3,0x868E96,ry);
    C.B('plat',0,C.y0,C.d/2+.9,C.w*.92,.6,1.8,0xA29C93);const n=Math.max(2,Math.floor(C.w/2.6));for(let k=0;k<n;k++){const x=-C.w/2+C.w/n*(k+.5);C.B('corr',x,C.y0+.6,C.d/2+.03,1.5,2.1,.06,0x45505C);C.B('trim',x,C.y0+2.7,C.d/2+.05,1.7,.14,.1,0xD0CBC1)}
    if(C.det)for(let k=0;k<4;k++)C.B('pole',-C.w/2+C.w*(k+.5)/4,C.y0+.6,C.d/2+1.7,.22,.35,.22,0x2B2B2B);
    if(C.l.place==='hafen'||C.R()<.5){const cx=-C.w/2+.9,cz=C.d/2+4.4;[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(([a,b])=>C.B('metal',cx+a,C.y0,cz+b,.18,7.5,.18,0xD89B34));
      C.B('metal',cx,C.y0+7.5,cz,1.3,.9,1.3,0xD89B34);C.B('metal',cx,C.y0+8.4,cz+2.6,.5,.45,7.6,0xD89B34);C.B('metal',cx,C.y0+8.4,cz-1.8,.6,.6,1.6,0x747982);C.B('dark',cx,C.y0+5.4,cz+5.6,.07,3,.07,0x333333);return C.y0+9.2}
    return tp+.9},
  schule:C=>{const col=new THREE.Color(C.l.col).lerp(new THREE.Color(0xB0523C),.65).getHex(),br=1,cw=C.w*.46,ww=C.w*.27,wh=C.h*.78;BB.sockel(C,.45,0x958879);
    BB.koerper(C,col,1,br,{w:cw});[-1,1].forEach(s=>{BB.koerper(C,col,1,br,{x:s*(cw/2+ww/2),w:ww,h:wh,d:C.d*.9});BB.sims(C,C.y0+wh,0xE8E1D5,{x:s*(cw/2+ww/2),w:ww,d:C.d*.9});BB.attika(C,0xDDD5C6,{x:s*(cw/2+ww/2),w:ww,d:C.d*.9,top:C.y0+wh})});
    BB.sims(C,C.y0+C.h,0xE8E1D5,{w:cw});const tp=BB.attika(C,0xDDD5C6,{w:cw});BB.tuer(C,0,1.4,1.9,0x544132);BB.vordach(C,0,2.6,1.3,C.y0+2.2,0xD6CFC2);
    const th=C.h+2.8;C.B('wall',0,C.y0,C.d/2-.9,1.7,th,1.7,col,0,br);C.B('trim',0,C.y0+th,C.d/2-.9,2,.2,2,0xE8E1D5);C.P('pyr',0,C.y0+th+.2,C.d/2-.9,2,1.5,2,0x64372C);
    C.P('disc',0,C.y0+th-.9,C.d/2-.03,1.05,.06,1.05,0xF2EFE5,0,0,0,Math.PI/2);C.B('dark',0,C.y0+th-.9,C.d/2+.02,.06,.38,.03,0x222222);C.B('dark',.12,C.y0+th-.9,C.d/2+.02,.26,.05,.03,0x222222);
    BB.dachProps(C,tp,{w:cw});return C.y0+th+1.7},
  uni:C=>{const col=lighten(C.l.col,.26),ww=C.w*.26,cw=C.w*.48;BB.sockel(C,.6,0xA49C91);
    [-1,1].forEach(s=>{BB.koerper(C,0xB06047,1,1,{x:s*(cw/2+ww/2),w:ww,h:C.h*.8,d:C.d*.85});BB.attika(C,0xDDD5C6,{x:s*(cw/2+ww/2),w:ww,d:C.d*.85,top:C.y0+C.h*.8})});
    BB.koerper(C,col,1,2,{w:cw});BB.sims(C,C.y0+C.h,0xE9E3D6,{w:cw});const tp=BB.attika(C,0xE0D8C7,{w:cw});const {ey}=portikus(C,cw*.9,4,0xEBE6DC);
    const dr=Math.min(cw,C.d)*.62;C.P('colm',0,tp+.6,0,dr,1.2,dr,0xE0D8C7);C.P('domeS',0,tp+1.2,0,dr*1.04,dr*.8,dr*1.04,0x669E90);C.P('pole',0,tp+1.2+dr*.4+.5,0,.16,1,.16,0xCBA632);return Math.max(ey+1.5,tp+1.2+dr*.4+1)},
  haus:C=>{const mt=C.R()<.35?1:0,col=mt?darken(0xC26F56,.95+C.R()*.1):C.l.col,rc=C.l.own?0xC29C3B:ROOFC[Math.floor(C.R()*ROOFC.length)];BB.sockel(C,.42);BB.koerper(C,col,1,mt);BB.sims(C,C.y0+C.h,0xE9E2D6);
    const dx=C.w*(C.R()<.5?-.2:.2);BB.tuer(C,dx,.9,1.75);BB.vordach(C,dx,1.6,.7,C.y0+2,0xDFD9CD);
    if(C.det){C.B('stone',dx,C.y0,C.d/2+.34,1.35,.13,.68,0xB8B1A5);
      C.B('metal',dx+.62,C.y0+1.25,C.d/2+.08,.13,.28,.12,0x565D62);
      C.B('trim',dx+.62,C.y0+1.3,C.d/2+.15,.09,.13,.05,0xE5C88A);}return BB.satteldach(C,rc)},
  villa:C=>{const col=C.l.col;BB.sockel(C,.5,0xB2AAA0);BB.koerper(C,col,1,0);BB.sims(C,C.y0+C.h,0xF8F8F8);BB.tuer(C,0,1.1,2,0x364656);
    BB.saeulen(C,2.6,2.2,C.d/2+.85,4,0xF5F2EB);C.B('trim',0,C.y0+2.83,C.d/2+.7,3.1,.22,1.6,0xF5F2EB);return BB.satteldach(C,0x49505B,{steil:.42})},
  mfh:C=>{const mt=C.R()<.4?1:0,col=mt?0xB26850:C.l.col;BB.sockel(C,.5);BB.koerper(C,col,1,mt);BB.sims(C,C.y0+C.h,0xE9E2D6);const tp=BB.attika(C,darken(col,.8));
    BB.tuer(C,0,1.1,1.9);BB.vordach(C,0,1.8,.8,C.y0+2.1);
    if(C.det){const n=Math.floor((C.h-1.4)/1.3);for(let k=2;k<=n;k++) /* kein Balkon im Erdgeschoss */{const y=C.y0+k*1.3+.04;[-1,1].forEach(s=>{if(C.w<3.6&&s>0)return;C.B('conc',s*C.w*.24,y,C.d/2+.33,1.15,.12,.66,0xD2CEC6);C.B('glass',s*C.w*.24,y+.12,C.d/2+.65,1.15,.5,.03,0x95AEBE)})}}
    if(C.det)C.B('stone',C.w*.2,tp,-C.d*.15,1.1,.9,1.1,darken(col,.85),0,0);BB.dachProps(C,tp);return tp+.9},
  turm:C=>{const pod=Math.min(4.2,C.h*.2),sb=C.h>20?C.h*.18:0,tw=C.w*.86,td=C.d*.86,col=C.l.col;BB.koerper(C,0xC3BDB0,3,2,{h:pod});BB.sims(C,C.y0+pod,0xDFD9CD);
    BB.koerper(C,col,2,4,{y:pod,w:tw,d:td,h:C.h-pod-sb});let tp=C.y0+C.h-sb;C.B('trim',0,tp,0,tw+.2,.3,td+.2,darken(col,.75));
    if(sb){BB.koerper(C,col,2,4,{y:C.h-sb+.3,w:tw*.74,d:td*.74,h:sb});tp=C.y0+C.h+.3;C.B('trim',0,tp,0,tw*.74+.2,.4,td*.74+.2,darken(col,.7));tp+=.4}
    BB.dachProps(C,tp,{w:tw*.7,d:td*.7});if(C.det&&!C.l.tower){C.P('pole',0,tp+1.5,0,.12,3,.12,0xCCCCCC);C.P('glow',0,tp+3.1,0,.3,.3,.3,0xFF5A4F)}BB.vordach(C,0,C.w*.5,1.4,C.y0+2.4,0xD4D1CA);return tp+3.2},
  amt:C=>{const col=C.l.col;BB.sockel(C,.7,0x9E9689);BB.koerper(C,col,C.l.kind===1?1:2,C.l.kind===1?2:5);BB.sims(C,C.y0+C.h,0xE1DBCF);const tp=BB.attika(C);BB.tuer(C,0,1.6,2.1,0x303E4E);BB.vordach(C,0,3,1.5,C.y0+2.4,0xD0CCC4);
    if(C.det){C.P('pole',C.w/2-.3,C.y0+2.2,C.d/2+1.6,.08,4.4,.08,0xCCCCCC);C.B('trim',C.w/2-.05,C.y0+3.6,C.d/2+1.6,.5,.75,.03,0x2F6FD6)}BB.dachProps(C,tp);return tp},
  klinik:C=>{BB.sockel(C,.5,0xB8BEC5);BB.koerper(C,0xECEFF2,2,0);BB.sims(C,C.y0+C.h,0xF8F8F8);const tp=BB.attika(C,0xD5DAE0);BB.vordach(C,0,C.w*.6,2.4,C.y0+2.5,0xF8F8F8);C.B('dark',0,C.y0,C.d/2+.02,2.2,2.2,.06,0x49647E);
    C.P('glow',0,C.y0+2.45,C.d/2+2.42,C.w*.5,.12,.05,0xD94348);BB.dachProps(C,tp,{w:C.w*.5});return tp},
  mall:C=>{BB.sockel(C,.35);BB.koerper(C,C.l.col,3,5);BB.sims(C,C.y0+C.h,0xE2DDD3);const tp=BB.attika(C);BB.markise(C,C.y0+2.15,[0xD8522E,0x2B59C3,0x3BA36B]);
    C.B('trim',0,C.y0+C.h-.9,C.d/2+.08,C.w*.7,.8,.12,0x28262F);C.P('glow',0,C.y0+C.h-.5,C.d/2+.16,C.w*.6,.34,.04,0x7FD6FF);BB.dachProps(C,tp);return tp},
  club:C=>{BB.koerper(C,0x261F39,3,5);const tp=BB.attika(C,0x1A1525);C.P('glow',0,C.y0+C.h*.55,C.d/2+.05,C.w*.8,.16,.05,0xC561F2);C.P('glow',0,C.y0+C.h*.3,C.d/2+.05,C.w*.6,.12,.05,0x46C9F2);
    BB.vordach(C,0,C.w*.4,1.2,C.y0+2.2,0x352B4A);BB.dachProps(C,tp);return tp},
  halle:C=>{BB.sockel(C,.4);BB.koerper(C,C.l.col,2,5);const tp=C.y0+C.h,ry=C.w>C.d?Math.PI/2:0;C.P('roofm',0,tp,0,(C.w>C.d?C.d:C.w)+.3,1,(C.w>C.d?C.w:C.d)+.3,0xA0A9B1,ry);BB.schild(C,0x3BA36B,C.y0+C.h-1.1);BB.vordach(C,0,2.4,1.2,C.y0+2.3);return tp+1},
  scheune:C=>{C.B('wood',0,C.y0,0,C.w,C.h,C.d,0x925538);C.B('dark',0,C.y0,C.d/2+.03,1.8,2.2,.06,0x543121);C.B('trim',0,C.y0+1.1,C.d/2+.07,1.9,.1,.06,0xE8E1D5);return BB.satteldach(C,0x68382B,{ohneGaube:true,ohneKamin:true})},
  showroom:C=>{C.B('glass',0,C.y0,C.d/2-1.4,C.w,C.h*.8,2.8,0x64859E);BB.koerper(C,0xE3E8EC,2,5,{z:-1.4,d:C.d-2.8});C.B('trim',0,C.y0+C.h*.8,C.d/2-1.4,C.w+.3,.3,3.1,0xEEF0F2);
    const tp=BB.attika(C,0xD6DBE0,{z:-1.4,d:C.d-2.8});BB.schild(C,0x7FD6FF,C.y0+C.h*.8+.55,C.w*.5);return tp},
  laden:C=>{const kl=C.l.kind===4;BB.sockel(C,.3);BB.koerper(C,C.l.col,C.l.kind,C.R()<.3?1:0);BB.sims(C,C.y0+C.h,0xE9E2D6);const tp=BB.attika(C);
    if(!kl){BB.markise(C,C.y0+2.05,[[0xD8522E,0xF0F0F0],[0x2B59C3,0xF0F0F0],[0x3BA36B,0xE8BA4A],[0x6F61A6,0xF0F0F0]][Math.floor(C.R()*4)]);BB.schild(C,[0xFFD27A,0x7FD6FF,0xFF8FB1][Math.floor(C.R()*3)],C.y0+2.6,C.w*.5)}
    BB.dachProps(C,tp);return tp},
  fabrik:C=>{BB.koerper(C,C.l.col,0,3);const tp=C.y0+C.h;for(let k=0;k<3;k++)C.P('roofm',-C.w/3+k*C.w/3,tp,0,C.w/3,1.2,C.d,0x868E96);
    C.B('corr',0,C.y0,C.d/2+.03,2.4,2.6,.06,0x505A68);C.B('trim',0,C.y0+2.6,C.d/2+.06,2.6,.15,.1,0xD0CBC1);C.B('glass',0,C.y0+C.h-1,C.d/2+.02,C.w*.85,.4,.04,0x64859E);return tp+1.2},
  bahnhof:C=>{BB.sockel(C,.5);BB.koerper(C,C.l.col,2,2);BB.sims(C,C.y0+C.h,0xE9E3D6);const tp=BB.attika(C);C.P('disc',0,C.y0+C.h-.9,C.d/2+.05,.9,.06,.9,0xF2EFE5,0,0,0,Math.PI/2);BB.tuer(C,0,2,2.2,0x3A4754);return tp},
  jva:C=>{BB.sockel(C,.6,0x7A8088);BB.koerper(C,0x8F969F,4,5);BB.sims(C,C.y0+C.h,0xB8BEC6);const tp=BB.attika(C,0x6E747C);C.B('dark',0,C.y0,C.d/2+.04,2.2,2.4,.12,0x343940);BB.dachProps(C,tp,{w:C.w*.5,d:C.d*.5});return tp},
  pavillon:C=>{const r=Math.min(C.w,C.d)*.5;for(let k=0;k<6;k++){const a=k/6*Math.PI*2;C.P('colm',Math.cos(a)*r*.8,C.y0+1.1,Math.sin(a)*r*.8,.22,2.2,.22,0xEFECE5)}
    C.P('domeS',0,C.y0+2.2,0,r*2.1,r*.9,r*2.1,0x669E90);return C.y0+2.2+r*.9},
  allg:C=>{BB.sockel(C,.45);BB.koerper(C,C.l.col,C.l.kind,0);BB.sims(C,C.y0+C.h,0xE9E2D6);BB.tuer(C,0,1.1,1.9);BB.vordach(C,0,1.8,.9,C.y0+2.1);
    if(C.l.roof==='gable')return BB.satteldach(C,ROOFC[Math.floor(C.R()*ROOFC.length)]);const tp=BB.attika(C);BB.dachProps(C,tp);return tp}};

/* Eigene Architektur für das kombinierte Polizei- und Gerichtsgebäude.
   Die Orts-ID und die Interaktionen bleiben unverändert. */
BMOD.polizei=C=>{
  const {w,d,h,y0,B,P,det}=C, stone=0xB9B7AF, trim=0xE2DFD5;
  BB.sockel(C,.65,0x888C91);
  BB.koerper(C,0xB5C0CC,2,2);
  BB.sims(C,y0+h*.38,trim); BB.sims(C,y0+h,trim);
  const top=BB.attika(C,0xA6ADB4);
  // Zentraler, repräsentativer Eingang mit Stufen und Vordach.
  BB.treppe(C,Math.min(3.2,w*.65),1.1,3);
  BB.tuer(C,0,1.5,2.1,0x344653);
  BB.vordach(C,0,Math.min(3.4,w*.7),1.15,y0+2.35,trim);
  for(const s of [-1,1]){
    B('stone',s*w*.37,y0,d/2+.1,.22,h,.22,stone);
    B('metal',s*w*.32,y0+2.65,d/2+.13,.45,.6,.1,0x315A91);
  }
  B('trim',0,y0+h-.65,d/2+.09,w*.62,.48,.12,0x344653);
  if(det){
    // Dezente Fassadenlamellen und Dachtechnik.
    for(let i=1;i<5;i++) B('metal',-w/2+w*i/5,y0+h*.42,d/2+.06,.07,h*.5,.1,0x8997A5);
    BB.dachProps(C,top,{w:w*.65,d:d*.65});
  }
  return top+1;
};
// Öffentliche Einrichtungen erhalten unterschiedliche Fassaden statt gleicher Büroblöcke.
const civicAmt=BMOD.amt;
BMOD.amt=C=>{
  const top=civicAmt(C),{w,d,h,y0,B,l,det}=C;
  if(!det)return top;
  if(l.place==='buero'){
    for(const s of [-1,1])for(let i=1;i<5;i++)
      B('metal',-w/2+w*i/5,y0+.4,s*(d/2+.05),.10,h-.5,.12,0xA4B3BE);
    for(let i=1;i<Math.floor(h/2);i++) BB.sims(C,y0+i*2,0xAAB4BC);
  }else if(['jobcenter','makler'].includes(l.place)){
    for(const s of [-1,1]) B('stone',s*w*.37,y0,d/2+.08,.28,h,.18,0xD4C9B6);
    B('trim',0,y0+h-.7,d/2+.09,w*.65,.45,.14,0x526576);
  }
  return top;
};

/* Zusätzliche räumliche Fassadendetails. Nur bei hoher Detailstufe;
   alle Teile laufen über denselben Instanz-Sammler wie die Gebäude. */
function bldFacadeDetails(C){
  const {w,d,h,y0,B,P,l,t,R}=C;
  // Nur einfache, durchgehende Baukörper: Sonderbauten haben eigene Fassaden.
  const residential=['haus','mfh','villa'].includes(t);
  const retail=t==='laden';
  if(residential||retail){
    const frame=lighten(l.col,.48), sill=darken(lighten(l.col,.35),.9);
    // Fensterpositionen entsprechen dem Raster des Fassaden-Shaders.
    const n=Math.max(1,Math.floor(w/1.2)), pitch=w/n;
    for(let floor=0;floor<Math.floor(h/1.3);floor++){
      const y=floor*1.3+.585*1.3;
      if(y-.25<.95||y+.3>h-.35||(retail&&y<1.9))continue;
      for(let j=0;j<n;j++){
        const x=-w/2+pitch*(j+.5), ww=pitch*.38;
        for(const side of [-1,1]){
          const z=side*(d/2+.035);
          B('trim',x,y0+y-.30,z,ww+.12,.09,.16,sill);
          // Fensterlaibung und Mittelsteg, leicht vor der Fassade.
          B('trim',x-ww/2-.025,y0+y-.23,z,.045,.48,.07,frame);
          B('trim',x+ww/2+.025,y0+y-.23,z,.045,.48,.07,frame);
          B('trim',x,y0+y+.23,z,ww+.10,.055,.07,frame);
          B('trim',x,y0+y-.23,z,.035,.46,.075,frame);
        }
      }
    }
    if(residential){
      // Regenrinnen und Fallrohre an den Gebäudeecken.
      for(const s of [-1,1]){
        const x=s*(w/2-.08),z=d/2+.10;
        B('metal',x,y0+.12,z,.075,h-.12,.075,0x62676B);
      }
      if(t==='haus'||t==='villa'){
        // Fensterläden im Erdgeschoss, mit schmalen Querleisten.
        const yy=1.3+.585*1.3;
        if(h>yy+.5){
          for(let j=0;j<n;j++){
            const x=-w/2+pitch*(j+.5), sw=Math.min(.18,pitch*.13);
            for(const s of [-1,1]){
              const xx=x+s*(pitch*.24+sw/2), z=d/2+.045;
              B('wood',xx,y0+yy-.24,z,sw,.48,.06,0x53695D);
              B('trim',xx,y0+yy-.03,z+.04,sw,.035,.03,0x708276);
            }
          }
        }
      }
    }
  }
  // Bürogebäude: vertikale Fassadenprofile und Dachtechnik.
  if(t==='turm'||t==='boerse'){
    const col=0x9DAAB3;
    for(const s of [-1,1]){
      for(let j=1;j<5;j++){
        const x=-w/2+w*j/5;
        if(t==='boerse')B('metal',x,y0+.8,s*(d/2+.04),.09,h-1,.10,col);
      }
    }
  }
}

/* Ausbau der Landmarken: zusätzliche, instanzierte Architekturdetails.
   Bestehende Grundrisse, Interaktionen und Speicherstände bleiben erhalten. */
{
  const extendLandmark=(type,detail)=>{
    const base=BMOD[type]; if(!base)return;
    BMOD[type]=C=>{const top=base(C); if(C.det)detail(C,top); return top};
  };
  const front=(C,x,y,w,h,col,kind='trim',depth=.12)=>
    C.B(kind,x,y,C.d/2+.10,w,h,depth,col);
  const railing=(C,x,y,z,w)=>{
    C.B('metal',x,y+.65,z,w,.06,.06,0x59636C);
    for(let i=0;i<=4;i++)C.B('metal',x-w/2+w*i/4,y,z,.05,.68,.05,0x59636C);
  };
  extendLandmark('bank',C=>{
    const {w,h,y0}=C;
    for(const s of [-1,1]){
      front(C,s*w*.42,y0+.65,.32,h-.7,0xD4C7AE,'stone');
      front(C,s*w*.33,y0+h*.58,.75,.16,0xE9DFCD);
    }
    front(C,0,y0+h-.48,w*.9,.2,0xD4C7AE);
  });
  extendLandmark('boerse',C=>{
    const {w,d,h,y0}=C;
    for(let i=1;i<7;i++){
      const x=-w/2+w*i/7;
      front(C,x,y0+.5,.10,h-.9,0xA6B6C2,'metal');
      C.B('metal',x,y0+.5,-d/2-.06,.10,h-.9,.12,0xA6B6C2);
    }
    front(C,0,y0+2.35,w*.65,.18,0xB9C8D1);
    for(let i=0;i<5;i++)front(C,-w*.3+i*w*.15,y0+h-.55,w*.09,.13,0xE5C158,'glow');
  });
  extendLandmark('uni',C=>{
    const {w,d,h,y0}=C;
    for(const s of [-1,1]){
      const x=s*w*.36;
      for(let j=0;j<3;j++){
        const y=y0+.7+j*Math.max(.7,h*.23);
        C.B('trim',x,y,d*.425+.05,w*.23,.12,.18,0xE4D7C2);
      }
    }
    front(C,0,y0+h-.35,w*.46,.22,0xE9E0D1);
  });
  extendLandmark('klinik',C=>{
    const {w,d,h,y0}=C;
    for(const s of [-1,1]){
      C.B('metal',s*w*.27,y0,d/2+2.05,.14,2.5,.14,0xD5DCE1);
      front(C,s*w*.42,y0+.45,.2,h-.7,0xB5C9D3);
    }
    front(C,0,y0+h-.7,1.3,.28,0xD94348,'glow');
    front(C,0,y0+h-.95,.28,.8,0xD94348,'glow');
    C.B('stone',0,y0,d/2+1.1,w*.62,.08,2.2,0xD9DDE0);
  });
  extendLandmark('mall',C=>{
    const {w,d,h,y0}=C;
    for(let i=0;i<6;i++){
      const x=-w*.42+w*.84*i/5;
      front(C,x,y0+.15,.14,2.2,0xB9C4CC,'metal');
    }
    C.B('glass',0,y0+2.45,d/2+.7,w*.48,.12,1.4,0x90AEBB);
    for(const s of [-1,1])C.B('metal',s*w*.22,y0,d/2+1.2,.12,2.45,.12,0x89969F);
    front(C,0,y0+h-.95,w*.72,.12,0xE5D5B6);
  });
  extendLandmark('amt',C=>{
    const {w,d,h,y0,l}=C;
    if(l.place==='buero'){
      for(let j=1;j<Math.floor(h/2);j++){
        const y=y0+j*2;
        for(const s of [-1,1])C.B('metal',s*(w/2+.04),y,0,.1,.12,d,0xB5C2CC);
      }
    }else if(['jobcenter','makler'].includes(l.place)){
      for(const s of [-1,1]){
        C.B('metal',s*w*.23,y0,d/2+.9,.12,2.35,.12,0x7F8B92);
        front(C,s*w*.32,y0+.6,.22,1.5,0xD5C9B6,'stone');
      }
    }
  });
  extendLandmark('schule',C=>{
    const {w,d,h,y0}=C;
    for(const s of [-1,1])for(let i=0;i<3;i++)
      C.B('trim',s*w*.35,y0+.7+i*Math.max(.6,h*.2),d*.45+.06,w*.23,.12,.18,0xE5D8C5);
  });
  extendLandmark('polizei',C=>{
    const {w,d,h,y0}=C;
    for(const s of [-1,1]){
      C.B('metal',s*w*.32,y0,d/2+1.2,.14,2.4,.14,0x8496A4);
      front(C,s*w*.4,y0+.5,.2,h-.7,0xD5D3CB);
    }
    front(C,0,y0+2.6,w*.55,.18,0x4275AC,'glow');
  });
}

/* Zusätzliche Architektur: alle Bauteile über den vorhandenen Instanz-Sammler.
   Keine neuen Kollisionskörper oder Änderungen an Orts-IDs. */
function bldExtraArchitecture(C){
  const {w,d,h,y0,B,P,t,l,R}=C;
  const trim=0xE2D9C9, metal=0x65727B, glass=0x7797A8;
  if(['haus','villa','mfh'].includes(t)){
    // Balkone nur oberhalb des Erdgeschosses, mit Bodenplatte und Geländer.
    if(h>4.4 && w>2.8){
      const bw=Math.min(2.1,w*.52), z=d/2, by=y0+3.15;
      B('stone',0,by,z+.32,bw,.14,.72,trim);
      B('metal',0,by+.72,z+.65,bw,.07,.07,metal);
      for(let j=0;j<5;j++) B('metal',-bw/2+bw*j/4,by+.14,z+.65,.045,.58,.045,metal);
      for(const s of [-1,1]) B('metal',s*bw/2,by+.72,z+.32,.06,.07,.65,metal);
    }
    if(t==='villa'){
      for(const s of [-1,1]){
        B('stone',s*(w/2-.13),y0,d/2+.06,.22,h,.15,trim);
        B('stone',s*(w/2-.13),y0,-d/2-.06,.22,h,.15,trim);
      }
    }
  }else if(['turm','amt','boerse'].includes(t)){
    // Dachtechnik mit Lamellen, Einfassungen und seitlichen Fassadenprofilen.
    const top=y0+h+.45;
    if(h>5){
      B('metal',0,top,0,Math.min(w*.42,2.4),.65,Math.min(d*.4,2),0x9DA8AF);
      for(let i=0;i<4;i++) B('dark',0,top+.13+i*.12,Math.min(d*.4,2)/2+.02,Math.min(w*.42,2.4)*.8,.045,.04,metal);
      for(const s of [-1,1]) for(let i=1;i<4;i++)
        B('metal',s*(w/2+.035),y0+.4,-d/2+d*i/4,.08,h-.65,.10,0xA7B3BC);
    }
  }else if(['bank','uni','polizei','klinik','mall','schule','bahnhof'].includes(t)){
    // Leuchten am Portal und Pflanzkübel seitlich des Eingangs.
    for(const s of [-1,1]){
      const x=s*w*.36,z=d/2+.22;
      B('metal',x,y0+1.65,z,.16,.42,.18,metal);
      B('glow',x,y0+1.73,z+.10,.12,.23,.05,0xFFE0A0);
      B('stone',x,y0,z+.45,.52,.42,.52,0xAAA294);
      P('crown',x,y0+.62,z+.45,.56,.58,.56,0x58864F);
    }
  }else if(['laden','showroom','fabrik','hafen'].includes(t)){
    // Sockelleisten und kleine technische Fassadenelemente.
    for(const s of [-1,1]) B('metal',s*(w/2-.12),y0,d/2+.06,.13,h,.12,metal);
    if(t==='laden') for(const s of [-1,1]){
      B('stone',s*w*.34,y0,d/2+.35,.65,.38,.55,0xA69C8D);
      P('crown',s*w*.34,y0+.57,d/2+.35,.55,.5,.5,0x658B56);
    }
  }
}
