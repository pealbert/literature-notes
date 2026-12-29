export const authorPronunciations: Partial<Record<string, string>> = {
	"Antoine de Saint-Exupéry": "antoan de sentegziperi",
	"Erich Maria Remarque": "érich maríja remark",
	"George Orwell": "džordž orvel",
	"John Steinbeck": "džon stajnbek",
	"Kazuo Ishiguro": "kazuo išiguro",
	"Ken Kesey": "ken kízi",
	Molière: "moljér",
	"Ray Bradbury": "rej bredberi",
	"Romain Rolland": "romen rolan",
	"William Shakespeare": "viljem šejkspír",
};

export const tableViews = [
	{
		id: "authors",
		label: "Autoři",
		genitive: "autorů",
		countLabels: ["autor", "autoři", "autorů"],
		caption: "Autoři seřazení podle příjmení, jejich život a tvorba",
		rowHeading: "Autor",
		columns: { biography: "Život a tvorba", works: "Díla v knihovně" },
	},
	{
		id: "books",
		label: "Díla",
		genitive: "děl",
		countLabels: ["dílo", "díla", "děl"],
		caption: "Díla, jejich vydání a literární zařazení",
		rowHeading: "Dílo",
		columns: {
			author: "Autor",
			publication: "První vydání nebo uvedení",
			literaryType: "Literární druh",
			form: "Výrazová forma",
			genre: "Žánr",
		},
	},
	{
		id: "devices",
		label: "Tropy a figury",
		genitive: "tropů a figur",
		countLabels: ["pojem", "pojmy", "pojmů"],
		caption: "Tropy a figury, jejich charakteristika, příklady a funkce v textu",
		rowHeading: "Prostředek",
		columns: {
			group: "Zařazení",
			description: "Charakteristika",
			example: "Příklad",
			effect: "Funkce v textu",
		},
	},
	{
		id: "genres",
		label: "Žánry",
		genitive: "žánrů",
		countLabels: ["žánr", "žánry", "žánrů"],
		caption: "Literární žánry, jejich znaky a příklady děl",
		rowHeading: "Žánr",
		columns: {
			literaryType: "Zařazení",
			features: "Charakteristické znaky",
			examples: "Příklady děl",
		},
	},
] as const;

export const tableSearch = {
	books: {
		placeholder: "Hledat dílo, autora nebo žánr…",
		hint: "Zadej název díla, autora nebo žánr.",
	},
	genres: {
		placeholder: "Hledat žánr, druh, znak nebo dílo…",
		hint: "Zadej žánr, literární druh, charakteristický znak nebo příklad díla.",
	},
	devices: {
		placeholder: "Hledat prostředek, příklad nebo funkci…",
		hint: "Hledej podle názvu, zařazení, charakteristiky, příkladu nebo funkce v textu.",
	},
} as const;

export const genreLinks: Partial<Record<string, [string, string]>> = {
	Anekdota: ["Porovnat s historkou", "/tables?view=genres&q=historka"],
	Bajka: ["Porovnat s podobenstvím", "/tables?view=genres&q=podobenství"],
	Evangelium: ["Podobenství v evangeliu", "/tables?view=genres&q=podobenství"],
	Óda: ["Porovnat s hymnem", "/tables?view=genres&q=hymnus"],
	Román: ["Sci-fi a fantasy", "/theory/literary-theory/fantastic"],
	Esej: ["Esejistický styl", "/theory/stylistics/functional-styles"],
	"Umělecká reportáž": ["Publicistický styl", "/theory/stylistics/functional-styles"],
	"Pásmo (zone)": ["Apollinaire a kubofuturismus", "/theory/literary-history/cubofuturism"],
};
