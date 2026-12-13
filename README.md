# Meetellen op muziek (proef)
- fp.js: vingerafdruk (landmark-hashing) + herkenning, browser en Node.
- beats.py: tellen per nummer met madmom (pip install cython numpy setuptools; pip install --no-build-isolation git+https://github.com/CPJKU/madmom).
- prep.js: maakt songs.json (vingerafdruk + tellen) uit mp3's: node prep.js songs.json "Titel|nummer.mp3|nummer.beats.json" ...
- index.html: proef-app (stijl C Cabaret). Microfoon → herkenning elke 1,5 s op 6 s audio → klok → tel 1-8. Correctie per nummer: "Tel +1" en "1 ↔ 5" (bewaard in localStorage).
- Moet op https buiten Claude draaien (microfoon). Getest met nep-microfoon in headless Chrome: herkend na ~9 s, tel loopt mee.
