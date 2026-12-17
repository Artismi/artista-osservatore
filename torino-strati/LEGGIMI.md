# Torino a strati

Mappa web di Torino a strati sotterranei (pagina in `sito/`), con dati e script per rigenerarla.

- `sito/index.html`: la mappa (Leaflet). Carica `base.json` (vie, edifici, acque da Overture Maps / OpenStreetMap, release 2026-12-16) e `strati.json` (elementi sotterranei + mappe storiche).
- `sito/mappe/`: mappe storiche messe in scala (WebP north-up) con `*.webp.json` (limiti e RMSE in metri).
- `ricerca/`: risultati delle ricerche per tema (antico, militare, acque, trasporti, letteratura), JSON con fonti, certezza A–D e metodo di posizionamento (`geo`).
- `script/overture.py` scarica i dati di base; `base.py` li semplifica; `geo.py` è il geocoder per incroci; `georef.py` + `g1860.json` mettono in scala una mappa da punti di controllo; `assemble.py` produce `strati.json`.

Regola: ogni dato preso da testi generati da AI va verificato su fonte primaria. Certezza: A rilevato/visitabile, B da mappa storica, C citato con posizione approssimata, D ipotesi.
