# Jak doplnit studijní materiály

Začni [spuštěním webu](README.md#spuštění-na-počítači). Při výběru pojmů se drž [slovníčku](GLOSSARY.md).

## Nové dílo

1. V [katalogu](src/data/json/index.json) přidej záznam podle Hamleta. Z českého názvu vytvoř jedinečné `id` bez diakritiky, například `maly-princ`. Pole `file` musí přesně odpovídat názvu souboru JSON.
2. Podle [hamlet.json](src/data/json/hamlet.json) vyplň údaje o díle, včetně `authorBiography` a `oralExam.question`. Zkontroluj shodu názvu, autora, kategorie a literárního druhu s katalogem. Tabulka autorů čerpá životopis z prvního díla autora v katalogu.
3. Do [src/data/md](src/data/md) přidej rozbor pojmenovaný podle názvu díla, třeba `Hamlet.md`. Zachovej deset nadpisů `##` podle [vzoru](src/data/md/Hamlet.md) a jejich [anglické názvy v URL](src/constants/routes.ts). U postav dolož povahové rysy konkrétní situací. Podrobnosti na konci kapitoly začni nadpisem `###`. V části U maturity vyber situaci z díla, zasaď ji do děje, vysvětli účinek konkrétního prostředku a upozorni na časté omyly. Odliš vlastní příklady od citací. Prameny ulož do `sources` v JSONu a zkontroluj je v rozboru.
4. V [reader.ts](src/constants/reader.ts) doplň stručný přehled a rozliš rok vzniku, premiéry nebo vydání. Část Videa se přidá automaticky. U obou videí ověř název a možnost vložení na web. Uveď identifikátor videa, název kanálu a délku. Pro besedu o díle i autorovi nastav `label` na „O díle a autorovi“. U anglického videa s ověřeným automatickým překladem do češtiny nastav `englishWithAutoTranslation: true`. Video o autorovi stačí zadat jednou pro všechna jeho díla.
5. Do [answers.ts](src/constants/answers.ts) přidej pod stejným `id` odpověď na otázku z JSONu. Ověř v knihovně odkaz na kapitolu a v kartičkách obě strany.

## Žánry, tropy a figury

- V [genres.ts](src/constants/genres.ts) doplň název, literární druh, poznávací ukázku (`clue`), znaky (`features`) a alespoň jeden příklad. Začni dílem ze školního seznamu, pokud se hodí. Přesná shoda s názvem v knihovně vytvoří odkaz.
- V [devices.ts](src/constants/devices.ts) vyber skupinu, napiš charakteristiku, příklad a jeho účinek v textu. Zvýrazni příslušná slova dvojicemi hvězdiček jako v ukázce `**Čekám** ráno. **Čekám** večer.`
- Alternativní název uveď v závorce u stejného hesla. Změna hlavního názvu může změnit identifikátor uložené kartičky.

## Otázky a kartičky

Z žánrů a jazykových prostředků vznikají otázky a kartičky [automaticky](src/lib/quiz.ts). V [quiz.ts](src/constants/quiz.ts) patří základní definice do `basicDefinitions` a nové typy otázek ke knihám do `questionFormats`. Každá otázka potřebuje čtyři různé možnosti a jedinou správnou odpověď. Pokud by k ukázce sedělo víc pojmů, seskup je v `overlappingTerms`.

Otázky k jednotlivým kapitolám teorie patří do [theory-practice.ts](src/constants/theory-practice.ts). V jedné skupině spoj úlohy, jejichž odpovědi se navzájem vylučují. Každý řádek obsahuje stálý klíč kartičky, identifikátor oddílu z [theory.ts](src/constants/theory.ts), zadání, správnou odpověď a vysvětlení. Klíč zachovej i při úpravě formulace, aby uživatelům zůstaly uložené hvězdičky. Pokud skupina obsahuje méně než čtyři různé odpovědi, doplň na konci volání `group` další možnosti.

## Kontrola

- V [testech](tests) pokryj nový příklad. Při změně počtu položek ověř i očekávané počty v tabulkách, procvičování a [prohlížeči](tests/browser.mjs).
- Spusť `vp check` a `vp test run`. Příkaz `vp run build` ověří produkční sestavení.
- Pro kontrolu v Chromu spusť `vp run test:browser`. Sestavení je součástí tohoto příkazu. Pokud máš Chrome jinde, nastav `CHROME_PATH` na cestu ke spustitelnému souboru.
