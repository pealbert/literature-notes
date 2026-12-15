export const tableViews = [
	{
		id: "genres",
		label: "Žánry",
		genitive: "žánrů",
		caption: "Literární žánry, jejich znaky a příklady děl",
		headings: ["Žánr", "Literární druh", "Charakteristické znaky", "Příklady děl"],
	},
	{
		id: "devices",
		label: "Tropy a figury",
		genitive: "tropů a figur",
		caption: "Tropy a figury, jejich charakteristika, příklady a funkce v textu",
		headings: ["Prostředek", "Zařazení", "Charakteristika", "Příklad", "Funkce v textu"],
	},
	{
		id: "books",
		label: "Díla",
		genitive: "děl",
		caption: "Díla, jejich vydání a literární zařazení",
		headings: [
			"Dílo",
			"Autor",
			"První vydání nebo uvedení",
			"Literární druh",
			"Literární forma",
			"Žánr",
		],
	},
	{
		id: "authors",
		label: "Autoři",
		genitive: "autorů",
		caption: "Autoři, jejich život a tvorba",
		headings: ["Autor", "Život a tvorba", "Díla v knihovně"],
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
