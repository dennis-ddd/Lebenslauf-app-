#!/usr/bin/env python3
"""Baut index.html aus den Modulen in src/.
Aufbau:
  src/shell.html     HTML-Grundgerüst mit Platzhaltern @@CSS@@ und @@JS@@
  src/css/*.css      Stylesheets in fester Reihenfolge (CSS_REIHENFOLGE unten)
  src/js/*.js        Spielmodule in fester Reihenfolge (JS_REIHENFOLGE unten,
                     siehe docs/module.md). Die Reihenfolge ist bewusst fest
                     verdrahtet statt alphabetisch: Dateinamen dürfen frei
                     gewählt werden, entscheidend ist nur die Liste. Neues
                     Modul = Datei anlegen UND an der gewünschten Stelle in
                     die Liste eintragen, sonst bricht der Build ab.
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


# Feste Lade-Reihenfolge der Stylesheets (spätere Regeln gewinnen).
CSS_REIHENFOLGE = [
    '00_fonts.css', 'style.css', 'z_aurora.css',
    'zz_buehnen.css', 'zz_polish.css', 'zzz_altersdesign.css',
    'zzzz_a11y.css', 'zzzz_beziehungen.css', 'zzzz_dynastie.css',
    'zzzz_geschichten.css', 'zzzz_stadt_reagiert.css', 'zzzz_unterwelt.css',
    'zzzz_ux.css', 'zzzz_vermaechtnis.css', 'zzzzz_handy.css',
    'zzzzz_vollbild.css', 'zzzzzz_klick2.css', 'zzzzzzz_karrieren.css',
    'zzzzzzzz_spielstaende.css', 'zzzzzzzzz_alter.css', 'zzzzzzzzz_stadt_lebendig.css',
    'zzzzzzzzzz_marke.css', 'zzzzzzzzzzz_start.css', 'zzzzzzzzzzzz_stadt_design.css', 'zzzzzzzzzzzzz_leute_stadt.css', 'zzzzzzzzzzzzzz_start_tutorial.css', 'zzzzzzzzzzzzzzz_spotlight_tutorial.css', 'zzzzzzzzzzzzzz_handy_interface.css', 'zzzzzzzzzzzzz_app_design.css', 'zzzzzzzzzzzzzzzz_optimierung.css', 'zzzzzzzzzzzzzzzzz_dev_notizen.css', 'zzzzzzzzzzzzzzzz_klick_social.css', 'zzzzzzzzzzzzzzzz_handy_start.css', 'zzzzzzzzzzzzzzz_stadt_rathaus.css', 'zzzzzzzzzzzzzzzzzzzzz_klick_design.css', 'zz_zoom_fix.css', 'zzzzzzzzzzzzzzzzzzzz_paket_v742.css', 'zzzzzzzzzzzzzzzzzzzzz_dev_sprache.css',
]

# Feste Lade-Reihenfolge der Spielmodule. Spätere Module dürfen frühere
# Funktionen umhüllen — Reihenfolge nur bewusst ändern, nie alphabetisch raten.
JS_REIHENFOLGE = [
    '00_basis.js', '00_cover.js', '00_d_fehler.js',
    '00_e_hook.js', '01_daten.js', '02_avatar.js',
    '03_chats.js', '04_klick_basis.js', '05_geschaefte.js',
    '06_casino.js', '07_wirtschaft_bank.js', '08_wohnen.js',
    '09_leben.js', '10_freizeit.js', '11_immobilien.js',
    '12_klick.js', '13_jahreswechsel.js', '14_ereignisse.js',
    '15_aktionen.js', '16_stadt_3d.js', '16b_gebaeude.js',
    '17_darstellung.js', '18_praesentation_welt_kalender.js', '19_minispiele.js',
    '20_grossereignisse.js', '21_rivale.js', '22_folgen.js',
    '23_kinder_generationen.js', '24_schule_studium.js', '25_karrieren.js',
    '26_staedte_aktionen.js', '27_sammlung.js', '28_spielablauf_uhr.js',
    '29_updates.js', '30_abwechslung.js', '31_tutorial.js',
    '32_einstellungen_spiel.js', '32b_geschaefte_plus.js', '32c_appstore.js',
    '32d_leben_plus.js', '32e_geschaefte_ansicht.js', '32f_kosten_post.js',
    '32g_korrekturen.js', '32i_stadt_nacht.js', '32j_app_ziehen.js',
    '32k_leben_welt.js', '32l_ausbildung.js', '32m_persoenlich.js',
    '32n_effekte.js', '32o_wischen.js', '32p_kindheit.js',
    '32q_altersgerecht.js', '32r_kinderalltag.js', '32s_feinschliff.js',
    '32t_bilder.js', '32t_kinderwelt.js', '32u_spiele.js',
    '32v_fuehrerschein.js', '32w_influencer.js', '32x_stadtleben.js',
    '32y_wirtschaft.js', '32z_ruhm_presse.js', '32zz_oberflaeche2.js',
    '32zzz_chats_clown.js', '32zzzz_schicksal.js', '32zzzz_wiederkehr.js',
    '32zzzz_zalter.js', '32zzzz_zavatar.js', '32zzzz_zpolitik.js',
    '32zzzz_zruhe.js', '32zzzz_zstart.js', '32zzzz_zusammen.js',
    '32zzzz_zverbindung.js', '32zzzz_zzjugend.js', '32zzzz_zzzchat.js',
    '32zzzz_zzzzkarte.js', '32zzzz_zzzzstadt.js', '32zzzz_zzzzszenen.js',
    '32zzzz_zzzzzeit.js', '32zzzz_zzzzzfolgen.js', '32zzzz_zzzzzzcreator.js',
    '32zzzz_zzzzzzzspeicher.js', '32zzzz_zzzzzzzzfx.js', '32zzzz_zzzzzzzzz_a_stadtmodell.js',
    '32zzzz_zzzzzzzzz_b_besitz.js', '32zzzz_zzzzzzzzz_c_einsatz.js', '32zzzz_zzzzzzzzz_d_ziele.js',
    '32zzzz_zzzzzzzzz_e_szenen.js', '32zzzz_zzzzzzzzzz_bruecke.js', '32zzzz_zzzzzzzzzz_wetter.js',
    '32zzzz_zzzzzzzzzz_x_saison.js', '32zzzz_zzzzzzzzzz_y_buehnen.js', '33_apps_oberflaeche.js',
    '34_unterwelt.js', '35_vermaechtnis.js', '36_beziehungen.js',
    '37_stadt_reagiert.js', '38_ux.js', '39_dynastie.js',
    '39b_handy.js', '40_geschichten.js', '41_vollbild.js',
    '42_klick2.js', '43_karrieren.js', '44_spielstaende.js',
    '45_alter.js', '46_stadt_lebendig.js', '47_marke.js', '48_start.js', '49_stadt_design.js', '50_leute_stadt.js', '51_start_tutorial_ausbildung.js', '52_spotlight_tutorial.js', '53_handy_interface.js', '54_momente.js', '55_optimierung.js',
    # Großes Paket: 7 einzeln abnehmbare Scheiben (56–62). Jede Scheibe =
    # eine Datei + eine Zeile hier; die Gesamt-Block-Klammer steht am Ende
    # von 62_… (vorher Ende von 55_optimierung.js).
    '56_gp1_handy_apps.js', '57_gp2_stadtfest.js', '58_gp3_leute_kalender.js',
    '59_gp4_stadt_zeitung.js', '60_gp5_sport_leute.js', '61_gp6_berufe.js',
    '62_gp7_geld_vermaechtnis.js', '63_bauprojekte_lage.js', '64_punkte_6_5_4.js', '65_individualitaet.js', '66_bauplatz_tippen.js', '66b_stadtrand.js', '67_fassade_preise.js', '68_grosses_paket2.js', '69_dev_notizen.js', '70_klick_social.js', '71_handy_startseite.js', '72_stadt_rathaus_jobs.js', '73_klick_design.js', '74_zoom_fix.js', '75_paket_v742.js', '76_dev_sprache.js',
]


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
             'build.py eintragen): %s' % (listenname, ', '.join(ohne_eintrag)))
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
