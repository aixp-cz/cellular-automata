# Přestavba průvodce na hlavní HTML stránku

Požadavek 29. listopadu 2026: původní laboratoř přesunout do `lab.html`, z celého PRUVODCE.md vytvořit `index.html` s ilustracemi a ovládanými animacemi a doprovodné dokumenty zobrazovat jako HTML. Práce je místní, bez publikování a bez účtů. Osobní ABOUT_ME.md se do webu ani archivu nezařazuje.

## Rozhodnutí

- Zachovat kompletní text průvodce jako zdroj a generovat HTML při sestavení.
- Samostatný Markdown renderer bez běhových závislostí, s přepisem odkazů na veřejné HTML protějšky, ukotvenými nadpisy a bezpečným escapováním.
- Zachovat vizuální návaznost na laboratoř: tmavý inkoust, teplý podklad, oranžová a petrolejová pro data; zvětšit písmo pro souvislé čtení.
- Do textu vložit interaktivní, skutečně počítané ukázky: pět buněk, pravidla 90/150, porovnání 16/17, svědek rozlišující minulosti, řád čitelných vztahů a citlivost na prior.
- Animace se spouštějí výslovným tlačítkem, lze je pozastavit, při opuštění ukázky se zastaví a respektují omezený pohyb. Ilustrace a text jsou dostupné i bez JavaScriptu.
- Přílohy MATH, PRIOR, HORIZON, CODES, REPORT, EVIDENCE, JOURNAL, PLAN a README budou mít vlastní HTML stránky se společnou navigací. Zdrojové MD zůstanou dostupné.
- Vše funguje přes file:// i přes loopback server. Žádné CDN, externí fonty ani povinné npm instalace.

## Implementace a kontrola

- [x] `src/markdown.cjs`, `test/markdown.test.cjs`: parser a renderer vlastním odděleným úkolem; kontrola textu, tabulek, odkazů a escapování.
- [x] `web/reader.css`, `web/reader.js`, `src/site-content.cjs`, `src/illustrations.cjs`: čtenářské rozhraní, statické ilustrace a výpočetní ukázky.
- [x] `scripts/build.cjs`: dva hlavní výstupy, HTML přílohy, navigace, vložené zdroje a manifest. Aktualizace lokálního serveru, odkazů a archivu.
- [x] Numerické testy, kontrola zdrojů a všech místních HTML odkazů; skutečný prohlížeč přes file:// i HTTP; klávesnice, omezený pohyb, vypnutý JavaScript a šířky 320–1440 px.
- [x] Nezávislé review, vizuální prohlídka snímků a čerstvý ověřený ZIP.

Veřejná webová část přímo ukazuje vědecký obsah; podrobnosti sestavení zůstávají v projektové dokumentaci.

Ověření dokončeno: 59 testů, 13 browser kontrol průvodce, 19 kontrol přesunuté laboratoře, 31 serverových cest a axe audit 10 čtenářských stránek bez nahlášeného porušení spuštěných pravidel. Nerozhodnuté SVG kontrasty jsou přiznány v protokolu. Čisté rozbalení znovu provedlo celý reproduce; všech 29 artefaktů má shodný hash. Záznam: evidence/site-roundtrip.json. Veřejné HTML se sestavuje z Markdown zdrojů, které se kvůli webu nemusí ručně duplikovat.
