#!/usr/bin/env python3
"""Baut index.html aus den Modulen in src/.
Aufbau:
  src/shell.html     HTML-Grundgerüst mit Platzhaltern @@CSS@@ und @@JS@@
  src/manifest.json  Explizite Ladereihenfolge + Bundle-Budget
  src/css/*.css      Stylesheets in Manifest-Reihenfolge
  src/js/*.js        Spielmodule in Manifest-Reihenfolge (
                     siehe docs/module.md). Die Reihenfolge ist bewusst fest
                     verdrahtet statt alphabetisch: Dateinamen dürfen frei
                     gewählt werden, entscheidend ist nur die Liste. Neues
                     Modul = Datei anlegen UND an der gewünschten Stelle in
                     das Manifest eintragen, sonst bricht der Build ab.
Aufruf: python3 build.py

Vor dem Schreiben prüft der Build und bricht bei Fehlern ab (index.html bleibt
dann unverändert):
  - Platzhalter @@CSS@@ / @@JS@@ je genau einmal in der Shell
  - Reihenfolge-Listen und Dateien in src/ stimmen exakt überein (kein Modul
    ohne Listeneintrag, kein Listeneintrag ohne Datei, keine Dopplung)
  - keine leeren Module
  - keine doppelt deklarierten Funktionen (spätere würde die frühere still
    überschreiben) und keine doppelten Ereignis-IDs QEV.x (Hüllen, die das
    Original aufrufen, sind erlaubt) — gleiche Regeln wie tests/lib/kollision.js
  - JS-Syntax über `node --check`, falls Node vorhanden ist (in der CI immer);
    ohne Node gibt es nur eine Warnung, der Build läuft trotzdem.
"""
import glob, os, re, shutil, subprocess, sys, tempfile

root = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(f, encoding='utf-8').read()


def fail(msg):
    print('BUILD ABGEBROCHEN:', msg)
    sys.exit(1)


# Explizites Manifest statt Praefix-Ordnung: src/manifest.json ist die einzige
# Quelle der Ladereihenfolge (CSS spaeter gewinnt, JS spaeter darf umhuellen).
import json
_manifest_pfad=os.path.join(root,'src','manifest.json')
try:
    _manifest=json.load(open(_manifest_pfad,encoding='utf-8'))
except Exception as e:
    fail('src/manifest.json fehlt oder ist kaputt: %s'%e)
CSS_REIHENFOLGE=_manifest.get('css') or []
JS_REIHENFOLGE=_manifest.get('js') or []
BUNDLE_BUDGET_BYTES=int(_manifest.get('bundleBudgetBytes') or 0)
if not CSS_REIHENFOLGE or not JS_REIHENFOLGE or BUNDLE_BUDGET_BYTES<=0:
    fail('src/manifest.json braucht css, js und bundleBudgetBytes.')


def dateien_in_reihenfolge(ordner, reihenfolge, listenname, endung):
    # Feste Liste statt Alphabet: Jede Datei in src/ muss genau einmal in der
    # Liste stehen und umgekehrt. So kann ein neues Modul nie still an einer
    # alphabetisch zufälligen (und womöglich falschen) Stelle landen.
    vorhanden = sorted(os.path.basename(f) for f in
                       glob.glob(os.path.join(root, ordner, '*')))
    vorhanden = [f for f in vorhanden if f.endswith(endung)
                 and os.path.isfile(os.path.join(root, ordner, f))]
    doppelt = sorted({f for f in reihenfolge if reihenfolge.count(f) > 1})
    if doppelt:
        fail('%s enthält doppelte Einträge: %s' % (listenname, ', '.join(doppelt)))
    ohne_eintrag = [f for f in vorhanden if f not in reihenfolge]
    if ohne_eintrag:
        fail('Module ohne Eintrag in %s (bitte an der gewünschten Stelle in '
             'src/manifest.json eintragen): %s' % (listenname, ', '.join(ohne_eintrag)))
    ohne_datei = [f for f in reihenfolge if f not in vorhanden]
    if ohne_datei:
        fail('Einträge in %s ohne Datei in %s: %s'
             % (listenname, ordner, ', '.join(ohne_datei)))
    return [os.path.join(root, ordner, f) for f in reihenfolge]


css_files = dateien_in_reihenfolge('src/css', CSS_REIHENFOLGE, 'CSS_REIHENFOLGE', '.css')
js_files = dateien_in_reihenfolge('src/js', JS_REIHENFOLGE, 'JS_REIHENFOLGE', '.js')
if not css_files or not js_files:
    fail('Keine CSS- oder JS-Module in src/ gefunden.')
for f in css_files + js_files:
    if not rd(f).strip():
        fail('Leeres Modul: ' + os.path.relpath(f, root))

shell = rd(os.path.join(root, 'src/shell.html'))
for ph in ('@@CSS@@', '@@JS@@'):
    if shell.count(ph) != 1:
        fail('Platzhalter %s kommt %d-mal in src/shell.html vor (genau 1-mal nötig).'
             % (ph, shell.count(ph)))

js_src = {os.path.basename(f): rd(f) for f in js_files}

# Doppelte Funktionsdeklarationen am Zeilenanfang: erlaubt in JS, aber die
# spätere überschreibt still die frühere — fast immer ein Fehler.
fn = {}
for name, src in js_src.items():
    for m in re.finditer(r'^function\s+([A-Za-z_$][\w$]*)\s*\(', src, re.M):
        fn.setdefault(m.group(1), []).append(name)
dups = ['Funktion doppelt: %s in %s' % (n, ', '.join(l)) for n, l in fn.items() if len(l) > 1]

# Doppelte Ereignis-IDs QEV.x in verschiedenen Dateien. Erweiterungen der
# Form  const o=QEV.x;QEV.x=…  rufen das Original auf und sind erlaubt.
q = {}
for name, src in js_src.items():
    for m in re.finditer(r'\bQEV\.([A-Za-z_$][\w$]*)\s*=(?!=)', src):
        n = m.group(1)
        wrap = re.search(r'=\s*QEV\.' + n + r'\s*;\s*QEV\.' + n + r'\s*=', src)
        if not wrap:
            q.setdefault(n, set()).add(name)
dups += ['Ereignis doppelt: QEV.%s in %s' % (n, ', '.join(sorted(s)))
         for n, s in q.items() if len(s) > 1]
if dups:
    fail('Namenskollisionen gefunden:\n  ' + '\n  '.join(dups))

css = ''.join(rd(f) for f in css_files)
# Bundle-Diaet (sicher): CSS-Kommentare (ausser /*! Lizenz) und Leerzeilen nur
# im gebauten Artefakt entfernen, Quellen bleiben lesbar. Kein JS-Minify:
# Template-Literale/Regex waeren zu riskant fuer den Gewinn.
css_vorher=len(css.encode('utf-8'))
css=re.sub(r'/\*(?!!)[\s\S]*?\*/','',css)
css=re.sub(r'\n[ \t]*\n+','\n',css)
css_diaet=css_vorher-len(css.encode('utf-8'))
js = ''.join(js_src[os.path.basename(f)] for f in js_files)

# Syntaxprüfung des gesamten Spielskripts (fängt u. a. doppelte const/let).
node = shutil.which('node')
if node:
    with tempfile.NamedTemporaryFile('w', suffix='.js', encoding='utf-8', delete=False) as tf:
        tf.write(js)
        tmp = tf.name
    try:
        r = subprocess.run([node, '--check', tmp], capture_output=True, text=True)
    finally:
        os.unlink(tmp)
    if r.returncode != 0:
        fail('Syntaxfehler im Spielskript:\n' + (r.stderr or r.stdout).strip())
else:
    print('Warnung: Node nicht gefunden, JS-Syntaxprüfung übersprungen.')

out = shell.replace('@@CSS@@', css, 1).replace('@@JS@@', js, 1)
groesse=len(out.encode('utf-8'))
if groesse>BUNDLE_BUDGET_BYTES:
    fail('Bundle-Budget gerissen: index.html %d Bytes > Budget %d Bytes. '
         'Groesste Brocken pruefen (Fonts/Cover/Bilder/Updates) oder Budget '
         'bewusst in src/manifest.json anheben.'%(groesse,BUNDLE_BUDGET_BYTES))
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(out)
print('Bundle:',groesse,'Bytes (Budget',str(BUNDLE_BUDGET_BYTES)+'), CSS-Diaet -%d Bytes'%css_diaet)
print('index.html gebaut:', len(js.splitlines()), 'Zeilen JS aus', len(js_files),
      'Modulen,', len(css_files), 'CSS-Dateien — Prüfungen ok')
