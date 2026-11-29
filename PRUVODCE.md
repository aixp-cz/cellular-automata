# Jak si jednoduchý svět pamatuje minulost

### Kam to patří: buněčné automaty, Life a náš kruh

**Buněčný automat je svět poskládaný z jednoduchých buněk.** Každá má svůj stav, třeba svítí/nesvítí, a podle stejného místního pravidla ho mění podle sebe a svého okolí. V modelech tohoto průvodce se všechny buňky aktualizují současně, jako při společném tiknutí hodin. Teorie buněčných automatů zkoumá, jaké chování z takových jednoduchých pravidel vzniká: pravidelné vzory, pohyb, složité struktury, ale také uchování a ztrátu informace.

**Možná znáte Conwayovu hru Life (Hra života).** Je to buněčný automat na čtvercové ploše. Každý čtvereček je živý nebo mrtvý a sleduje osm sousedních čtverečků. Živý přežije se dvěma nebo třemi živými sousedy; mrtvý ožije právě se třemi. Ostatní případy vedou k mrtvé buňce. Člověk vybere počátek a další generace už vznikají samy. Naše lampičky patří do stejné rodiny modelů, ale místo celé plochy tvoří jedinou řadu.

**Jednorozměrný neznamená lineární.** Jednorozměrný popisuje prostor: buňky jsou za sebou jako korálky na niti. Lineární popisuje pravidlo: u zdejších nul a jedniček znamená, že se dva překryté počátky dají sloučit pomocí XOR, vyvíjet zvlášť a jejich výsledky zase sloučit pomocí XOR. V místech, kde se sejdou dvě jedničky, se navzájem zruší. Taková jsou pravidla 90 a 150, která zde podrobně rozebereme. Life takovým lineárním XOR pravidlem není. V laboratoři najdete i jiná, nelineární pravidla.

**Kruhový automat je konečná řada se spojenými konci.** Poslední buňka sousedí s první; odborně jde o periodické okraje. Kruh tedy zůstává jednorozměrný: pohybujeme se po jediné uzavřené cestě, nikoli po ploše uvnitř kruhu. Zápis do řádku pouze přestřihne obrázek. Sousedství se tím nemění. I toto je součást volby modelu: nekonečná řada nebo řada s pevnými konci může mít jiné výsledky.

**Zde zkoumáme elementární pravidla:** dva stavy buňky a rozhodování podle trojice levý soused – buňka sama – pravý soused. Takových předpisů je 256. Nejde o výzkum všech buněčných automatů ani o rozbor hry Life; malý konečný kruh nám dovoluje projít všechny jeho možné počátky a přesně zjistit, co si pamatuje.

Další orientace: [buněčné automaty, Life a periodické okraje v dokumentaci Wolfram](https://reference.wolfram.com/language/ref/CellularAutomaton.html). Lineárnost pravidel 90/150 zde navíc ověřuje vlastní simulátor a nezávislá algebra; podrobnosti jsou v [matematické příloze](MATH.md).

## Dokonale ostrá fotografie nemusí prozradit všechno

Představte si, že dostanete fotografii místnosti plné lampiček. U každé je naprosto přesně vidět, zda svítí. Znáte i zařízení, které je ovládá. Máte jeho úplný návod a víte, kolikrát od začátku pracovalo.

Máte tedy současnost bez jediné chyby a znáte přesné zákony tohoto malého světa. Vaším úkolem je zjistit, které lampičky svítily na začátku.

Na první pohled se zdá, že by to mělo jít. Když známe pravidla, můžeme přece postup obrátit.

Právě tuto představu jsem zkoumal. Ukázalo se, že takový svět může ztratit informaci o každé jednotlivé původní lampičce, a přesto si uchovat téměř všechno o celém původním uspořádání. A někdy v něm informace pořád je, ale najdeme ji teprve v otázce, která zahrnuje čtyři nebo osm lampiček najednou.

Zkusme si postupně postavit svět, v němž to jde nejen vyprávět, ale také přesně ověřit.

## 1 Svět pěti lampiček

Na stole leží pět lampiček rozmístěných do kruhu. Každá má levého a pravého souseda. Zvolíme dvě značky:

- `0` znamená zhasnuto.
- `1` znamená rozsvíceno.

Počáteční uspořádání může vypadat takto:

```text
0 0 1 0 0
```

Na papíře kruh rozstřihneme a napíšeme do řádku. Musíme si však pamatovat, že poslední a první lampička spolu sousedí. Je to podobné jako s lidmi na kolotoči: člověk na posledním sedadle není na konci řady, protože vedle něj opět sedí člověk z prvního sedadla.

Teď potřebujeme pravidlo, podle kterého bude tento svět žít. Vyberu následující:

**Při každém tiknutí hodin se lampička rozsvítí právě tehdy, když její dva sousedé byli různí.**

| Levý soused | Pravý soused | Nový stav prostřední lampičky |
|---|---|---|
| zhasnuto | zhasnuto | zhasnuto |
| zhasnuto | rozsvíceno | rozsvíceno |
| rozsvíceno | zhasnuto | rozsvíceno |
| rozsvíceno | rozsvíceno | zhasnuto |

Na vlastním předchozím stavu lampičky u tohoto konkrétního pravidla nezáleží. Dívá se pouze k sousedům.

Všechny lampičky změní stav **současně**. Každá se rozhoduje podle fotografie před tiknutím. Žádná nesmí při rozhodování zahlédnout už aktualizovaného souseda.

Tohle je celý předpis. Neobsahuje náhodu, vůli ani dodatečné rozhodování. Když mu dvakrát předložíme stejný počátek, dostaneme stejný průběh.

Pro náš počátek vyjde:

```text
Začátek:     0 0 1 0 0
Po 1 kroku:  0 1 0 1 0
Po 2 krocích: 1 0 0 0 1
Po 3 krocích: 1 1 0 1 1
Po 4 krocích: 0 1 0 1 0
```

První krok lze ověřit prstem. Prostřední lampička má dva zhasnuté sousedy, proto zhasne. Její soused nalevo vidí jednu zhasnutou a jednu rozsvícenou, proto se rozsvítí. Totéž se stane napravo. U krajních lampiček musíme správně započítat spojení přes okraj řádku.

Takovému modelu se říká **buněčný automat**. „Buňky“ jsou naše lampičky a „automat“ znamená, že se řídí pevným předpisem. V tomto případě má každá buňka dva možné stavy a vidí nejbližší sousedy.

Popsanému předpisu se v obvyklém číslování říká **pravidlo 90**. Číslo je úsporný zápis celé tabulky předpisu; neudává počet lampiček ani počet kroků. V laboratoři lze zkoumat i mnoho jiných pravidel.

### Vsuvka Jak přečíst pravidla 90 a 150

Každá buňka se může rozhodovat podle tří hodnot: levého souseda, sebe a pravého souseda. Těmto třem hodnotám budeme říkat **triplet** a vždy je zapíšeme v tomto pořadí:

```text
levý soused   prostřední buňka   pravý soused
     L                S                P
```

Například triplet `110` znamená, že levý soused i prostřední buňka svítí, zatímco pravý soused je zhasnutý. Výsledek pravidla udává pouze **nový stav prostřední buňky**.

Trojice nul a jedniček mají osm možností. V obvyklém číslování je seřadíme od `111` po `000`. Potom ke každé napíšeme jeden výstupní bit. Vznikne osmibitový řetězec, který přečteme jako binární číslo. To je číslo pravidla.

**Pro pravidlo 90** vychází binární zápis `1011010`. Doplníme ho zleva nulou na všech osm bitů: **`01011010`**. Ta počáteční nula je výstup pro triplet `111`, takže ji v tabulce potřebujeme.

**Pro pravidlo 150** je osmibitový zápis **`10010110`**. Oba předpisy můžeme položit vedle sebe:

| Triplet L S P | Jeho hodnota jako binárního čísla | Výstup pravidla 90 | Výstup pravidla 150 |
|---|---:|---:|---:|
| `111` | 7 | 0 | 1 |
| `110` | 6 | 1 | 0 |
| `101` | 5 | 0 | 0 |
| `100` | 4 | 1 | 1 |
| `011` | 3 | 1 | 0 |
| `010` | 2 | 0 | 1 |
| `001` | 1 | 1 | 1 |
| `000` | 0 | 0 | 0 |

Sloupce s výstupy čteme shora dolů: u devadesátky dostaneme `01011010`, u sto padesátky `10010110`.

Stejnou tabulku lze číst i pomocí čísel bitů. Triplet `110` má hodnotu 6, a proto hledáme bit číslo 6 v čísle pravidla. Bity číslujeme **od nuly zprava**: pravý kraj je bit 0, levý kraj osmibitového zápisu bit 7. U pravidla 90 je bit 6 jednička, u pravidla 150 nula. Proto dávají pro `110` různé výsledky.

Chceme-li si ověřit samotná jména pravidel, sečteme váhy rozsvícených bitů:

```text
Váhy bitů zleva: 128  64  32  16   8   4   2   1

90  = 01011010 → 64 + 16 + 8 + 2 = 90
150 = 10010110 → 128 + 16 + 4 + 2 = 150
```

Teď můžeme z tabulky vyčíst jednoduchý slovní předpis. U **pravidla 90** vychází jednička právě tehdy, když se krajní hodnoty liší. Prostřední hodnota na výsledku nic nemění: například `100` i `110` dávají jedničku a `000` i `010` dávají nulu.

Operaci „jednička, když se dva vstupy liší“ říkáme **XOR**. Její značka je `⊕`. Pravidlo 90 tedy zapíšeme:

```text
nový stav prostřední buňky = L ⊕ P
```

U **pravidla 150** vychází jednička, když je v celém tripletu lichý počet jedniček: jedna nebo tři. Triplet `111` proto dává jedničku, zatímco `110` nulu. To odpovídá XOR všech tří hodnot:

```text
nový stav prostřední buňky = L ⊕ S ⊕ P
```

Při spojování více hodnot pomocí XOR se dvě jedničky navzájem zruší. Po jedné jedničce je výsledek 1, po dvou 0, po třech opět 1. Proto se XOR dá číst jako otázka na lichý počet jedniček.

Rozdíl obou pravidel uvidíme už na našem počátku s jedinou rozsvícenou lampičkou:

```text
Počátek:           0 0 1 0 0
Po kroku podle 90:  0 1 0 1 0
Po kroku podle 150: 0 1 1 1 0
```

Prostřední lampička má sousedy `0` a `0`. Pravidlo 90 ji proto zhasne. Pravidlo 150 do XOR započítá i její původní jedničku, a tak ji nechá svítit.

Tento postup používá každá lampička pro **svůj vlastní překrývající se triplet**. Řadu nedělíme na oddělené skupiny po třech. Všechny nové hodnoty se opět počítají ze stejného starého stavu a provedou se současně.

Pravidla 90 a 150 mají zvlášť pěkný zápis pomocí XOR. U jiného čísla taková zkratka existovat nemusí. Osm výstupních bitů však vždy dává úplný a jednoznačný návod.

## 2 Co jsem chtěl zjistit o minulosti

Vyšetřovateli dám pouze současné uspořádání, pravidlo a údaj, kolik kroků uplynulo. Nedám mu záznam starších stavů ani papírek s počátkem. Současnost však vidí celou, ne jen vybranou lampičku.

Zkoumá tedy přesně vymezenou otázku: **Které počátky mohly podle známého pravidla vést do této přítomnosti?**

Slovem paměť zde budu označovat možnost získat ze současného stavu informace o počátku. Tím dáváme slovu, které běžně používáme o lidech, přesný význam pro náš model.

U pravidla, které nic nemění, by byla odpověď snadná. Přítomnost je zároveň minulostí. Kdyby předpis všechny stavy jen posouval o jedno místo po kruhu, stačilo by posun obrátit. Takové světy minulost uchovávají.

Jiné pravidlo však může dvě odlišné minulosti sloučit. Jakmile se sloučí do stejného stavu, budou dál pokračovat naprosto stejně. Předpis jim od té chvíle už nemá podle čeho přidělit různé budoucnosti.

Představte si dvě lampičky na vstupu a jednu kontrolku na výstupu. Kontrolka se rozsvítí pouze tehdy, když svítily obě vstupní lampičky. Dostaneme tento malý stroj:

| Na vstupu | Kontrolka na výstupu |
|---|---|
| `00` | `0` |
| `01` | `0` |
| `10` | `0` |
| `11` | `1` |

### Tři různé minulosti vedou do stejné přítomnosti

```mermaid
graph LR
  A["Počátek 00"] --> E["Kontrolka 0"]
  B["Počátek 01"] --> E
  C["Počátek 10"] --> E
  D["Počátek 11"] --> F["Kontrolka 1"]
```

Svítící kontrolka prozradí přesnou minulost: vstup byl `11`. Zhasnutá kontrolka dovoluje tři různé minulosti. Všechny tři jsou slučitelné s dokonale ostrou fotografií výstupu i s úplnou znalostí stroje.

Tady nepomůže rychlejší počítač. Může vypsat všechny možnosti, ale ze samotného výstupu nevybere tu skutečnou. Chybí mu rozlišující údaj.

To je první důležitý rozdíl: **mít jednoznačnou budoucnost ještě neznamená mít jednoznačnou minulost.**

## 3 Jak počítat všechny světy najednou

Jedna pěkná animace by nestačila. Mohla by ukazovat zrovna výjimečný počátek. Proto jsem místo vybírání několika obrázků nechal program projít všechny možné počáteční fotografie.

Jedna lampička má dva stavy. Dvě lampičky mají čtyři uspořádání: `00`, `01`, `10`, `11`. Každá přidaná lampička počet možností zdvojnásobí.

| Lampiček | Možných počátků |
|---:|---:|
| 1 | 2 |
| 2 | 4 |
| 5 | 32 |
| 10 | 1 024 |
| 16 | 65 536 |
| 17 | 131 072 |

Pro sedmnáct lampiček jsem tedy mohl připravit všech 131 072 počátků, každý nechat vyvíjet a zapisovat, do kterého výsledku dorazil. Program si u každé současné fotografie vedl seznam, kolik různých počátků do ní vede.

Představte si to jako velké třídění obálek. Na každé obálce je jiná původní fotografie. Po jednom kroku ji hodíme do přihrádky označené výslednou fotografií. V některé přihrádce bude jediná obálka, v jiné dvě, jinde třeba tisíc. Některé přihrádky zůstanou prázdné, protože taková fotografie nemůže po daném počtu kroků vzniknout.

Teď dáme vyšetřovateli jednu výslednou fotografii. Ví, do které přihrádky se má podívat. Obálky uvnitř jsou jeho možné minulosti.

Při dalším kroku přesunu všechny původní obálky za jejich novými výsledky. Když v některé přihrádce leželo sto obálek, všech sto pokračuje dál. Tak zachovám správné váhy jednotlivých počátků i v pozdějších krocích.

Pro hlavní experiment jsem zvolil ještě jednu podmínku: **každý počátek považuji za stejně pravděpodobný**. Mohli bychom ho připravovat nezávislými hody spravedlivou mincí pro každou lampičku. Tím dávám přesný význam tomu, jak moc má vyšetřovatel předem tápat.

Později tuto podmínku změním. Ukáže se, že je důležitější, než se na první pohled zdá.

## 4 Co je jeden bit paměti

Máte čtyři stejně pravděpodobné obálky a potřebujete určit správnou. Jedna dobře zvolená otázka ano–ne může zbývající možnosti rozdělit na dvě dvojice. Druhá rozhodne uvnitř vybrané dvojice. K rozlišení čtyř možností potřebujete dvě taková binární rozhodnutí.

Pro osm stejně pravděpodobných možností jsou potřeba tři, pro šestnáct čtyři. Když počet možností zdvojnásobíme, přidáme jedno binární rozhodnutí navíc.

Této jednotce informace se říká **bit**. Slovo se v počítačích používá i pro místo, které ukládá nulu nebo jedničku. V našem měření však bit vyjadřuje množství informace. Nemusí odpovídat konkrétní lampičce.

Sedmnáct nezávislých spravedlivě připravených lampiček má na začátku sedmnáct bitů nejistoty. Když známe celý přesný počátek, všech sedmnáct rozhodnutí máme vyřešených. Když nám pozdější fotografie dovolí rozlišit už jen část původních možností, uchovala odpovídající část informace.

Uvažujme jednoduchý případ. Z původních šestnácti stejně pravděpodobných počátků vzniknou čtyři různé výsledky a do každého vedou právě čtyři počátky. Z výsledné fotografie se dozvíme, do které čtveřice patříme. To jsou dva zachované bity. K rozlišení čtyř počátků uvnitř čtveřice nám ještě dva bity chybějí.

Podobně můžeme uložit celé telefonní číslo tak, že si zapamatujeme všechna jeho čísla. Můžeme si ale zapamatovat jen část nebo nějaké vztahy mezi nimi. Počet zachovaných bitů říká, kolik rozlišení přežilo; zatím nám neříká, jakou podobu má.

### Proč může vyjít necelý počet bitů

Vraťme se ke kontrolce, která svítí jen při vstupu `11`. Všechny čtyři vstupy jsou stejně pravděpodobné, ale výstupy nejsou: zhasnutou kontrolku uvidíme ve třech čtvrtinách případů, rozsvícenou v jedné čtvrtině.

Samotný počet dvou možných výsledků proto ještě neznamená, že výstup nese celý jeden bit. Zhasnutá kontrolka je docela očekávaná. Svítící je vzácnější a přináší více nového zjištění.

Pro takové situace existuje míra, které se říká **Shannonova entropie**. Je to způsob, jak spočítat průměrnou nejistotu z pravděpodobností jednotlivých výsledků. U dvou stejně pravděpodobných výsledků vyjde jeden bit. U pravděpodobností tři čtvrtiny a jedna čtvrtina vyjde přibližně **0,811 bitu**.

Můžeme si ukázat, odkud se toto necelé číslo vezme. Počet bitů pro stejně pravděpodobné možnosti souvisí s mocninami dvojky:

```text
2 možnosti  = 2^1  →  1 bit
4 možnosti  = 2^2  →  2 bity
8 možností  = 2^3  →  3 bity
```

Pro tři možnosti hledáme exponent, který z dvojky udělá trojku. Vyjde přibližně 1,585, protože `2^1,585` je přibližně 3. Tomuto hledání exponentu se říká logaritmus o základu dva; je to opačný postup k mocnění.

Před zapnutím naší kontrolky máme čtyři stejně pravděpodobné počátky, tedy dva bity nejistoty. Když kontrolka svítí, zbývá jediný počátek a nejistota klesne na nulu. Získali jsme celé dva bity.

Když kontrolka nesvítí, zbývají tři stejně pravděpodobné počátky. Zůstává asi 1,585 bitu nejistoty. Z původních dvou jsme tedy vyřešili jen asi 0,415 bitu.

Průměr získané informace spočítáme podle toho, jak často oba výsledky nastávají:

```text
Ve 3/4 případů získáme asi 0,415 bitu.
V  1/4 případů získáme 2 bity.

Průměr: (3/4 × 0,415) + (1/4 × 2) ≈ 0,811 bitu.
```

Na tomto malém stroji tak vidíme i smysl výpočtu: počítáme, o kolik se v průměru zmenší naše nejistota o počátku. U většího počtu různě pravděpodobných výsledků se použije stejná myšlenka, jen se sečte více příspěvků.

Necelý počet bitů také není doslovný počet otázek v jedné krátké hře. U naší kontrolky se vždy můžeme zeptat jednou a zjistit, zda svítí. Shannonova míra odpovídá informačnímu obsahu; její vztah ke kódování se přesně projeví při zpracování dlouhých řad výsledků, kdy se informace může dělit mezi mnoho opakování.

V programu se zachované množství informace značí **H**. Když tedy v laboratoři vidíte například „6 bitů“, znamená to množství informace o počátku, které zůstalo v celém současném stavu. Nemusí někde svítit šest zvláštních lampiček označených jako paměť.

## 5 Stejné pravidlo a jedna lampička navíc

Teď můžeme udělat první překvapivý pokus. Vezmeme pravidlo 90, spustíme všechny počátky a po osmi krocích porovnáme dva kruhy:

| Svět | Počátečních možností | Různých výsledků po osmi krocích | Zachovaná informace |
|---|---:|---:|---:|
| 16 lampiček | 65 536 | 1 | 0 bitů |
| 17 lampiček | 131 072 | 65 536 | 16 bitů |

Na šestnácti lampičkách všechny počátky skončí úplně stejně: všechny lampičky zhasnou. Fotografie přítomnosti neprozradí vůbec nic o tom, který počátek nastal. Do jediné přihrádky se sesype všech 65 536 obálek.

Na sedmnácti lampičkách do každé dosažitelné přihrádky přijdou jen dvě obálky. Vyšetřovateli zbývá rozhodnout mezi dvěma možnostmi. Z původních sedmnácti bitů mu chybí jeden a šestnáct je zachováno.

Přidali jsme jednu lampičku. Pravidlo jsme nezměnili. Výsledek je přesto naprosto jiný.

### Proč šestnáct lampiček všechno vymaže

Jak jsme viděli ve vsuvce o číslování pravidel, předpis „rozsviť se, když se sousedé liší“ je operace **XOR**. Základní trik XOR je jednoduchý: když se tentýž příspěvek objeví dvakrát, zruší se. Dvě stejné hodnoty totiž vždy dají nulu. Připomíná to přepínač, kterým otočíme dvakrát: vrátíme se do původního stavu.

Podívejme se, co určuje jednu lampičku po dvou krocích. Po prvním kroku závisí na obou sousedech. Každý z nich zase při svém předchozím rozhodnutí sledoval své dva sousedy. Ve výsledku se tak objeví:

```text
lampička o dvě místa vlevo
původní prostřední lampička
původní prostřední lampička ještě jednou
lampička o dvě místa vpravo
```

Všechny tyto hodnoty se spojí pomocí XOR. Dva stejné příspěvky prostřední lampičky se zruší. Po dvou krocích tedy záleží jen na dvojici vzdálené dvě místa doleva a doprava.

Stejnou úvahu lze zopakovat. Po čtyřech krocích záleží na dvojici vzdálené čtyři místa. Po osmi na dvojici vzdálené osm míst.

A teď si sedněte na sedadlo šestnáctimístného kolotoče. Osm míst doleva a osm míst doprava je **totéž protější sedadlo**. Obě kopie informace pocházejí ze stejné původní lampičky. XOR je zruší a výsledkem je nula.

To platí pro každé sedadlo a pro každý počátek. Proto po osmi krocích zhasne celý šestnáctibuněčný svět.

Na sedmnáctimístném kolotoči osm míst doleva a osm doprava nejsou totéž sedadlo. Dvě kopie se nemusejí shodovat a toto úplné vymazání nenastane. Přesný počet zachovaných bitů pak potvrzuje výčet všech možností i samostatný algebraický výpočet.

**První výsledek průzkumu:** paměť neurčuje jen krátké místní pravidlo. Rozhoduje také velikost a spojení celého světa.

## 6 Jak zapomenout každou lampičku a uchovat téměř všechno

Teď přichází jemnější překvapení. Vraťme se k pěti lampičkám a udělejme jediný krok. Dva různé počátky dávají stejnou přítomnost:

```text
Počátek A:  0 0 1 0 0   ──┐
                          ├──>  Přítomnost: 0 1 0 1 0
Počátek B:  1 1 0 1 1   ──┘
```

Oba počátky jsou přesnými opaky. Každou nulu jsme změnili na jedničku a každou jedničku na nulu. Když však obrátíme obě sousední hodnoty současně, jejich vztah se nezmění: stejné zůstanou stejné a různé zůstanou různé. Pravidlo 90 proto obě uspořádání sloučí.

Při našem spravedlivém připravování počátků jsou obě minulosti stejně pravděpodobné. U první původní lampičky nevíme, zda byla nula nebo jednička. U druhé také ne. A úplně stejně je tomu u každé další.

Přesto máme jen **dvě možné celé fotografie**, ne všech 32. Neztratili jsme pět nezávislých rozhodnutí. Ztratili jsme jednu společnou volbu: která z obou opačných fotografií byla skutečná.

Pomůže skupina lidí s černými a bílými klobouky. Představte si, že u každé dvojice víte, zda mají klobouky stejné, nebo různé barvy. Nevíte však barvu ani jednoho konkrétního klobouku. Celé zadání můžete splnit dvěma způsoby: jedním obarvením skupiny a jeho úplným převrácením.

Jakmile vám někdo ukáže barvu prvního klobouku, zbytek už dopočítáte. Informace o vztazích byla celou dobu přítomná.

V našem pětibuněčném příkladu víme, že první, druhá, čtvrtá a pátá původní lampička měly stejný stav. Třetí měla opačný. Co nevíme, je jejich společná orientace: zda první skupina byla zhasnutá, nebo rozsvícená.

Prozradíme-li, že první původní lampička byla zhasnutá, zbývá jediná možnost:

```text
0 0 1 0 0
```

Zvenčí přišel jeden bit. Nerozdal šest dalších tajných údajů. Jen rozhodl mezi dvěma už velmi pevně svázanými možnostmi.

Na sedmnácti lampičkách je situace stejná: každý dosažitelný stav po kladném počtu kroků má právě dvě opačné minulosti. Znalost jedné původní lampičky proto odemkne všech sedmnáct.

### Proč lichý kruh sváže všechny lampičky dohromady

Každý současný výsledek pravidla 90 popisuje vztah dvojice původních lampiček vzdálených dvě místa. Buď byly stejné, nebo různé.

Na pěti místech lze poskakováním vždy o dvě místa obejít celý kruh:

```text
1 → 3 → 5 → 2 → 4 → 1
```

Na sedmnácti je to podobné: nejprve projdeme lichá čísla, pak přes spojení kruhu sudá a vrátíme se k prvnímu. Když zvolíme stav první lampičky, známé vztahy postupně určí všechny ostatní.

Při sudém počtu míst se takové poskakování rozpadne do dvou oddělených skupin. To je první náznak, proč se chování lichých a sudých kruhů liší.

**Druhý výsledek průzkumu:** informace může přežít jako síť vztahů, i když žádnou jednotlivou původní hodnotu určit neumíme.

> V laboratoři lze tento příběh ověřit ručně. Nastavte pravidlo 90, pět buněk a čas 1. Tlačítko „Jediná jednička“ připraví počátek `00100`. Ve forenzní části se objeví dvě minulosti `00100` a `11011`. Zaškrtnutím prozrazení první původní buňky vyberete jednu. Přístroj si skutečný počátek pamatuje pro porovnání; vyšetřovatel ho z přítomnosti nedostává automaticky.

## 7 Když dvojice nestačí

Mohli bychom si teď vytvořit jednoduchý obrázek paměti: některé lampičky neznáme, ale známe jejich vzájemné vztahy po dvojicích. Stačilo by tedy nakreslit čáry mezi dvojicemi, o kterých něco víme.

Takový obrázek však může důležitou informaci úplně přehlédnout.

Připravme si na chvíli pomocný příklad se čtyřmi původními lampičkami. Vyšetřovatel dostane jedinou zprávu:

**„Na začátku svítil sudý počet lampiček.“**

Před touto zprávou připadalo v úvahu všech šestnáct čtveřic. Po zprávě zbývá osm:

```text
0 0 0 0     0 0 1 1     0 1 0 1     0 1 1 0
1 0 0 1     1 0 1 0     1 1 0 0     1 1 1 1
```

Zjistili jsme něco? Ano. Polovinu stejně pravděpodobných počátků jsme vyloučili. Zpráva nese jeden bit.

Prozrazuje však stav první lampičky? Ne. Ve čtyřech možnostech je zhasnutá a ve čtyřech rozsvícená. Totéž platí pro každou další.

Prozrazuje alespoň, zda první a druhá měly stejný stav? Také ne. Ve čtyřech možnostech ho měly stejný a ve čtyřech různý. U vybrané trojice je to podobné: může mít sudý i lichý počet jedniček. Čtvrtá lampička ho doplní tak, aby byl počet jedniček v celé čtveřici sudý.

Uchovali jsme přesnou odpověď na otázku o **celé čtveřici**. Když se budeme ptát jen na jednotlivé lampičky nebo jen na dvojice, tenhle bit neuvidíme.

Právě takový jev jsem našel ve skutečném výpočtu pravidla 90 na šestnácti buňkách. Po pěti krocích v něm pořád zbývá šest bitů informace o počátku. Žádná přesně zachovaná XOR otázka však nemůže zahrnovat jen jednu, dvě nebo tři původní buňky. Nejkratší potřebuje čtyři.

XOR více hodnot přitom znamená jednoduchou věc: výsledkem je jednička při lichém počtu jedniček a nula při sudém. Otázka na XOR čtyř lampiček tedy zní: „Svítil mezi těmito čtyřmi lichý, nebo sudý počet?“

Po sedmi krocích už ve světě zbydou jen dva bity. Nejkratší zachovaná XOR otázka v té chvíli zahrnuje **osm původních lampiček**.

| Krok šestnáctibuněčného světa | Zachovaná informace o počátku | Nejmenší počet buněk v přesně čitelné XOR otázce |
|---:|---:|---:|
| 0 | 16 bitů | 1 |
| 1 | 14 bitů | 2 |
| 2 | 12 bitů | 2 |
| 3 | 10 bitů | 2 |
| 4 | 8 bitů | 2 |
| 5 | 6 bitů | 4 |
| 6 | 4 bity | 4 |
| 7 | 2 bity | 8 |
| 8 | 0 bitů | žádná |

### Co jsou poslední dva zachované bity

Nemusíme u nich zůstat u tajemného čísla. V sedmém kroku dokážeme přesně zjistit dvě vlastnosti počátku:

- Zda mezi původními lampičkami na lichých místech svítil lichý, nebo sudý počet.
- Zda mezi původními lampičkami na sudých místech svítil lichý, nebo sudý počet.

Lichých míst je osm a sudých také osm. Ani jedna otázka proto nepotřebuje znát stav jediné konkrétní lampičky. Obě čerpají z celé osmičlenné skupiny.

Současný svět má už v této chvíli jen čtyři možné podoby: samé nuly, samé jedničky nebo jednu ze dvou střídavých řad nul a jedniček. To stačí k uchování dvou odpovědí ano–ne.

V následujícím kroku se zruší i ty. V každé z těchto čtyř podob má totiž každá lampička dva stejné sousedy. Pravidlo 90 proto celý kruh zhasne.

Tím se uzavírá konkrétní příběh zapomínání. Informace se postupně vytrácí, zatímco nejmenší přežívající vztah může vyžadovat stále větší skupinu původních hodnot.

> V laboratoři zvolte „90 · paměť čtveřic“. Uvidíte šest zachovaných bitů, ale mapa dokonale čitelných dvojic bude prázdná. Posuňte čas z pěti na sedm. Zachované množství klesne na dva bity a nejmenší otázka se zvětší na osm buněk. Prázdná mapa dvojic tedy neznamená prázdnou paměť.

## 8 Co mají otázky o minulosti společného s teorií kódů

Každou XOR otázku si můžeme nakreslit jako šablonu. Nad původní řadu položíme papírek s otvory. Lampičky pod otvory se započítají, ostatní ignorujeme. Ptáme se, zda pod otvory svítil lichý počet lampiček.

Například tato šablona vybírá první, třetí a páté místo:

```text
Otvor:       1 0 1 0 1
```

Každé takové šabloně můžeme přiřadit otázku, zda ji současnost umí vždy přesně zodpovědět. „Vždy“ je důležité: musí to fungovat pro všechny počátky, ne jen pro jednu šťastně vybranou fotografii.

Když umíme zodpovědět dvě XOR otázky, umíme zodpovědět i jejich XOR spojení. Pokud se v obou šablonách objeví stejná lampička, započítá se dvakrát a zruší se. Podobně jako se rušily dva stejné příspěvky při vývoji našeho světa.

Množina zachovaných šablon tak má pravidelnou matematickou strukturu. V teorii přenosu a opravování zpráv se takové množiny nulových a jedničkových řetězců studují jako **lineární kódy**. Tady používáme jejich strukturu k popisu otázek o minulosti.

Počet otvorů v nejmenší neprázdné zachované šabloně odpovídá tomu, čemu se u lineárního kódu říká minimální vzdálenost. Pro náš účel stačí překlad: je to nejmenší počet původních lampiček, které musí přesně čitelná XOR otázka zahrnout.

U pravidla 90 na kruhu o délce mocniny dvojky se dá vysvětlit, odkud skoky na čtyři a osm pocházejí. V pozdních fázích mají přípustné šablony dvě stejné poloviny. Co vybereme v první polovině, musí být vybráno i ve druhé. Nejkratší možná šablona se proto zdvojnásobí. Když stejná podmínka postihne i obě poloviny menší šablony, zdvojnásobí se znovu.

V průzkumu se tuto představu podařilo převést v přesný důkaz a porovnat ji s nezávislým matematickým výpočtem i v případech se 128 buňkami. V jednom takovém případě zbývají dva bity paměti, ale nejkratší čitelná otázka už potřebuje 64 původních buněk.

To je spojení dvou oblastí: otázka, co umíme vyčíst z minulosti jednoduchého světa, nás přivede ke stejné matematické struktuře, jakou používáme při studiu spolehlivého přenosu zpráv. Podrobné odvození je v příloze [CODES.md](CODES.md).

## 9 Když není čitelný žádný XOR

Zbývá důležitá past. Mohli bychom si začít myslet, že když nenajdeme žádnou přesně čitelnou XOR otázku, svět už nic neví o své minulosti.

Vraťme se však ke kontrolce z druhé kapitoly. Rozsvítí se jen tehdy, když původně svítily obě vstupní lampičky.

Z jejího stavu vždy přesně zjistíme odpověď na otázku: **„Svítily obě najednou?“** Vždyť právě tuto odpověď kontrolka zobrazuje.

Není to ovšem XOR otázka. Ptáme se na současné splnění dvou podmínek, nikoli na lichý nebo sudý počet jedniček.

Podívejme se na zhasnutou kontrolku. Dovoluje počátky `00`, `01` a `10`. Stav první lampičky není v této trojici stejný. Stav druhé také ne. Ani XOR dvojice není stejný: u `00` je nula, u `01` a `10` jednička. Žádná neprázdná XOR otázka proto nemá odpověď, kterou by kontrolka uměla přesně určit pro všechny možné výsledky.

Přesto výstup nese oněch přibližně 0,811 bitu informace. Dokonce při rozsvícené kontrolce poznáme celý počátek. Požadavek na dokonale čitelnou otázku je přísnější: hledá jednu otázku, kterou lze spolehlivě zodpovědět při **každém** dosažitelném výsledku.

Ve velkém katalogu na deseti buňkách po 32 krocích vyšlo, že 230 z 256 pravidel nemá žádnou takovou neprázdnou dokonale čitelnou XOR otázku. A přesto 172 z těchto pravidel pořád uchovává více než pět bitů informace o počátku.

Informace tedy může být zachována jinými otázkami nebo může dávat jen částečnou znalost některých vlastností. Náš seznam XOR otázek je přesná a užitečná sonda, ale neměří všechny způsoby, jak se něco dozvědět.

Pěkný protipól představuje pravidlo 184, které lze chápat jako jednoduchý model dopravy. Jednička je auto, nula volné místo. Auta se při tiknutí posunují do volného místa před sebou. Počet aut se zachovává. I po dlouhé době tak známe počet aut na začátku. Ve zkoumaném desetibuněčném případě po 32 krocích zůstává jediná nezávislá dokonale čitelná XOR otázka: zda byl celkový počet aut lichý, nebo sudý. Celý počet aut však sděluje ještě další informaci, kterou samotná tato jedna otázka nevystihuje.

**Třetí výsledek průzkumu:** množství informace a druh otázek, na které lze odpovědět, jsou dvě různé vlastnosti paměti.

## 10 Proč složitý obrázek není měřič paměti

Možná už se nabízí námitka: k čemu všechny ty obálky a otázky, když se přece stačí podívat, zda je vývoj bohatý a zajímavý?

Zkusme dva předpisy na šestnácti lampičkách. První nedělá vůbec nic. Každý řádek obrázku je stejný jako předchozí. Vypadá nudně. Přesto z něj přesně poznáme počátek: je před námi beze změny. Uchová všech šestnáct bitů.

Druhý, pravidlo 150, používá XOR levého souseda, vlastní buňky a pravého souseda. Může vytvářet mnohem proměnlivější obrázky. Na délce šestnáct se ale ukázalo, že každému současnému stavu odpovídá jediný počátek. I tento svět uchovává všech šestnáct bitů.

Obrázky se velmi liší, ale množství zachované informace je stejné. A pravidlo 90 může nejprve vykreslovat pozoruhodné struktury a pak na šestnácti buňkách vše vymazat.

Právě proto jsem v průběhu práce opustil volnou otázku „jak složitě to vypadá“ a soustředil se na přesnější otázky o minulosti. Vzhled je dobrý důvod, proč se na model podívat. Přesné počítání možností dovoluje rozhodnout, co se v něm zachovalo.

Zároveň platí, že v našem uzavřeném deterministickém modelu nemůže další krok vrátit informaci, která se už opravdu ztratila. Dva počátky, které splynuly v tentýž stav, už samotný předpis znovu nerozliší. Animace může vytvářet nové tvary, aniž by tím vznikala další informace o tom, který počátek byl skutečný.

## 11 Dvě možné minulosti a téměř jistý odhad

Až dosud jsme všechny počátky připravovali stejně pravděpodobně. Každá lampička měla stejnou šanci být zhasnutá nebo rozsvícená, nezávisle na ostatních. Proto měly dvě opačné minulosti u lichého kruhu pravidla 90 stejnou váhu.

Teď změňme způsob přípravy. Při nastavování lampiček používáme zařízení, které dá jedničku jen v deseti procentech případů. V devadesáti procentech dá nulu. Jednotlivé lampičky stále připravuje nezávisle.

Počátky s mnoha nulami jsou tím pádem podstatně pravděpodobnější než jejich opaky s mnoha jedničkami.

Už náš pětibuněčný pár to ukazuje:

```text
0 0 1 0 0    jedna jednička, čtyři nuly
1 1 0 1 1    čtyři jedničky, jedna nula
```

Nula je při přípravě devětkrát pravděpodobnější než jednička. První možnost má oproti druhé o tři nuly více a o tři jedničky méně. Je tedy 9 × 9 × 9, čili **729krát pravděpodobnější**.

Oba počátky stále vedou do stejné přítomnosti. Pravidlo se nezměnilo. Vyšetřovatel však přinesl další znalost: ví, jaký stroj počátky připravoval. Může oběma možnostem přiřadit různé pravděpodobnosti a vybrat tu pravděpodobnější.

Když tento postup udělám pro všech 131 072 počátků sedmnáctibuněčného světa a správně výsledky zprůměruji, vyjde:

| Pravděpodobnost původní jedničky | Průměrná úspěšnost nejlepšího odhadu celého počátku |
|---:|---:|
| 50 % | 50 % |
| 40 % | přibližně 80,11 % |
| 25 % | přibližně 98,76 % |
| 10 % | přibližně 99,9989 % |

Poslední číslo je průměr přes všechny možné pozorované přítomnosti připravené tímto konkrétním postupem. Neříká, že každý jednotlivý případ má stejnou jistotu. Některé dvojice minulostí se liší pravděpodobností málo, jiné obrovsky.

Pro každou pravděpodobnost jedničky mezi nulou a jedničkou přitom oba počátky pořád mohou nastat. Vysoká úspěšnost odhadu z nich neudělá jedinou možnou minulost.

Přirovnání nabízí detektivní práce. Dvě vysvětlení mohou stejně dobře odpovídat stopě. Pokud však jedno vyžaduje velmi neobvyklou přípravu události a druhé běžnou, může detektiv mít dobrý důvod upřednostnit druhé. Správnost takového odhadu závisí i na tom, zda správně odhadl, co bývá běžné.

Předpoklad o rozdělení počátků se ve statistice nazývá **prior**. V tomto pokusu ho přesně známe, protože jsme způsob přípravy sami určili. Kdybychom si přinesli nesprávný prior, mohli bychom být sebejistí z nesprávného důvodu.

Ještě jedna věc je podstatná. Když jsou jedničky vzácné, už na začátku máme o uspořádání méně nejistoty. Při desetiprocentní pravděpodobnosti jedničky to u sedmnácti buněk není sedmnáct bitů, ale přibližně 7,973 bitu. Téměř tolik se pak zachová. Vyšší úspěšnost odhadu tedy neznamená, že tento svět ukládá více informace než spravedlivě připravený svět se šestnácti zachovanými bity.

**Čtvrtý výsledek průzkumu:** skutečná nejednoznačnost minulosti a úspěšnost jejího odhadu jsou různé věci. Při hodnocení paměti musíme říct i to, co víme o přípravě počátku.

![Stejné dvě minulosti při různých pravděpodobnostech přípravy](evidence/prior-sensitivity.png)

Na levém grafu je zbývající nejistota o celém počátku. Na pravém úspěšnost nejlepšího odhadu. Uprostřed je spravedlivá příprava s jedničkami a nulami napůl: tam nelze mezi dvěma opačnými minulostmi upřednostnit jednu. Grafy jsou souměrné, protože převaha jedniček a převaha nul hrají stejnou roli.

## 12 Proč se nesmí zaměnit třicet dva kroků za věčnost

Na obrazovce se pohodlně kreslí prvních 32 kroků. Kdybych zde skončil, mohl bych si u některých pravidel splést krátkou zastávku s konečným výsledkem.

U konečného světa máme naštěstí možnost zjistit, co se bude dít libovolně dlouho. Každý úplný stav je jedna fotografie a možných fotografií je konečný počet. Když pokračujeme dost dlouho, některá se musí zopakovat. Od tohoto opakování se bude opakovat i celá další budoucnost, protože předpis je stále stejný.

Každá historie se tedy nakonec dostane do **cyklu**. Představte si síť přístupových cest, které ústí na různé kolotoče. Po cestě mohou různé výpravy splynout. Jakmile jsou na kolotoči, stále obíhají.

Pravidlo, které nic nemění, má jen nehybné cykly o jediném stavu. Pravidlo, které posouvá vzor, ho může nechat obíhat. V obou případech může být minulost uchována.

Proto jsem sestavil celou mapu přechodů: z každé možné fotografie jsem nakreslil šipku do jejího následujícího stavu. Z takové mapy lze zjistit, za kolik kroků už jsou všechny počátky na nějakém cyklu a jaké množství informace tam zůstává.

Výsledek měl přímý dopad na výklad katalogu. U pravidla 30 na deseti lampičkách je po 32 krocích zachováno přibližně 6,055 bitu. Zapomínání však pokračuje. Teprve od 46. kroku se množství ustálí na přibližně 5,142 bitu.

U pravidla 110 na šestnácti lampičkách je rozdíl ještě větší: z přibližně 9,731 bitu v kroku 32 se množství nakonec sníží na 6,312 bitu. Nejdelší cesta před vstupem na cyklus trvá 95 kroků.

### Stejné množství informace neznamená nehybný obrázek

Ani na cyklu nemusí být jednotlivé stavy stejně pravděpodobné. K jednomu sedadlu kolotoče mohlo přitéct více přístupových cest než k jinému.

Představte si dvoumístný kolotoč. Ve třech čtvrtinách případů ho sledujeme s cestujícím na prvním místě a v jedné čtvrtině na druhém. Po otočení se pravděpodobnosti míst prohodí. Rozložení na jednotlivých místech se mění, ale množství nejistoty je stejné.

Stejně může v našem světě stále běžet animace a pravděpodobnosti se mohou přesouvat mezi stavy, zatímco už žádná další informace nemizí. Konečné množství paměti proto není totéž co zamrzlý stav nebo neměnné rozdělení pravděpodobností.

**Pátý výsledek průzkumu:** každé tvrzení o zachované paměti potřebuje i časový údaj. Počet kroků, které jsme právě nakreslili, nemusí zachytit celé zapomínání.

## 13 Co přesně bylo testováno

V hlavním katalogu jsem prošel všech **256 elementárních pravidel** na kruhu deseti buněk, vždy od všech 1 024 počátků a po krocích nula až 32. U vybraných pravidel jsem přidal další velikosti kruhů, zejména kontrast šestnácti a sedmnácti buněk. Celkem vzniklo 9 900 základních měřicích bodů.

Proč je pravidel zrovna 256? Když se buňka dívá na levého souseda, sebe a pravého souseda, může vidět osm různých trojic:

```text
000  001  010  011  100  101  110  111
```

Pro každou trojici lze nezávisle určit, zda má buňka příště dát nulu nebo jedničku. Máme tedy osm rozhodnutí se dvěma možnostmi. Celkově je to 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2, tedy 256. Pravidlo 90 je jedním z nich; jen u něj na vlastní prostřední hodnotě nezáleží.

U každého měřeného světa jsem zjišťoval počet dosažitelných přítomností, jejich pravděpodobnosti, zachované množství informace a některé konkrétní znalosti o počátku. Potom jsem přidal hledání všech přesně čitelných XOR otázek, změnu pravděpodobností přípravy a výpočet konečných cyklů.

Program může vypadat přesvědčivě a přesto počítat špatně. Proto jsem potřeboval několik kontrol, které se neopírají jen o tentýž postup napsaný podruhé stejnými slovy.

Nejmenší příklady jsem spočítal ručně. Bitový simulátor jsem porovnal s jednodušší implementací, která opravdu prochází jednotlivé buňky. Pro pravidla založená na XOR jsem použil i jiný matematický způsob výpočtu. Pravděpodobnosti dvojic opačných minulostí jsem kontroloval samostatným součtem, který vůbec nemusí simulovat automat. A výsledky z map přechodů jsem porovnal s přímým vývojem všech počátků až do konce přechodových částí.

Výsledkem je 47 numerických testů a 20 kontrol skutečného prohlížeče. Rozšířená kontrola grafů provedla přes 92 milionů stavových kroků. Hotový archiv jsem rozbalil do čistého adresáře a celý výpočet zopakoval; kontrolované výstupy byly shodné.

Tato čísla nepředstavují hlavní myšlenku příběhu. Vysvětlují, proč jsou překvapivé výsledky něčím silnějším než dojmem z pěkného obrázku.

## 14 Co z toho lze odnést

Když řekneme, že si nějaký svět „pamatuje minulost“, můžeme tím myslet několik odlišných věcí.

Můžeme se ptát, kolik informace se vůbec zachovalo. Můžeme se ptát, zda lze poznat jednotlivé původní hodnoty, nebo jen vztahy mezi nimi. Můžeme chtít bezchybnou odpověď, nebo nám může stačit velmi úspěšný odhad s využitím znalosti zdroje. A vždy záleží i na okamžiku, ve kterém se díváme.

Průzkum tyto významy oddělil na malém světě, kde jsme mohli projít všechny možnosti. Díky tomu bylo možné ukázat i situace, které odporují první intuici:

| První intuice | Co ukázal konkrétní pokus |
|---|---|
| Když znám přesná pravidla a přítomnost, zjistím minulost | Různé počátky mohou vést do stejného stavu |
| Když neznám žádný původní bit, ztratilo se všechno | Mohou zůstat téměř všechny vztahy a jen dvě celé minulosti |
| Když nic nevidím v jednotlivých hodnotách a dvojicích, už není co číst | Přesná informace může žít ve čtveřicích nebo osmicích |
| Když existují dvě minulosti, musím tipovat půl na půl | Jejich pravděpodobnosti se mohou podle způsobu přípravy velmi lišit |
| Složitý obrázek znamená hodně paměti | Množství uchované informace je nutné spočítat ze všech počátků |
| Stav po 32 krocích ukazuje konečný výsledek | U některých pravidel ztráta informace pokračuje podstatně déle |

Tohle není model veškeré fyziky. Popisujeme pouze matematické stavy lampiček a jejich předpis. Počítač, na kterém je počítáme, si může v jiných částech své paměti uchovávat záznamy, které našemu vyšetřovateli nedáváme. Také nepočítáme teplo ani energii. Shannonova entropie zde měří nejistotu nad možnými stavy; samotné použití slova „entropie“ z modelu nedělá termodynamický experiment.

Výsledky pro konkrétní kruhy se rovněž nedají automaticky přenést na nekonečný svět. Právě rozdíl mezi šestnácti a sedmnácti lampičkami ukazuje, jak opatrně je třeba zacházet s velikostí a okraji modelu.

Přesto tento malý svět dovoluje přesně formulovat něco obecně důležitého. **Přítomnost může nést minulost v podobě, kterou neuvidíme při čtení jednotlivých hodnot. Abychom ji našli, musíme umět položit správný druh otázky.**

## 15 Průzkum vlastníma rukama

[Laboratoř otevřete souborem lab.html](lab.html). Funguje přímo v prohlížeči bez instalace a bez internetu. Následující pořadí pokusů navazuje na příběh:

1. **Začněte pěti buňkami.** Nastavte pravidlo 90, délku 5, čas 1 a „Jediná jednička“. Ověřte dvě minulosti `00100` a `11011` a potom prozraďte první původní bit.
2. **Porovnejte šestnáct a sedmnáct.** Použijte předvolby „16 buněk · úplné zapomnění“ a „17 buněk · paměť vztahů“. Obě se dívají na osmý krok stejného pravidla. Sledujte množství informace i počet možných počátků konkrétního stavu.
3. **Podívejte se na paměť čtveřic.** Zvolte „90 · paměť čtveřic“. Otevřená anatomie ukáže šest nezávislých XOR odpovědí a nejmenší otázku o čtyřech buňkách. Pak posuňte čas na sedm.
4. **Zkuste vratný svět.** Předvolba „150 · vratný svět“ změní pravidlo na 150 při délce 16. Všechny původní bity zůstávají uchované, i když se jednotlivé lampičky mění.
5. **Projděte katalog pravidel.** Vyberte jiné číslo a porovnávejte, kolik informace zbývá, kolik minulostí odpovídá právě vašemu stavu a zda jsou dokonale čitelné nějaké XOR otázky. Tyto tři údaje odpovídají různým otázkám.

V hlavní laboratoři jsou všechny počátky stále stejně pravděpodobné. Experiment se vzácnými jedničkami je samostatně popsaný v [PRIOR.md](PRIOR.md); nezapíná se změnou vzoru několika počátečních lampiček. Změna jedné zobrazené historie a změna pravděpodobností celého souboru jsou odlišné zásahy.

## Další čtení a původ výsledků

Pokud vás zajímá matematické odvození, navazuje [MATH.md](MATH.md). Příloha [CODES.md](CODES.md) rozebírá spojení s teorií kódů. [HORIZON.md](HORIZON.md) vysvětluje pozdní vývoj a cykly. [EVIDENCE.md](EVIDENCE.md) popisuje ověření, zatímco [REPORT.md](REPORT.md) zachycuje výsledky celého autonomního experimentu.

Pravidla buněčných automatů a matematika jejich vratnosti mají dlouhou odbornou historii. Vlastní výpočty zde znovu ověřují známé principy, například závislost pravidla 90 na velikosti konečného kruhu popsanou v [Nordahlově práci](https://content.wolfram.com/sites/13/2018/02/03-1-5.pdf) a podmínku vratnosti pravidla 150 při periodických okrajích v [práci Ángela Martína del Reye](https://www.romjist.ro/content/pdf/08-amdelrey.pdf). Spojení s cyklickými kódy s násobnými kořeny patří do oblasti zkoumané například [Castagnolim a spoluautory](https://www.isiweb.ee.ethz.ch/papers/arch/gcasta-mass-inspec-1991-1.pdf).

Hodnota tohoto průzkumu spočívá v propojení těchto myšlenek do jednoho přesně spočítaného a ovladatelného příběhu. Začal pěti lampičkami a skončil u otázky, v jaké podobě může svět svou minulost ještě skrývat.
