import { describe, expect, it } from "vite-plus/test";

import { genreFilters, genres } from "@/constants/genres";
import { searchGenres } from "@/lib/genres";

describe("tabulka žánrů", () => {
	it("zachovává všech 34 žánrů včetně těch bez příkladu ze školního seznamu", () => {
		expect(genres).toHaveLength(34);
		expect(new Set(genres.map((g) => g.name)).size).toBe(genres.length);
		expect(searchGenres("  ")).toEqual(genres);

		for (const genre of genres) {
			expect(genre.features.trim()).not.toBe("");
			expect(genre.examples.every((title) => title.trim() && title !== "—")).toBe(true);
		}

		expect(searchGenres("bohatyrsky")[0].examples).toEqual([]);
	});

	it("skryje pouze 16 žánrů bez příkladu ze školního seznamu", () => {
		const withExamples = searchGenres("", "Vše", true);

		expect(withExamples).toHaveLength(18);
		expect(withExamples).toEqual(genres.filter((genre) => genre.examples.length > 0));
		expect(searchGenres("", "Vše", false)).toEqual(genres);
	});

	it("kombinuje příklady děl s druhem i hledáním bez diakritiky", () => {
		expect(searchGenres("", "Drama", true).map((genre) => genre.name)).toEqual([
			"Tragédie",
			"Komedie (veselohra)",
		]);
		expect(searchGenres("cinohra", "Drama", true)).toEqual([]);
		expect(searchGenres("cinohra", "Drama", false)).toHaveLength(1);
		expect(searchGenres("bila nemoc", "Drama", true).map((genre) => genre.name)).toEqual([
			"Tragédie",
		]);
		expect(searchGenres("", "Literatura faktu a publicistika", true)).toEqual([]);
	});

	it("rozdělí žánry podle druhu a všechny tři rozsahy epiky spojí do jednoho filtru", () => {
		const groups = genreFilters.slice(1).map((filter) => searchGenres("", filter));

		expect(groups.map((group) => group.length)).toEqual([18, 7, 3, 3, 3]);
		expect(groups.flat()).toEqual(genres);
		expect(new Set(searchGenres("", "Epika").map((g) => g.literaryType))).toEqual(
			new Set(["Malá epika", "Střední epika", "Velká epika"]),
		);
	});

	it("kombinuje filtr druhu s hledáním v názvech, alternativních názvech i příkladech", () => {
		expect(searchGenres("bylina", "Epika").map((g) => g.name)).toEqual([
			"Bohatýrský zpěv (bylina)",
		]);
		expect(searchGenres("balada", "Epika")).toEqual([]);
		expect(searchGenres("farma zvirat", "Lyrika").map((g) => g.name)).toEqual(["Satira"]);
		expect(searchGenres("farma zvirat", "Drama")).toEqual([]);
	});

	it.each([
		["  ZALOZPEV ", "Elegie (žalozpěv)"],
		["stredni epika", "Novela"],
		["nadprirozene udalosti", "Romaneto"],
		["krysar", "Novela"],
		["romaneta", "Romaneto"],
		["balady a romance", "Romance"],
		["epos o gilgamesovi", "Epos"],
	])("najde podle dotazu %s žánr %s", (query, expected) => {
		expect(searchGenres(query).map((g) => g.name)).toContain(expected);
	});

	it("najde u jednoho díla více žánrů a při neznámém dotazu žádný", () => {
		expect(searchGenres("Farma zvířat").map((g) => g.name)).toEqual(["Bajka", "Satira"]);
		expect(searchGenres("nenalezený žánr")).toEqual([]);
	});
});
