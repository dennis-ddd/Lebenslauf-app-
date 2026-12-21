#!/usr/bin/env python3
"""Baut index.html aus den Modulen in src/.
Aufbau:
  src/shell.html     HTML-Grundgerüst mit Platzhaltern @@CSS@@ und @@JS@@
  src/css/*.css      Stylesheets (alphabetisch)
  src/js/*.js        Spielmodule (alphabetisch = Laderreihenfolge, siehe docs/module.md)
Aufruf: python3 build.py

Vor dem Schreiben prüft der Build und bricht bei Fehlern ab (index.html bleibt
dann unverändert):
  - Platzhalter @@CSS@@ / @@JS@@ je genau einmal in der Shell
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


css_files = sorted(glob.glob(os.path.join(root, 'src/css/*.css')))
js_files = sorted(glob.glob(os.path.join(root, 'src/js/*.js')))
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
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html gebaut:', len(js.splitlines()), 'Zeilen JS aus', len(js_files),
      'Modulen,', len(css_files), 'CSS-Dateien — Prüfungen ok')
