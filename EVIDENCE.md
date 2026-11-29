# Co je skutečně ověřené

Tento soubor odděluje matematickou argumentaci, vlastní automatické kontroly a nezávislou kontrolu druhým agentem. Nejde o tvrzení, že prototyp nemá žádnou chybu.

## Numerický základ

`npm test` spouští testy z `test/` standardním Node test runnerem. Pokrývají:

- Ručně spočitatelné pravidlo identity, posun, mazání a XOR, včetně n=1 a n=2, kde splývají sousedé.
- Porovnání bitového simulátoru s nezávislou skalární implementací pro všech 256 pravidel a všechny stavy délek 1…8.
- Monotonicitu informační entropie uzavřeného deterministického souboru a zachování hmotnosti předobrazů.
- Shodu úplného výčtu s nezávislou BigInt lineární algebrou pro pravidla 90 a 150; vzorce kontrolované i za hranicí enumerace do n=128, t=1000.
- Přímou konstantnost parit na předobrazech, komplementární minulosti, vnějšího svědka, váhy zdroje Bernoulli(p) a MAP odhad.
- Konečné grafy, neuniformní cyklické fáze a srovnání s přímým vývojem až za přechodové větve.
- Analytickou rekurzi nejmenší čitelné XOR otázky pravidla 90 pro délky mocnin dvojky: porovnání s úplným světem do n=16 a samostatně generovanými maticovými kódy do n=128.

`test/independent.test.cjs` uchovává deterministický postup z nezávislého review: xorshift32 se seedem 123456789 vytvoří 240 libovolných úplných map délek 1…8. Přímé, záměrně jednoduché orákulum kontroluje 15 300 masek, úplný obal báze, spektra vah a 1 680 bayesovských případů. Další orákulum trasuje pro každý počátek celou cestu do prvního opakování a ověřuje grafový rozklad i konečnou entropii.

## Shoda uložených výstupů

`npm run verify` po testech spouští `scripts/verify.cjs`. Ten porovnává 9 900 bodů JSON a CSV s novým výpočtem, všechny aditivní případy s algebraickou hodností, 265 vztahových případů, 101 priorových bodů a 272 grafů. Kontroluje také entropické nerovnosti, manifest a zdrojové kódy vložené do HTML.

Výstup: [evidence/verification.json](evidence/verification.json). Manifest [data/manifest.json](data/manifest.json) identifikuje konkrétní sestavení SHA-256 hashi. Číselné logaritmy a pravděpodobnosti jsou double precision; integer počty stavů jsou přesné.

## Prohlížeč

`python scripts/browser-check.py` pracuje s opravdovým izolovaným Chrome přes Playwright, nikoli s emulovaným DOM. Prošel přímý file:// provoz bez HTTP požadavků, hlavní matematické scénáře, vymazání i rozlišení minulostí, čtveřice/osmice, globální parita, klávesnice, vstupní validace, šířky 320/390/680/768/1000/1440 px a reprodukce závodu pomocí zpožděného workeru.

Výstupy: [evidence/browser-checks.json](evidence/browser-checks.json), [snímek laboratoře](evidence/laboratory.png), [mobilní laboratoř](evidence/mobile-laboratory.png), [paměť vyššího řádu](evidence/higher-order-memory.png). Snímky jsem skutečně vizuálně prohlédl. Staré pokusy jsou oddělené v `evidence/attempts/`: první neúspěšný browser-use zachytil prázdnou stránku a první nativní mobilní snímek byl oříznutý. Nejsou důkazem aktuálního zobrazení. Přímý file:// provoz a správné mobilní rozvržení následně ověřil Playwright.

Volitelný axe-core 4.14.1 nehlásil žádné porušení spuštěných pravidel s tagy WCAG 2 A/AA, 2.1 AA a 2.2 AA. Některé kontroly kontrastu zůstaly automaticky nerozhodnuté; jejich cíle a důvody jsou v [evidence/accessibility.json](evidence/accessibility.json). To nenahrazuje uživatelské testování ani ověření čtečkou obrazovky.

Nerozhodnuté textové popisky SVG používají barvu `#576b69` na panelu `#fdfbf6`. Jejich nominální kontrast a všechny dynamické popisky katalogu samostatně přepočítává `node scripts/check-contrast.cjs` podle [vzorce a kritéria W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Výsledek je v [evidence/contrast.json](evidence/contrast.json). Tato kontrola posuzuje uvedené barvy, ne každý pixel ani všechny možné uživatelské styly.

## Čisté rozbalení archivu

Finální 47testová verze byla rozbalena do nového dočasného adresáře bez volitelných nástrojů. `npm run reproduce` tam znovu úspěšně provedlo všechna měření, sestavení a testy. Všech 13 manifestových artefaktů mělo následně totožný SHA-256 s původním pracovním adresářem. Záznam: [evidence/roundtrip.json](evidence/roundtrip.json). Dočasný adresář byl po kontrole odstraněn.

## Nezávislé review

Druhý agent dostal pouze technické výstupy, ne `ABOUT_ME.md` ani průběžné rozhodování. Pracoval bez zápisu souborů. V první kontrole nezávisle porovnal 131 840 přechodů včetně hraničních n=20, všech 8 448 bodů základního katalogu a 2 109 MI výpočtů; nenašel neshodu. Upozornil na tehdy ještě nedopsaný `verify.cjs`, který byl následně vytvořen.

Ve druhé kontrole potvrdil vztahové prostory, minimální řády a priorové výpočty na výše popsaných libovolných mapách. Tyto testy jsou nyní přiloženy a znovu spuštěny. Review není náhradou testů a nedává záruku bezchybnosti.

Třetí kontrola ověřila grafy: všechny funkční grafy na 2 a 4 stavech (260 grafů), 350 dalších libovolných map a přímý vývoj všech 16 větších případů do konce přechodových větví. Neshoda nenastala. Vlastní uložené testy zachovávají vyčerpávající malé grafy a generované mapy; `node scripts/verify.cjs --deep` přidává přímé ověření všech 272 uložených grafů.

Poslední krátké review potvrdilo také důkaz v CODES.md, tři nové testy a nezávislou enumeraci všech exponentů cyklických ideálů na délkách 1,2,4,8,16 (31 kódů). Celá finální numerická sada má 47 úspěšných testů.

## Co ověřené není

- Výsledky se nevztahují na všechny délky prstenců ani nekonečnou mřížku.
- Nebyla provedena empirická studie lidského vnímání „složitosti“ obrázků.
- Nejde o novou klasifikaci buněčných automatů ani publikovaný matematický objev.
- Browser QA používalo Chrome; Firefox, Safari a čtečky obrazovky nebyly v této hodině samostatně testovány.
- UI má úmyslně horizont 32 kroků. Konečné hodnoty mimo něj jsou samostatná grafová příloha.
- Pro neuniformní prior jsou pravděpodobnosti modelový předpoklad, nikoli naměřená vlastnost nějakého skutečného zdroje.


## Navazující ověření HTML průvodce — 29. listopadu 2026

Původní hodinové protokoly výše zůstávají historickým záznamem. Po přestavbě vstupní stránky je průvodce v [index.html](index.html), přístroj v [lab.html](lab.html) a devět dalších veřejných dokumentů má HTML verze.

- Numerická sada zůstala zachována. Devět testů Markdown rendereru a tři integrační testy zvyšují celek na 59 testů. Integrační kontroly ověřují přítomnost všech kapitol, šest ukázek, místní odkazy a kotvy, jedinečné identifikátory i skutečnou syntaxi vložených skriptů. Masky nejkratších otázek se porovnávají s úplným výpočtem.
- [Reader browser protokol](evidence/reader-checks.json) zaznamenává výsledky skutečného Chrome: pravidla 90/150, binární dekodér, 16/17 buněk, svědka, čtveřice/osmice, prior, klávesnici, přehrávání/pozastavení a automatické zastavení mimo obrázek. Také kompletní text bez JavaScriptu, devět příloh a šířky 320/390/680/768/1000/1440 px.
- [Audit čtenářských stránek](evidence/reader-accessibility.json) obsahuje axe-core 4.14.1 pro všech deset čtenářských HTML stránek. Automaticky nerozhodnuté SVG kontrasty nepředstavují kompletní ověření přístupnosti; čtečka obrazovky a uživatelské testování zůstávají mimo rozsah.
- [Kontrola serveru](evidence/server-checks.json) ověřuje 31 cest, HEAD bez těla a odmítnutí POST. Osobní profil, Git a interní zdroje nejsou přes server dostupné.
- [Přesunutá laboratoř](evidence/browser-checks.json) znovu prošla původní funkční sadou včetně file://, responzivity a zpožděného workeru. Vědecká data se při přestavbě neměnila.

Vizuálně prohlédnuté výstupy: [desktop](evidence/reader-desktop.png), [mobil](evidence/reader-mobile.png), [pět lampiček na mobilu](evidence/reader-mobile-ring.png), [dekodér pravidel](evidence/reader-rule-decoder.png) a [porovnání kruhů](evidence/reader-comparison.png). Testy lze opakovat příkazy python scripts/reader-check.py a node scripts/server-check.cjs; browser QA používá volitelně nainstalovaný Chrome a Playwright.

Nezávislé review zvlášť potvrdilo splnění zadání rendereru a potom kvalitu celého webu. Nalezená neúčinná kontrola syntaxe skriptů byla opravena a znovu zkontrolována. Vlastní vizuální a přístupnostní kontroly navíc vedly k opravě dynamického popisku čísla bitu a klikací plochy zdrojového odkazu. Tyto kontroly neznamenají záruku bezchybnosti ani ověření ve Firefoxu a Safari.

Následné doplnění úvodních souvislostí a obrázku kruhu přidalo kontrolu nativního rozbalování klávesnicí, dostupnosti bez JavaScriptu a shody stavu 00100 v obou zápisech. Snímky: [otevřený úvodní box](evidence/reader-background.png), [kruh převedený do řádku](evidence/reader-ring-notation.png) a [stejný obrázek na mobilu](evidence/reader-mobile-notation.png). Nové kontroly jsou součástí reader-check.py; uložený audit axe výše pochází z předchozí přestavby webu.
