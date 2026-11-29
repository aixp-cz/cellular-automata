# Třetí experiment: dvě minulosti, různá jistota

Dosavadní laboratoř záměrně počítá každý počátek jako stejně pravděpodobný. Není to nevinný detail. Změňme jedinou věc: každá původní buňka bude nezávislá Bernoulli(p) veličina. Pravidlo, délka prstence i počet kroků zůstanou stejné: 90, 17 a 8.

Pořád platí, že každý dosažitelný současný stav má právě dva původce, x a jeho doplněk. Pro 0<p<1 mají oba kladnou pravděpodobnost. Je-li v x celkem k jedniček, váhy obou alternativ jsou

P(x) = pᵏ(1−p)¹⁷⁻ᵏ a P(doplněk x) = p¹⁷⁻ᵏ(1−p)ᵏ.

Váhy už obecně nejsou stejné. Při převaze nul je minulost s menším počtem jedniček pravděpodobnější. Při p=1/2 tento důvod pro výběr zmizí.

| p | Entropie počátku [bit] | Zbývající nejistota o počátku [bit] | Úspěšnost optimálního odhadu celého počátku |
|---:|---:|---:|---:|
| 0,10 | 7,972925 | 0,00006050 | 99,998854 % |
| 0,25 | 13,791728 | 0,051753 | 98,761522 % |
| 0,40 | 16,506160 | 0,624078 | 80,106351 % |
| 0,50 | 17 | 1 | 50 % |

![Zbývající nejistota a úspěšnost odhadu v závislosti na prioru](evidence/prior-sensitivity.png)

Při p=0,1 není téměř žádná nejistota, ačkoli strukturální nejednoznačnost pořád existuje. Nezískali jsme vratné pravidlo. Přidali jsme znalost o zdroji počátků a tu používáme k odhadu. Nesprávný prior by důvěru mohl pokazit.

Také výrok „každý původní bit je zapomenutý“ platil pro uniformní soubor. V komplementární dvojici je nejistota každého původního bitu rovna nejistotě celého počátku, takže I(X₀,ᵢ;Xₜ) = h₂(p) − H(X₀|Xₜ). Pro p=0,5 vyjde nula; pro p=0,1 přibližně 0,468935 bitu.

Menší nejistota při zkoseném prioru neznamená větší absolutní množství zachované informace: na počátku jí bylo méně, n·h₂(p). Pro p=0,1 má přítomnost přibližně 7,972865 bitu, zatímco pro p=0,5 má 16 bitů. Jedno číslo bez určení souboru může vyprávět zcela jiný příběh.

## Jak bylo ověřeno

První výpočet explicitně propaguje pravděpodobnost každého ze 131 072 počátků a sčítá příspěvky ke všem výstupům. Podmíněnou nejistotu počítá přímo jako Σₓ P(x) log₂(P(Fᵗ(x))/P(x)), aby nemusel odčítat dvě téměř shodné entropie.

Druhý výpočet nepotřebuje mapu automatu. Spáruje řetězce s doplňky, rozdělí páry podle menšího počtu jedniček k=0…8 a použije binomické koeficienty C(17,k). Pro každý pár spočítá binární entropii posterioru a jeho pravděpodobnostní hmotnost. Úspěšnost MAP odhadu je součet větších vah v každém páru.

Obě metody souhlasí do tolerance 10⁻⁹ ve všech 101 bodech p=0;0,01;…;1. Výpočty používají double precision, nikoli racionální aritmetiku. Testy navíc porovnávají uniformní případ se základní laboratoří u všech 256 pravidel, ověřují identitu, mazací mapu a ručně vypočtený jednobitový případ.

Data: `data/prior.json` a `data/prior.csv`. Výpočet: `node scripts/measure-prior.cjs`. Graf: `python scripts/plot-prior.py` s volitelným matplotlib. Tento třetí experiment je samostatná příloha; hlavní interaktivní laboratoř vždy používá uniformní počátek.
