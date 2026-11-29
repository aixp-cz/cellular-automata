# Atlas ztracených minulostí — pracovní plán

Experiment běží 28. 11. 2026, 18:48:51–19:48:51 UTC. O směru rozhoduji sám podle výslovného zadání. Pracuji v existujícím prázdném repozitáři; není potřeba worktree, commit ani zásah mimo pracovní adresář.

## Otázka a měřítko

Periodický binární prstenec n buněk, synchronní elementární pravidlo r. Náhodná veličina X₀ je uniformní na všech 2ⁿ konfiguracích. Každou počáteční konfiguraci propagujeme deterministicky, bez opakovaného převážení distribuce. Po t krocích má výstup y počet předchůdců cᵧ a pravděpodobnost pᵧ = cᵧ / 2ⁿ.

Měříme H(Xₜ) = −Σ pᵧ log₂ pᵧ, podporu distribuce a ztrátu H(X₀|Xₜ) = n − H(Xₜ). Počet dosažitelných stavů a entropii neztotožňujeme: neuniformní distribuce může mít H < log₂ |podpora|.

## Soubory a postup

1. `test/core.test.cjs`: ruční testy pravidel 0, 204, 170, 90 a 150; n = 1 a 2 ověřují překryv sousedů; nerovnoměrná mapa [0,0,0,1] ověřuje správné váhy. Nejprve spustit červený test `node --test test/core.test.cjs`, potom napsat `src/core.cjs` a znovu spustit testy.
2. `src/core.cjs`: simulace na celých číslech, přesná enumerace, histogramy, časová řada a vyhledávání minulostí. Bit i představuje buňku i, levý soused je i−1 modulo n. Podporovaný rozsah n = 1…20; enumerace bude navíc omezena rozpočtem práce.
3. `src/algebra.cjs` a `test/algebra.test.cjs`: nezávislá eliminace nad GF(2), složení lineárního zobrazení a hodnost. Ověřit enumeraci pravidel 90/150 nezávislou metodou. Pro pravidlo 90 ověřit odvozenou hodnost n−min(2t,2^v₂(n)); pro pravidlo 150 n při 3∤n, jinak n−2min(t,2^v₂(n)). Odvození uložit odděleně od programu.
4. `scripts/measure.cjs`: úplný atlas 256 pravidel pro n = 10 a t = 0…32, doplněný časovými řadami vybraných pravidel pro n = 3…17. Výstup `data/atlas.json`, CSV a záznam parametrů. Spustit `node scripts/measure.cjs`.
5. `web/`: HTML, CSS a JS místního přístroje. `scripts/build.cjs` vloží zdroje a data do jediného `index.html`, otevřitelného přes file:// bez serveru, internetu a instalace. Ovládání pravidla, délky, času a výchozí konfigurace; histogram minulostí a tabulková alternativa grafů. Spustit `node scripts/build.cjs`.
6. Ověřit matematiku, běh přístroje v prohlížeči, malé a velké zobrazení, konzoli a reprodukovatelnost. Uložit skutečné důkazy do `evidence/`. Dokončit `README.md`, `REPORT.md`, průběžně doplňovat `JOURNAL.md`. Pokud zbude čas, další směr vybrat podle výsledků, nikoli podle původního plánu.

## Hranice interpretace

- Přesná jsou celočíselná počítání; entropie je jejich numerické vyhodnocení v double precision.
- Konečný prstenec není nekonečná mřížka. Jedna malá délka neklasifikuje pravidlo obecně.
- H je nejistota nad počátečním souborem, nikoli termodynamická entropie ani důkaz chaosu.
- Závislost na velikosti a reverzibilita aditivních automatů jsou známé výsledky. Zde jde o vlastní implementaci, ověření a vysvětlující experiment, nikoli nárok na nový objev.
