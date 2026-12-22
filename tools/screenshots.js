// Screenshot-Routine mit festen Spielständen und festen Höhen.
//
// Zweck: Nach jeder Änderung dieselben Ansichten in denselben Größen
// abfotografieren, damit Höhen- und Layout-Fehler (z. B. Seite 1 passt
// nicht über die Browser-Leiste) sofort auffallen statt erst auf dem Handy.
//
// Aufruf:  node tools/screenshots.js [ausgabe-ordner]
// Standard-Ausgabe: ./screenshots (steht in .gitignore).
// Voraussetzung: Puppeteer (siehe tools/README.md).
//
// Die Spielstände sind fest verdrahtet und der Zufall ist geseedet, damit
// zwei Läufe vergleichbare Bilder liefern. Das Spiel selbst wird nicht
// verändert: Die Routine serviert nur die Dateien und klickt im Browser.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || process.env.SCREENSHOT_OUT || 'screenshots');
const HOEHEN = [800, 915]; // 800 = Handy mit Browser-Leiste, 915 = Vollbild
const BREITE = 412;

// Feste Spielstände: Name, Alter und wenige gesetzte Felder. Alles andere
// erzeugt newLife() aus dem geseedeten Zufall wie im echten Spiel.
const SZENARIEN = [
  { id: 'start-ohne-leben', ohneLeben: true },
  { id: 'spielzeugkiste', name: ['Mia', 'Berger', 'w', 4] },
  { id: 'schulranzen', name: ['Mia', 'Berger', 'w', 8] },
  { id: 'kinderhandy', name: ['Leon', 'Berger', 'm', 14] },
  { id: 'erwachsen', name: ['Max', 'Berger', 'm', 34],
    setzen: p => { p.money = 85000; p.items = ['handy', 'laptop'];
      p.job = { id: 'x', t: 'Elektromeister', pay: 52000, part: false, yrs: 9, perf: 82 }; } },
  { id: 'senior', name: ['Max', 'Berger', 'm', 72],
    setzen: p => { p.money = 240000; p.pension = 21000; p.items = ['handy']; } },
];

function ladePuppeteer() {
  const kandidaten = [process.env.PUPPETEER_MODULE, 'puppeteer',
    path.join(__dirname, 'node_modules', 'puppeteer'),
    path.join(os.homedir(), 'workspace', '.tools', 'shots', 'node_modules', 'puppeteer')];
  for (const k of kandidaten) {
    if (!k) continue;
    try { return require(k); } catch (e) { /* nächsten Kandidaten versuchen */ }
  }
  console.error('Puppeteer nicht gefunden. Einmalig installieren:  cd tools && npm install');
  process.exit(1);
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const puppeteer = ladePuppeteer();
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage',
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const fehler = [];
  page.on('pageerror', e => { fehler.push(e.message); console.log('PAGEERROR', e.message); });
  const opts = { theme: 'aurora', tutDone: true, firstDone: 1, snd: false, vib: false,
    noSplash: true, fs: false, mini: 'skip' };
  // Aktuelle Version aus den Update-Notes lesen, damit kein Update-Dialog
  // die Bilder verdeckt (APPVER ist im Browser nicht global erreichbar).
  const updates = fs.readFileSync(path.join(ROOT, 'src/js/29_updates.js'), 'utf8');
  const version = (updates.match(/\{v:'([^']+)'/) || [])[1] || '0';
  const messungen = [];

  for (const sz of SZENARIEN) {
    await page.setViewport({ width: BREITE, height: HOEHEN[0], deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle0', timeout: 60000 });
    await wait(400);
    // Fester Spielstand: Speicher leeren, Optionen + aktuelle Version setzen
    // (keine Update-Notizen im Bild), Zufall seeden, Leben erzeugen.
    await page.evaluate((o, s, version) => {
      localStorage.clear();
      localStorage.setItem('lebenslauf-opts', JSON.stringify(o));
      localStorage.setItem('lebenslauf-version', version);
      let seed = 123456789;
      Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      if (!s.ohneLeben) {
        newLife(s.name[0], s.name[1], s.name[2], s.name[3], false);
      }
    }, opts, { ohneLeben: !!sz.ohneLeben, name: sz.name }, version);
    if (sz.setzen) {
      await page.evaluate(fnText => {
        const env = JSON.parse(localStorage.getItem('lebenslauf-save-v2'));
        eval('(' + fnText + ')')(env.p);
        localStorage.setItem('lebenslauf-save-v2', JSON.stringify(env));
      }, sz.setzen.toString());
    }
    await page.reload({ waitUntil: 'networkidle0', timeout: 60000 });
    await wait(600);
    if (!sz.ohneLeben) {
      await page.evaluate(() => { const c = document.getElementById('cont'); if (c) c.click(); });
      await wait(700);
    }
    for (const h of HOEHEN) {
      await page.setViewport({ width: BREITE, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await wait(450);
      await page.evaluate(() => {
        document.querySelectorAll('.ntf,.fxpush,.conf').forEach(e => e.remove());
        const t = document.getElementById('toast'); if (t) t.style.display = 'none';
      });
      await wait(150);
      const messung = await page.evaluate(() => {
        const pg = document.querySelector('.vf-page[data-vfpage="0"]');
        return { innerH: innerHeight,
          seite1Ueberlauf: pg ? pg.scrollHeight - pg.clientHeight : null,
          text: document.body.innerText.slice(0, 120).replace(/\n/g, ' | ') };
      });
      const datei = `${sz.id}-${BREITE}x${h}.png`;
      await page.screenshot({ path: path.join(OUT, datei) });
      messungen.push({ szenario: sz.id, datei, ...messung });
      console.log(datei, 'Seite-1-Überlauf:', messung.seite1Ueberlauf);
    }
  }

  fs.writeFileSync(path.join(OUT, 'messungen.json'),
    JSON.stringify({ breite: BREITE, hoehen: HOEHEN, messungen, seitenfehler: fehler }, null, 2));
  await browser.close(); server.close();
  console.log('fertig:', messungen.length, 'Screenshots in', OUT,
    fehler.length ? ('· ' + fehler.length + ' Seitenfehler!') : '· keine Seitenfehler');
  process.exit(fehler.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
