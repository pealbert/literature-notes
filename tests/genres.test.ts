import { describe, expect, it } from "vite-plus/test";

import { genreFilters, genres } from "@/constants/genres";
import { searchGenres } from "@/lib/genres";

describe("tabulka žánrů", () => {
	it("uvádí u každého z 51 žánrů alespoň jeden příklad", () => {
		expect(genres).toHaveLength(51);
		expect(new Set(genres.map((g) => g.name)).size).toBe(genres.length);
		expect(searchGenres("  ")).toEqual(genres);

		for (const genre of genres) {
			expect(genre.features.trim()).not.toBe("");
			expect(genre.examples.length).toBeGreaterThan(0);
			expect(genre.examples.every((title) => title.trim() && title !== "—")).toBe(true);
		}
	});

	it("najde i doplněné příklady mimo školní seznam", () => {
		expect(searchGenres("muromec", "Epika").map((g) => g.name)).toEqual([
			"Bohatýrský zpěv (bylina)",
		]);
		expect(searchGenres("Nora", "Drama").map((g) => g.name)).toEqual([
			"Činohra (drama v užším smyslu)",
		]);
		expect(searchGenres("kam s nim", "Literatura faktu a publicistika").map((g) => g.name)).toEqual(
			["Fejeton"],
		);
	});

	it("rozdělí žánry podle druhu a všechny tři rozsahy epiky spojí do jednoho filtru", () => {
		const groups = genreFilters.slice(1).map((filter) => searchGenres("", filter));

		expect(groups.map((group) => group.length)).toEqual([20, 8, 3, 3, 9, 3, 5]);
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
