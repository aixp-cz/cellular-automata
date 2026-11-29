# JOURNAL — Atlas ztracených minulostí

## 2026-11-28 18:48 UTC / 19:48 CET — Začátek

- Časový rámec: 60 minut, do 19:48:51 UTC / 20:48:51 CET.
- Přečten ABOUT_ME.md jako kontext; žádný existující projekt kromě tohoto souboru a .git. Osobní profil nebudu kopírovat do výstupů.
- První překážka: sandbox odmítá spouštění procesů (Windows error 5, také child_process EPERM). Čtení a zápis přes Node REPL fungují; terminál s automaticky schválenou eskalací rovněž funguje.

## 18:50 UTC — Volba otázky a návrhu

Vybral jsem otázku: kolik minulosti si uchová deterministický svět, který na pohled působí složitě? Láká mě napětí mezi obrázkem, Shannonovou entropií souboru stavů a skutečnou vratností. Nechci sestavit jen efektní generátor vzorů: každý obrázek má mít měřitelný protějšek.

Zvážené směry: (1) reverzibilní plyn a šipka času — krásné, ale mnoho fyzikálních interpretací na málo ověření; (2) aktivní učení konečných automatů — zajímavé, ale náročnější vysvětlit; (3) přesná informační anatomie elementárních buněčných automatů — malý úplně prohledatelný svět s možností analytického ověření. Volím třetí.

Pracovní hypotéza: optická složitost není spolehlivým ukazatelem zachování informace; navíc délka konečného prstence může zcela změnit dlouhodobou paměť téhož lokálního pravidla.

Návrh: čistý JavaScript bez závislostí; přesná enumerace všech počátečních stavů malého periodického prstence; distribuce po t krocích; H(X_t), počet dosažitelných stavů, počet předchůdců; několik nezávislých analytických kontrol pro aditivní pravidla 90 a 150; místní interaktivní přístroj a uložená strojově čitelná data. Výslovně odliším uniformní počáteční soubor, jednotlivou trajektorii a termodynamickou entropii.

Plán (vlastní rozhodnutí, bez schvalovacích kol dle zadání):
- [x] Referenční testy z ručních případů, pak implementace simulace a přesných distribučních měření.
- [x] Úplný průchod 256 pravidel, výběr kontrastních případů a nezávislá kontrola pomocí GF(2).
- [x] Lokální prohlížeč výsledků s ovládáním a textovým ekvivalentem grafů.
- [x] Adversariální kontrola, reprodukovatelnost, zápis závěrů a REPORT.md.

Použité pracovní postupy: brainstorming, hard-task-metacognition, writing-plans, test-driven-development. Uživatelská autonomie nahrazuje otázky na směr a schvalovací kroky; nedeleguji dalším agentům.

## 18:55–18:57 UTC — První výsledky

- Jádro prošlo nejprve 12 ručními testy. Nové testy vztahové paměti nejprve selhaly kvůli chybějící implementaci, po doplnění prošly.
- Druhá skalární implementace potvrdila všech 256 pravidel na každé konfiguraci pro n=1…8 (130 560 přechodů). Tím kontroluji bitové pořadí i překryv sousedů u n=1 a n=2.
- Nezávislé GF(2) matice používají obrazy bázových vektorů a BigInt, ne produkční simulátor. Shoda hodností s enumerací pro n=1…10, t=0…12; shoda s odvozeným vzorcem také do n=128 a t=1000. Všech 21 aktuálních testů prošlo.
- Měření: 256 pravidel pro n=10, dalších 44 případů, 33 časových bodů: 9 900 bodů. U aditivních pravidel 990 nezávislých algebraických kontrol. Výpočet trval přibližně 2,6 s.
- Překvapení: na n=10 má 8 pravidel bijektivní mapu, včetně 150 a jeho afinní varianty 105. Pravidlo 30 má po 32 krocích H≈6,055 z původních 10 bitů. Pravidlo 90 na n=10 drží 8 bitů, ale XOR sousedních původních buněk se neuchová; u lichého n se uchová. Geometrie paměti tedy také závisí na délce.
- Nový motiv: pro liché n má pravidlo 90 dvě komplementární minulosti. Každý samostatný původní bit má nulovou vzájemnou informaci s celým současným stavem, ale XOR dvojice má jeden bit. Jediný známý původní bit odemkne vše. Přímý test potvrdil.
- Změna důrazu: místo obecného hodnocení vizuální složitosti budu stavět přístroj kolem rozdílu mezi pamětí buněk a pamětí vztahů. Je to přesněji měřitelné a zajímavější.
- Primární literatura potvrzuje známé výsledky pro pravidla 90 a 150. Vlastní odvození a definice jsou v MATH.md; nepovažuji je za nový matematický objev.
- Běh serveru byl krátce přerušen. Ověřeno, že rozpracovaný patch přežil; neopakoval jsem zápisy naslepo.

## 19:04–19:15 UTC — Přístroj, chyby a další experiment

- Offline index.html skutečně funguje přes file://. První browser-use pokus nechal prázdnou stránku; dočasně jsem použil loopback server a potom ověřil file:// nezávisle přes Playwright. Aplikace při běhu nepotřebuje síť.
- V UI ověřeno: 17 buněk → dvě komplementární minulosti; prozrazený první bit → jediná minulost; 16 buněk po osmi krocích → 65 536 minulostí. Pravidlo 150 na 16 buňkách → jedna minulost.
- Dvě nalezené implementační chyby: čísla přetékala na šířce 320 px; při změně pravidla zůstával během výpočtu starý vědecký údaj. Opraveno po reprodukci. Test se záměrně zpožděným workerem teď potvrzuje, že se staré měření nezobrazí jako nové.
- 16 browser kontrol prošlo, včetně klávesnice a šířek 320, 390, 680, 768, 1000 a 1440. Žádné chyby stránky ani HTTP požadavky při offline běhu. Mobilní snímky byly skutečně vizuálně prohlédnuty.
- Původně jsem nechtěl delegovat. Po dokončení prvního přístroje jsem podle requesting-code-review zvolil nezávislou kontrolu jedním agentem: četl pouze pracovní výstupy, ne osobní profil. Vlastní práce pokračovala současně. Jeho nezávislé ověření: 131 840 přechodů, 8 448 atlasových bodů a 2 109 MI výpočtů bez neshody. Žádné věcné nálezy; upozornění na dosud chybějící závěrečný verify skript je plánovaná nedokončená položka.
- Druhá otázka: jaké lineární otázky o počátku lze vždy přesně zodpovědět? Odvodil jsem metodu: sebrat rozdíly počátků ve stejném předobrazu, vzít jejich lineární obal V; čitelné XOR masky jsou V^⊥. Platí i pro nelineární pravidla. Přímá kontrola všech masek u všech 256 pravidel pro n=6 a t=1,3 souhlasí.
- Výsledek pro pravidlo 90, n=16: po pěti krocích H=6, ale žádný čitelný XOR dvojice; nejmenší čitelný XOR zahrnuje 4 buňky. Po sedmi krocích H=2, minimum 8 buněk. Paměť tedy může přejít do vztahů vyššího řádu, které párový diagram úplně přehlédne.
- Úplná druhá mapa pro n=10,t=32: 230 pravidel nemá žádnou dokonale čitelnou nekonstantní paritu; 172 z nich přesto drží přes 5 bitů Shannonovy informace. Pravidlo 184 má právě jednu nezávislou čitelnou paritu — XOR všech deseti buněk. Toto je úzké kritérium přesného čtení XOR, nikoli tvrzení o nulové paměti.
- Přístroj rozšířen o anatomii vztahů, bázi otázek a rozdělení jejich řádů. Všech 29 numerických testů a původních 16 browser kontrol po rozšíření prošlo. Nové UI scénáře anatomie ještě doplním.

## 19:17–19:29 UTC — Napadení předpokladů a dokončování důkazů

- Třetí experiment změnil pouze prior: nezávislé počáteční buňky Bernoulli(p). Pro r90,n17,t8 zůstávají při 0<p<1 dvě možné minulosti. Při p=0,1 však optimální odhad celého počátku uspěje s pravděpodobností 0,99998853556; při p=0,5 jen s 0,5. Zbývající nejistota klesne z 1 bitu na asi 0,000060496 bitu. To je priorová znalost, nikoli obnovená vratnost.
- Všech 101 bodů p=0…1 po 0,01 souhlasí s nezávislou formulí přes komplementární páry a binomické koeficienty. Samostatná příloha PRIOR.md a vědecký graf PNG/SVG, vykreslený matplotlib a vizuálně zkontrolovaný.
- Matplotlib nebyl v prostředí dostupný; nainstaloval jsem ho jen do místního .plot-tools. Je to volitelný nástroj na graf, ne závislost aplikace. Resolver upozornil na jinou verzi Pillow požadovanou globálním browser-use; cílová instalace je oddělená a následné browser testy běží s původním prostředím. Do finálního balíčku tyto nástroje nepřijdou.
- Čtvrtá kontrola napadla časový horizont. Přesný rozklad funkčního grafu určil cykly, maximální hloubku větví a hmotnosti cyklických fází. Nepovažuji cyklické stavy za uniformní. Na n10 po 32 krocích ještě zapomínají právě pravidla 30,86,135,149; konečná H nastane od kroku 46. U r110,n16 klesne H z 9,731 v kroku32 na konečných 6,312; maximum přechodové větve je95. Podrobnosti HORIZON.md a data/horizon.json.
- Do přístroje doplněno, že zobrazuje jen časový výřez. Konečná entropie neznamená stacionární rozdělení: hmotnosti mohou dál cyklicky obíhat.
- Nová nezávislá kontrola agenta potvrdila vztahovou algebru na 240 libovolných mapách, 15 300 maskách a bayesovské metriky na 1 680 případech. Jeho deterministický postup jsem zachoval jako skutečně spustitelný test/independent.test.cjs; doplněna také nezávislá kontrola grafů přímým trasováním. Všechny tři testy prošly.
- Přidán scripts/verify.cjs: porovnání artefaktových hashů, všech uložených měření, CSV, algebraických kontrol, priorů, grafů a vložených zdrojů. První kompletní běh (před přidáním grafů) prošel 36 testy a datovými kontrolami.
- Automatický axe-core 4.14.1 nehlásí porušení testovaných WCAG pravidel. První běh nechal nerozhodnutý aria atribut na skupině presetů; doplněna odpovídající skupinová role. Zůstává 47 automaticky nerozhodnutých případů kontrastu, zejména grafických prvků. Barvy a snímky kontroluji i ručně; nepovažuji to za certifikaci přístupnosti ani test čtečkou.
- Poslední browser běh: 20 kontrol bez selhání, včetně nových čtveřic/osmic, globální parity, offline provozu a axe auditu. README.md nyní popisuje běh, reprodukci, soubory i přesné hranice interpretace.

## 19:30–19:43 UTC — Reprodukce, úklid a poslední souvislost

- Kompletní npm run reproduce prošlo od měření přes sestavení k ověření. Rozšířená kontrola přímo vyvinula všech 272 grafových souborů do konce přechodových větví: 92 674 048 stavových kroků, všechny entropie a podpory souhlasí.
- Připraven REPORT.md, EVIDENCE.md a archivovací skript s explicitním seznamem položek. První ZIP měl 57 položek, bez ABOUT_ME.md, .git a dočasných nástrojů. Archiv byl rozbalen do nového .roundtrip a celý reprodukční postup prošel i tam. Všech tehdejších 12 manifestových artefaktů mělo po přepočtu identický SHA-256. Dočasné rozbalení odstraněno po ověření absolutní cílové cesty.
- Testovací loopback server a izolovaný browser-use ukončeny. Před úklidem ověřeny čtyři absolutní cesty, jejich umístění uvnitř pracovního adresáře a absence reparse points. Odstraněny jen zde vytvořené browser profily a .plot-tools/.qa-tools, celkem přibližně 139 MB. Hotové grafy a protokoly zůstaly. Staré snímací pokusy odděleny do evidence/attempts.
- Další úkol pro zbytek času: vysvětlit naměřené skoky nejkratší otázky. Spojení s teorií kódů se podařilo: pro pravidlo 90 a délku N mocniny dvojky jsou čitelné masky ideál <(1+z)^(2t)>. Jeho minimum má rekurzi: pro 0<i<=N/2 je 2; nad polovinou jsou obě poloviny kódového slova stejné a minimum se zdvojnásobí při rekurzi na N/2. Výsledkem je 2^ceil(log2(N/(N-2t))) před úplným zánikem.
- Důkaz, zdrojová souvislost a přesná omezení jsou v CODES.md. Tři nové testy prošly: úplná enumerace do N=16 a nezávisle sestavené maticové kódy do N=128 s dimenzí 2…12. Nyní 47 numerických testů, všechny zelené. Nezávislý reviewer potvrdil důkaz a další enumerací i všechny exponenty malých ideálů. Jde o speciální případ známé teorie repeated-root cyclic codes, ne nárok na nový objev.
- Závěrečná datová kontrola má 13 manifestových artefaktů, 9 900 základních bodů, 1 056 hodností, 265 vztahových případů, 101 priorových bodů a 272 grafů; všechny souhlasí. Browser sada zůstává 20 úspěšných kontrol; poslední matematická příloha rozhraní nemění.

## 19:43–19:48 UTC — Závěrečné předání

- Finální verze byla znovu sestavena z čistého rozbalení ZIP: všech 47 testů a datové ověření prošly. Všech 13 kontrolovaných artefaktů má totožný SHA-256 s pracovním adresářem; evidence/roundtrip.json zachovává konkrétní hashe. Druhé dočasné rozbalení odstraněno po ověření absolutní cesty.
- U 47 nerozhodnutých kontrastních případů axe jde o dekorativní symbol a SVG popisky. Použitý textový odstín na panelu má nominální kontrast 5,470:1; nejnižší dynamický kontrast popisků katalogu je 4,614:1. Vypočteno podle W3C, uloženo evidence/contrast.json. Tato dílčí kontrola nenahrazuje testování skutečnými uživateli.
- Finální dokumentace má všechny místní odkazy dostupné. Zdrojová a stylová shoda samostatného HTML je ověřena. REPORT.md popisuje volbu tématu, výsledky, opravené chyby, opuštěnou metodu vizuální složitosti i další hodinu práce.
- Archivovací skript ověřuje přítomnost HTML a jeho hash i absenci osobního profilu, Git a dočasných nástrojů. Výstupy zůstávají uvnitř pracovního adresáře. Server ani testovací prohlížeč neběží. Žádné účty, cizí projekty ani publikování nebyly součástí práce.
- Výzkumný směr se změnil čtyřikrát podle výsledků: vzhled → množství informace → čitelné vztahy → vliv prioru a času → vysvětlení přes teorii kódů. Nejlepší přínos je sada přesně rozlišitelných a reprodukovatelných otázek o tom, co znamená pamatovat si minulost.

## Navazující vysvětlení pro středoškolského čtenáře — 2026-11-28 20:05:40 UTC

Na výslovný dodatečný požadavek vznikl PRUVODCE.md (5834 slov). Jde o samostatný výklad od pěti lampiček, přes obálky a kolotoč, po vztahovou paměť, prior a konečný časový horizont. Nevyžaduje předchozí znalost teorie informace. Příklady pěti buněk, sudé parity čtveřice, posledních dvou otázek a poměru pravděpodobností 729:1 ověřeny přímo proti programu a datům. Zkontrolovány všechny místní odkazy. Doplněn odkaz v README a výklad zařazen do úplného archivu. Toto rozšíření je mimo původní hodinové okno.


### Doplnění vsuvky o pravidlech 90 a 150

Na další požadavek doplněna do první kapitoly PRUVODCE.md podrobná vsuvka: pořadí tripletů, osmibitové zápisy, číslování bitů zprava od nuly, binární váhy, odvození XOR předpisů a příklad jejich rozdílu na pěti buňkách. Vysvětleno také překrývání sousedství a současná aktualizace. Všech osm řádků tabulky i oba příklady ověřeny proti simulátoru.



## Navazující čtenářský web — 29. listopadu 2026

Na požadavek uživatele se vstupní index.html změnil z laboratoře na plný ilustrovaný PRUVODCE.md. Původní laboratoř je nyní lab.html. Všechny původní veřejné přílohy mají HTML protějšky; Markdown zůstává zdrojem a je dostupný ke stažení. Osobní ABOUT_ME.md zůstává mimo veřejný web i archiv.

Rozhodl jsem se zachovat celý výklad, místo jeho krácení. Čtenářský vzhled navazuje na laboratoř, ale používá větší písmo, obsah kapitol a oddělenou navigaci k důkazům a záznamům. Markdown renderer je místní, bez závislostí a escapuje HTML i nebezpečné URL. Jeho implementaci, devět testů a následnou samostatnou kontrolu zajišťoval oddělený úkol podle postupu subagent-driven-development.

Vzniklo šest ovládaných ukázek: synchronní kruh pěti lampiček s pravidly 90/150; osmibitový dekodér tripletů; srovnání paměti 16/17 buněk; skutečné hledání minulostí se svědkem; nejmenší čitelná XOR otázka; citlivost odhadu na prior. Statické SVG zůstávají dostupné bez JavaScriptu. Animace nezačínají samy, lze je pozastavit a při opuštění obrázku se zastaví. CSS pohyb je podmíněn preferencí omezeného pohybu.

První integrační testy správně odmítly původní index bez nových stránek. Při ověřování jsem pak opravil chybně očekávaný počet kapitol v browser testu (průvodce má 17 nadpisů druhé úrovně), neaktualizovaný popisek čísla bitu a malou klikací plochu zdrojového odkazu. Nezávislá kontrola navíc našla původně neúčinnou kontrolu syntaxe vložených skriptů v novém testu; ta nyní opravdu parsuje původní HTML včetně skriptů.

Původních 47 numerických testů se nemění; spolu s rendererem a třemi integračními testy běží 59 testů. Datové ověření nadále přepočítává 9 900 bodů, 265 vztahových případů, 101 priorů a 272 grafů. Manifest obsahuje 29 artefaktů včetně nových stránek. Skutečný Chrome kontroluje file://, všechny ukázky, přehrávání a pozastavení, klávesnici, šířky 320–1440 px, všech devět HTML příloh i režim bez JavaScriptu. Snímky desktopu, mobilu a ukázek jsem vizuálně prohlédl. Přesunutá laboratoř prošla původní browser sadou včetně zpožděného workeru.

Server nyní obsluhuje všechny veřejné stránky a vědecké přílohy, ale stále jen na loopbacku a podle omezeného seznamu cest. Samostatná kontrola ověřuje dostupnost 25 veřejných cest, odmítnutí šesti soukromých či neplatných cest a chování HEAD/POST. Archivovací skript ověřuje hash každé HTML stránky a sám obnovuje SHA-256 archivu. Podrobné protokoly jsou v EVIDENCE.md. Nic nebylo publikováno.

Čisté rozbalení navíc odhalilo starý odkaz reportu na samotný ZIP: archiv samozřejmě nemůže obsahovat vlastní kopii. Odkaz byl změněn na textový název, aby všechny HTML odkazy fungovaly i v rozbaleném balíku.


## Doplnění souvislostí a zápisu kruhu — 29. listopadu 2026

Na požadavek uživatele přidán před hlavní výklad nativní rozbalovací box se základní orientací: buněčné automaty, Life, jednorozměrnost, lineární XOR pravidla a periodické okraje. Zdroj zůstává v PRUVODCE.md; při sestavení se první vsuvka převede na details/summary bez JavaScriptu. Zvlášť je vysvětleno, že jednorozměrnost popisuje prostor, zatímco lineárnost pravidlo. Definice a periodické okraje porovnány s oficiální dokumentací Wolfram.

Nová statická vektorová ilustrace u prvního příkladu ukazuje tentýž počátek 00100 dvěma způsoby: skutečné lampičky v kruhu a rozvinutý řádek. Má legendu světlo → 1 / zhasnuto → 0, značku pomyslného střihu mezi pátou a první, stejné číslování obou obrázků a výslovnou spojnici přes okraje. Poznámka odděluje prostorovou spojnici od další buňky nebo časového kroku. Box i obrázek jsou dostupné bez JavaScriptu; browser kontrola pokrývá také klávesnici a mobilní šířky.
