/* ================= Minispiele ================= */
const eur2=v=>v.toFixed(2).replace('.',',')+' €';
const QZ=[['Wie viele Bundesländer hat Deutschland?','16','14','18'],['Welcher Planet ist der Sonne am nächsten?','Merkur','Venus','Mars'],['Wie viele Minuten hat ein Tag?','1.440','1.240','2.400'],['Hauptstadt von Spanien?','Madrid','Barcelona','Sevilla'],
 ['Wer schrieb „Faust“?','Goethe','Schiller','Kafka'],['Wie viele Seiten hat ein Sechseck?','6','5','8'],['Chemisches Zeichen für Gold?','Au','Ag','Go'],['Größter Ozean der Erde?','Pazifik','Atlantik','Indischer Ozean'],
 ['Wie viele Spieler hat eine Fußballmannschaft auf dem Feld?','11','10','12'],['Welches Tier ist ein Säugetier?','Wal','Hai','Thunfisch'],['In welchem Jahr fiel die Berliner Mauer?','1989','1991','1985'],['Wie heißt der längste Fluss Deutschlands?','Rhein','Elbe','Donau'],
 ['Was ist 15 % von 200?','30','25','35'],['Wie viele Knochen hat ein erwachsener Mensch etwa?','206','150','312'],['Wer malte die Mona Lisa?','Leonardo da Vinci','Michelangelo','Raffael'],['Welche Farbe entsteht aus Blau und Gelb?','Grün','Lila','Orange'],
 ['Hauptstadt von Australien?','Canberra','Sydney','Melbourne'],['Wie viele Kontinente gibt es?','7','5','6'],['Was misst ein Thermometer?','Temperatur','Luftdruck','Feuchtigkeit'],['Wie viele Bytes hat ein Kilobyte (klassisch)?','1.024','1.000','512'],
 ['Höchster Berg Deutschlands?','Zugspitze','Watzmann','Brocken'],['Wie heißt das Grundgesetz-Organ, das Gesetze beschließt?','Bundestag','Bundesrat','Kanzleramt'],['Welches Gas atmen Pflanzen bei Licht aus?','Sauerstoff','Stickstoff','Kohlendioxid'],
 ['Wie viele Ecken hat ein Würfel?','8','6','12'],['Was ist die Wurzel aus 144?','12','14','11'],['Welche Sprache hat die meisten Muttersprachler?','Chinesisch','Englisch','Spanisch'],['Wer entwickelte die Relativitätstheorie?','Albert Einstein','Isaac Newton','Max Planck'],
 ['Wie viele Tage hat ein Schaltjahr?','366','365','364'],['Hauptstadt von Kanada?','Ottawa','Toronto','Vancouver'],['Wie heißt der Mond der Erde auf Latein?','Luna','Sol','Terra'],
 ['Hauptstadt von Frankreich?','Paris','Lyon','Nizza',0],['Wie viele Beine hat eine Spinne?','8','6','10',0],['Welche Farbe entsteht aus Schwarz und Weiß?','Grau','Braun','Blau',0],
 ['Welches ist das größte Land der Welt?','Russland','Kanada','China',0],['Wie viele Stunden hat ein Tag?','24','12','36',0],['Wie heißt das Junge eines Pferdes?','Fohlen','Kalb','Lamm',0],
 ['Hauptstadt von Italien?','Rom','Venedig','Neapel',0],['Was fressen Pandas hauptsächlich?','Bambus','Fleisch','Fisch',0],['Welcher Monat hat 28 oder 29 Tage?','Februar','Januar','April',0],
 ['Bei welcher Temperatur gefriert Wasser?','0 °C','−10 °C','10 °C',0],['Welcher ist der größte Planet?','Jupiter','Saturn','Neptun',0],['Wie heißt die Währung Japans?','Yen','Won','Yuan',0],
 ['Welcher Vogel kann nicht fliegen?','Pinguin','Schwalbe','Adler',0],['Hauptstadt von Österreich?','Wien','Graz','Salzburg',0],
 ['Hauptstadt von Portugal?','Lissabon','Porto','Faro'],['Welcher Fluss fließt durch Ägypten?','Nil','Euphrat','Jordan'],['Wie viele Minuten sind 2,5 Stunden?','150','120','180'],
 ['Wer malte die „Sternennacht“?','Vincent van Gogh','Claude Monet','Pablo Picasso'],['Welche ist die größte heiße Wüste der Welt?','Sahara','Gobi','Kalahari'],
 ['Welches Metall ist bei Raumtemperatur flüssig?','Quecksilber','Blei','Zinn'],['Wie heißt die Bundesstadt der Schweiz?','Bern','Zürich','Genf'],
 ['Hauptstadt von Polen?','Warschau','Krakau','Danzig'],['Welche Sprache spricht man in Brasilien?','Portugiesisch','Spanisch','Französisch'],
 ['Wer gilt als Erfinder des Telefons (Patent 1876)?','Alexander Graham Bell','Thomas Edison','Samuel Morse'],['Hauptstadt der Türkei?','Ankara','Istanbul','Izmir'],
 ['Welcher Ozean liegt zwischen Europa und Amerika?','Atlantik','Pazifik','Indischer Ozean'],['Welche ist die größte Insel der Welt?','Grönland','Madagaskar','Borneo'],
 ['In welchem Jahr begann der Zweite Weltkrieg?','1939','1914','1945'],
 ['Chemisches Zeichen für Wolfram?','W','Wo','Wf',2],['Hauptstadt von Neuseeland?','Wellington','Auckland','Christchurch',2],
 ['In welchem Jahr landeten erstmals Menschen auf dem Mond?','1969','1971','1965',2],['Was ist die kleinste Primzahl?','2','1','3',2],
 ['Wer schrieb den Roman „Der Prozess“?','Franz Kafka','Thomas Mann','Hermann Hesse',2],['Hauptstadt von Kasachstan?','Astana','Almaty','Bischkek',2],
 ['Welches Tier legt Eier und säugt seine Jungen?','Schnabeltier','Pinguin','Fledermaus',2],['Hauptstadt von Bhutan?','Thimphu','Kathmandu','Dhaka',2],
 ['Chemisches Zeichen für Blei?','Pb','Bl','Pl',2],['Was ist die Wurzel aus 225?','15','13','17',2],
 ['Hauptstadt der Mongolei?','Ulaanbaatar','Astana','Kathmandu',2],['Welches Element ist im Universum am häufigsten?','Wasserstoff','Helium','Sauerstoff',2],
 ['In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?','1949','1945','1955',2],['Wer schrieb die „Buddenbrooks“?','Thomas Mann','Hermann Hesse','Theodor Fontane',2]];
const DG=[['Fieber, Husten, Gliederschmerzen seit zwei Tagen.','Grippe','Sonnenbrand','Heuschnupfen'],['Juckende Augen und Niesen, immer im Frühling.','Heuschnupfen','Grippe','Migräne'],['Pochender Schmerz auf einer Kopfseite, lichtempfindlich.','Migräne','Mandelentzündung','Gastritis'],
 ['Rechts unten im Bauch starke Schmerzen, Fieber.','Blinddarmentzündung','Erkältung','Sodbrennen'],['Knöchel nach Sturz geschwollen und blau.','Verstauchung','Allergie','Grippe'],['Halsschmerzen, weiße Beläge auf den Mandeln.','Mandelentzündung','Migräne','Bronchitis'],
 ['Brennen hinter dem Brustbein nach dem Essen.','Sodbrennen','Herzinfarkt sicher','Heuschnupfen'],['Rote, juckende Quaddeln nach Erdbeeren.','Allergie','Masern','Sonnenstich'],['Durst, häufiges Wasserlassen, Müdigkeit.','Diabetes prüfen','Erkältung','Verstauchung'],
 ['Zahnschmerzen beim Kauen, empfindlich auf Kaltes und Süßes.','Karies','Grippe','Allergie',0],['Rote, heiße Haut nach einem Tag am Strand ohne Sonnencreme.','Sonnenbrand','Heuschnupfen','Migräne',0],
 ['Schwere, schmerzende Beine am Tag nach dem ersten Training seit Monaten.','Muskelkater','Verstauchung','Grippe',0],['Schmerzhafte, flüssigkeitsgefüllte Stelle am Fuß nach langer Wanderung.','Blase am Fuß','Allergie','Gastritis',0],
 ['Heisere Stimme nach einem Konzert, auf dem viel geschrien wurde.','Überlastete Stimmbänder','Mandelentzündung','Bronchitis',0],
 ['Bauchkrämpfe und Durchfall wenige Stunden nach verdorbenem Essen.','Lebensmittelvergiftung','Heuschnupfen','Sonnenstich',0],
 ['Juckende, geschwollene Stelle nach einem Stich im Garten.','Insektenstich','Masern','Verstauchung',0],
 ['Plötzlich hängt ein Mundwinkel, ein Arm ist schwach, die Sprache verwaschen.','Schlaganfallverdacht – Notruf','Migräne','Erkältung',2],
 ['Enge in der Brust, Schmerz zieht in den linken Arm, kalter Schweiß.','Herzinfarktverdacht – Notruf','Sodbrennen','Muskelkater',2],
 ['Plötzlicher, extrem starker Kopfschmerz wie ein Donnerschlag.','Hirnblutung prüfen – Notruf','Heuschnupfen','Mandelentzündung',2],
 ['Hohes Fieber, steifer Nacken, Licht tut in den Augen weh.','Hirnhautentzündung prüfen','Grippe','Allergie',2],
 ['Gelbe Augen und Haut, dunkler Urin, helle Stühle.','Gelbsucht – Leber prüfen','Sonnenbrand','Diabetes prüfen',2],
 ['Pfeifende Atmung und Atemnot bei bekanntem Asthma.','Asthmaanfall','Heuschnupfen','Bronchitis',2],
 ['Ein Auge sieht plötzlich wie durch einen fallenden Vorhang.','Netzhautablösung prüfen','Migräne','Allergie',2],
 ['Zittern, Schwitzen und Verwirrtheit bei bekanntem Diabetes.','Unterzuckerung','Grippe','Verstauchung',2]];
const AU=[['Es quietscht beim Bremsen.','Bremsbeläge','Zündkerzen','Scheibenwischer'],['Der Motor springt nicht an, es klickt nur.','Batterie','Reifen','Auspuff'],['Das Auto zieht beim Fahren nach links.','Spur/Reifendruck','Ölfilter','Hupe'],
 ['Blauer Rauch aus dem Auspuff.','Motor verbrennt Öl','Zu viel Wasser','Leerer Tank'],['Die Lenkung ist schwer geworden.','Servolenkung','Radio','Kofferraum'],['Warnlampe: Öl!','Ölstand prüfen','Reifen wechseln','Licht putzen'],
 ['Die Scheibenwischer schmieren nur noch Streifen auf die Scheibe.','Wischerblätter wechseln','Zündkerzen','Reifendruck',0],
 ['Ein Nagel steckt im Reifen, er ist fast platt.','Reifenpanne','Batterie','Auspuff',0],['Der Motor stottert und geht aus, die Tanknadel steht auf null.','Tank leer','Servolenkung','Ölfilter',0],
 ['Der Blinker blinkt plötzlich doppelt so schnell wie sonst.','Blinkerbirne defekt','Hupe','Kofferraum',0],
 ['Der Auspuff ist auf einmal richtig laut und dröhnt.','Loch im Auspuff','Scheibenwischer','Zündkerzen',0],
 ['Ein Scheinwerfer bleibt dunkel, der andere leuchtet.','Birne defekt','Batterie leer','Reifenpanne',0],
 ['Die Temperaturanzeige steigt, der Kühlwasserstand ist niedrig.','Kühlwasser prüfen','Tank leer','Blinkerbirne',0],
 ['Weißer Rauch aus dem Auspuff und ständig Kühlwasserverlust.','Zylinderkopfdichtung prüfen','Wischerblätter','Reifendruck',2],
 ['Ruckeln beim Beschleunigen, die Motorkontrollleuchte blinkt.','Zündaussetzer prüfen','Hupe','Kofferraum',2],
 ['Die Drehzahl steigt beim Gasgeben, aber das Auto wird kaum schneller.','Kupplung verschlissen','Batterie','Auspuff',2],
 ['Klackern in Kurven, geradeaus ist alles ruhig.','Antriebswellengelenk','Ölstand','Scheibenwischer',2],
 ['Vibrationen im Lenkrad ab etwa 100 km/h.','Räder auswuchten lassen','Zündkerzen','Tank leer',2],
 ['Das Bremspedal fühlt sich weich an und sinkt langsam durch.','Bremsanlage prüfen – nicht weiterfahren','Reifendruck','Radio',2],
 ['Die Reifen sind nur auf einer Seite stark abgefahren, das Auto zieht zur Seite.','Spur einstellen lassen','Birne defekt','Ölfilter',2]];
const FG=[['Kundin will neue Haare. Was zuerst?','Haare waschen','Föhnen','Färben ohne Beratung'],['Kunde sitzt frisch gewaschen. Als Nächstes?','Schneiden','Föhnen','Kassieren'],['Schnitzel. Was zuerst?','Fleisch klopfen','Panieren','Braten'],
 ['Paniert ist das Schnitzel. Als Nächstes?','In heißem Fett braten','Klopfen','Würzen mit Zucker'],['Spaghetti. Was zuerst?','Wasser salzen und kochen','Nudeln in kaltes Wasser','Soße ins Wasser'],['Risotto. Was zuerst?','Zwiebeln andünsten','Reis kochen wie Nudeln','Parmesan zuerst'],
 ['Die Haarfarbe ist drauf und die Einwirkzeit um. Als Nächstes?','Gründlich ausspülen','Föhnen','Nochmal Farbe drauf',0],
 ['Die Nudeln sind gar. Als Nächstes?','Abgießen','Salz ins Wasser','Deckel drauf und warten',0],
 ['Die Pfanne ist heiß, das Spiegelei soll braten. Was zuerst?','Ei in die Pfanne schlagen','Ei auf dem Teller würzen und stehen lassen','Pfanne abkühlen lassen',0],
 ['Der Salat ist gewaschen und tropfnass. Als Nächstes?','Trocken schleudern','Dressing drauf','In die Pfanne',0],
 ['Der Hefeteig ist schön aufgegangen. Als Nächstes?','Formen und backen','Nochmal Hefe dazu','In den Kühlschrank für morgen',0],
 ['Die Kundin will die Spitzen geschnitten haben. Was zuerst?','Länge besprechen und Haare kämmen','Einfach losschneiden','Haare färben',0],
 ['Das Steak soll medium werden, die Pfanne raucht schon leicht. Was zuerst?','Scharf anbraten, danach ruhen lassen','Langsam bei niedriger Hitze garen','In Wasser kochen',2],
 ['Der Risotto-Reis ist glasig angedünstet. Als Nächstes?','Mit Brühe ablöschen und rühren','Parmesan unterrühren','Abgießen wie Nudeln',2],
 ['Für die Hollandaise steht das Eigelb im Wasserbad. Was zuerst?','Schaumig aufschlagen, Butter langsam einrühren','Butter auf einmal reinkippen','Mit kaltem Wasser strecken',2],
 ['Die Dauerwelle ist gewickelt, die Einwirkzeit um. Als Nächstes?','Fixierung auftragen','Wickler raus und föhnen','Haare färben',2],
 ['Der Fisch ist filetiert, aber es stecken noch Gräten drin. Als Nächstes?','Gräten mit der Pinzette ziehen','Trotzdem servieren','Nochmal filetieren',2],
 ['Das Karamell ist bernsteinfarben und duftet. Als Nächstes?','Vorsichtig mit Sahne ablöschen','Weiter kochen, bis es schwarz ist','Mit kaltem Wasser abschrecken',2]];
const KD=[['Das Kind will um 23 Uhr noch Süßigkeiten.','Freundlich Nein sagen, Zähne putzen','Ganze Tüte geben','Eltern anrufen und petzen'],['Das Kind ist hingefallen und weint.','Trösten und Pflaster','Ignorieren','Schimpfen'],
 ['Das Kind langweilt sich.','Zusammen etwas basteln','Den ganzen Abend Handy','Ins Bett schicken'],['Das Kind hat Fieber.','Eltern informieren','Eis essen gehen','Nichts tun'],
 ['Das Kind hat Hunger und es ist Abendbrotzeit.','Etwas Gesundes anbieten','Nur Süßigkeiten','Warten, bis die Eltern da sind',0],
 ['Das Kind muss aufs Klo, traut sich aber nicht allein.','Begleiten und vor der Tür warten','Allein schicken','Sagen, es soll einhalten',0],
 ['Es regnet, das Kind will trotzdem raus.','Regenjacke und Gummistiefel anziehen','Im Schlafanzug rauslassen','Den ganzen Tag fernsehen',0],
 ['Das Kind hat sein Lieblingskuscheltier verlegt und ist traurig.','Gemeinsam suchen','Sagen, es ist doch egal','Ein neues kaufen versprechen',0],
 ['Das Kind ist müde und quengelig.','Ruhige Geschichte vorlesen','Noch ein wildes Spiel','Energydrink geben',0],
 ['Das Kind hat sich die Hände schmutzig gemacht.','Hände waschen','An der Hose abwischen lassen','Nichts sagen',0],
 ['Das Kind hat eine kleine Münze verschluckt, hustet aber nicht und atmet normal.','Eltern und ärztlichen Rat informieren','Abwarten und nichts sagen','Das Kind schütteln',2],
 ['Zwei Kinder streiten um dasselbe Spielzeug und schubsen sich.','Dazwischengehen, beide anhören, abwechselnd spielen lassen','Dem Lauteren das Spielzeug geben','Beide ins Zimmer sperren',2],
 ['Das Kind will unbedingt die Adresse und Telefonnummer der Eltern ins Internet stellen.','Erklären, warum das privat bleibt, und es nicht tun lassen','Einfach machen lassen','Selbst für das Kind posten',2],
 ['Das Kind hat sich beim Spielen den Kopf gestoßen und ist danach schläfrig und blass.','Eltern sofort informieren und ärztlich abklären lassen','Ins Bett legen und schlafen lassen','Mit Eis ablenken',2],
 ['Ein fremder Erwachsener spricht das Kind am Spielplatz an und will es mitnehmen.','Kind zu dir holen, Eltern und notfalls Polizei informieren','Zuschauen','Das Kind entscheiden lassen',2],
 ['Das Kind hat eine bekannte Nussallergie und hat gerade einen Keks mit Nüssen gegessen.','Sofort Eltern informieren und Notfallplan beachten','Abwarten, wird schon nichts sein','Noch einen Keks geben',2]];
const STR=[['Zwei Männer streiten laut vor einer Kneipe.','Ruhig ansprechen und trennen','Sofort Handschellen','Wegschauen'],['Ein Auto parkt in der Feuerwehrzufahrt.','Halter ermitteln, Abschleppen','Reifen zerstechen','Ignorieren'],
 ['Ein Kind hat seine Eltern im Kaufhaus verloren.','Ausrufen lassen und beruhigen','Allein suchen lassen','Mitnehmen zur Wache sofort'],['Ein Autofahrer ist auffällig in Schlangenlinien unterwegs.','Anhalten und kontrollieren','Hinterherhupen','Nichts tun'],
 ['Ein Radfahrer fährt nachts ohne Licht.','Anhalten und auf die Beleuchtung hinweisen','Blitzen und weiterfahren','Ignorieren',0],
 ['Jemand wirft eine leere Dose auf den Gehweg.','Ansprechen und auf den Mülleimer hinweisen','Die Dose hinterherwerfen','Wegschauen',0],
 ['Ein Hund läuft frei über eine belebte Straße.','Verkehr sichern und Halter suchen','Den Hund jagen','Hupen',0],
 ['Eine ältere Dame kommt mit ihren Einkäufen nicht über die Straße.','Beim Überqueren helfen','Vorbeifahren','Ihr zurufen, sie solle sich beeilen',0],
 ['Ein Auto steht mit Warnblinker und offener Motorhaube am Straßenrand.','Anhalten und fragen, ob Hilfe nötig ist','Hinterherhupen','Abschleppen lassen',0],
 ['Jugendliche hören auf dem Spielplatz laut Musik, Nachbarn beschweren sich.','Freundlich ansprechen und um Rücksicht bitten','Sofort Platzverweis für alle','Die Anlage beschlagnahmen',0],
 ['Ein Mann bedroht Passanten mit einem Messer.','Abstand halten, Verstärkung und Rettungsdienst rufen, Bereich absperren','Allein auf ihn zustürmen','Ihm das Messer aus der Hand schlagen',2],
 ['Nach einem Unfall ist eine Person bewusstlos, andere filmen mit dem Handy.','Erste Hilfe leisten, Notruf absetzen, Gaffer zurückdrängen','Erst die Personalien aufnehmen','Mitfilmen',2],
 ['Ein Einbrecher flieht über Dächer, du verlierst ihn aus den Augen.','Standort und Beschreibung an die Leitstelle melden','Allein hinterherklettern','Die Suche abbrechen und nichts melden',2],
 ['Ein Autofahrer rast durch eine Tempo-30-Zone vor einer Schule.','Anhalten, Geschwindigkeit dokumentieren, Anzeige fertigen','Hinterherrasen, bis er anhält','Winken und weiterfahren',2],
 ['Eine Person liegt regungslos auf einer Parkbank, es riecht stark nach Alkohol.','Ansprechen, Atmung prüfen, notfalls Notruf','Liegen lassen, schläft schon aus','Mit Wasser übergießen',2],
 ['Zwei Gruppen Fußballfans stehen sich schreiend gegenüber, Flaschen fliegen.','Verstärkung anfordern, Gruppen trennen, Unbeteiligte schützen','Allein dazwischenstellen','Abwarten, bis es vorbei ist',2]];
/* ---------- Feedback, Serie, adaptive Stufe, Wiederholungs-Sperre, Zeitbonus ----------
   Zustand additiv im Spielstand (p.mg), alte Saves ohne das Feld laufen unverändert weiter.
   Stufe je Spielart: 0 leicht, 1 normal (Start), 2 knifflig. Perfekt gespielt -> eine Stufe rauf,
   schwach gespielt -> eine Stufe runter. Der Zeitbonus wird nur in der Schicht ausgezahlt und ist gedeckelt. */
const MGSESS={lvl:{},seen:{},seenQ:[]};
function mgSt(){if(typeof p!=='undefined'&&p&&typeof p==='object'){if(!p.mg||typeof p.mg!=='object')p.mg={lvl:{},seen:{},seenQ:[]};
  if(!p.mg.lvl)p.mg.lvl={};if(!p.mg.seen)p.mg.seen={};if(!Array.isArray(p.mg.seenQ))p.mg.seenQ=[];return p.mg}return MGSESS}
const mgLvlOf=type=>{const v=mgSt().lvl[type];return v==null?1:clamp(v|0,0,2)};
const MGLVLN=['leicht','normal','knifflig'];
function mgAdapt(type,sc,n){const s=mgSt(),old=mgLvlOf(type);let v=old;
  if(sc>=n)v=old+1;else if(sc<=Math.floor((n-1)/2))v=old-1;v=clamp(v,0,2);s.lvl[type]=v;return v}
const mgZeitAn=()=>typeof O==='undefined'||O.mgZeit!==false;
const mgFastMs=type=>({rechnen:4000,wechsel:6000,sort:5000,logik:7000,memo:13000,check:13000,halt:13000,route:13000,finden:6000,katze:6000,elfer:5000,wisch:22000}[type]||7000);
/* Fortschritts-Punkte + Serien-Anzeige für den Minispiel-Dialog */
function mgHead(i,n,res,serie){let dots='';for(let j=0;j<n;j++)dots+='<i class="mgdot '+(j<res.length?(res[j]?'ok':'no'):j===i-1?'cur':'')+'"></i>';
  return '<div class="mgprog" aria-label="Runde '+i+' von '+n+'">'+dots+(serie>=2?'<span class="mgserie">'+serie+' in Folge!</span>':'')+'</div>'}
/* Frage aus einer Bank ziehen: passende Stufe bevorzugen, zuletzt gesehene überspringen.
   Bank-Eintrag: [Frage, richtig, falsch, falsch, Stufe?] – ohne Stufe gilt 1 (normal). */
function mgPickBank(B,type,lvl){const s=mgSt(),seen=s.seen[type]=Array.isArray(s.seen[type])?s.seen[type]:[];
  let pool=B.map((x,j)=>j).filter(j=>(B[j][4]==null?1:B[j][4])===lvl);
  if(pool.length<6)pool=pool.concat(B.map((x,j)=>j).filter(j=>(B[j][4]==null?1:B[j][4])===1&&!pool.includes(j)));
  let avail=pool.filter(j=>!seen.includes(j));
  if(!avail.length){s.seen[type]=seen.filter(j=>!pool.includes(j));avail=pool}
  const j=pick(avail),cap=Math.max(4,Math.min(B.length-3,18));
  s.seen[type].push(j);while(s.seen[type].length>cap)s.seen[type].shift();return B[j]}
/* Einzelne Fragen außerhalb der Minispiele (Stadt, Vorstellungsgespräch): Sperre über den Fragetext */
function mgPickQ(arr){const s=mgSt();let avail=arr.filter(x=>!s.seenQ.includes(x[0]));
  if(!avail.length){s.seenQ=s.seenQ.filter(t=>!arr.some(x=>x[0]===t));avail=arr}
  const x=pick(avail);s.seenQ.push(x[0]);while(s.seenQ.length>24)s.seenQ.shift();return x}
const bank=(B,type)=>lvl=>{const x=mgPickBank(B,type,lvl==null?1:lvl);return {q:x[0],o:[[x[1],1],[x[2],0],[x[3],0]]}};
const MG={rechnen:(lvl=1)=>{const cfg=[[2,9,2,6,['+','−']],[3,14,2,12,['+','×','−']],[7,29,3,19,['+','×','−']]][lvl]||[3,14,2,12,['+','×','−']];
   const a=R(cfg[0],cfg[1]),b=R(cfg[2],cfg[3]),op=pick(cfg[4]),r=op==='+'?a+b:op==='×'?a*b:a-b,off=lvl===2?pick([1,2,10]):R(1,4);
   return {q:'Schnell! '+a+' '+op+' '+b+' = ?',o:[[String(r),1],[String(r+off),0],[String(r-R(1,5)),0]]}},
 wechsel:(lvl=1)=>{let pr;if(lvl===0)pr=R(1,9)+pick([0,.5]);else if(lvl===2)pr=R(11,89)+R(1,99)/100;else pr=R(1,48)+R(0,19)*.05;
   const pay=[5,10,20,50,100].find(v=>v>pr)||100,c=+(pay-pr).toFixed(2);
   const w1=+(c+pick([.5,1,2])).toFixed(2);let w2=+(c-pick([.1,.2,.5,1])).toFixed(2);if(w2<=0||w2===c)w2=+(c+pick([.1,.2,1.5])).toFixed(2);
   return {q:'Rechnung '+eur2(pr)+'. Gegeben: '+pay+' €. Wie viel Rückgeld?',o:[[eur2(c),1],[eur2(w1),0],[eur2(w2),0]]}},
 sort:(lvl=1)=>{const L='ABCDEF',a=L[R(0,5)];
   if(lvl===2){const n=R(10,29),b=L[(L.indexOf(a)+R(1,5))%6],w1=a+(n+(n<29?1:-1)),w2=b+n;
     return {pre:'Das Paket gehört in Regal '+a+n+'.',q:'In welches Regal gehört das Paket?',o:[[a+n,1],[w1,0],[w2,0]]}}
   const n=R(1,9),w=()=>{let x;do{x=L[R(0,5)]+R(1,9)}while(x===a+n);return x};const w1=w();let w2=w();while(w2===w1)w2=w();
   return {pre:'Das Paket gehört in Regal '+a+n+'.',q:'In welches Regal gehört das Paket?',o:[[a+n,1],[w1,0],[w2,0]]}},
 logik:(lvl=1)=>{let s;
   if(lvl===0){const a=R(1,9),d=R(2,5);s=[a,a+d,a+2*d,a+3*d,a+4*d]}
   else if(lvl===2){const t=R(0,2);
     if(t===0){const a=R(2,6);s=[a*a,(a+1)*(a+1),(a+2)*(a+2),(a+3)*(a+3),(a+4)*(a+4)]}
     else if(t===1){const a=R(1,5),b=R(2,7);s=[a,b,a+b,a+2*b,2*a+3*b]}
     else{const a=R(3,12),d=R(4,9),e=R(1,3);s=[a,a+d,a+d-e,a+2*d-e,a+2*d-2*e]}}
   else{const t=R(0,2),a=R(1,9),d=R(2,7);if(t===0)s=[a,a+d,a+2*d,a+3*d,a+4*d];else if(t===1)s=[a,a*2,a*4,a*8,a*16];else s=[a,a+d,a+d+1,a+2*d+1,a+2*d+2]}
   const r=s[4];return {q:'Wie geht die Reihe weiter? '+s.slice(0,4).join(', ')+', …',o:[[String(r),1],[String(r+R(1,3)),0],[String(r-R(1,3)),0]]}},
 quiz:bank(QZ,'quiz'),diag:bank(DG,'diag'),auto:bank(AU,'auto'),folge:bank(FG,'folge'),kind:bank(KD,'kind'),streit:bank(STR,'streit')};
const MGN={rechnen:['Kopfrechnen','Rechne schnell und richtig.'],wechsel:['Wechselgeld','Gib das richtige Rückgeld heraus.'],sort:['Sortieren','Merk dir das Regal und sortiere richtig ein.'],reakt:['Reaktion','Drück Stopp, wenn der Punkt im grünen Feld ist.'],
 logik:['Logik','Finde die nächste Zahl der Reihe.'],quiz:['Wissensquiz','Beantworte die Fragen.'],diag:['Diagnose','Welche Erkrankung passt zu den Beschwerden?'],auto:['Werkstatt','Finde den Fehler am Auto.'],
 folge:['Arbeitsschritte','Was kommt als Nächstes?'],kind:['Kinder hüten','Wie reagierst du richtig?'],streit:['Streifendienst','Was ist die richtige Maßnahme?']};
const JOBMG={zeitung:'sort',baby:'kind',cafe:'wechsel',kellner:'wechsel',kasse:'wechsel',lager:'sort',paket:'sort',bus:'reakt',friseur:'folge',koch:'folge',buero:'logik',mecha:'auto',pflege:'diag',bankkfm:'rechnen',polizei:'streit',pilot:'reakt',lehrer:'quiz',architekt:'logik',info:'logik',jura:'quiz',arzt:'diag',profi:'reakt',sport:'reakt',berater:'logik',pol:'quiz'};
function reactRound(title,cb,head,lvl,scene){const d=document.getElementById('dlg'),m=document.getElementById('modal');d.className='dlg mgq'+(scene?' mitbuehne':'');
  const x=R(15,62),w=lvl===0?R(22,28):lvl===2?R(10,15):R(15,22);
  d.innerHTML=(typeof buehneHead==='function'?buehneHead(scene):'')+'<h2>'+esc(title)+'</h2>'+(head||'')+'<p>Drück Stopp, wenn der Punkt im grünen Feld ist.</p><div class="rbar" id="rbar"><i class="rz" style="left:'+x+'%;width:'+w+'%"></i><b class="rm" id="rm"></b></div><div class="ch"><button class="btn o" id="rstop">Stopp!</button></div><div class="mgfb" aria-live="polite"></div>';m.classList.add('on');
  let pos=0,dir=1;const sp=(1.5+Math.random()*1.5)*(lvl===0?.72:lvl===2?1.4:1),mk=d.querySelector('#rm'),iv=setInterval(()=>{pos+=dir*sp;if(pos>=100){pos=100;dir=-1}if(pos<=0){pos=0;dir=1}if(mk&&mk.style)mk.style.left=pos+'%'},16);
  const b=d.querySelector('#rstop');if(b){b.onclick=()=>{clearInterval(iv);const ok=pos>=x&&pos<=x+w;if(ok){sfx('ok');vib(25)}else fb('bad');b.disabled=true;
    const bar=d.querySelector('#rbar');if(bar)bar.classList.add(ok?'mgok':'mgno');
    const fb=d.querySelector('.mgfb');if(fb){fb.className='mgfb '+(ok?'ok':'no');fb.textContent=ok?'Genau im Feld!':'Daneben!'}
    setTimeout(()=>{m.classList.remove('on');cb(ok)},650)};if(b.focus)b.focus()}}
/* opts.zeit: schnelle richtige Antworten zählen für den (gedeckelten) Zeitbonus der Schicht.
   cb bekommt als drittes Argument {fast, lvl, neuLvl, serie}. */
function playMG(type,n,title,cb,opts){opts=opts||{};
  if(typeof noDom==='function'&&noDom()){cb(autoMG(n,typeof p!=='undefined'&&p&&p.st?p.st.in:50),true,{fast:0,lvl:mgLvlOf(type),neuLvl:mgLvlOf(type),serie:0});return}
  let sc=0,i=0,serie=0,best=0,fast=0;const res=[],lvl=mgLvlOf(type),scene=typeof mgScene==='function'?mgScene(type,title,opts):opts.buehne;
  const done=()=>{const neuLvl=mgAdapt(type,sc,n);cb(sc,false,{fast:mgZeitAn()?fast:0,lvl,neuLvl,serie:best})};
  const note=(ok,dt)=>{if(ok){sc++;serie++;best=Math.max(best,serie);if(mgZeitAn()&&dt<mgFastMs(type))fast++}else serie=0;res.push(ok);return ok&&mgZeitAn()&&dt<mgFastMs(type)};
  const step=()=>{if(i>=n){done();return}i++;const tt=title+' · '+i+' von '+n;
    if(type==='reakt'){reactRound(tt,ok=>{note(ok,Infinity);step()},mgHead(i,n,res,serie),lvl,scene);return}
    const g=MG[type](lvl);
    const ask=()=>{const d=document.getElementById('dlg'),m=document.getElementById('modal');d.className='dlg mgq'+(scene?' mitbuehne':'');
      const os=shuffle(g.o.slice()),t0=Date.now();let answered=false;
      d.innerHTML=(typeof buehneHead==='function'?buehneHead(scene):'')+'<h2>'+esc(tt)+'</h2>'+mgHead(i,n,res,serie)+'<p>'+esc(g.q)+'</p><div class="ch">'+
        os.map((o,j)=>'<button class="btn mgopt" data-o="'+j+'">'+esc(o[0])+'</button>').join('')+'</div><div class="mgfb" aria-live="polite"></div>';
      m.classList.add('on');
      d.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;
        const ok=!!os[+b.dataset.o][1],isFast=note(ok,Date.now()-t0);
        if(ok&&serie>=3)fb('serie');else if(ok){sfx('ok');vib(25)}else fb('bad');
        d.querySelectorAll('[data-o]').forEach((x,j)=>{x.disabled=true;if(os[j][1])x.classList.add('mgok');else if(x===b)x.classList.add('mgno');else x.classList.add('mgdim')});
        b.classList.add(ok?'mgpulse':'mgshake');
        const pr=d.querySelector('.mgprog');if(pr)pr.outerHTML=mgHead(i,n,res,serie);
        const fb=d.querySelector('.mgfb');
        if(fb){fb.className='mgfb '+(ok?'ok':'no');
          fb.textContent=ok?(serie>=2?serie+' in Folge! ':'Richtig! ')+(isFast?(opts.zeit?'Schnell – Zeitbonus!':'Schnell!'):'')
            :'Falsch – richtig wäre: '+os.find(o=>o[1])[0]}
        setTimeout(step,ok?780:1150)});
      const f=d.querySelector('button');if(f&&f.focus)f.focus()};
    if(g.pre){const d=document.getElementById('dlg'),m=document.getElementById('modal');d.className='dlg mgq'+(scene?' mitbuehne':'');
      d.innerHTML=(typeof buehneHead==='function'?buehneHead(scene):'')+'<h2>'+esc(tt)+'</h2>'+mgHead(i,n,res,serie)+'<p>Merke dir: '+esc(g.pre)+'</p><div class="ch"><button class="btn" id="mgpre">Gemerkt</button></div>';
      m.classList.add('on');const b=d.querySelector('#mgpre');if(b){b.onclick=ask;if(b.focus)b.focus()}}
    else ask()};
  step()}
const autoMG=(n,v)=>{let s=0;for(let i=0;i<n;i++)if(ch(.35+v/250))s++;return s};
function mgStart(type,n,title,cb,v,opts){const auto=()=>cb(autoMG(n,v==null?p.st.in:v),true,{fast:0,lvl:mgLvlOf(type),neuLvl:mgLvlOf(type),serie:0});
  if(O.mini==='skip')return auto();if(O.mini==='play')return playMG(type,n,title,cb,opts);
  const lvl=mgLvlOf(type),scene=typeof mgScene==='function'?mgScene(type,title,opts):(opts&&opts.buehne);
  dialog(title,MGN[type][1]+' Stufe: '+MGLVLN[lvl]+'. Du kannst spielen oder überspringen. Überspringen nimmt dein Ergebnis aus deinen Werten.',
    [['Spielen',()=>playMG(type,n,title,cb,Object.assign({},opts,{buehne:scene}))],['Überspringen',auto]],scene)}
function shift(){
  if(!p.job||p.prison||!useAct())return;const ty=JOBMG[p.job.id]||'rechnen';
  mgStart(ty,3,'Schicht: '+MGN[ty][0],(sc,auto,ex)=>{const d=sc*10-10;p.job.perf=clamp(p.job.perf+d,0,100);
    /* Zeitbonus: klein und gedeckelt (höchstens etwa ein Zehntel des normalen Schichtbonus) */
    const zeit=(!auto&&ex&&ex.fast)?Math.min(Math.max(6,Math.round(p.job.pay/1000)),ex.fast*Math.max(2,Math.round(p.job.pay/3000))):0;
    const bonus=sc*Math.round(p.job.pay/400)+zeit;p.money+=bonus;if(sc===3)add('gl',3);if(bonus)sfx('coin');
    const stufe=(!auto&&ex&&ex.neuLvl>ex.lvl)?' Nächste Schicht wird kniffliger.':(!auto&&ex&&ex.neuLvl<ex.lvl)?' Nächste Schicht wird leichter.':'';
    const t='Schicht als '+p.job.t+(auto?' (übersprungen)':'')+': '+sc+' von 3 richtig. '+(bonus?'Bonus '+eur(bonus)+(zeit?' (davon Zeitbonus '+eur(zeit)+')':'')+'. ':'')+'Leistung '+(d>=0?'+':'')+d+'.'+stufe;
    log(t);save();render();dialog('Schicht beendet',t,[['Weiter',null]])},ty==='reakt'?p.sk.fahren/2+p.st.ge/2:p.st.in,{zeit:true});
}

