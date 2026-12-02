# Testovanie-zliav

Bookmarklet (záložka s JavaScriptom) na kontrolu zliav v e-shopoch. Overí, či e-shop správne prepočítava zľavu a či zákazníka nezavádza.

Verzia: **0.5 (vývojová verzia)**

## Čo skript robí

Po označení textu s pôvodnou cenou, zľavnenou cenou a výškou zľavy skript:

1. rozpozná ceny a zľavu (formáty ako `1 299,99 €`, `1.299,99 Kč`, `$1,299.99`),
2. vypočíta skutočnú zľavu v € aj v %,
3. porovná ju so zľavou, ktorú uvádza e-shop,
4. vypíše výsledok v oznamovacom okne: **OK**, **ZAVÁDZAJÚCE**, **NESPRÁVNE** alebo **CHYBA**.

Ak skript hodnoty nerozpozná, opýta sa na ne cez okno `prompt`.

## Súbory

| Súbor | Popis |
|---|---|
| `zlavy-checker.js` | čitateľný zdrojový kód s komentármi |
| `zlavy-bookmarklet.txt` | ten istý kód v jednom riadku, určený na vloženie do záložky |

## Návod na spustenie

1. V prehliadači (Chrome/Edge) zapni lištu záložiek: `Ctrl+Shift+B`.
2. Klikni na lištu pravým tlačidlom a vyber **Pridať stránku…**
3. Do poľa **Názov** napíš `Kontrola zľavy`.
4. Do poľa **URL** vlož celý obsah súboru `zlavy-bookmarklet.txt` (začína sa `javascript:`) a ulož. Nevkladaj ho do hornej adresnej lišty, Chrome by z neho odstránil `javascript:`.
5. Otvor stránku produktu v e-shope a myšou označ text s cenami a zľavou.
6. Klikni na záložku **Kontrola zľavy**. Zobrazí sa okno s výsledkom.

## Príklad výstupu

```
KONTROLA ZLAVY
------------------------------
Povodna cena: 100,00
Zlavnena cena: 80,00
Skutocna zlava: 20,00 (20,00 %)
Uvedena zlava: 40,00 %
------------------------------
Vysledok: ZAVADZAJUCE: e-shop uvadza o 20,00 p.b. VACSIU zlavu, nez je skutocna!
```

## Obmedzenia

- Niektoré e-shopy blokujú spúšťanie bookmarkletov (nastavenie CSP). Vtedy sa po kliknutí nič nestane.
- Ak sú v označenom texte aj iné čísla (napr. kód produktu), skript môže ceny rozpoznať zle. V takom prípade si pýta hodnoty ručne.

## Autor

Školský projekt, SOŠ informačných technológií, Košice.

Použitý AI model: Claude Sonnet 5.5
