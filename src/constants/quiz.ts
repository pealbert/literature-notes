import type { QuestionFormat } from "@/types";

export const basicDefinitions = [
	{
		name: "Epika",
		description: "Literární druh, v němž vypravěč vypráví příběh.",
		example: "V Malém princi vypráví pilot o setkání s chlapcem z jiné planety.",
	},
	{
		name: "Lyrika",
		description: "Literární druh, v němž jsou v popředí pocity, nálady a myšlenky.",
		example: "V milostné básni může mluvčí vyjádřit stesk po milované osobě.",
	},
	{
		name: "Drama",
		description: "Literární druh, v němž se děj odvíjí prostřednictvím promluv a jednání postav.",
		example: "V Bílé nemoci sledujeme střet doktora Galéna s Maršálem přímo v jejich rozhovoru.",
	},
	{
		name: "Lyricko-epické dílo",
		description: "Dílo, které spojuje vyprávění příběhu s vyjádřením nálad a prožitků.",
		example: "V Erbenově Polednici se příběh matky a dítěte prolíná s pocitem úzkosti.",
	},
	{
		name: "Próza",
		description: "Výrazová forma, v níž se text obvykle člení na věty a odstavce.",
		example: "Čapkova Bílá nemoc je drama psané v próze.",
	},
	{
		name: "Poezie",
		description: "Výrazová forma, v níž se text obvykle člení na verše a sloky.",
		example: "Básně v Erbenově Kytici jsou psané ve verších.",
	},
	{
		name: "Tropus",
		description: "Jazykový prostředek, který přenáší význam slov a vytváří obrazné pojmenování.",
		example: "V metafoře „moře lidí“ vyjadřuje slovo „moře“ velikost davu.",
	},
	{
		name: "Figura",
		description: "Jazykový prostředek, který využívá zvuk nebo stavbu výpovědi.",
		example:
			"Ve větách „Čekám ráno. Čekám večer.“ se na začátku opakuje stejné slovo. Jde o anaforu.",
	},
] as const;

// U jedné ukázky mohou platit obecný pojem i jeho podtyp nebo příbuzný prostředek.
export const overlappingTerms = [
	["Novela", "Romaneto", "Povídka", "Historka"],
	["Historka", "Anekdota"],
	["Podobenství", "Bajka", "Evangelium"],
	["Hymnus", "Óda", "Píseň"],
	["Cestopis", "Umělecká reportáž"],
	["Autobiografie", "Memoáry"],
	["Pranostika", "Přísloví"],
	["Opereta", "Komedie"],
	["Divadelní revue", "Satira"],
	["Satira", "Epigram", "Bajka"],
	["Satira", "Komedie", "Fejeton"],
	[
		"Epiteton",
		"Epiteton constans",
		"Epiteton ornans",
		"Metafora",
		"Klasická metafora",
		"Synestezie",
	],
	[
		"Metafora",
		"Klasická metafora",
		"Personifikace",
		"Synestezie",
		"Symbol",
		"Alegorie",
		"Perifráze",
	],
	["Metonymie", "Synekdocha", "Perifráze"],
	["Eufemismus", "Perifráze", "Metafora", "Klasická metafora"],
	["Litotes", "Ironie"],
	["Ironie", "Sarkasmus"],
	["Kakofemismus", "Dysfemismus", "Ironie"],
	["Kontrast", "Oxymóron"],
	["Eufonie", "Kakofonie", "Zvukomalba", "Paronomázie", "Aliterace"],
	["Opakování", "Anafora", "Epifora", "Epanastrofa", "Epizeuxis", "Polysyndeton", "Paralelismus"],
	["Zvukomalba", "Opakování", "Epizeuxis"],
	["Inverze", "Anastrofa"],
	["Gradace", "Klimax", "Antiklimax"],
	["Asyndeton", "Klimax", "Antiklimax", "Gradace", "Epizeuxis", "Antiteze"],
	["Paralelismus", "Elipsa", "Gradace", "Klimax", "Antiklimax"],
	["Paralelismus", "Anafora", "Epifora", "Antiteze"],
	["Pleonasmus", "Tautologie"],
];

export const questionFormats: readonly QuestionFormat[] = [
	{ prompt: (b) => "Kdo je autorem díla " + b.title + "?", answer: (b) => b.author },
	{
		prompt: () => "Ke kterému dílu patří tato charakteristika?",
		answer: (b) => b.title,
		detail: (b) => b.summary,
	},
	{
		prompt: (b) => "Jaký literární druh uvádí rozbor díla " + b.title + "?",
		answer: (b) => b.classification.literaryType,
	},
	{
		prompt: (b) => "Do které části maturitního seznamu patří dílo " + b.title + "?",
		answer: (b) => b.category,
	},
];
