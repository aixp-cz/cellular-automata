# Poslední spojení: paměť jako lineární kód

V závěru hodiny jsem zkusil vysvětlit naměřené skoky minimální otázky 2→4→8. Množina dokonale čitelných XOR masek je binární lineární kód. Počet buněk v nejkratší nekonstantní otázce je přesně jeho minimální Hammingova vzdálenost.

Pro pravidlo 90 na délce N, která je mocninou dvojky, lze získat krátký úplný důkaz. Všude pracujeme nad GF(2) a s periodickými okraji. Označme posun z. Pak Fᵗ = z⁻ᵗ(1+z)²ᵗ a zᴺ+1=(1+z)ᴺ. Vratný posun nemění obraz ani minimum váhy. Matice pravidla 90 je symetrická, takže její řádkový i sloupcový prostor se shodují. Čitelné masky proto tvoří cyklický ideál

**Cᵢ = ⟨(1+z)ⁱ⟩ modulo zᴺ+1, i=2t.**

Při i≥N je kód nulový a nezůstane žádná nekonstantní otázka. Při i=0 je kód celý prostor, tedy minimum 1.

## Rekurze na minimální váhu

Pro 0<i≤N/2 má každé slovo sudou váhu, protože je dělitelné 1+z. Slovo váhy 1 tedy neexistuje. Současně patří do kódu (1+z)ᴺᐟ² = 1+zᴺᐟ², které má váhu 2. Minimum je přesně 2.

Pro N/2<i<N musí být každé slovo dělitelné 1+zᴺᐟ². Při stupni menším než N má tedy tvar **(a,a)**: obě poloviny jsou stejné. Polynomiální reprezentace a musí být dělitelná (1+z)ⁱ⁻ᴺᐟ². Každá taková polovina zároveň dává přípustné celé slovo. Proto

**dᴺ(i) = 2 · dᴺᐟ²(i−N/2).**

Tato rekurze vysvětluje celý schodovitý průběh. Ekvivalentně pro 0≤2t<N:

**nejmenší řád otázky = 2^ceil(log₂(N/(N−2t))).**

Pro N=16 dává t=0…8 posloupnost **1,2,2,2,2,4,4,8,žádná**, přesně jako výčet. Pro N=128,t=63 zbývají dva bity informace, ale nejkratší čitelná otázka zahrnuje 64 původních buněk.

## Ověření a původ

`src/code-distance.cjs` implementuje celočíselnou rekurzi. Testy ji porovnávají s úplnou enumerací všech počátků pro N=1,2,4,8,16 a se samostatně vytvořenými maticovými kódy pro N=32,64,128, kde enumerují všechny kódové masky při zbývající dimenzi 2…12. Není potřeba vyčíslit všech 2¹²⁸ počátků.

Toto je vlastní krátké odvození speciálního případu známé teorie cyklických kódů s násobnými kořeny. Obecnější souvislosti a minimální vzdálenosti zkoumá [Castagnoli, Massey, Schoeller a von Seemann: On Repeated-Root Cyclic Codes (1991)](https://www.isiweb.ee.ethz.ch/papers/arch/gcasta-mass-inspec-1991-1.pdf). Nenárokuji nový výsledek teorie kódů. Přidanou hodnotou je explicitní spojení s otázkou, jak se při zapomínání mění nejmenší čitelný vztah o minulosti.

Vzorec zde nepřenáším na jiné délky nebo jiná pravidla. Pro ty zůstává obecný enumerátor a případné další odvození.
