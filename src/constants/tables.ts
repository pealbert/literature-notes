export const tableLayoutKey = "tableLayout";

export const tableViews = [
	{
		id: "authors",
		label: "Autoři",
		genitive: "autorů",
		countLabels: ["autor", "autoři", "autorů"],
		caption: "Autoři seřazení podle příjmení, jejich život a tvorba",
		headings: ["Autor", "Život a tvorba", "Díla v knihovně"],
	},
	{
		id: "books",
		label: "Díla",
		genitive: "děl",
		countLabels: ["dílo", "díla", "děl"],
		caption: "Díla, jejich vydání a literární zařazení",
		headings: [
			"Dílo",
			"Autor",
			"První vydání nebo uvedení",
			"Literární druh",
			"Výrazová forma",
			"Žánr",
		],
	},
	{
		id: "devices",
		label: "Tropy a figury",
		genitive: "tropů a figur",
		countLabels: ["pojem", "pojmy", "pojmů"],
		caption: "Tropy a figury, jejich charakteristika, příklady a funkce v textu",
		headings: ["Prostředek", "Zařazení", "Charakteristika", "Příklad", "Funkce v textu"],
	},
	{
		id: "genres",
		label: "Žánry",
		genitive: "žánrů",
		countLabels: ["žánr", "žánry", "žánrů"],
		caption: "Literární žánry, jejich znaky a příklady děl",
		headings: ["Žánr", "Literární druh", "Charakteristické znaky", "Příklady děl"],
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
