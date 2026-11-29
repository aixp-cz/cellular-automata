# Čtvrtá kontrola: 32 kroků není věčnost

Interaktivní katalog záměrně ukazuje prvních 32 kroků. Po jeho dokončení jsem ověřil, co by pokazila extrapolace těchto obrázků do nekonečna.

Na prstenci délky 10 ještě ve 32. kroku zapomínají čtyři pravidla: **30, 86, 135 a 149**. Všechna mají nejdelší přechodovou větev 46 kroků. Například pro pravidlo 30 zbývá při t=32 přibližně 6,054530 bitu, ale od t=46 už jen 5,142264 bitu. Ostatních 252 pravidel má ve 32. kroku konečné množství zachované informace, i když se jejich stavy a pravděpodobnosti dál mohou cyklicky měnit.

U větších světů je rozdíl výraznější:

| Pravidlo | n | Kdy jsou všechny trajektorie na cyklech | H ve 32. kroku [bit] | Konečná H [bit] |
|---:|---:|---:|---:|---:|
| 30 | 16 | 287 | 14,479554 | 12,924799 |
| 30 | 17 | 362 | 15,668781 | 13,455288 |
| 54 | 17 | 39 | 8,562764 | 8,495363 |
| 110 | 16 | 95 | 9,730792 | 6,311934 |
| 110 | 17 | 70 | 9,871825 | 8,396608 |

Nejde o odhad z dlouhé náhodné trajektorie. Rozložil jsem celý orientovaný přechodový graf. Každý uzel má právě jednu odchozí hranu, takže každá komponenta obsahuje cyklus s přitékajícími větvemi.

## Výpočet bez čekání na společnou periodu

Nejprve odstraním uzly s nulovým vstupním stupněm, čímž zůstanou cykly. Každému cyklickému uzlu přiřadím komponentu a fázi. Odstraněné uzly zpracovávám v opačném pořadí: vzdálenost od cyklu se zvýší o jednu a fáze se sníží o jednu modulo délka cyklu.

Pokud se počátek x poprvé dostane do cyklického uzlu s indexem j za d kroků, po dostatečně dlouhém čase t je na fázi (j+t−d) mod L. Pro každý počátek proto stačí uchovat „fázi extrapolovanou do času nula“, j−d mod L. Všechny hmotnosti pak na každém cyklu jen rotují. Rotace mění popisky, nikoli entropii.

Důležitý detail: **cyklické uzly nepovažuji automaticky za stejně pravděpodobné**. Počet počátků přitékajících do jednotlivých fází může být jiný. Logaritmus počtu cyklických stavů by obecně dával chybné číslo. Malý test mapy [1,0,0,0] má dva cyklické stavy, ale hmotnosti 3/4 a 1/4; konečná H je asi 0,811 bitu, nikoli jeden bit.

Algoritmus potřebuje čas a paměť lineární v počtu konfigurací. Kontrolní testy ho porovnávají s přímým vývojem přes celou nejdelší větev u všech 256 pravidel na délce 8. Měřicí skript provádí stejnou kontrolu také u všech 256 pravidel na délce 10. Nezávislé review navíc explicitně vyvinulo všech 16 větších případů do konce jejich přechodových větví. Stejnou úplnou kontrolu lze zopakovat příkazem `node scripts/verify.cjs --deep`; zahrnuje i pravidlo 30 na 17 buňkách až do kroku 362. Automatické testy rovněž pokrývají všechny funkční grafy na dvou a čtyřech stavech a deterministicky generované větší mapy.

Data a reprodukce: `data/horizon.json`, `src/graph.cjs`, `node scripts/measure-horizon.cjs`. Konečná entropie neznamená konvergenci rozdělení do stacionárního stavu; rozdělení může stále obíhat po cyklech.
