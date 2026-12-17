import sys, json
sys.path.insert(0,'/tmp/claude-0/s/605689905594/scratchpad/script')
from geo import incrocio, road
from shapely.geometry import mapping, LineString, MultiLineString
def P(a,b):
    (lat,lon),d=incrocio(a,b); return [round(lon,6),round(lat,6)]
def pt(c): return {"type":"Point","coordinates":c}
def ln(cs): return {"type":"LineString","coordinates":[[round(x,6),round(y,6)] for x,y in cs]}
def rd(n):
    g=road(n); m=mapping(g)
    def r(o):
        return [r(x) for x in o] if isinstance(o[0],(list,tuple)) else [round(o[0],6),round(o[1],6)]
    return {"type":m["type"],"coordinates":r(m["coordinates"])}
def coords(n):
    g=road(n); 
    gs=list(g.geoms) if hasattr(g,'geoms') else [g]
    return [list(x.coords) for x in gs]
def src(*a): return [{"titolo":t,"url":u} for t,u in a]
WP_P=("Passante ferroviario di Torino - Wikipedia","https://it.wikipedia.org/wiki/Passante_ferroviario_di_Torino")
WP_C=("Ferrovia Torino-Ceres - Wikipedia","https://it.wikipedia.org/wiki/Ferrovia_Torino-Ceres")
WP_M=("Metropolitana di Torino - Wikipedia","https://it.wikipedia.org/wiki/Metropolitana_di_Torino")
WP_L1=("Linea 1 (metropolitana di Torino) - Wikipedia","https://it.wikipedia.org/wiki/Linea_1_(metropolitana_di_Torino)")
MOREZZI=("Morezzi, Vagnarelli - Il sistema dei rifugi antiaerei torinesi della II guerra mondiale (Politecnico di Torino)","https://iris.polito.it/retrieve/handle/11583/2907780/613867")
E=[]
def add(**k): E.append(k)

# --- METRO ---
ps=P('Corso Inghilterra','Via Cernaia')
add(nome="Metro Linea 1 - stazione Porta Susa (piano banchine)",tipo="metro",epoca_da=2011,epoca_a=None,accesso="in uso",profondita_m=21,
 geom=pt(ps),geo="incroci OSM",certezza="A",
 descrizione="Stazione della linea 1 (VAL) aperta il 9 settembre 2011 sotto la stazione ferroviaria interrata di Porta Susa: l'uscita metro è a circa -11 m e le banchine a circa -21 m. La linea 1 (Fermi-Bengasi) è stata aperta per tratte tra 2006 e 2021; il tracciato è già nei dati OSM.",
 fonti=src(WP_L1,("Ferrovie.it - Torino Porta Susa (articolo 2013)","https://www.ferrovie.it/portale/articoli/2973/pdf")))
add(nome="Metro Linea 1 - prolungamento Fermi-Cascine Vica (in costruzione)",tipo="metro",epoca_da=2019,epoca_a=None,accesso="chiuso",profondita_m=None,
 geom=ln([(7.6268,45.0767),(7.6130,45.0775),(7.6000,45.0785),(7.5870,45.0795)]),geo="stima",certezza="C",
 descrizione="Galleria di circa 3,4 km sotto corso Francia (Collegno-Rivoli) con stazioni Certosa, Collegno Centro, Leumann, Cascine Vica; lavori avviati il 5/12/2019, scavo concluso il 2/8/2023; contratto rescisso nel luglio 2026 dopo il fallimento dell'impresa, apertura slittata a ~2030. Fuori dal territorio comunale, tracciato stimato.",
 fonti=src(WP_L1,("Regione Piemonte - Metropolitana automatica Collegno-Cascine Vica","https://www.regione.piemonte.it/web/temi/mobilita-trasporti/opere-infrastrutturali-strategiche/metropolitana-automatica-collegno-cascine-vica")))
l2=[(7.6900,45.1035),tuple(P('Via Gottardo','Corso Giulio Cesare')),tuple(P('Via Corelli','Via Sempione')),(7.7000,45.0870),
    tuple(P('Corso Novara','Via Bologna')),tuple(P('Corso Verona','Corso Regio Parco')),tuple(P('Corso San Maurizio','Via Gioachino Rossini')),
    tuple(P('Via Carlo Alberto','Via Principe Amedeo')),tuple(P('Corso Vittorio Emanuele II','Via Nizza'))]
add(nome="Metro Linea 2 - prima tratta Rebaudengo-Porta Nuova (progetto)",tipo="metro",epoca_da=2026,epoca_a=None,accesso="chiuso",profondita_m=None,
 geom=ln(l2),geo="stima",certezza="C",
 descrizione="Prima fase della linea 2 con 10 stazioni: Rebaudengo, Giulio Cesare, San Giovanni Bosco, Corelli, Bologna, Novara, Verona, Mole-Giardini Reali, Carlo Alberto, Porta Nuova (interscambio L1); a nord riusa il 'trincerone' ferroviario dismesso tra Regio Parco e scalo Vanchiglia. Gara opere civili pubblicata a maggio 2026, attivazione prevista 2032. Polilinea stimata per punti noti (assi OSM), non il tracciato di progetto.",
 fonti=src(("Mentelocale - Metro 2 Torino: 10 nuove fermate","https://www.mentelocale.it/torino/88272-metro-2-torino-10-nuove-fermate-da-rebaudengo-a-porta-nuova-tra-stazioni-artistiche-e-collegamenti-culturali.htm"),
  ("Infra.To - M2 II Commissione Consiliare 20/05/2026","https://infrato.it/wp-content/uploads/2026/05/2026_05_20-M2_II-Commissione-Consiliare.pdf"),
  ("Infra.To - MTL2 Presentazione Commissione 2022","https://www.infrato.it/wp-content/uploads/2022/11/2022_11_09-MTL2-Presentazione_Commissione.pdf")))
# via Roma galleria
vr=[]
for part in coords('Via Roma'):
    seg=[c for c in part if 45.0642<=c[1]<=45.0672]
    if len(seg)>=2: vr.append(seg)
add(nome="Galleria sotterranea di via Roma (piazza Carlo Felice - piazza San Carlo)",tipo="tunnel",epoca_da=1935,epoca_a=None,accesso="non verificato",profondita_m=7,
 geom={"type":"MultiLineString","coordinates":[[[round(x,6),round(y,6)] for x,y in s] for s in vr]},geo="incroci OSM",certezza="C",
 descrizione="Nel rifacimento piacentiniano di via Roma (secondo tratto, 1935-37) fu costruita sotto la via una galleria coperta da solettone in c.a., profonda fino a circa 7 m. Secondo la voce Wikipedia sulla metropolitana vi fu predisposto un vano per una futura metropolitana, ripreso negli anni '50 e abbandonato per larghezza insufficiente; altre fonti parlano solo di un'ipotesi di sottopasso tranviario. Uso attuale non verificato.",
 fonti=src(WP_M,("MuseoTorino (volume 534, p.1204)","https://museotorino.it/resources/pdf/books/534/files/assets/common/downloads/page1204.pdf")))
add(nome="Scavi esplorativi SMT per la metropolitana (Crocetta)",tipo="progetto mai realizzato",epoca_da=1961,epoca_a=1964,accesso="distrutto",profondita_m=None,
 geom=pt([7.6690,45.0580]),geo="stima",certezza="D",
 descrizione="Dopo Italia '61 la Società per la Metropolitana Torino (SMT) studiò ~7 km di gallerie sotto il centro e fece primi scavi esplorativi nella zona della Crocetta; seguirono il progetto ATM del 1963 (tre linee sotterranee, capolinea a Mirafiori) e il rilancio del 1967, abbandonati dopo il 1973-75. Punto collocato sul quartiere Crocetta: la fonte non indica il luogo esatto degli scavi.",
 fonti=src(WP_M))
add(nome="Galleria piazza Castello - corso San Maurizio (progetto 1913)",tipo="progetto mai realizzato",epoca_da=1913,epoca_a=1913,accesso="distrutto",profondita_m=None,
 geom=ln([tuple(P('Piazza Castello','Via Po')),tuple(P('Corso San Maurizio','Via Denina'))]),geo="stima",certezza="D",
 descrizione="Relazione del 1913 sulla rivista degli ingegneri e architetti torinesi: ipotesi di un'unica galleria di circa 215 m con imbocchi su corso San Maurizio (vie Regio Parco, Denina, Rossini) per collegare piazza Castello con Dora, Regio Parco e Vanchiglia. Mai realizzata; tracciato puramente indicativo (la sola lunghezza 215 m non è compatibile con un percorso da piazza Castello: probabilmente l'imbocco sud era più a nord).",
 fonti=src(("Atti Società Ingegneri e Architetti Torino 1913 (digit.biblio.polito.it)","https://digit.biblio.polito.it/438/1/1913_002b.pdf")))
# --- FERROVIA ---
spina=[]
for n in ['Corso Mediterraneo','Corso Castelfidardo','Corso Inghilterra']:
    spina+=coords(n)
add(nome="Passante ferroviario - galleria Lingotto/Zappata - Porta Susa",tipo="ferrovia",epoca_da=1984,epoca_a=None,accesso="in uso",profondita_m=None,
 geom={"type":"MultiLineString","coordinates":[[[round(x,6),round(y,6)] for x,y in s] for s in spina]+[[[7.6655,45.0305],[7.6645,45.0450],[7.6615,45.0560]]]},geo="stima",certezza="B",
 descrizione="Galleria a doppio binario ('Galleria Passante', 3635 m) sotto la Spina Centrale, progettata dal 1984; i lavori del passante durarono circa vent'anni, apertura completa dicembre 2012, opere finali 2016. Geometria approssimata dagli assi stradali OSM della Spina (corso Mediterraneo, Castelfidardo, Inghilterra) più un tratto stimato verso Lingotto.",
 fonti=src(WP_P))
pn=coords('Corso Principe Oddone')
add(nome="Passante ferroviario - galleria Porta Susa - Rebaudengo (quadruplicamento)",tipo="ferrovia",epoca_da=1987,epoca_a=None,accesso="in uso",profondita_m=None,
 geom={"type":"MultiLineString","coordinates":[[[round(x,6),round(y,6)] for x,y in s] for s in pn]+[[[7.6779,45.0899],tuple(P('Corso Venezia','Via Fossata')),[7.6900,45.1035]]]},geo="stima",certezza="B",
 descrizione="Tratto nord del passante (galleria ovest del quadruplicamento, 4448 m): lavori dal 1987, binari interrati attivati il 27/9 e 18/10/2009 con dismissione della linea di superficie; passa a grande profondità sotto la Dora Riparia. Geometria approssimata su corso Principe Oddone e poi stimata fino a Rebaudengo Fossata.",
 fonti=src(WP_P,("Stazione di Torino Porta Susa - Wikipedia","https://it.wikipedia.org/wiki/Stazione_di_Torino_Porta_Susa")))
add(nome="Stazione sotterranea di Porta Susa (passante)",tipo="ferrovia",epoca_da=2008,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=pt(ps),geo="incroci OSM",certezza="A",
 descrizione="Stazione interamente sotterranea con 6 binari passanti sotto la vecchia linea di superficie, aperta per fasi dal 14/12/2008 al 15/12/2013; sopra, la galleria in acciaio e vetro lunga 385 m. La vecchia stazione di superficie fu chiusa all'esercizio il 18/10/2009.",
 fonti=src(("Stazione di Torino Porta Susa - Wikipedia","https://it.wikipedia.org/wiki/Stazione_di_Torino_Porta_Susa"),("RFI - Torino Porta Susa","https://www.rfi.it/it/stazioni/pagine-stazioni/nodi-intermodali-e-poli-di-attrazione/architetture/torino-porta-susa.html")))
add(nome="Stazione Dora sotterranea del passante (rustico non attivato)",tipo="ferrovia",epoca_da=2009,epoca_a=None,accesso="chiuso",profondita_m=None,
 geom=pt([7.677939,45.089900]),geo="stima",certezza="B",
 descrizione="Sul passante sotto piazza Baldissera fu predisposto il rustico di una nuova stazione Dora (completato secondo Wikipedia nel 2009) mai attivata; l'apertura era indicata per il 2025 con fondi PNRR. La storica stazione Dora di superficie (1902) chiuse il 27/9/2009 e il fabbricato fu demolito nel 2011. Coordinate della voce Wikipedia della vecchia stazione.",
 fonti=src(("Stazione di Torino Dora - Wikipedia","https://it.wikipedia.org/wiki/Stazione_di_Torino_Dora")))
add(nome="Trincea ferroviaria Porta Nuova - Lingotto (linea Torino-Genova)",tipo="ferrovia",epoca_da=1911,epoca_a=None,accesso="in uso",profondita_m=7,
 geom=ln([(7.6785,45.0600),(7.6740,45.0520),(7.6700,45.0430),(7.6655,45.0305)]),geo="stima",certezza="C",
 descrizione="Abbassamento in trincea della linea a sud di Porta Nuova: lavori dal 1911, sospesi nella Grande Guerra, ripresi nel 1923 e inaugurati nel 1928; trincea lunga circa 4 km e profonda 7 m, scavalcata dai cavalcaferrovia di corso Dante e corso Bramante. Tracciato stimato (già previsto in un piano comunale del 1899 'fra il cavalcavia Sommeiller e la regione del Lingotto').",
 fonti=src(WP_P,("Atti Società Ingegneri e Architetti 1899 (digit.biblio.polito.it)","https://digit.biblio.polito.it/310/1/1899_005b.pdf")))
add(nome="Sottopassaggio di corso Regina Margherita sotto la Torino-Milano",tipo="sottopasso",epoca_da=1927,epoca_a=None,accesso="non verificato",profondita_m=None,
 geom=pt(P('Corso Principe Oddone','Corso Regina Margherita')),geo="incroci OSM",certezza="C",
 descrizione="Sottopassaggio stradale di corso Regina Margherita sotto la linea Torino-Milano (due rampe e tre manufatti, lungo 281 m, largo circa 16 m), lavori agosto 1927 - ottobre 1928, costo circa 2,5 milioni di lire. Con l'interramento del passante (2009) e il rifacimento di corso Principe Oddone lo stato attuale del manufatto va verificato.",
 fonti=src(("MuseoTorino (volume 528, p.590)","https://museotorino.it/resources/pdf/books/528/files/assets/common/downloads/page0590.pdf"),("MuseoTorino (volume 528, p.1084)","https://museotorino.it/resources/pdf/books/528/files/assets/common/downloads/page1084.pdf")))
st=coords('Via Stradella')
add(nome="Galleria Torino-Ceres 1990 (via Stradella - Cesalpino - Badini Confalonieri), dismessa",tipo="ferrovia",epoca_da=1990,epoca_a=2020,accesso="chiuso",profondita_m=None,
 geom={"type":"MultiLineString","coordinates":[[[round(x,6),round(y,6)] for x,y in s] for s in st]},geo="stima",certezza="B",
 descrizione="Tunnel della ferrovia Torino-Ceres aperto nel 1990 sotto via Stradella, via Cesalpino e via Badini Confalonieri (in superficie la passeggiata 'Spina Reale'), con capolinea a Dora; dismesso dal 25/8/2020 e sostituito nel 2024 dalla galleria di corso Grosseto. Geometria = asse OSM di via Stradella (approssimazione).",
 fonti=src(WP_C,("Il Risveglio - Torino-Ceres addio a stazione Dora e Madonna di Campagna","https://www.ilrisveglio-online.it/2020/08/24/torino-ceres-addio-a-stazione-dora-e-a-madonna-di-campagna")))
ls=road('Largo Stradella').centroid
add(nome="Stazione sotterranea Madonna di Campagna (Torino-Ceres), dismessa",tipo="ferrovia",epoca_da=1990,epoca_a=2020,accesso="chiuso",profondita_m=None,
 geom=pt([round(ls.x,6),round(ls.y,6)]),geo="stima",certezza="C",
 descrizione="Fermata sotterranea aperta nel 1990 al posto della vecchia stazione di superficie (dismessa 1987) e chiusa il 25/8/2020; la Regione, proprietaria dal 2023, ne studia la valorizzazione. Posizione stimata su largo Stradella.",
 fonti=src(WP_C,("Regione Piemonte - Quale futuro per le stazioni Dora e Madonna di Campagna","https://www.regione.piemonte.it/web/pinforma/notizie/quale-futuro-per-stazioni-dora-madonna-campagna-torino")))
add(nome="Galleria Torino-Ceres di corso Grosseto e fermata Grosseto",tipo="ferrovia",epoca_da=2017,epoca_a=None,accesso="in uso",profondita_m=8,
 geom=ln([(7.6699,45.0984),(7.6705,45.1030),(7.6800,45.1046),(7.6900,45.1040)]),geo="stima",certezza="B",
 descrizione="Galleria artificiale a doppio binario di circa 2,7 km da via Confalonieri lungo corso Grosseto fino a Rebaudengo Fossata, piano del ferro a circa -8 m sotto la Dora; lavori dall'ottobre 2017, servizio dal 20/1/2024 con nuova fermata interrata Grosseto. Fuori dalla copertura del geocoder: tracciato stimato.",
 fonti=src(WP_C,("Regione Piemonte - DGR 26/06/2012 n.4023","https://www.regione.piemonte.it/governo/bollettino/abbonati/2012/26/attach/dgr_04023_900_26062012.pdf")))
tr=road('Tranvia Sassi-Superga')
add(nome="Tranvia a dentiera Sassi-Superga (2 gallerie)",tipo="tunnel",epoca_da=1884,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=rd('Tranvia Sassi-Superga'),geo="incroci OSM",certezza="D",
 descrizione="Linea aperta il 27/4/1884 come funicolare Agudio, trasformata in tranvia a cremagliera elettrica nel 1934-35; 3,1 km con 2 ponti e 2 gallerie (una fermata si chiama 'Prima Galleria'). La posizione esatta delle gallerie non è documentata dalle fonti consultate: la geometria è il tracciato OSM (solo la parte entro la copertura).",
 fonti=src(("Tranvia Sassi-Superga - Wikipedia","https://it.wikipedia.org/wiki/Tranvia_Sassi-Superga"),("GuidaTorino - La Dentiera","https://www.guidatorino.com/?p=2282")))
# --- STRADE ---
add(nome="Tunnel di corso Mortara",tipo="tunnel",epoca_da=2008,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=rd('Corso Mortara'),geo="incroci OSM",certezza="B",
 descrizione="Galleria stradale di circa 1300 m che interra il traffico di corso Mortara nell'ambito di Spina 3 / Parco Dora, con terrazza sopra; date incerte (Structurae indica 2008 e 2012; nell'aprile 2012 il tunnel non era ancora inaugurato). Geometria = asse OSM di corso Mortara.",
 fonti=src(("Structurae - Mortara Tunnel","https://structurae.net/en/structures/mortara-tunnel"),("Interpellanza consiglio comunale 2012","https://bertola.eu/file/m5s/atti/2012_01782.pdf")))
add(nome="Tunnel Statuto (corso Inghilterra)",tipo="tunnel",epoca_da=2016,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=pt(P('Corso Inghilterra','Via Cernaia')),geo="stima",certezza="C",
 descrizione="Galleria stradale di circa 220 m registrata da Structurae come 'Tunnel Statuto', in corso Inghilterra, completata nel giugno 2016 (sistemazione della Spina sopra il passante). Posizione lungo corso Inghilterra non verificata.",
 fonti=src(("Structurae - Tunnel Statuto","https://structurae.net/de/bauwerke/tunnel-statuto")))
add(nome="Sottopasso di piazza Baldissera (corso Mortara - corso Vigevano), progetto",tipo="progetto mai realizzato",epoca_da=2015,epoca_a=None,accesso="distrutto",profondita_m=None,
 geom=ln([(7.6775,45.0913),(7.6815,45.0893)]),geo="stima",certezza="C",
 descrizione="Sottopasso veicolare progettato per collegare direttamente corso Mortara e corso Vigevano sotto piazza Baldissera (mozione 2015, progetto citato nel 2018, senza finanziamento ministeriale); nel 2025 la piazza è stata invece riorganizzata con semafori. Non realizzato.",
 fonti=src(("Mozione consiglio comunale 2015","https://bertola.eu/file/m5s/atti/2015_02144.pdf"),("Comune di Torino - atto 2018","https://servizi.comune.torino.it/consiglio/prg/documenti1/atti/testi/2018_05418.pdf"),("Mentelocale - Piazza Baldissera cambia volto","https://www.mentelocale.it/torino/90203-piazza-baldissera-cambia-volto-addio-maxi-rotatoria-arrivano-i-semafori.htm")))
add(nome="Rotatoria sotterranea ZUT / Lingotto (accesso grattacielo Regione)",tipo="sottopasso",epoca_da=2022,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=pt([7.6640,45.0315]),geo="stima",certezza="C",
 descrizione="Nuova viabilità dell'ambito ZUT 'Avio-Oval': tunnel di collegamento al grattacielo della Regione con rotatoria interrata 'scoperta' di 52 m di diametro senza colonna centrale (la più grande d'Europa secondo la Regione); oltre 32 milioni di euro. Fuori copertura, posizione stimata.",
 fonti=src(("Regione Piemonte - A Torino aperta la più grande rotatoria sotterranea d'Europa","https://www.regione.piemonte.it/web/pinforma/notizie/torino-aperta-piu-grande-rotatoria-sotterranea-deuropa"),("Regione Piemonte - Nuova viabilità ZUT Avio-Oval","https://www.regione.piemonte.it/web/node/15145")))
# --- ACQUA ---
add(nome="Serbatoio e centrale di sollevamento di Valsalice",tipo="serbatoio",epoca_da=None,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=pt([7.7040,45.0520]),geo="stima",certezza="C",
 descrizione="Serbatoio cittadino a circa 286 m s.l.m. che alimenta la rete collinare e centrale di Valsalice che pompa l'acqua al serbatoio dell'Eremo; nel 2016 SMAT ha affidato la progettazione di una nuova condotta adduttrice. Posizione stimata in val Salice, epoca non accertata.",
 fonti=src(("MuseoTorino (volume 546, p.594)","https://museotorino.it/resources/pdf/books/546/files/assets/common/downloads/page0594.pdf"),("Lavoripubblici.it - condotta adduttrice serbatoio Valsalice","https://www.lavoripubblici.it/bandi/Servizio-di-Progettazione-per-realizzazione-condotta-adduttrice-serbatoio-Valsalice/2742")))
add(nome="Serbatoio di compenso dell'Eremo",tipo="serbatoio",epoca_da=None,epoca_a=None,accesso="in uso",profondita_m=None,
 geom=pt([7.7300,45.0340]),geo="stima",certezza="C",
 descrizione="Vasca interrata in cemento armato a circa 628 m s.l.m. (capacità letta dall'OCR circa 1000 m³, dato incerto), alimentata da una condotta in acciaio dalla centrale di Valsalice; nel 2003 fu bandita una condotta DN 400 per potenziarla. Posizione stimata presso l'Eremo (fuori copertura).",
 fonti=src(("MuseoTorino (volume 546, p.594)","https://museotorino.it/resources/pdf/books/546/files/assets/common/downloads/page0594.pdf"),("BUR Piemonte 2003 - appalto condotta Eremo","https://www.regione.piemonte.it/governo/bollettino/abbonati/2003/09/appalti/00000040.htm")))
# --- RIFUGI ---
add(nome="Rifugio antiaereo di Palazzo Civico",tipo="bunker",epoca_da=1940,epoca_a=1945,accesso="visitabile",profondita_m=10,
 geom=pt(P('Via Palazzo di Città','Piazza Palazzo di Città')),geo="incroci OSM",certezza="A",
 descrizione="Rifugio sotto il Cortile d'Onore del municipio, tra i primi realizzati a Torino (1940): galleria di 20 x 3 m, alta 2,3 m, per circa 50 persone, con porte antisoffio ancora visibili. Visite guidate gratuite di volontari (accesso da via Palazzo di Città 1).",
 fonti=src(("GuidaTorino - Il Rifugio Antiaereo di Palazzo Civico","https://www.guidatorino.com/?p=11972"),("Musei Reali - Scheda Comune di Torino","https://museireali.beniculturali.it/wp-content/uploads/2025/03/Scheda-Comune-di-Torino.pdf")))
pr=road('Piazza Risorgimento').centroid
add(nome="Rifugio antiaereo di piazza Risorgimento",tipo="bunker",epoca_da=1943,epoca_a=1945,accesso="su prenotazione",profondita_m=12,
 geom=pt([round(pr.x,6),round(pr.y,6)]),geo="incroci OSM",certezza="A",
 descrizione="Ricovero pubblico comunale in cemento armato costruito a fine 1943, a 12 m di profondità e 550 m² (progetto iniziale 700 m² con 4 ingressi); riaperto nel 1995 e gestito dal Museo Diffuso della Resistenza per visite.",
 fonti=src(("Museo Diffuso della Resistenza - Rifugio antiaereo","https://museodiffusotorino.it/documenti/luogo_rifugioantiaereo.pdf"),MOREZZI))
add(nome="Rifugio antiaereo del Museo Diffuso della Resistenza (corso Valdocco 4/a)",tipo="bunker",epoca_da=1940,epoca_a=1945,accesso="visitabile",profondita_m=None,
 geom=pt(P('Corso Valdocco','Via del Carmine')),geo="incroci OSM",certezza="A",
 descrizione="Rifugio nei sotterranei dei Quartieri Militari juvarriani, reso nuovamente accessibile dopo il restauro dell'edificio e integrato nel percorso del museo.",
 fonti=src(("Museo Diffuso della Resistenza - D-Luogo rifugio antiaereo","https://museodiffusotorino.it/documenti/D - LUOGO_RIFUGIO ANTIAEREO.pdf"),("Ministero della Cultura - Museo Diffuso","https://cultura.gov.it/luogo/museo-diffuso-della-resistenza-della-deportazione-della-guerra-dei-diritti-e-delle-liberta")))
add(nome="Rifugio antiaereo della stazione di Porta Nuova",tipo="bunker",epoca_da=1940,epoca_a=1945,accesso="chiuso",profondita_m=None,
 geom=pt([7.6784,45.0619]),geo="stima",certezza="C",
 descrizione="Ricovero sotto la stazione di Porta Nuova, citato da Morezzi e Vagnarelli tra i rifugi esclusi da strategie di conservazione e oggi inaccessibili; dimensioni e posizione precisa non documentate.",
 fonti=src(MOREZZI))
add(nome="Ricovero antiaereo del Monte dei Cappuccini",tipo="bunker",epoca_da=1942,epoca_a=1945,accesso="chiuso",profondita_m=None,
 geom=pt(P('Piazzale Monte dei Cappuccini','Piazzale Monte dei Cappuccini') if False else [7.69752,45.05975]),geo="stima",certezza="C",
 descrizione="Ricovero scavato nel colle del Monte dei Cappuccini, con ingressi oggi murati ma ancora riconoscibili (Morezzi, Vagnarelli). La chiesa soprastante fu colpita dall'incursione dell'8 agosto 1943. Punto sul piazzale: ingressi non localizzati.",
 fonti=src(MOREZZI))
add(nome="Rifugi e gallerie sotterranee dello stabilimento FIAT Mirafiori",tipo="bunker",epoca_da=1939,epoca_a=1945,accesso="chiuso",profondita_m=None,
 geom=pt([7.6290,45.0330]),geo="stima",certezza="C",
 descrizione="Lo stabilimento di Mirafiori (1939) comprendeva ricoveri antiaerei per tutti i presenti e sette gallerie sotterranee che portavano direttamente ai reparti; fu colpito sette volte durante la guerra. Posizione all'interno dello stabilimento non nota; non è documentato l'accesso pubblico.",
 fonti=src(("Olmo, Torino 1938-1945 Mirafiori","https://www.mirafiori-accordielotte.org/wp-content/uploads/2012/11/Torino-1938-1945-Mirafiori-Carlo-Olmo.pdf"),("L'Automobile ACI - Mirafiori, storia della fabbrica","https://www.lautomobile.aci.it/classiche/storie/mirafiori-storia-fabbrica-fiat/")))
add(nome="Ex rifugio antiaereo di Mirafiori Sud (parrocchia Visitazione e San Barnaba) - 'Antopia'",tipo="bunker",epoca_da=1940,epoca_a=1945,accesso="su prenotazione",profondita_m=None,
 geom=pt([7.6300,45.0190]),geo="stima",certezza="D",
 descrizione="Rifugio della Seconda guerra mondiale legato alla parrocchia della Visitazione di Maria Vergine e San Barnaba, intitolato ad Aldo Ratto e oggi sede dell'installazione fotoluminescente 'Antopia' di Francesco Bertelé (programma Mirafiori dopo il Mito). Indirizzo non trovato: punto ipotetico in Mirafiori Sud.",
 fonti=src(("Artribune - rifugio antiaereo Mirafiori","https://www.artribune.com/?p=1257484"),("Exibart - Mirafiori dopo il Mito Arte","https://service.exibart.com/wp-content/uploads/formidable/7/cs-Mirafiori-dopo-il-Mito-Arte_nov-25.pdf")))
add(nome="Rifugio aziendale Dubosc - Carrozzeria Pinin Farina",tipo="bunker",epoca_da=1940,epoca_a=1945,accesso="su prenotazione",profondita_m=None,
 geom=pt([7.6430,45.0640]),geo="stima",certezza="C",
 descrizione="Rifugio per gli operai del complesso Dubosc / Carrozzeria Pinin Farina (stabilimento in corso Trapani 107, bombardato il 4/2/1943): gallerie con panche in legno, illuminazione elettrica e ventilazione artificiale ancora quasi integre; aperture FAI ('Rifugio storico da raccontare'). Collocazione stimata presso corso Trapani 107.",
 fonti=src(("FAI - Rifugio storico da raccontare","https://fondoambiente.it/luoghi/rifugio-storico-da-raccontare"),("Anatomia urbana PoliTo - scheda IN_135 Pininfarina","https://anatomiaurbana.polito.it/schede_ED/IN_135.pdf")))
json.dump({"elementi":E,"note":"vedi sotto"},open('/tmp/claude-0/s/605689905594/scratchpad/ricerca/trasporti.json','w'),ensure_ascii=False,indent=1)
print(len(E))
