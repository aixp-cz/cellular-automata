# REPORT — Atlas ztracených minulostí

Autonomní experiment 28. listopadu 2026. Vyhrazené časové okno: **18:48:51–19:48:51 UTC**, tedy **19:48:51–20:48:51 CET**.

## Co jsem si vybral a proč

Vybral jsem si otázku: **Co přesně si deterministický svět pamatuje o své minulosti?** Chtěl jsem prostředí, ve kterém se dá silné tvrzení opravdu ověřit. Malý binární prstenec nabízí úplný přehled všech možných počátků a zároveň dost nečekaného chování, aby nebyl jen účetním cvičením.

Původní záměr porovnával vzhled vzorů se zachováním informace. Po prvních výpočtech mě více zaujala jiná věc: šestnáct zachovaných bitů nemusí znamenat znalost jediného konkrétního původního bitu. Od obrázků jsem se proto posunul ke struktuře otázek, na které přítomnost ještě umí odpovědět. Pak jsem zkusil zpochybnit dvě vlastní volby: uniformní počátky a horizont 32 kroků.

Profil v ABOUT_ME.md ovlivnil volbu snadno spustitelného JavaScriptu a formy funkční demonstrace. Výzkumnou otázku i jednotlivé změny směru jsem zvolil samostatně. O alternativách a důvodech průběžně píšu v [JOURNAL.md](JOURNAL.md).

## Co vzniklo

Hlavní výstup je [lab.html](lab.html): samostatná offline laboratoř v jednom souboru, přibližně 1,6 MB. Otevře se přímo v prohlížeči, nevyžaduje instalaci ani připojení. Nabízí všech 256 elementárních pravidel, změnu velikosti světa a času, editaci počátku, vývoj jedné historie, úplné distribuční měření a hledání slučitelných minulostí. Uvnitř je i anatomie dokonale čitelných XOR otázek.

Celý výsledek včetně zdrojů, dat a protokolů je také v archivu atlas-ztracenych-minulosti.zip. Archiv neobsahuje osobní profil ani dočasné nástroje.

Vedle přístroje jsou zdroje bez běhových závislostí, testy, JSON a CSV data, matematické odvození, snímky a reprodukční skripty. [README.md](README.md) obsahuje přesný postup. Příkaz `npm run reproduce` znovu provede měření, sestaví HTML a zkontroluje shodu výstupů.

Samostatné přílohy:

- [MATH.md](MATH.md): definice, algebraické kontroly a geometrie čitelných vztahů.
- [PRIOR.md](PRIOR.md): citlivost na předpoklady o počátku, včetně [vědeckého grafu](evidence/prior-sensitivity.png).
- [HORIZON.md](HORIZON.md): přesný rozklad konečných přechodových grafů a kontrola pozdního zapomínání.
- [CODES.md](CODES.md): analytické vysvětlení skoků 2→4→8 pomocí teorie lineárních kódů, doplněné v závěru hodiny.
- [EVIDENCE.md](EVIDENCE.md): co bylo skutečně ověřeno a jaké jsou hranice ověření.

## Co mě překvapilo

### Jediná buňka mění schopnost zapomínat

Pravidlo 90 na 16 buňkách ztratí po osmi krocích všech 16 počátečních bitů. Na 17 buňkách po prvním kroku uchovává 16 ze 17 bitů a dál toto množství neklesá. V druhém případě má každý dosažitelný současný stav právě dva počátky: řetězec a jeho bitový doplněk.

Při uniformním počátku nelze z celé přítomnosti zjistit žádný jednotlivý původní bit lépe než hodem mincí. Přesto známe XOR libovolné dvojice. Jeden původní bit prozrazený zvenčí rozhodne mezi oběma minulostmi a odemkne všechny ostatní buňky. To je hlavní experiment přístroje.

Závislost aditivních automatů na délce je známá matematika; vlastní implementace a odvození souhlasí s [Nordahlovou prací o konečných automatech](https://content.wolfram.com/sites/13/2018/02/03-1-5.pdf). Pro pravidlo 150 kontroluji také známou podmínku periodické vratnosti z [del Reye (2013)](https://www.romjist.ro/content/pdf/08-amdelrey.pdf). Nenárokuji si nový matematický objev.

### Paměť může přestat být vidět po dvojicích

Na 16 buňkách po pěti krocích pravidla 90 zůstává šest bitů. Žádná otázka na jednotlivou původní buňku ani na XOR dvojice či trojice není dokonale čitelná. Nejmenší čitelný XOR zahrnuje čtyři buňky. Po sedmi krocích zůstávají dva bity a nejmenší otázka potřebuje osm buněk.

Pro obecné pravidlo jsem odvodil a implementoval přesnou metodu: vezmu lineární obal rozdílů počátků vedoucích do stejného výstupu; jeho ortogonální doplněk tvoří všechny dokonale čitelné paritní otázky. Funguje i pro nelineární pravidla.

Na deseti buňkách ve 32. kroku nemá 230 z 256 pravidel žádnou nekonstantní dokonale čitelnou paritu. Z nich 172 přesto uchovává více než pět bitů Shannonovy informace. Jsou to různé pohledy na paměť, které je nutné rozlišovat.

### Pravděpodobná minulost není totéž co jediná minulost

Změnil jsem počáteční soubor na nezávislé buňky s pravděpodobností jedničky p. Pro pravidlo 90 na 17 buňkách při 0<p<1 stále existují dvě možné minulosti. Při p=0,1 však optimální bayesovský odhad celého počátku uspěje v přibližně **99,998854 %** případů. Při p=0,5 jen v **50 %**.

Zbývající nejistota o celém počátku je v prvním případě asi 0,000060496 bitu, ve druhém jeden bit. Rozdíl přináší znalost zdroje. Nezměnila se strukturální vratnost pravidla. Všechny výsledky této přílohy souhlasí s nezávislým součtem komplementárních dvojic přes binomické koeficienty.

### Krátký snímek může skrýt další ztrátu

Katalog má horizont 32 kroků. Přesný rozklad grafů ukázal, že na délce 10 ještě zapomínají pravidla 30, 86, 135 a 149: konečného množství informace dosáhnou až ve 46. kroku. U pravidla 110 na 16 buňkách se H sníží z přibližně 9,731 bitu v kroku 32 na konečných 6,312 bitu. Nejdelší přechodová větev má 95 kroků.

Do rozhraní jsem proto doplnil výslovné označení časového výřezu. Konečnou entropii počítám ze skutečných hmotností cyklických fází. Samotný počet stavů na cyklech by nestačil.

## Jak jsem výsledky ověřoval

Poslední numerická sada má **47 úspěšných testů**. Patří do ní ruční případy, druhý skalární simulátor, nezávislá BigInt algebra, přímé posteriorové výpočty, všechny malé funkční grafy, deterministicky generované libovolné mapy a kódové vzdálenosti.

Reprodukční kontrola porovnala **9 900 základních měřicích bodů**, **1 056 algebraických kontrol**, **265 vztahových případů**, **101 priorových bodů** a **272 konečných grafů**. Rozšířená kontrola navíc provedla **92 674 048 stavových kroků** přímého vývoje celých souborů až do konce nejdelších přechodových větví. Všechny výsledky souhlasily. Záznam je v [evidence/verification.json](evidence/verification.json).

Celý postup prošel také z nově rozbaleného archivu bez volitelných nástrojů. Všech 13 manifestových artefaktů mělo po opětovném měření a sestavení shodný SHA-256; protokol je v [evidence/roundtrip.json](evidence/roundtrip.json).

V opravdovém Chrome prošlo **20 browser kontrol**, včetně přímého file:// provozu bez HTTP požadavků, změn parametrů, klávesnice, šířek 320–1440 px a záměrně zpožděného workeru. Automatický axe audit nehlásil porušení testovaných WCAG pravidel. U části grafických prvků nedokázal sám rozhodnout kontrast; cíle a důvody zůstaly v protokolu. Čtečku obrazovky, Firefox a Safari jsem v této hodině samostatně netestoval.

Jednomu dalšímu agentovi jsem svěřil pouze nezávislé technické review. Jeho kontroly našly shodu i na libovolných mapách a velkých grafech. Reprodukovatelnou část tohoto postupu jsem uložil do testů; podrobnosti jsou v EVIDENCE.md.

## Co nefungovalo a co jsem opustil

První pokusy o spuštění terminálu selhaly na Windows chybou přístupu; čtení souborů šlo přes Node REPL a další procesy přes automaticky povolený běh. První browser-use otevření souboru hlásilo navigaci, ale zůstalo na prázdné stránce. Dočasný loopback server umožnil pokračovat a přímý offline běh následně potvrdil Playwright.

V rozhraní jsem našel a opravil dvě skutečné chyby: přetékání čísel na úzké obrazovce a krátké zobrazování starého měření při výpočtu nového světa. Druhou chybu teď cíleně hlídá test se zpožděným workerem.

Původní otázku o „vizuální složitosti“ jsem neproměnil v empirickou studii vnímání. Neměl jsem pro ni v rámci hodiny přesvědčivě vymezenou metriku. Přesun k přesně čitelným otázkám byl vědomou změnou směru a dal lepší ověřitelné výsledky.

Limitem je také konečná velikost světů a výslovně zvolený počáteční soubor. Výsledky nelze automaticky přenést na nekonečnou mřížku, reálnou fyziku ani bezpečnost šifer. Počty stavů jsou celočíselně přesné; logaritmy a vážené pravděpodobnosti jsou numerické výpočty v double precision.

## Čemu bych věnoval další hodinu

Nejdříve bych rozšířil čitelné otázky z XOR na kvadratické booleovské funkce. Zajímá mě, jak jednoduchou nelineární otázku o počátku lze ještě bezchybně zodpovědět u pravidel, kde všechna lineární paměť zmizela. Tím by se otevřela další vrstva anatomie paměti.

Dále bych omezil pozorovatele na část současného prstence. Dosud vidí celý aktuální stav; omezené pozorování by oddělilo informaci, kterou svět skutečně ztratil, od informace, kterou pozorovatel pouze nevidí. V posledních minutách se už podařilo analyticky vysvětlit skoky 2→4→8 pro pravidlo 90 na mocninách dvojky: čitelné masky tvoří lineární kód a jeho minimální váha má jednoduchou rekurzi. Další práce by tento výsledek rozšířila na jiné délky a pravidla; důkaz speciálního případu i ověření do N=128 jsou v CODES.md.

Za podstatný výsledek této hodiny považuji postupné rozlišení čtyř významů paměti: množství zachované informace, tvaru dokonale čitelných vztahů, úspěšnosti odhadu podle prioru a konečného časového horizontu. Malý svět dovolil každé toto rozlišení skutečně spočítat.

### Modern Web Guidance

- **`accessibility`**: Použil jsem nativní ovládací prvky, popisky, klávesnicové ovládání a datové tabulky ke grafům podle pravidla „Provide semantic data tables as alternatives“. Tím zůstávají číselné výsledky přístupné i mimo canvas a SVG; audit i jeho nerozhodnuté případy jsou přiloženy.


## Navazující HTML průvodce — 29. listopadu 2026

Na další požadavek vznikla čtenářská hlavní stránka [index.html](index.html): celý PRUVODCE.md, čitelný obsah kapitol, statické ilustrace a šest ovládaných demonstrací. Původní úplná laboratoř byla přesunuta do [lab.html](lab.html). Matematika, kódy, prior, časový horizont i ostatní projektové záznamy mají vlastní HTML stránky přístupné z průvodce. Jejich původní Markdown zůstává zdrojem.

Ukázky používají stejný simulátor a ověřená data. Animace se spouštějí výslovně a dovolují krokování i pozastavení. Text a statické obrázky fungují také bez JavaScriptu. Nový vstup je určený ke čtení od začátku; laboratoř dál nabízí plnou volbu pravidla, počtu buněk i počátku. Celý web zůstává místní, bez serverové podmínky, účtů nebo síťových závislostí.

Rozšíření má 59 automatických testů včetně původní numerické sady; nové browser kontroly a jejich konkrétní omezení dokumentuje [EVIDENCE.md](EVIDENCE.md). Samostatné review ověřilo převod textu, matematiku ukázek, bezpečnost odkazů a soukromých cest. Tato přestavba není součást původního hodinového experimentu a nepřidává nový vědecký závěr.
