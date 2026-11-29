# Atlas ztracených minulostí

Malá offline laboratoř toho, co si deterministický svět pamatuje o svém počátku. Vznikla během hodinového autonomního experimentu 28. listopadu 2026.

**Pro vysvětlení od začátku otevřete [ilustrovaného průvodce Jak si jednoduchý svět pamatuje minulost](index.html).** Pomocí lampiček, obálek a kolotoče vysvětluje pravidla, měření i výsledky bez předchozí znalosti teorie informace nebo buněčných automatů.

**Průvodce je [index.html](index.html), původní laboratoř najdete v [lab.html](lab.html).** Oba soubory otevřete v běžném prohlížeči. Není potřeba instalace, server, přihlášení ani internet. Výpočty probíhají místně. Zdroj a testy jsou čistý JavaScript pro Node.js bez závislostí.

## Tři pokusy na začátek

1. Zvolte „17 buněk · paměť vztahů“. Zbývá 16 z původních 17 bitů, ale žádný původní jednotlivý bit nelze vyčíst. Ve forenzní části jsou dvě komplementární minulosti. Zaškrtnutím prozrazení prvního původního bitu vyberete jedinou.
2. Zvolte „90 · paměť čtveřic“. Po pěti krocích zbývá šest bitů. Otevřená anatomie ukáže, že není dokonale čitelný XOR žádné dvojice; nejmenší čitelná otázka zahrnuje čtyři buňky. Posuňte čas ze 5 na 7: zbývají dva bity, ale otázka potřebuje osm buněk.
3. Zvolte „150 · vratný svět“ a „16 buněk · úplné zapomnění“. Stejná velikost světa, diametrálně jiná paměť. Všechny počty jsou úplné výčty, ne vzorky trajektorií.

## Reprodukce

Ověřeno s Node.js 24.20.0 na Windows. Použitý JavaScript vyžaduje Node.js 20 nebo novější; jiné verze v tomto experimentu nebyly samostatně otestovány.

```sh
npm test
npm run reproduce
```

`reproduce` znovu vytvoří všechny datové soubory, sestaví průvodce, laboratoř i HTML přílohy a spustí testy i kontrolu shody uložených dat. `npm install` se neprovádí a není nutný. Celý numerický běh trvá v tomto prostředí řádově sekundy; rychlost jinde se liší.

Samostatné kroky:

```sh
npm run measure
npm run build
npm run verify
```

Kontrola `verify` přepočítá 9 900 základních bodů, algebraické hodnosti, 265 případů vztahové paměti, 101 bodů s neuniformním priorem a 272 konečných grafů. Kontroluje také CSV, SHA-256 manifest a vložené zdroje offline HTML. Výsledek uloží do `evidence/verification.json`.

Rozšířená kontrola `node scripts/verify.cjs --deep` navíc přímo vyvine celý soubor všech počátků až za nejdelší přechodovou větev každého z 272 grafů, včetně větších 16/17buněčných případů.

Volitelně lze laboratoř podávat přes místní server:

```sh
npm start
```

Otevře se adresa `http://127.0.0.1:4173`; server poslouchá pouze na loopbacku a obsluhuje explicitní seznam výstupů. Ukončení: Ctrl+C. Port lze změnit proměnnou `ATLAS_PORT`.

## Co je přiloženo

| Soubor | Obsah |
|---|---|
| [index.html](index.html) | Celý průvodce s ilustracemi a šesti ovládanými ukázkami |
| [lab.html](lab.html) | Samostatný interaktivní přístroj a katalog všech pravidel |
| [PRUVODCE.md](PRUVODCE.md) | Podrobný výklad pro čtenáře bez znalosti teorie informace |
| [MATH.md](MATH.md) | Přesné definice, odvození a anatomie čitelných parit |
| [PRIOR.md](PRIOR.md) | Proč dva možné počátky mohou vést k 50% i 99,9989% úspěšnosti odhadu |
| [HORIZON.md](HORIZON.md) | Přesná kontrola konečného informačního horizontu |
| [CODES.md](CODES.md) | Proč řád čitelné otázky skáče 2→4→8: spojení s teorií kódů |
| [JOURNAL.md](JOURNAL.md) | Rozhodnutí, omyly, výsledky a změny směru |
| [REPORT.md](REPORT.md) | Závěrečný report hodinového experimentu |
| `data/` | JSON, CSV a manifest sestavení |
| `src/` | Simulátor, nezávislá GF(2) algebra, vztahové prostory, priory a grafy |
| `test/` | Referenční a adversariální numerické testy |
| `web/` | Čitelné zdroje rozhraní před vložením do HTML |
| `scripts/` | Měření, sestavení, kontrola, volitelný server a browser QA |
| `evidence/` | Ověřovací protokoly, snímky a samostatný vědecký graf |

## Jak číst výsledky

Hlavní laboratoř vždy používá uniformní rozdělení všech počátků, synchronní aktualizaci a periodické okraje. H(Xₜ) je Shannonova informace zachovaná o počátku, nikoli entropie jednoho obrázku ani termodynamická entropie. Počty jsou přesné v celých číslech; logaritmy a vážené pravděpodobnosti používají double precision.

Konečný prstenec není nekonečná mřížka a snímek po 32 krocích není automaticky konečný stav paměti. Ani absence dokonale čitelných XOR otázek neznamená nulovou informaci: mohou přežít nelineární vztahy nebo částečná znalost. Podrobnosti a omezení jsou v jednotlivých přílohách.

Pravidla jsou číslována obvyklým Wolframovým způsobem: pro sousedství (levý, vlastní, pravý) je index 4·levý+2·vlastní+pravý; výsledkem je příslušný bit čísla pravidla. Buňka 1 je v UI vlevo a v celočíselném zápisu odpovídá nejnižšímu bitu. Bitové řetězce UI se proto čtou zleva podle buněk, ne jako standardní zápis celého čísla od nejvyššího bitu.

Enumerátor podporuje n=1…20 s limitem 32 milionů stavových kroků na požadavek. Rozhraní omezuje n=3…17 a t=0…32. Vnější známý bit mění jen forenzní výběr minulostí, nikoli globální měření uniformního souboru ani anatomii čitelných otázek.

## Volitelné vizuální kontroly

Nejsou potřeba pro běh laboratoře ani numerické testy. V tomto prostředí už byly nainstalovány Python, Playwright a Chrome:

```sh
python scripts/browser-check.py
python scripts/reader-check.py
node scripts/server-check.cjs
```

Kontroly zahrnují file://, nulové síťové požadavky, známé matematické scénáře, klávesnici, šířky 320…1440 px a záměrně zpomalený worker. Pokud existuje místní `.qa-tools/node_modules/axe-core/axe.min.js`, provede skript také automatický audit WCAG. Instalace volitelného auditoru:

```sh
npm install --prefix .qa-tools --no-package-lock --no-audit --no-fund axe-core
```

Samostatný graf citlivosti na prior lze překreslit pomocí matplotlib:

```sh
python -m pip install --target .plot-tools matplotlib
python scripts/plot-prior.py
```

Přiložené PNG i SVG už jsou hotové. Volitelné nástroje a dočasné browser profily nejsou součástí zdrojů ani podmínkou reprodukce numerických výsledků.

Archiv s hotovým přístrojem, zdroji, daty a dokumentací lze na Windows obnovit příkazem `./scripts/package.ps1` v PowerShellu. Skript používá explicitní seznam výstupů a kontroluje, že archiv neobsahuje osobní profil, Git ani dočasné nástroje.

## Zdroje a původ

Reverzibilita a aritmetika aditivních automatů jsou známá matematika, kterou zde vlastními programy znovu ověřujeme. Zejména [Nordahl (1989)](https://content.wolfram.com/sites/13/2018/02/03-1-5.pdf) popisuje konečné limitní množiny a [del Rey (2013)](https://www.romjist.ro/content/pdf/08-amdelrey.pdf) podmínku vratnosti pravidla 150 při periodických okrajích. Nenárokuji si nový matematický objev. Vlastním výsledkem experimentu je propojení přesného výpočtu, otázek na minulost, hierarchie čitelných vztahů a citlivosti na zvolené předpoklady v jednom ověřeném artefaktu.
