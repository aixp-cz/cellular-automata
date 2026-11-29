# Co zde znamená paměť

Uvažujme celý periodický prstenec n bitů. Na začátku je každý z 2ⁿ řetězců stejně pravděpodobný. Pravidlo F nemá náhodnost: Xₜ = Fᵗ(X₀). Znát aktuální stav a znát výchozí stav jsou dvě různé věci.

## Přesná enumerace

Pro každý možný výstup y spočítáme cᵧ = |{x : Fᵗ(x) = y}|. Pak pᵧ = cᵧ/2ⁿ a H(Xₜ) = −Σ pᵧ log₂ pᵧ. Protože výstup určuje vstup jen do třídy svých předchůdců:

H(X₀ | Xₜ) = Σᵧ pᵧ log₂ cᵧ = n − H(Xₜ).

Toto je průměrná nejistota o původní konfiguraci, zbývající při znalosti celé aktuální konfigurace. Počítání je přesné v celých číslech, logaritmy jsou vyhodnoceny v běžné double precision. Pro lineární pravidla jsou předobrazy stejně velké a H je celé číslo; pro nelineární pravidla obecně nikoli.

Podpora není distribuce. Například mapa [0,0,0,1] má dva výstupy, ale jejich pravděpodobnosti jsou 3/4 a 1/4, takže H ≈ 0,811 bitu, nikoli jeden bit. V každém kroku zachováváme hmotnost všech původních stavů; dosažitelné výstupy znovu neuniformizujeme.

Deterministické zobrazení nemůže zvýšit Shannonovu entropii tohoto uzavřeného souboru: H(Xₜ₊₁) ≤ H(Xₜ). Není to tvrzení o termodynamické entropii.

## Pravidlo 90: proč rozhoduje délka

Pravidlo je xᵢ′ = xᵢ₋₁ XOR xᵢ₊₁. Označme kruhový posun S. Nad GF(2) máme F = S⁻¹ + S = S⁻¹(1+S)². Násobení invertibilním posunem nemění hodnost.

Pišme n = d·m, kde m je liché a d je největší mocnina dvojky dělící n. V polynomiálním modelu modulo zⁿ−1 má faktor z+1 násobnost d: zⁿ−1 = (zᵐ−1)ᵈ. Mocnina Fᵗ tedy sdílí s modulem faktor (z+1)^min(2t,d). Dimenze jádra je stupeň tohoto společného dělitele. Proto:

**H(Xₜ) = rank Fᵗ = n − min(2t, d).**

Pro n = 16 se rank sníží na nulu při t = 8; pro n = 17 klesne po prvním kroku jen na 16 a dále neklesá. Pro n = 12 je d = 4, takže po druhém kroku zůstane 8 bitů. Neplatí, že každý sudý prstenec musí vše zapomenout.

Toto vlastní odvození kontrolujeme dvěma programy: enumerací a nezávislou eliminací BigInt matic. Dlouhodobý počet cyklických stavů odpovídá výsledku v [Nordahl (1989), část 3](https://content.wolfram.com/sites/13/2018/02/03-1-5.pdf). Závislost na velikosti není nový výsledek této práce.

## Pravidlo 150: jiná aritmetická past

Zde F = S⁻¹ + 1 + S = S⁻¹(1+S+S²). Polynomy z²+z+1 a zⁿ−1 mají společný faktor právě při 3|n. Jeho násobnost je opět d, ale stupeň dva. Proto:

- Při 3∤n je H(Xₜ) = n pro každý t.
- Při 3|n je H(Xₜ) = n − 2 min(t,d).

Podmínku reverzibility při periodických okrajích uvádí [del Rey (2013), Proposition 1](https://www.romjist.ro/content/pdf/08-amdelrey.pdf). Pozor na záměnu s nulovými okraji, kde je podmínka jiná. Na délce 16 je pravidlo 150 vratné, ačkoli jeho obrázek může vypadat komplikovaně.

## Jak zapomenout každý bit a uchovat celek

Na lichém prstenci má pravidlo 90 pro t≥1 jednorozměrné jádro: nulový a samé jedničky. Každý dosažitelný výstup má právě dva počátky x a jeho bitový doplněk. Oba mají stejnou pravděpodobnost.

Pro libovolnou původní buňku platí H(X₀,ᵢ|Xₜ)=1, a tedy I(X₀,ᵢ;Xₜ)=0. Samotnou buňku nelze odhadnout lépe než hodem mincí, i když vidíme celý současný stav. Přesto H(X₀|Xₜ)=1, ne n: neznáme jen volbu mezi dvěma komplementárními řetězci.

XOR libovolné dvojice původních buněk je v obou minulostech stejný, takže se zachovává dokonale. Jakmile zvenku prozradíme jednu původní buňku, vybereme právě jednu minulost a odemkneme všechny ostatní buňky. Jde o vztahovou informaci, ne o vytváření informace ani praktické šifrovací doporučení.

Program tuto část měří přímo z kontingenční tabulky: pro paritní pozorování Z = parity(mask AND X₀) spočítá I(Z;Xₜ)=H(Z)−H(Z|Xₜ). Masky 1 a 3 znamenají první bit a XOR prvních dvou bitů.

## Anatomie čitelných vztahů

Množství zachované informace neříká, jaké otázky umí přítomnost zodpovědět. Položme Zₘ(x) = parity(m AND x). Zajímá nás silnější podmínka než kladná vzájemná informace: existuje funkce g, pro niž Zₘ(x) = g(Fᵗ(x)) pro každý počátek x? To znamená bezchybné čtení této parity pro celý soubor, ne jen vysokou úspěšnost tipování.

Pro každý výstup y zvolme jednoho předchůdce rᵧ a seberme všechny rozdíly x XOR rᵧ, kde Fᵗ(x)=y. Jejich lineární obal označme V. Parita Zₘ je konstantní na každém předobrazu právě tehdy, když skalární součin m·v nad GF(2) je nula pro každý v∈V. Množina dokonale čitelných masek je tedy přesně ortogonální doplněk **V⊥**, i když F není lineární.

Je-li jeho dimenze d, existuje 2ᵈ−1 nekonstantních čitelných XOR otázek. Za uniformního počátku lze zvolit d nezávislých, které společně uchovávají d bitů. U lineárního F je V jeho jádro a d=H(Xₜ). U nelineárního F může být d podstatně menší než H; tento test ignoruje nelineární otázky a částečnou informaci.

Bázi V určujeme eliminací rozdílů, bázi V⊥ řešením soustavy a počet otázek jednotlivých řádů enumerací všech kombinací báze V⊥. Přímý test konstantnosti na každém předobrazu nezávisle potvrzuje všechny masky všech 256 pravidel pro n=6, t=1 a t=3.

Pro pravidlo 90 na 16 buňkách vychází tato posloupnost:

| t | H [bit] | Dokonale čitelné XOR dvojic | Nejmenší počet buněk v čitelném XOR |
|---:|---:|---:|---:|
| 0 | 16 | 120 | 1 |
| 1 | 14 | 56 | 2 |
| 2 | 12 | 24 | 2 |
| 3 | 10 | 8 | 2 |
| 4 | 8 | 8 | 2 |
| 5 | 6 | 0 | 4 |
| 6 | 4 | 0 | 4 |
| 7 | 2 | 0 | 8 |
| 8 | 0 | 0 | žádná |

Po pátém kroku tedy šest bitů stále existuje, ale žádná paritní otázka o jedné, dvou ani třech původních buňkách není dokonale čitelná. U tohoto lineárního pravidla je každá taková nezachovaná parita s přítomností dokonce nezávislá: ve vybraném předobrazu se vyvažuje přesně půl na půl. U obecných nelineárních pravidel by z nečitelnosti takový závěr neplynul.

Na n=10,t=32 nemá 230 z 256 pravidel žádnou nekonstantní dokonale čitelnou paritu. Z nich 172 stále uchovává přes 5 bitů Shannonovy informace. Pravidlo 184 má d=1: jedinou nekonstantní čitelnou paritou je XOR všech deseti původních buněk. Všechna tato čísla jsou vlastní konečná měření v `data/relations.json`, nikoli tvrzení o každé velikosti prstence.
