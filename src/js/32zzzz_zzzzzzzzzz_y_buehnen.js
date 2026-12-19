/* ================= Szenen-Hintergründe: ortstypische Bühnen für Beruf, Schule und Minispiele =================
   Flache SVG-Formen im Spielstil, keine externen Bilder, keine Save-Daten, aria-hidden (Deko).
   Dieselbe Art speist drei Stellen: Ereignis-Dialoge (SCENES, 360x130 Kopfbereich),
   Minispiel-Dialoge (Kopfbereich über der Frage) und Aktivitäts-Szenen (SZSETS, 360x200 Bühne).
   Auswahl deterministisch über Beruf (JOBSCENE), Schul-/Studienkontext und Minispieltyp/Titel.
   Text steht immer auf der Kartenfläche unter der Bühne, nie auf der Art (Kontrast in allen Themes). */
const bR=(x,y,w,h,f,rx)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(rx?' rx="'+rx+'"':'')+' fill="'+f+'"/>';
const bC=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const bWin=(x,y,w,h,sky)=>bR(x,y,w,h,'#FFFFFF',4)+bR(x+4,y+4,w-8,h-8,sky||'#BFE3F7',2)+'<path d="M'+(x+w/2)+' '+(y+4)+'v'+(h-8)+'M'+(x+4)+' '+(y+h/2)+'h'+(w-8)+'" stroke="#fff" stroke-width="3"/>';
const bLamp=(x,y)=>'<path d="M'+x+' 0v'+y+'" stroke="#444" stroke-width="2"/><path d="M'+(x-11)+' '+(y+12)+'h22l-5-12h-12z" fill="#F2C14E"/><path d="M'+(x-16)+' '+(y+44)+'l7-32h18l7 32z" fill="#FFE9A8" opacity=".22"/>';
const bShelf=(x,y,w,rows)=>{let s='';for(let r=0;r<rows;r++){s+=bR(x,y+r*24,w,4,'#8B5A3C');for(let i=0;i<Math.floor(w/16);i++)s+=bR(x+3+i*16,y+r*24-13,11,13,['#E4572E','#2B59C3','#3BB273','#F2C14E','#7768AE','#E86AA6'][(i+r*2)%6],2)}return s};
const bCone=(x,y)=>'<path d="M'+x+' '+y+'l7-20 7 20z" fill="#E4572E"/><rect x="'+(x+2)+'" y="'+(y-11)+'" width="10" height="4" fill="#fff"/><rect x="'+(x-2)+'" y="'+y+'" width="18" height="3" fill="#C24A24"/>';
/* [Wand oben, Wand unten, Art, Bodenfarbe] – Art im 360x130-Raster, Bodenlinie bei y=104 */
const BUEHNENART={
 werkstatt:['#54677D','#8FA3B8',
  bR(0,104,360,26,'#3A4149')+bR(0,104,360,3,'#2E343C')+
  bR(8,16,62,88,'#7C8DA1')+[0,1,2,3,4,5].map(i=>bR(8,28+i*13,62,2,'#66788E')).join('')+
  bR(82,14,76,54,'#B97A3E',3)+[0,1,2,3].map(r=>[0,1,2,3,4].map(i=>bC(90+i*15,22+r*12,1.6,'#8A5A28')).join('')).join('')+
  '<g stroke="#2E343C" stroke-width="3" stroke-linecap="round"><path d="M96 26v18M96 26l-4-5M96 26l4-5"/><path d="M116 24v20"/><path d="M136 26l8 16"/></g>'+'<circle cx="116" cy="50" r="5" fill="none" stroke="#2E343C" stroke-width="3"/>'+bR(146,24,4,20,'#2E343C',2)+
  bR(196,26,10,78,'#E4572E')+bR(300,26,10,78,'#E4572E')+bR(196,26,114,6,'#C24A24')+'<path d="M206 74h26M300 74h-26" stroke="#C24A24" stroke-width="5"/>'+
  bR(188,50,130,26,'#2B59C3',10)+'<path d="M214 50l12-16h44l14 16z" fill="#9FD3F0"/>'+bR(246,36,3,14,'#2B59C3')+
  bC(216,80,11,'#22262C')+bC(216,80,4.5,'#9AA3AE')+bC(290,80,11,'#22262C')+bC(290,80,4.5,'#9AA3AE')+bC(306,58,4,'#FFE9A8')+
  [0,1,2].map(i=>'<ellipse cx="336" cy="'+(98-i*11)+'" rx="17" ry="6" fill="#22262C"/><ellipse cx="336" cy="'+(98-i*11)+'" rx="8" ry="2.6" fill="#454B55"/>').join('')+
  bLamp(120,8)+bR(158,88,14,16,'#D64545',2)+bR(162,84,6,5,'#8E2F3C'),'#3A4149'],
 klinikraum:['#DDEEF2','#F4FAFB',
  bR(0,104,360,26,'#B9D2D8')+bR(0,104,360,3,'#9FBEC6')+
  [18,52,86].map(x=>bR(x,32,30,72,'#A8D8C8',3)+bR(x,32,30,5,'#7FB8A4')).join('')+
  bR(140,12,36,36,'#FFFFFF',7)+'<path d="M158 19v22M147 30h22" stroke="#E5484D" stroke-width="7"/>'+
  bWin(290,12,56,56)+bC(318,28,8,'#FFE27A')+
  bR(228,26,48,34,'#26313B',4)+'<path d="M234 44h10l4-9 5 16 4-7h13" stroke="#3BE08A" stroke-width="2.4" fill="none"/>'+bR(246,60,12,6,'#26313B')+
  '<path d="M116 92l16-20h14v20z" fill="#9FC9E8"/>'+bR(116,86,152,13,'#7FB7E8',6)+bR(116,86,152,5,'#FFFFFF',2)+
  bR(128,99,6,14,'#7A8894')+bR(250,99,6,14,'#7A8894')+bC(132,80,7,'#FFFFFF')+
  bR(228,76,44,28,'#E8F1F4',3)+bR(234,82,32,4,'#B9D2D8')+bR(234,90,32,4,'#B9D2D8')+
  bC(196,100,9,'#5B7A8C')+bR(193,104,6,10,'#7A8894'),'#B9D2D8'],
 bueroraum:['#E8DFC8','#F7F1DF',
  bR(0,104,360,26,'#B98F66')+bR(0,104,360,3,'#9C7752')+
  bWin(14,10,112,76)+[0,1,2].map(i=>bR(30+i*34,58-(i%2)*14,24,28+(i%2)*14,'#8FA8C4')).join('')+bC(104,26,9,'#FFE27A')+[0,1,2].map(i=>bR(14,10+i*7,112,3,'#D8CDB2')).join('')+
  bC(262,26,13,'#FFFFFF')+'<circle cx="262" cy="26" r="13" fill="none" stroke="#8B5A3C" stroke-width="3"/><path d="M262 18v8l6 4" stroke="#333" stroke-width="2" fill="none"/>'+
  bShelf(298,30,52,3)+
  bR(140,84,176,8,'#8B5A3C',2)+bR(148,92,7,20,'#6B4A2E')+bR(300,92,7,20,'#6B4A2E')+
  bR(198,44,58,40,'#26313B',4)+bR(202,48,50,32,'#7FD6FF',2)+'<path d="M206 74l12-10 9 6 12-14" stroke="#2B59C3" stroke-width="3" fill="none"/>'+bR(220,84,14,4,'#26313B')+
  bR(206,86,44,5,'#D8DDE3',2)+bR(268,76,10,9,'#E4572E',2)+'<path d="M278 78q7 2 0 6" stroke="#E4572E" stroke-width="2.4" fill="none"/>'+
  bR(152,66,26,18,'#FFFFFF',2)+bR(156,70,18,2,'#B9C4CE')+bR(156,75,18,2,'#B9C4CE')+
  '<path d="M134 84c-8-12-16-14-20-24M134 84c2-14 8-20 6-30M134 84c8-10 16-12 20-20" stroke="#3E9A52" stroke-width="4" fill="none" stroke-linecap="round"/>'+bR(124,84,20,16,'#C26A3E',3)+
  bR(322,72,26,30,'#4A5568',8)+bR(326,100,18,6,'#333B47',3)+bC(330,112,3,'#222')+bC(344,112,3,'#222'),'#B98F66'],
 klassenzimmer:['#F2D8A8','#FBEED3',
  bR(0,104,360,26,'#C99A68')+bR(0,104,360,3,'#AC7F50')+
  '<path d="M0 4Q90 18 180 6Q270 18 360 4" stroke="#B98F66" fill="none"/>'+[18,58,98,138,178,218,258,298,332].map((x,i)=>'<path d="M'+x+' '+(8+5*Math.sin(x/57))+'l11 0-5.5 12z" fill="'+['#E4572E','#F2C14E','#3BB273','#2B59C3','#E86AA6'][i%5]+'"/>').join('')+
  bWin(12,20,56,56,'#FFE9B8')+bC(52,34,8,'#FFD34D')+'<path d="M12 20h14l-6 56H12zM68 20H54l6 56h8z" fill="#E86AA6" opacity=".85"/>'+
  bR(92,16,176,64,'#2F5A45',4)+'<rect x="92" y="16" width="176" height="64" rx="4" fill="none" stroke="#8B5A3C" stroke-width="5"/>'+
  '<text x="108" y="44" fill="#FFFFFF" font-size="17" font-family="sans-serif" font-weight="700">2 + 2 = 4</text><text x="108" y="68" fill="#D8EFE2" font-size="14" font-family="sans-serif">A B C</text>'+
  bC(238,38,9,'none')+'<circle cx="238" cy="38" r="9" fill="none" stroke="#FFE9A8" stroke-width="2.4"/><path d="M238 22v-5M238 59v-5M222 38h-5M259 38h-5" stroke="#FFE9A8" stroke-width="2.4"/>'+
  bR(100,80,160,4,'#8B5A3C')+bR(230,76,14,4,'#FFFFFF',2)+
  bR(282,18,34,28,'#FFFFFF',2)+'<text x="288" y="38" fill="#E4572E" font-size="15" font-family="sans-serif" font-weight="800">Aa</text>'+
  bC(330,66,15,'#5B9BD5')+'<path d="M318 58q8-6 14 0M322 76q10 4 16-4" stroke="#3BB273" stroke-width="5" fill="none"/><path d="M330 81v14M318 95h24" stroke="#8B5A3C" stroke-width="3.4"/>'+
  [30,216].map(x=>bR(x,94,96,8,'#B98F66',2)+bR(x+6,102,6,14,'#8B5A3C')+bR(x+84,102,6,14,'#8B5A3C')+bR(x+18,86,34,8,'#7FB7E8',2)+bR(x+58,88,26,6,'#FFFFFF',1)).join('')+
  bC(76,88,6,'#D64545')+'<path d="M76 82q2-5 7-5" stroke="#3E9A52" stroke-width="2.4" fill="none"/>','#C99A68'],
 kueche:['#F0E2C8','#FBF3E2',
  bR(0,104,360,26,'#A87C56')+bR(0,104,360,3,'#8F6844')+
  [0,1,2,3,4,5,6,7].map(i=>bR(i*45,0,2,104,'#E4D2AE')).join('')+
  bR(12,30,46,74,'#C7D0D8',5)+bR(12,58,46,3,'#9AA8B4')+bR(50,38,3,14,'#7A8894',2)+bC(24,44,3,'#E4572E')+bC(34,50,3,'#3BB273')+
  bR(66,14,72,34,'#8B5A3C',3)+bR(100,14,3,34,'#6B4A2E')+bR(92,28,4,10,'#F2C14E',2)+bR(108,28,4,10,'#F2C14E',2)+
  '<path d="M158 48h48l-8-26h-32z" fill="#9AA8B4"/><rect x="172" y="6" width="20" height="18" fill="#7A8894"/>'+
  bR(222,34,62,4,'#8B5A3C')+[0,1,2,3].map(i=>bR(228+i*15,18,10,16,['#E8A23A','#3BB273','#D64545','#F2C14E'][i],2)).join('')+
  bWin(296,14,52,50)+bC(332,26,7,'#FFE27A')+
  bR(140,78,84,26,'#333B47',3)+[0,1].map(i=>bC(162+i*40,82,9,'#1C222B')).join('')+
  bR(148,58,34,20,'#5B7A8C',3)+bR(146,54,38,6,'#3E5878',3)+'<path d="M156 48q-4-7 0-12M168 48q4-7 0-12" stroke="#B9C4CE" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  bC(202,72,13,'#26313B')+bC(202,72,9,'#E8A23A')+'<path d="M214 66l16-8" stroke="#26313B" stroke-width="4" stroke-linecap="round"/>'+
  bR(16,96,328,9,'#8B5A3C',2)+[70,120,250,300].map(x=>'<ellipse cx="'+x+'" cy="94" rx="15" ry="4" fill="#FFFFFF"/><ellipse cx="'+x+'" cy="93" rx="9" ry="2.6" fill="#F2C14E"/>').join('')+
  bLamp(96,4)+bLamp(262,4),'#A87C56'],
 baustelle:['#7FC4EC','#DFF3FD',
  bC(322,26,15,'#FFE27A')+bR(0,104,360,26,'#C9B18C')+bR(0,104,360,3,'#AC9468')+
  [74,118,162,206].map(x=>bR(x,34,9,70,'#B9BDC4')).join('')+[34,58,82].map(y=>bR(66,y,158,8,'#C9CDD4')).join('')+
  bR(83,66,35,16,'#D9825F')+bR(171,42,35,16,'#D9825F')+bR(127,90,35,14,'#E8A87C')+
  '<g stroke="#E8A23A" stroke-width="2.4"><path d="M232 104V34M252 104V34M232 34h20M232 58h20M232 82h20M232 34l20 24M252 34L232 58M232 58l20 24M252 58L232 82"/></g>'+
  bR(262,20,7,84,'#E8A23A')+'<path d="M266 20L120 8M266 20h72M266 34L150 12" stroke="#C9821E" stroke-width="3.4" fill="none"/>'+
  '<path d="M150 10v26" stroke="#555" stroke-width="2"/>'+bR(132,36,36,7,'#8B5A3C')+
  [0,1,2,3,4,5].map(i=>bR(i*62,92,54,12,'none')+'<rect x="'+(i*62)+'" y="92" width="54" height="12" fill="none" stroke="#E4572E" stroke-width="2.4"/>').join('')+
  bCone(36,122)+bCone(300,122)+'<path d="M96 118l26-8 4 8-22 6z" fill="#3E7CB1"/><circle cx="106" cy="124" r="5" fill="#26313B"/><path d="M124 114l14-8" stroke="#26313B" stroke-width="3"/>'+
  '<path d="M196 122q22-20 44 0z" fill="#DCC49A"/>','#C9B18C'],
 labor:['#D8E6EC','#F2F8FA',
  bR(0,104,360,26,'#A9BEC6')+bR(0,104,360,3,'#8FA8B2')+
  bR(16,14,86,58,'#FFFFFF',4)+'<text x="28" y="40" fill="#2B59C3" font-size="17" font-family="sans-serif" font-weight="700">H₂O</text>'+
  bC(36,58,6,'#E4572E')+bC(58,52,5,'#2B59C3')+bC(76,60,6,'#3BB273')+'<path d="M41 56l12-3M63 54l8 4" stroke="#7A8894" stroke-width="2.4"/>'+
  bShelf(238,36,106,2)+
  bR(56,86,248,8,'#5B7A8C',2)+bR(64,94,64,18,'#DDE8EC')+bR(224,94,64,18,'#DDE8EC')+bR(88,100,16,3,'#9FBEC6')+bR(248,100,16,3,'#9FBEC6')+
  '<path d="M104 86l8-26h10l8 26z" fill="#BFE3F7" opacity=".85"/><path d="M108 78h18l4 8h-26z" fill="#3BB273"/>'+bC(114,70,2.6,'#FFFFFF')+bC(120,62,2,'#FFFFFF')+
  '<path d="M150 86l6-18h8l6 18z" fill="#BFE3F7" opacity=".85"/><path d="M153 78h14l3 8h-20z" fill="#E86AA6"/>'+
  bR(186,62,34,5,'#8B5A3C')+[0,1,2].map(i=>bR(190+i*11,44,7,20,'#BFE3F7',3)+bR(190+i*11,56,7,8,['#F2C14E','#2B59C3','#E4572E'][i],2)).join('')+
  '<path d="M262 86l14-30 8 4-12 26z" fill="#26313B"/><rect x="248" y="82" width="40" height="5" fill="#26313B"/><circle cx="282" cy="52" r="6" fill="#26313B"/>'+
  bLamp(180,4),'#A9BEC6'],
 wache:['#2C3E5E','#4A648F',
  bR(0,104,360,26,'#26334A')+bR(0,104,360,3,'#1C2739')+
  bR(18,16,88,58,'#C9A06A',3)+[0,1,2].map(i=>bR(26+i*26,24+(i%2)*22,20,16,'#FFFFFF',1)+bC(36+i*26,31+(i%2)*22,4,'#8FA8C4')).join('')+'<path d="M36 32l26 22 26-22" stroke="#E5484D" stroke-width="2" fill="none"/>'+
  bC(180,38,21,'#F2C14E')+'<path d="M180 24l4.4 9.4 10.3 1.2-7.6 7 2 10.1-9.1-5.1-9.1 5.1 2-10.1-7.6-7 10.3-1.2z" fill="#8A5A00"/>'+
  bWin(262,14,80,58,'#1C2A4A')+[0,1,2,3].map(i=>bR(262,16+i*13,80,4,'#3E5878')).join('')+
  bR(272,54,58,14,'#DDE8F2',5)+'<path d="M284 54l8-9h20l9 9z" fill="#9FD3F0"/>'+bC(286,69,6,'#141A24')+bC(316,69,6,'#141A24')+bR(292,42,9,5,'#E5484D',2)+bR(301,42,9,5,'#2B8FE0',2)+
  bR(104,84,152,8,'#7A94B8',2)+bR(112,92,136,20,'#3E5878')+bR(158,96,44,4,'#2C3E5E')+
  bR(126,70,16,14,'#26313B',2)+'<path d="M138 70l10-22" stroke="#26313B" stroke-width="2.4"/>'+bC(222,78,6,'#F2C14E')+
  bR(36,86,34,18,'#3E5878',4)+bR(292,86,34,18,'#3E5878',4),'#26334A'],
 knast:['#4A4F58','#6E757F',
  bR(0,104,360,26,'#3A3F47')+bR(0,104,360,3,'#2C3038')+
  bR(128,10,104,94,'#2C3038')+bR(136,18,88,86,'#59616C')+
  [0,1,2,3,4].map(i=>bR(146+i*17,18,5,60,'#22262C')).join('')+bR(136,44,88,5,'#22262C')+
  bR(136,84,88,20,'#454B55')+bC(214,92,5,'#F2C14E')+bR(168,80,24,10,'#26313B',2)+bR(174,83,12,4,'#7FD6FF')+
  bR(24,66,84,10,'#7A8894',2)+bR(24,58,34,10,'#E8E2D2',3)+bR(24,76,6,28,'#59616C')+bR(96,76,6,28,'#59616C')+
  bR(262,20,62,44,'#22262C')+[0,1,2,3].map(i=>bR(270+i*14,20,4,44,'#9AA3AE')).join('')+bC(293,32,9,'#FFF3D6')+
  '<path d="M40 30v14M33 37h14M40 30l-5-5M40 30l5-5" stroke="#D8DDE3" stroke-width="2.4"/>'+bR(52,24,34,24,'#59616C',2)+bR(58,30,22,3,'#D8DDE3')+bR(58,37,22,3,'#D8DDE3'),'#3A3F47'],
 laden:['#F3E9D2','#FBF6EA',
  bR(0,104,360,26,'#C9B896')+bR(0,104,360,3,'#AC9A76')+
  bShelf(14,42,118,3)+bShelf(228,42,118,3)+
  bR(146,16,68,26,'#E4572E',6)+'<text x="158" y="34" fill="#FFFFFF" font-size="14" font-family="sans-serif" font-weight="800">Angebot</text>'+
  bR(128,88,104,8,'#5B7A8C',2)+bR(136,96,88,14,'#3E5878')+bR(196,62,30,24,'#26313B',3)+bR(200,66,22,13,'#7FD6FF',1)+bR(206,86,8,4,'#26313B')+
  bR(140,80,34,8,'#F2C14E',2)+bR(146,72,20,8,'#3BB273',2)+
  '<path d="M286 84h44l-6 20h-32z" fill="none" stroke="#7A8894" stroke-width="3"/><path d="M286 84l-8-10" stroke="#7A8894" stroke-width="3"/>'+bC(298,112,5,'#26313B')+bC(322,112,5,'#26313B')+
  bLamp(70,4)+bLamp(290,4),'#C9B896'],
 salon:['#E8D5E8','#F7EEF7',
  bR(0,104,360,26,'#C4A8C4')+bR(0,104,360,3,'#A98AA9')+
  bR(96,12,96,72,'#FFFFFF',10)+bR(102,18,84,60,'#D8EEF7',8)+'<path d="M112 78l34-60h16l-34 60zM150 78l34-60h10l-34 60z" fill="#FFFFFF" opacity=".55"/>'+
  bC(144,44,13,'#F1C9A5')+'<path d="M131 42a13 13 0 0 1 26 0l-3-12a14 10 0 0 0-20 0z" fill="#6B4A2E"/>'+
  bR(84,88,120,7,'#8B5A3C',2)+[0,1,2].map(i=>bR(96+i*16,72,9,16,['#E86AA6','#7FB7E8','#F2C14E'][i],2)).join('')+
  bR(222,66,40,12,'#333B47',6)+bR(216,40,14,34,'#333B47',6)+bR(238,78,6,18,'#7A8894')+'<path d="M222 100h38" stroke="#7A8894" stroke-width="5" stroke-linecap="round"/>'+
  bShelf(282,42,64,2)+
  bC(48,36,19,'#FFFFFF')+'<g stroke="#8E63D6" stroke-width="2.6" fill="none"><circle cx="41" cy="46" r="4.4"/><circle cx="55" cy="46" r="4.4"/><path d="M44 42l13-16M52 42L39 26"/></g>'+
  '<path d="M42 96c-6-10-13-12-16-20M42 96c2-12 7-17 5-26M42 96c7-8 14-10 17-17" stroke="#3E9A52" stroke-width="4" fill="none" stroke-linecap="round"/>'+bR(33,96,19,15,'#C26A3E',3),'#C4A8C4'],
 lager:['#5A6270','#8B95A3',
  bR(0,104,360,26,'#454B55')+bR(0,116,360,4,'#F2C14E')+
  bR(146,22,74,82,'#7C8DA1')+[0,1,2,3,4,5].map(i=>bR(146,34+i*13,74,2,'#66788E')).join('')+
  [14,252].map(x=>[0,1,2].map(r=>bR(x,30+r*26,94,5,'#E4572E')+[0,1,2].map(i=>bR(x+4+i*30,30+r*26-19,26,19,['#C9A06A','#B98F56','#D8B57E'][(i+r)%3],1)+bR(x+15+i*30,30+r*26-19,4,19,'#A87C44')).join('')).join('')).join('')+
  bR(14,8,6,96,'#3E5878')+bR(102,8,6,96,'#3E5878')+bR(252,8,6,96,'#3E5878')+bR(340,8,6,96,'#3E5878')+
  bR(168,84,52,20,'#F2C14E',4)+'<path d="M178 84v-22h26v22" fill="none" stroke="#C9821E" stroke-width="4"/>'+bR(224,58,5,46,'#26313B')+'<path d="M229 100h30" stroke="#26313B" stroke-width="4"/>'+bR(234,80,26,20,'#C9A06A',1)+
  bC(182,108,8,'#22262C')+bC(208,108,8,'#22262C')+bLamp(110,4)+bLamp(250,4),'#454B55'],
 stadion:['#2A3560','#7A4B8F',
  bR(0,30,360,44,'#3E4A7A')+[0,1,2,3].map(r=>[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>bC(12+i*20+(r%2)*9,38+r*10,3.4,['#F2C14E','#E86AA6','#7FD6FF','#FFFFFF','#3BB273'][(i+r*2)%5])).join('')).join('')+
  bR(0,74,360,6,'#F2C14E')+bR(0,80,360,50,'#3E9A52')+bR(0,80,360,8,'#4CAF63')+
  '<ellipse cx="180" cy="112" rx="42" ry="13" fill="none" stroke="#FFFFFF" stroke-width="2.6"/><path d="M180 84v44" stroke="#FFFFFF" stroke-width="2.6"/>'+
  '<path d="M306 128V92h44v36" fill="none" stroke="#FFFFFF" stroke-width="3.4"/><path d="M306 104h44M318 92v36M334 92v36" stroke="#FFFFFF" stroke-width="1.4" opacity=".6"/>'+
  [34,326].map(x=>bR(x-2,8,4,30,'#D8DDE3')+bR(x-13,2,26,12,'#26313B',2)+[0,1,2].map(i=>bC(x-7+i*7,8,2.6,'#FFF3D6')).join('')+'<path d="M'+(x-16)+' 76l8-62h16l8 62z" fill="#FFF3D6" opacity=".14"/>').join(''),'#3E9A52'],
 fahrt:['#79C7F2','#E8F7FF',
  bR(24,8,312,84,'#BFE3F7',16)+bC(292,30,13,'#FFE27A')+
  '<path d="M24 92L150 52h60l126 40z" fill="#6DB55E"/><path d="M140 92l34-40h12l34 40z" fill="#5A6270"/><path d="M180 58v6M180 70v8M180 84v8" stroke="#FFFFFF" stroke-width="3"/>'+
  [52,86,262,300].map((x,i)=>bR(x,44-(i%2)*8,20,26+(i%2)*8,['#E8A87C','#A3C4BC','#F2D0A4','#C9B6E4'][i])).join('')+
  '<rect x="24" y="8" width="312" height="84" rx="16" fill="none" stroke="#26313B" stroke-width="7"/>'+
  '<path d="M0 130V104q180-22 360 0v26z" fill="#26313B"/>'+
  bC(104,104,27,'none')+'<circle cx="104" cy="104" r="27" fill="none" stroke="#141A24" stroke-width="8"/><path d="M77 104h54M104 104v24" stroke="#141A24" stroke-width="7"/>'+bC(104,104,8,'#3E5878')+
  bR(196,96,74,26,'#141A24',5)+'<path d="M204 116l16-12 12 7 16-13" stroke="#3BE08A" stroke-width="2.6" fill="none"/>'+
  bC(306,108,11,'#141A24')+'<path d="M306 108l6-7" stroke="#E5484D" stroke-width="2.6"/>'+bR(156,14,48,16,'#26313B',5)+bR(160,17,40,10,'#9FD3F0',3),'#26313B'],
 bauernhof:['#8FD3F4','#E6F6FF',
  bC(48,28,15,'#FFE27A')+'<path d="M0 92Q90 66 180 86T360 82V130H0z" fill="#7CC36B"/><path d="M0 108Q120 92 360 104V130H0z" fill="#E8C96A"/>'+
  [0,1,2,3].map(i=>'<path d="M'+(i*90)+' 130q40-14 90-16" stroke="#C9A83E" stroke-width="3" fill="none"/>').join('')+
  bR(96,52,104,52,'#B84A3C')+'<path d="M88 54l60-30 60 30z" fill="#8E3527"/>'+bR(132,70,34,34,'#8E3527')+'<path d="M132 70l34 34M166 70l-34 34" stroke="#FFFFFF" stroke-width="3.4"/>'+bR(108,60,18,16,'#FFF3D6')+bR(172,60,18,16,'#FFF3D6')+
  bR(208,34,22,70,'#C9CDD4')+'<path d="M208 36a11 11 0 0 1 22 0z" fill="#9AA3AE"/>'+
  bR(238,78,44,20,'#3E9A52',4)+bR(252,56,28,24,'#2F7A42',4)+bR(257,61,18,14,'#9FD3F0',2)+bR(282,66,5,14,'#26313B')+
  bC(252,102,15,'#26313B')+bC(252,102,7,'#F2C14E')+bC(286,106,9,'#26313B')+bC(286,106,4,'#F2C14E')+
  [0,1,2,3,4,5,6,7].map(i=>bR(8+i*46,96,5,18,'#8B5A3C')).join('')+bR(0,101,360,4,'#A87C56')+
  bC(64,112,13,'#E8C96A')+'<circle cx="64" cy="112" r="8" fill="none" stroke="#C9A83E" stroke-width="2.4"/>','#7CC36B']};
Object.keys(BUEHNENART).forEach(k=>{const A=BUEHNENART[k];
  /* Eigene Gradient-ID je Bühne, damit Wandfarben auch neben anderen Szenen-SVGs stimmen */
  SCENES[k]=SCN([A[0],A[1]],A[2]).replace('id="sk"','id="sk-'+k+'"').replace('url(#sk)','url(#sk-'+k+')');
  /* Aktivitäts-Bühne: gleiche Art, auf 360x200 gestreckt, Bodenlinie auf der Bühnenkante */
  if(typeof SZSETS!=='undefined')SZSETS[k]={indoor:A[0],gr:A[3].trim(),tile:()=>'<g transform="translate(0,26) scale(1,1.28)">'+A[2]+'</g>'}});

/* ---------- Zuordnung: echte Berufe, Studium, Minispieltypen ---------- */
const JOBSCENE={zeitung:'lager',baby:'kinderzimmer',cafe:'kueche',kellner:'kueche',kasse:'laden',lager:'lager',paket:'lager',
 bus:'fahrt',friseur:'salon',koch:'kueche',buero:'bueroraum',mecha:'werkstatt',pflege:'klinikraum',bankkfm:'bueroraum',
 polizei:'wache',pilot:'fahrt',lehrer:'klassenzimmer',architekt:'baustelle',info:'bueroraum',jura:'bueroraum',
 arzt:'klinikraum',influ:'wohnzimmer',profi:'stadion',sport:'stadion',berater:'bueroraum',pol:'rathaus',waerter:'knast'};
const STUDYSCENE={Medizin:'labor',Lehramt:'klassenzimmer',Architektur:'baustelle',Informatik:'bueroraum',Jura:'bueroraum',BWL:'bueroraum'};
const jobScene=id=>JOBSCENE[id||(p&&p.job&&p.job.id)]||null;
const studyScene=()=>p&&p.study?STUDYSCENE[p.study.f]||'klassenzimmer':p&&p.school?'klassenzimmer':null;
const TYPESCENE={auto:'werkstatt',diag:'klinikraum',streit:'wache',kind:'kinderzimmer',wechsel:'laden',sort:'lager',wisch:'lager',
 check:'fahrt',halt:'fahrt',route:'wache',finden:'markt',katze:'park',elfer:'stadion',reakt:'stadion',
 rechnen:'bueroraum',logik:'bueroraum',memo:'wohnzimmer'};
/* Deterministisch: explizite Bühne > Titel-Kontext > Beruf (Schicht) > Minispieltyp */
function mgScene(type,title,opts){if(opts&&opts.buehne)return opts.buehne;const t=title||'';
  if(/Praktische Prüfung/.test(t))return 'fahrt';
  if(/Semesterprüfung|Prüfung/.test(t))return studyScene()||'klassenzimmer';
  if(/Spieltag/.test(t))return 'stadion';
  if(/Große Rede/.test(t))return 'rathaus';
  if(/Zellenkontrolle/.test(t))return 'knast';
  if(/Verfolgung/.test(t))return 'wache';
  if(/Steuererklärung/.test(t))return 'bueroraum';
  if(/Schicht|Bewährungsprobe/.test(t))return jobScene()||TYPESCENE[type]||null;
  if(type==='folge')return jobScene()||'kueche';
  if(type==='quiz')return studyScene()||(p&&p.job&&p.job.id==='lehrer'?'klassenzimmer':'bueroraum');
  return TYPESCENE[type]||null}
const buehneHead=key=>key&&SCENES[key]?'<div class="scene buehne" aria-hidden="true">'+SCENES[key]+'</div>':'';
/* Ergebnis-/Gesprächs-Dialoge mit klarem Ort bekommen dieselbe Bühne als Kopfbereich */
function dialogScene(h){const t=h||'';
  if(t.startsWith('Vorstellungsgespräch:')){const j=(typeof JOBS!=='undefined'?JOBS:[]).find(x=>x.t===t.slice(21).trim());return j?jobScene(j.id):'bueroraum'}
  if(t==='Schicht beendet')return jobScene();
  if(t==='Prüfung')return studyScene()||'klassenzimmer';
  if(t==='Rede gehalten')return 'rathaus';
  if(t==='Kontrolle')return 'knast';
  if(t==='Steuererklärung')return 'bueroraum';
  if(/^Theorie/.test(t))return 'klassenzimmer';
  return null}
{const _dl=dialog;dialog=function(h,t,opts,sceneKey){const r=_dl.apply(this,arguments);
  try{const key=sceneKey||dialogScene(h),d=document.getElementById('dlg');
    if(key&&SCENES[key]&&d&&d.insertAdjacentHTML&&!d.querySelector('.buehne')){d.classList.add('mitbuehne');d.insertAdjacentHTML('afterbegin',buehneHead(key))}}catch(e){errLog(e,'buehne')}
  return r}}

/* ---------- Ereignisse: Kategorie und Stichworte auf die neuen Orte zeigen lassen ---------- */
SCNRX.unshift(
 ['knast',/knast|gefängnis|zelle|häftling|justizvollzug/i],
 ['werkstatt',/werkstatt|mechaniker|reifenpanne|motorpanne|auto kaputt|panne mit dem auto/i],
 ['kueche',/restaurant|küche|koch|kellner|café|speisekarte|foodtruck/i],
 ['baustelle',/baustelle|kran|gerüst|rohbau/i],
 ['labor',/labor|experiment|forschung/i],
 ['wache',/polizeiwache|streife|festnahme|revier|einsatzwagen/i],
 ['salon',/friseur|haarschnitt/i],
 ['laden',/supermarkt|kasse|ladendiebstahl|einkaufszentrum|kaufhaus/i],
 ['lager',/lagerhalle|paketbote|gabelstapler|lieferung/i],
 ['stadion',/stadion|spieltag|elfmeter|torwart/i],
 ['bauernhof',/bauernhof|scheune|traktor/i],
 ['klassenzimmer',/klassenzimmer|klassenarbeit|hausaufgaben|tafel|lehrerin|lehrer/i],
 ['klinikraum',/behandlungsraum|untersuchung|sprechstunde|arztpraxis|impfung|blutabnahme|tierarzt/i],
 ['bueroraum',/schreibtisch|besprechung|meeting|homeoffice/i]);
try{CATSC.Karriere='bueroraum';CATSC.Unternehmen='bueroraum';CATSC.Geld='bueroraum'}catch(e){errLog(e,'buehne-cat')}
{const _cs=catScene;catScene=function(e){try{const c=e&&e.cat,
    s=((e&&e.t)||'')+' '+(e&&typeof e.x!=='function'?e.x||'':'');
    if(c==='Karriere'||c==='Unternehmen')return jobScene()||'bueroraum';
    if(c==='Gesundheit')return /krankenhaus|notfall|operation|klinik/i.test(s)?'klinik':'klinikraum';
    if((c==='Jugend'||c==='Kindheit')&&/schule|klasse|lehrer|tafel|hausaufgab|prüfung|zeugnis/i.test(s))return 'klassenzimmer';
  }catch(x){errLog(x,'buehne-cat')}return _cs(e)}}
