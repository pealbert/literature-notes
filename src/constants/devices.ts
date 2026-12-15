import type { LiteraryDevice } from "@/types";

export const deviceFilters = [
	{ id: "all", label: "Vše" },
	{ id: "tropes", label: "Tropy" },
	{ id: "figures", label: "Figury" },
] as const;

export const deviceGroups = {
	trope: "Trop",
	sound: "Figura zvuková",
	syntax: "Figura syntaktická",
	order: "Figura slovosledná a syntaktickovýznamová",
	ellipsis: "Figura eliptická",
	thought: "Figura myšlenková, řečnická a hodnotící",
} as const;

// Členění podle příručky Literatura v kostce, s. 11–13. Dvojice ** vyznačují části příkladu.
export const devices: readonly LiteraryDevice[] = [
	{
		name: "Epiteton (básnický přívlastek)",
		group: "trope",
		description:
			"Přívlastek vystihuje nápadnou vlastnost nebo dojem, který v mluvčím věc vyvolává.",
		example: "Za okny se rozléval **sametový** soumrak.",
		effect: "Navozuje představu měkkého, klidného večera.",
	},
	{
		name: "Epiteton constans (stálý přívlastek)",
		group: "trope",
		description: "U stejné postavy nebo věci se opakovaně objevuje ustálený přívlastek.",
		example: "Do boje vyrazil **rychlonohý** Achilles.",
		effect: "Připomíná typickou vlastnost hrdiny.",
	},
	{
		name: "Epiteton ornans (ozdobný přívlastek)",
		group: "trope",
		description: "Básnický přívlastek vyjadřuje osobní pohled autora na popisovaný jev.",
		example: "Nad řekou se chvěl **stříbrný** večer.",
		effect: "Dodává krajině lesk a snovou atmosféru.",
	},
	{
		name: "Přirovnání (příměr)",
		group: "trope",
		description:
			"Dvě věci spojuje výslovně na základě podobnosti, často pomocí slov jako, jak či než.",
		example: "Hladina byla hladká **jako zrcadlo**.",
		effect: "Pomáhá představit si dokonale klidnou vodu.",
	},
	{
		name: "Metafora",
		group: "trope",
		description: "Přenáší pojmenování z jednoho jevu na jiný na základě podobnosti.",
		example: "Na náměstí se vlnilo **moře lidí**.",
		effect: "Vystihuje velikost i pohyb davu.",
	},
	{
		name: "Klasická metafora",
		group: "trope",
		description:
			"Jednu věc pojmenuje přímo názvem jiné, například podle podobného tvaru nebo barvy.",
		example: "Přes řeku se klenul **luk duhy**.",
		effect: "Přibližuje tvar duhy pomocí známého předmětu.",
	},
	{
		name: "Personifikace (zosobnění)",
		group: "trope",
		description:
			"Druh metafory, který připisuje lidské jednání nebo pocity věcem, zvířatům či jevům.",
		example: "Vítr mi **šeptal do ucha**.",
		effect: "Oživuje přírodu a vytváří pocit důvěrnosti.",
	},
	{
		name: "Synestezie (smíšení počitků)",
		group: "trope",
		description: "Metafora spojuje dojmy z různých smyslů, například chuť a sluch.",
		example: "Z pokoje zněl **sladký hlas**.",
		effect: "Pomocí chuti vyjadřuje, jak příjemně hlas zní.",
	},
	{
		name: "Metonymie",
		group: "trope",
		description: "Přenáší název na základě věcné souvislosti, například z autora na jeho dílo.",
		example: "Ve vlaku čtu **Čapka**.",
		effect: "Jménem autora stručně označuje jeho knihu.",
	},
	{
		name: "Synekdocha",
		group: "trope",
		description: "Druh metonymie, při němž část zastupuje celek nebo celek část.",
		example: "Na sklizeň potřebujeme další **ruce**.",
		effect: "Obrací pozornost k práci, kterou mají lidé vykonat.",
	},
	{
		name: "Oxymóron (protimluv)",
		group: "trope",
		description: "Spojuje do jednoho výrazu významy, které se vzájemně vylučují.",
		example: "Po rozsudku zavládlo **ohlušující ticho**.",
		effect: "Vyjadřuje, jak silně může ticho působit.",
	},
	{
		name: "Alegorie (jinotaj)",
		group: "trope",
		description: "Celý obraz nebo příběh nese další, skrytý význam.",
		example: "**Vlci sepsali pro ovce zákon, že každý vlk má právo na večeři.**",
		effect: "Zvířecím příběhem kritizuje zneužití moci.",
	},
	{
		name: "Symbol",
		group: "trope",
		description:
			"Konkrétní předmět nebo jev zastupuje obecnější myšlenku. Význam závisí na kontextu.",
		example: "Po letech věznění namaloval **otevřenou klec**.",
		effect: "V obrazu klece naznačuje znovunabytou svobodu.",
	},
	{
		name: "Kontrast (protiklad)",
		group: "trope",
		description: "Staví vedle sebe protikladné obrazy, vlastnosti nebo situace.",
		example: "V sále se **tančilo**, za dveřmi se **plakalo**.",
		effect: "Zvýrazňuje rozdíl mezi veselím a smutkem.",
	},
	{
		name: "Hyperbola (nadsázka)",
		group: "trope",
		description: "Záměrně zveličuje počet, míru nebo význam jevu.",
		example: "Čekám tu už **celou věčnost**.",
		effect: "Zdůrazňuje netrpělivost mluvčího.",
	},
	{
		name: "Litotes",
		group: "trope",
		description: "Vyjadřuje vlastnost popřením jejího protikladu.",
		example: "Ten nápad **není špatný**.",
		effect: "Vyjadřuje pochvalu zdrženlivě.",
	},
	{
		name: "Eufemismus (zjemnění)",
		group: "trope",
		description: "Nahrazuje přímé pojmenování nepříjemné skutečnosti mírnějším výrazem.",
		example: "Dědeček včera **navždy odešel**.",
		effect: "Umožňuje mluvit o smrti šetrně.",
	},
	{
		name: "Dysfemismus (zhrubění)",
		group: "trope",
		description: "Nahrazuje neutrální výraz hrubším nebo hanlivým pojmenováním.",
		example: "Přestaň už **žvanit**!",
		effect: "Dává najevo podráždění a pohrdání.",
	},
	{
		name: "Perifráze (opis)",
		group: "trope",
		description: "Místo přímého názvu uvádí typické znaky osoby nebo věci.",
		example: "Na jaře navštívíme **město sta věží**.",
		effect: "Připomíná Prahu prostřednictvím její siluety.",
	},
	{
		name: "Ironie",
		group: "trope",
		description: "Z kontextu vyplývá, že mluvčí míní opak toho, co říká.",
		example: "Po hodině čekání řekl: „Ty jsi ale **dochvilný**!“",
		effect: "Zdánlivou pochvalou vytýká zpoždění.",
	},
	{
		name: "Sarkasmus (jízlivý výsměch)",
		group: "trope",
		description: "Vyhrocená ironie, která útočí na konkrétní osobu nebo jev.",
		example: "„**Gratuluji! Zničit práci celého týmu za minutu, to chce talent.**“",
		effect: "Zesměšňuje viníka a vyjadřuje ostrou kritiku.",
	},

	{
		name: "Aliterace (náslovný rým)",
		group: "sound",
		description: "Na začátku blízkých slov se opakuje stejná hláska.",
		example: "**S**uché **s**eno **s**labě **s**yčí.",
		effect: "Opakované s napodobuje šustění sena.",
	},
	{
		name: "Anafora",
		group: "sound",
		description: "Stejné slovo nebo obrat se opakuje na začátku po sobě jdoucích vět či veršů.",
		example: "**Čekám** ráno. **Čekám** večer.",
		effect: "Pravidelný začátek zdůrazňuje délku čekání.",
	},
	{
		name: "Epifora",
		group: "sound",
		description: "Stejné slovo nebo obrat se opakuje na konci po sobě jdoucích vět či veršů.",
		example: "Myslím **na tebe**. Čekám **na tebe**.",
		effect: "Opakovaný závěr soustředí pozornost na oslovenou osobu.",
	},
	{
		name: "Epanastrofa (palilogie)",
		group: "sound",
		description: "Konec jedné věty nebo verše se zopakuje na začátku dalšího.",
		example: "Za domem byl **les**. **Les** skrýval studánku.",
		effect: "Propojuje věty a přesouvá pozornost k lesu.",
	},
	{
		name: "Epizeuxis",
		group: "sound",
		description: "Totéž slovo se bezprostředně opakuje v jedné větě nebo verši.",
		example: "**Běž, běž, běž**!",
		effect: "Dodává výzvě naléhavost.",
	},

	{
		name: "Asyndeton (bezespoječné spojení)",
		group: "syntax",
		description: "Vynechává spojky mezi větnými členy nebo větami.",
		example: "**Vstal, popadl klíče, vyběhl.**",
		effect: "Zrychluje tempo vyprávění.",
	},
	{
		name: "Polysyndeton (mnohospoječné spojení)",
		group: "syntax",
		description: "Opakuje spojky i tam, kde by stačila čárka.",
		example: "Přišel **i** o dům **i** o pole **i** o přátele.",
		effect: "Zpomaluje výčet a dodává váhu každé ztrátě.",
	},

	{
		name: "Inverze",
		group: "order",
		description: "Mění obvyklý slovosled věty.",
		example: "**Daleko je dnes domov můj.**",
		effect: "Přesouvá důraz na vzdálenost a dotváří rytmus.",
	},
	{
		name: "Anastrofa",
		group: "order",
		description: "Druh inverze, který obrací běžné pořadí dvou slov.",
		example: "Nad krajem se snesla **noc temná**.",
		effect: "Přesouvá přívlastek na důrazný konec věty.",
	},
	{
		name: "Paralelismus (souběžnost)",
		group: "order",
		description: "Řadí vedle sebe podobně vystavěné věty nebo verše a propojuje jejich význam.",
		example: "**V řece ubývá vody. Ve mně ubývá sil.**",
		effect: "Spojuje obraz vysychající řeky s vyčerpáním člověka.",
	},
	{
		name: "Antiteze (protiklad)",
		group: "order",
		description:
			"Staví proti sobě dvě myšlenky. V lidové poezii může první obraz popřít a nahradit ho jiným.",
		example: "**To není bouře, co duní v horách, to koně běží údolím.**",
		effect: "Nejprve vyvolá očekávání a pak odhalí skutečný zdroj hluku.",
	},
	{
		name: "Gradace (stupňování)",
		group: "order",
		description: "Řadí výrazy podle rostoucí nebo klesající intenzity.",
		example: "Zvedl se **vánek**, pak **vítr**, pak **vichřice**.",
		effect: "Ukazuje, jak rychle počasí nabírá na síle.",
	},
	{
		name: "Klimax (vzestupná gradace)",
		group: "order",
		description: "Každý další výraz má větší intenzitu než předchozí.",
		example: "Nejprve **šeptal**, pak **mluvil**, nakonec **křičel**.",
		effect: "Stupňuje napětí a ukazuje rostoucí rozrušení.",
	},
	{
		name: "Antiklimax (sestupná gradace)",
		group: "order",
		description: "Výrazy postupují od nejsilnějšího k nejslabšímu.",
		example: "Z dálky zněl **křik**, pak **šepot**, nakonec **ticho**.",
		effect: "Postupně zklidňuje scénu.",
	},

	{
		name: "Elipsa (výpustka)",
		group: "ellipsis",
		description: "Vynechává slovo nebo část věty, kterou si čtenář snadno doplní z kontextu.",
		example: "Petr si dal čaj, **Jana kávu**.",
		effect: "Vypuštění slov „si dala“ zkracuje výpověď.",
	},
	{
		name: "Apoziopeze (nedokončená výpověď)",
		group: "ellipsis",
		description:
			"Mluvčí přeruší větu, často před tím nejdůležitějším. Přerušení značí pomlčka nebo tři tečky.",
		example: "Jestli to ještě jednou **uděláš…**",
		effect: "Nechává hrozbu nevyřčenou a zvyšuje napětí.",
	},

	{
		name: "Apostrofa (básnické oslovení)",
		group: "thought",
		description: "Mluvčí se obrací k nepřítomné osobě, neživé věci nebo abstraktnímu pojmu.",
		example: "**Čase**, na chvíli se zastav!",
		effect: "Dává přání podobu přímé, naléhavé prosby.",
	},
	{
		name: "Řečnická otázka",
		group: "thought",
		description: "Mluvčí klade otázku, na kterou neočekává odpověď.",
		example: "**Kdo by nechtěl být svobodný?**",
		effect: "Vybízí čtenáře, aby sám přisvědčil tvrzení.",
	},
	{
		name: "Pleonasmus",
		group: "thought",
		description: "Přidává vlastnost, která už je obsažena ve významu jiného slova.",
		example: "Viděl jsem to **na vlastní oči**.",
		effect: "Zdůrazňuje, že mluvčí byl přímým svědkem.",
	},
	{
		name: "Tautologie",
		group: "thought",
		description: "Opakuje stejnou myšlenku jinými, významově blízkými slovy.",
		example: "V domě bylo **ticho**, **ani hlásku nebylo slyšet**.",
		effect: "Prodlužuje popis a umocňuje dojem ticha.",
	},
];
