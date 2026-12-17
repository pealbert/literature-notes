import type { Genre } from "@/types";

export const genreGroups = {
	"Malá epika": "Epika",
	"Střední epika": "Epika",
	"Velká epika": "Epika",
	Lyrika: "Lyrika",
	"Lyricko-epické dílo": "Lyricko-epické dílo",
	Drama: "Drama",
	"Literatura faktu a publicistika": "Literatura faktu a publicistika",
} as const;

export const genreFilters = ["Vše", ...new Set(Object.values(genreGroups))] as const;

// Členění podle příručky Literatura v kostce, s. 9–11.
// Žánry bez příkladu ze školního seznamu doplňují známá díla a lidová slovesnost.
export const genres: readonly Genre[] = [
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
		examples: ["Bojové meditace (F. X. Šalda)"],
	},
];
