import type { QuestionFormat } from "@/types";

// U jedné ukázky mohou platit obecný pojem i jeho podtyp nebo příbuzný prostředek.
export const overlappingTerms = [
	["Novela", "Romaneto", "Povídka"],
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
	["Kontrast", "Oxymóron"],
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
