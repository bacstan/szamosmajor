# szamosmajor.hu

A Szamos | Major projekt weboldala. Sima statikus oldal, build lépés nincs.

Állapot: 2026. december 9.

## Tartalom

| Útvonal | Mi ez |
|---|---|
| `index.html` | Főoldal (a 2026. szept. 30-i éles változat, változtatás nélkül) |
| `lomb.html`, `nap.html`, `harmat.html`, `boglar.html` | Lakásoldalak. A képek helyi fájlból töltődnek, ha hiányoznak, a Drive-os változat jön be helyettük |
| `katalogus/` | Új katalógus az érvényes árakkal (2026. dec. 9.) |
| `nap-ajanlat/` | Zártkörű Nap-ajánlat, kóddal nyílik (kód: NAP31, `?k=NAP31` linkkel egy kattintás). 270 M Ft, 2026. dec. 31-ig. Nincs belinkelve, noindex (2026. dec. 16.) |
| `img/`, `img/t/` | Képek és bélyegképek. A „Képek letöltése" GitHub Action tölti fel őket |
| `scripts/kepek.txt` | A szükséges képek Drive-azonosítói |

## Árak (csak a katalógusban szerepelnek)

Boglár 109 M Ft · Nap 300 M Ft (350 áthúzva) · Harmat ELADVA · Lomb 365 M Ft · átadás 2027 Q2

## Élesítés Vercelen

1. Vercel → Add New → Project → `bacstan/szamosmajor` importálása. Framework: Other, build parancs nincs, kimeneti mappa a gyökér.
2. A kapott `*.vercel.app` címen ellenőrizni: főoldal, négy lakásoldal, `/katalogus/`.
3. Vercel → Settings → Domains: `szamosmajor.hu` és `www.szamosmajor.hu` hozzáadása.
4. A domain DNS-kezelőjében (jelenleg Rackhost) az A rekordot és a `www` CNAME-et a Vercel által megadott értékekre állítani. Az MX rekordokhoz nem szabad nyúlni, mert a hello@szamosmajor.hu levelezés azokon megy.

## Új kép hozzáadása

A kép Drive-azonosítóját fel kell venni a `scripts/kepek.txt` végére. A mentés után a GitHub Action letölti és a tárolóba teszi.

## Karácsonyi nyitófilm · 2026. december 22. (csak a `teszt` ágon, élesítés Tamás jóváhagyása után)

Az oldal a LightLoft karácsonyi filmjével indul: telefonon az álló, gépen a fekvő film jön, bármikor kihagyható, látogatónként naponta egyszer. 2027. 01. 06. után magától megszűnik. A `film/` mappa a `bacstan/lightloft` tárból másolt (`public/film/`), a mérés is oda megy (lightloft.hu/api/film, névtelen). Próba: `?film=1` mindig indítja, `?film=0` sosem.
