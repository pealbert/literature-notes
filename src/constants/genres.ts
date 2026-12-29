import type { Genre } from "@/types";

export const genreGroups = {
	"Malá epika": "Epika",
	"Střední epika": "Epika",
	"Velká epika": "Epika",
	Lyrika: "Lyrika",
	"Lyricko-epické dílo": "Lyricko-epické dílo",
	Drama: "Drama",
	"Literatura faktu a publicistika": "Literatura faktu a publicistika",
	"Ústní lidová slovesnost": "Ústní lidová slovesnost",
	"Hudebně-dramatické a příbuzné žánry": "Hudební divadlo a melodram",
} as const;

export const genreFilters = ["Vše", ...new Set(Object.values(genreGroups))] as const;

// Základ podle příručky Literatura v kostce, s. 9–11. Doplňky viz Teorie → Literární žánry.
// Žánry bez příkladu ze školního seznamu doplňují známá díla a lidová slovesnost.
export const genres: readonly Genre[] = [
	{
		name: "Historka",
		clue: "Spolucestující krátce vypráví, jak se jednou ocitl v nesprávném vlaku. Zaujme neobvyklá příhoda, i když jí chybí vtipná pointa.",
		literaryType: "Malá epika",
		features:
			"Krátké vyprávění o zajímavé příhodě, často podané jako vlastní zážitek. Nemusí končit vtipnou pointou jako anekdota.",
		examples: [
			"Švejkova vyprávění v Osudech dobrého vojáka Švejka za světové války (Jaroslav Hašek)",
		],
	},
	{
		name: "Podobenství (parabola)",
		clue: "Vyprávění o cizinci, který pomůže zraněnému člověku, vede posluchače k úvaze, kdo se vůči druhému zachoval jako bližní.",
		literaryType: "Malá epika",
		features:
			"Krátký příběh názorně vyjadřuje obecnou pravdu. Posluchač přenáší vztahy z vyprávěné situace na vlastní jednání.",
		examples: ["Podobenství o milosrdném Samařanovi (Lk 10,25–37)"],
	},
	{
		name: "Anekdota",
		clue: "Učitel se ptá, proč žák přišel pozdě. Žák odpoví: „Před školou je přece značka Zpomal!“",
		literaryType: "Malá epika",
		features: "Krátká humorná příhoda. Nečekaná pointa často zesměšní lidskou vlastnost.",
		examples: ["Vtipy o Pepíčkovi"],
	},
	{
		name: "Bajka",
		clue: "Liška lichotí havranovi, dokud mu ze zobáku nevypadne sýr. Vypravěč pak varuje před lichotníky.",
		literaryType: "Malá epika",
		features: "Zvířata nebo věci jednají jako lidé. Z jejich chování si čtenář odnáší ponaučení.",
		examples: ["Farma zvířat"],
	},
	{
		name: "Hádanka",
		clue: "„Nemá nohy, přesto běží. Nemá ústa, přesto šumí. Co je to?“",
		literaryType: "Malá epika",
		features: "Nepřímo popisuje věc nebo jev. Posluchač má podle nápovědy uhodnout řešení.",
		examples: ["Čtyři rohy, žádné nohy… (peřina)"],
	},

	{
		name: "Mýtus (báje)",
		clue: "Staří Řekové vysvětlovali střídání ročních období příběhem o návratech Persefony z podsvětí.",
		literaryType: "Střední epika",
		features:
			"Příběh o bozích a hrdinech vysvětluje původ světa, lidí či přírodních jevů. Soubor mýtů tvoří mytologii.",
		examples: ["Staré řecké báje a pověsti"],
	},
	{
		name: "Legenda",
		clue: "Vypravěč líčí život světce, jeho mučednickou smrt i zázraky u jeho hrobu.",
		literaryType: "Střední epika",
		features: "Vypráví o životě, zázracích a často i mučednické smrti světce.",
		examples: ["Legenda o svaté Kateřině"],
	},
	{
		name: "Evangelium",
		clue: "Novozákonní text vypráví o Ježíšových skutcích, podobenstvích, smrti a vzkříšení.",
		literaryType: "Střední epika",
		features: "Líčí život a učení Ježíše Krista, jeho smrt a zmrtvýchvstání.",
		examples: ["Evangelium podle Matouše"],
	},
	{
		name: "Apokryf",
		clue: "Spisovatel převypráví známý biblický příběh očima vedlejší postavy a s humorem změní jeho vyznění.",
		literaryType: "Střední epika",
		features:
			"Původně náboženský spis mimo biblický kánon. V literatuře podává známý příběh z nového, často ironického pohledu.",
		examples: ["Kniha apokryfů (Karel Čapek)"],
	},
	{
		name: "Pověst",
		clue: "Podle místního vyprávění se pod zříceninou skutečného hradu každou půlnoc zjevuje bílá paní.",
		literaryType: "Střední epika",
		features:
			"Vychází ze skutečného místa, osoby či události a přidává smyšlené nebo nadpřirozené prvky.",
		examples: ["Staré řecké báje a pověsti"],
	},
	{
		name: "Pohádka",
		clue: "Nejmladší ze tří bratrů splní s pomocí kouzelného ptáka tři úkoly a vysvobodí princeznu.",
		literaryType: "Střední epika",
		features:
			"Hrdina překonává překážky, často s pomocí kouzel. V lidové pohádce zpravidla vítězí dobro nad zlem.",
		examples: ["Malý princ"],
	},
	{
		name: "Bohatýrský zpěv (bylina)",
		clue: "V ruské lidové skladbě brání Ilja Muromec Kyjev a napravuje křivdy.",
		literaryType: "Střední epika",
		features:
			"Ruská hrdinská píseň oslavuje činy bohatýra, který brání svou zemi nebo napravuje křivdy.",
		examples: ["Ilja Muromec a Slavík loupežník"],
	},
	{
		name: "Hrdinský zpěv (junácký zpěv)",
		clue: "Jihoslovanský pěvec opěvuje statečnost kralevice Marka v souboji se silnějším protivníkem.",
		literaryType: "Střední epika",
		features: "Zejména u jižních Slovanů opěvuje statečnost hrdinů v bojích a osobních střetech.",
		examples: ["Kralevič Marko a loupežník Musa"],
	},
	{
		name: "Povídka",
		clue: "Krátká próza zachycuje jedno odpoledne v životě sousedů na Malé Straně. Těžištěm je drobná příhoda a vykreslení postav.",
		literaryType: "Střední epika",
		features:
			"Krátké vyprávění s jednoduchou zápletkou a několika postavami. Často vystihuje jediný okamžik jejich života.",
		examples: ["Smrt krásných srnců", "Povídky malostranské"],
	},
	{
		name: "Novela",
		clue: "Krátká próza sleduje jediný konflikt bez vedlejších dějových linií. Vše směřuje k překvapivému rozuzlení.",
		literaryType: "Střední epika",
		features:
			"Soustředí se na jednu událost bez vedlejších dějových linií. Děj často směřuje k překvapivému závěru.",
		examples: ["Petr a Lucie", "Krysař", "O myších a lidech", "Modlitba pro Kateřinu Horovitzovou"],
	},
	{
		name: "Romaneto",
		clue: "Postavy pátrají po zdánlivě nadpřirozeném jevu. V závěru příběhu ve stylu Jakuba Arbese se záhada vysvětlí vědecky.",
		literaryType: "Střední epika",
		features:
			"Novela se záhadou. Zdánlivě nadpřirozené události nakonec dostanou logické vysvětlení.",
		examples: ["Romaneta"],
	},

	{
		name: "Epos",
		clue: "Rozsáhlé veršované vyprávění sleduje hrdinu na dlouhé výpravě. Do jeho osudu zasahují bohové.",
		literaryType: "Velká epika",
		features:
			"Rozsáhlé vyprávění, obvykle ve verších. Činy hrdinů střídají podrobné popisy a odbočky.",
		examples: ["Epos o Gilgamešovi (Vojtěch Zamarovský)"],
	},
	{
		name: "Román",
		clue: "Rozsáhlá próza sleduje několik generací jedné rodiny. Vedle hlavního příběhu se rozvíjejí osudy mnoha dalších postav.",
		literaryType: "Velká epika",
		features:
			"Rozsáhlý příběh zpravidla v próze. Hlavní děj doplňují vedlejší linie a postavy se v průběhu děje vyvíjejí.",
		examples: [
			"451° Fahrenheita",
			"Klára a Slunce",
			"Na západní frontě klid",
			"Vyhoďme ho z kola ven",
		],
	},
	{
		name: "Kronika",
		clue: "Autor souvisle vypráví dějiny české země od nejstarších dob a události řadí podle toho, kdy se staly.",
		literaryType: "Velká epika",
		features:
			"Zachycuje události v časovém pořadí, často jako souvislé vyprávění o dějinách země či obce.",
		examples: ["Kosmova kronika česká"],
	},
	{
		name: "Letopisy (anály)",
		clue: "U každého roku stojí jen krátký zápis o tom, co se stalo. Jeden zmiňuje povodeň, další nástup panovníka.",
		literaryType: "Velká epika",
		features:
			"Stručné záznamy řazené podle jednotlivých let. Každý zápis uvádí, co se v daném roce stalo.",
		examples: ["Staré letopisy české"],
	},

	{
		name: "Píseň (popěvek)",
		clue: "Text je určený ke zpěvu. Po každé sloce se vrací stejný refrén.",
		literaryType: "Lyrika",
		features: "Zpěvná báseň spojená s hudbou. Často se v ní opakují sloky nebo refrén.",
		examples: ["Kníška"],
	},
	{
		name: "Hymnus",
		clue: "Shromáždění se ve slavnostním zpěvu obrací k patronu země, vzdává mu úctu a žádá ho o ochranu.",
		literaryType: "Lyrika",
		features:
			"Slavnostní oslavná báseň nebo píseň. Často se obrací k božstvu či ke světci a vyjadřuje úctu celého společenství. Je blízká ódě.",
		examples: ["Svatý Václave, vévodo české země"],
	},
	{
		name: "Óda",
		clue: "Básník slavnostním tónem oslavuje svobodu a obrací se k ní s obdivem.",
		literaryType: "Lyrika",
		features: "Slavnostním tónem vyjadřuje obdiv k člověku, myšlence, vlasti nebo přírodě.",
		examples: ["Óda na radost (Friedrich Schiller)"],
	},
	{
		name: "Elegie (žalozpěv)",
		clue: "Básník vzpomíná na ztracený domov. Celou básní prostupuje teskná nálada a lítost.",
		literaryType: "Lyrika",
		features: "Vyjadřuje smutek, stesk nebo lítost nad ztrátou blízkého člověka či domova.",
		examples: ["Elegie (Jiří Orten)"],
	},
	{
		name: "Epitaf",
		clue: "Na náhrobku stojí krátké verše, v nichž zemřelý oslovuje kolemjdoucí.",
		literaryType: "Lyrika",
		features:
			"Krátký náhrobní nápis ve verších nebo próze. Připomíná zemřelého nebo oslovuje živé.",
		examples: ["Epitaf (Jiří Wolker)"],
	},
	{
		name: "Satira",
		clue: "Autor líčí úřad, který vydává povolení k vydávání povolení. Nadsázkou zesměšňuje byrokracii.",
		literaryType: "Lyrika",
		features:
			"Pomocí ironie, nadsázky a výsměchu kritizuje lidské chyby nebo společenské poměry. Uplatňuje se i v próze a dramatu.",
		examples: ["Farma zvířat", "Válka s mloky"],
	},
	{
		name: "Epigram",
		clue: "Čtyřverší si bere na mušku pokrytectví mocných. Poslední verš míří na čtenáře ostrou pointou.",
		literaryType: "Lyrika",
		features: "Krátká satirická báseň, která míří ostrou pointou na konkrétní nedostatek.",
		examples: ["Básně a epigramy"],
	},
	{
		name: "Pásmo (zone)",
		clue: "Básník bez přechodu střídá obrazy pražských ulic, vzpomínky na dětství a dojmy z cest. Spojují je volné asociace.",
		literaryType: "Lyrika",
		features:
			"Báseň střídá témata, místa a vzpomínky. Obrazy na sebe navazují podle volných asociací.",
		examples: ["Edison"],
	},

	{
		name: "Balada",
		clue: "Matka v hněvu přivolá na dítě nadpřirozenou bytost. Krátký veršovaný příběh spěje k tragickému konci.",
		literaryType: "Lyricko-epické dílo",
		features: "Veršovaný příběh s pochmurnou náladou, rychlým spádem a zpravidla tragickým koncem.",
		examples: ["Kytice", "Balady a romance"],
	},
	{
		name: "Romance",
		clue: "Veršovaný příběh o dvou milencích se nese v radostném tónu a končí usmířením.",
		literaryType: "Lyricko-epické dílo",
		features:
			"Veršovaný příběh s radostnější náladou než balada. Často vypráví o lásce a konflikt řeší smírně.",
		examples: ["Balady a romance"],
	},
	{
		name: "Poema (básnická povídka)",
		clue: "V rozsáhlejší básni je příběh odsouzence jen naznačený. Do popředí vystupují jeho úvahy, pocity a obrazy krajiny.",
		literaryType: "Lyricko-epické dílo",
		features: "Rozsáhlejší báseň s naznačeným dějem. Do popředí vystupují pocity, nálady a úvahy.",
		examples: ["Máj", "Edison"],
	},

	{
		name: "Tragédie",
		clue: "Hrdina divadelní hry se dostává do neřešitelného konfliktu. I přes veškerou snahu nakonec umírá.",
		literaryType: "Drama",
		features: "Hrdina čelí vážnému konfliktu, který často končí jeho porážkou nebo smrtí.",
		examples: ["Hamlet", "Romeo a Julie", "Bílá nemoc"],
	},
	{
		name: "Komedie (veselohra)",
		clue: "Postavy na jevišti pokládají obyčejného úředníka za významného hosta. Záměna vyvolá řadu směšných situací.",
		literaryType: "Drama",
		features:
			"Pomocí směšných situací, záměn nebo výrazných povahových rysů odhaluje lidské nedostatky.",
		examples: ["Lakomec", "Revizor"],
	},
	{
		name: "Činohra (drama v užším smyslu)",
		clue: "Divadelní hra zachycuje napjaté vztahy v rodině. Vážné scény střídá humor a děj vychází hlavně z povah postav.",
		literaryType: "Drama",
		features:
			"Spojuje vážné a komické prvky. Konflikty vyrůstají z povah postav, jejich vztahů a společenských poměrů.",
		examples: ["Nora (Henrik Ibsen)"],
	},

	{
		name: "Umělecká reportáž",
		clue: "Autorka navštíví město po povodni. Výpovědi místních a ověřená fakta propojí s živým líčením vlastních zážitků.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Zachycuje skutečnou událost očima svědka. Ověřitelná fakta doplňuje osobními dojmy a živými popisy.",
		examples: ["Reportáž, psaná na oprátce (Julius Fučík)"],
	},
	{
		name: "Fejeton",
		clue: "V novinách vyšel krátký, vtipný postřeh o tom, jak těžké je zbavit se staré matrace.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Krátký publicistický text, který s vtipem a nadhledem komentuje běžnou situaci nebo aktuální téma.",
		examples: ["Kam s ním? (Jan Neruda)"],
	},
	{
		name: "Esej",
		clue: "Autor v osobitě napsané úvaze zkoumá, proč čteme příběhy. Propojuje literární argumenty s vlastní zkušeností.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Autor osobitě rozvíjí úvahu o odborné, kulturní či společenské otázce. Spojuje argumenty s působivým jazykem.",
		examples: ["Boje o zítřek (F. X. Šalda, soubor esejů)"],
	},

	{
		name: "Cestopis",
		clue: "Autor sleduje trasu své cesty Anglií, popisuje navštívená města a srovnává místní zvyky s domácími.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Autor líčí cestu, navštívená místa i zvyky obyvatel a připojuje osobní dojmy. Cestopisnou formu může mít i vyprávění o smyšlené cestě.",
		examples: ["Anglické listy (Karel Čapek)"],
	},
	{
		name: "Biografie (životopis)",
		clue: "Spisovatel z dopisů, dobových zpráv a dalších pramenů rekonstruuje život skladatele od dětství po poslední léta.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Autor na základě pramenů zpracovává život jiné osoby a zasazuje jej do dobových souvislostí.",
		examples: ["Život Beethovenův (Romain Rolland)"],
	},
	{
		name: "Autobiografie (vlastní životopis)",
		clue: "Autor se ohlíží za vlastním životem od dětství. Osu vyprávění tvoří proměny jeho osobnosti a rozhodnutí, která ho formovala.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Autor zpětně vypráví o vlastním životě. Vybírá události, které utvářely jeho osobnost.",
		examples: [
			"Vita Caroli (prvních 14 kapitol napsal Karel IV., zbývajících šest neznámý pokračovatel)",
		],
	},
	{
		name: "Memoáry (vzpomínky)",
		clue: "Pamětník se po desetiletích vrací k lidem, které potkal, a k atmosféře jejich doby. Jeho vlastní život zůstává v pozadí.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Pamětník s odstupem zachycuje prožitou dobu, setkání a události, jichž byl svědkem. Nemusí sledovat celý svůj život.",
		examples: ["Všecky krásy světa (Jaroslav Seifert)"],
	},
	{
		name: "Deník",
		clue: "Záznamy vznikají den po dni. Pod jednotlivými daty pisatel zachycuje čerstvé zážitky, obavy i plány na zítřek.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Průběžné, zpravidla datované záznamy událostí a osobních prožitků. Deníkovou formu může využít i fiktivní román.",
		examples: ["Deník Anne Frankové"],
	},
	{
		name: "Otevřený dopis",
		clue: "Autor osloví konkrétního politika, žádá ho o nápravu a text záměrně zveřejní v novinách, aby oslovil i čtenáře.",
		literaryType: "Literatura faktu a publicistika",
		features:
			"Dopis určený konkrétnímu adresátovi i veřejnosti. Autor zveřejňuje své stanovisko, argumentuje a často žádá nápravu.",
		examples: ["Žaluji…! (Émile Zola)"],
	},
	{
		name: "Přísloví",
		clue: "„Kdo jinému jámu kopá, sám do ní padá.“ Výrok varuje před tím, že snaha uškodit druhému se může obrátit proti původci.",
		literaryType: "Ústní lidová slovesnost",
		features: "Ustálená výpověď shrnuje obecnou zkušenost a nabízí poučení, často obrazně.",
		examples: ["Kdo jinému jámu kopá, sám do ní padá."],
	},
	{
		name: "Pořekadlo",
		clue: "Právě promluvíme o známém a on vejde. Slova „My o vlku a vlk za humny“ glosují shodu okolností bez mravního ponaučení.",
		literaryType: "Ústní lidová slovesnost",
		features:
			"Ustálený obrat výstižně komentuje určitou situaci, zpravidla bez obecného mravního ponaučení.",
		examples: ["My o vlku a vlk za humny."],
	},
	{
		name: "Pranostika",
		clue: "„Medardova kápě čtyřicet dní kape.“ Tradiční výrok spojuje déšť v den svátku s počasím v dalších týdnech.",
		literaryType: "Ústní lidová slovesnost",
		features:
			"Lidová průpověď spojuje určitou dobu v roce, často svátek, s počasím, úrodou nebo zemědělskými pracemi. Vychází z tradičních pozorování.",
		examples: ["Medardova kápě čtyřicet dní kape."],
	},
	{
		name: "Melodram",
		clue: "Recitátor přednáší Erbenovy verše. Orchestr jeho mluvenou řeč doprovází a dotváří napětí příběhu.",
		literaryType: "Hudebně-dramatické a příbuzné žánry",
		features:
			"Mluvené slovo se pojí s komponovanou hudbou. Může mít koncertní podobu s recitátorem i podobu scénickou.",
		examples: ["Vodník (Zdeněk Fibich podle K. J. Erbena)"],
	},
	{
		name: "Muzikál",
		clue: "V příběhu znepřátelených newyorských part posouvají děj kupředu písně, herecké výstupy i taneční střety.",
		literaryType: "Hudebně-dramatické a příbuzné žánry",
		features:
			"Jevištní dílo, v němž se na rozvíjení příběhu a charakterizaci postav podílejí herectví, písně a tanec.",
		examples: [
			"West Side Story (hudba Leonard Bernstein, texty písní Stephen Sondheim, libreto Arthur Laurents, původní režie a choreografie Jerome Robbins)",
		],
	},
	{
		name: "Divadelní revue",
		clue: "Krátké satirické scénky střídají taneční a pěvecká čísla. Výstupy spojuje aktuální téma a průvodní slovo.",
		literaryType: "Hudebně-dramatické a příbuzné žánry",
		features:
			"Volný sled scének, písní, tanců a výstupů. Čísla může spojovat průvodní slovo nebo jednoduchý příběh, často s aktuální satirou.",
		examples: ["Vest pocket revue (Jiří Voskovec a Jan Werich)"],
	},
	{
		name: "Opera",
		clue: "V Dvořákově zhudebnění Kvapilova libreta vyjadřuje vodní víla svou touhu árií. Děj nesou zpívané party a orchestr.",
		literaryType: "Hudebně-dramatické a příbuzné žánry",
		features:
			"Hudební drama založené na zpěvu s instrumentálním doprovodem. Předlohou pro zhudebnění je text zvaný libreto.",
		examples: ["Rusalka (Antonín Dvořák, libreto Jaroslav Kvapil)"],
	},
	{
		name: "Opereta",
		clue: "Ve vídeňské společenské komedii Johanna Strausse mladšího se mluvené dialogy střídají s áriemi, ansámbly a valčíky.",
		literaryType: "Hudebně-dramatické a příbuzné žánry",
		features:
			"Zpravidla komické hudebně-dramatické dílo. Mluvené dialogy se střídají se zpěvem a tanečními čísly.",
		examples: ["Netopýr (Johann Strauss mladší)"],
	},
];
