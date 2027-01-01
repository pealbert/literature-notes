import { describe, expect, it } from "vite-plus/test";

import { devices } from "@/constants/devices";
import { tableViews } from "@/constants/tables";
import { chapters } from "@/constants/theory";
import { biographies } from "@/lib/biographies";
import { authors, normalizeSearchPhrase } from "@/lib/books";
import { filterCatalogue, searchCatalogue } from "@/lib/catalogue";
import { searchDevices } from "@/lib/devices";
import { searchGenres } from "@/lib/genres";
import { matchRoute } from "@/lib/routes";
import { searchGroups, searchScore, searchResults } from "@/lib/search";

describe("hledání na webu", () => {
	it("řadí tabulky podle české abecedy a najde prostředek i pod druhým názvem", () => {
		const labels = tableViews.map((view) => view.label);
		expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, "cs")));
		expect(searchResults("aposiopese")[0].items[0].name).toContain("Apoziopeze");
	});

	it("najde pro každého autora životopis v tabulkách", () => {
		expect([...biographies.keys()]).toEqual(authors);
		for (const text of biographies.values()) expect(text.trim()).not.toBe("");
	});

	it("zvýhodňuje celý název a hledá bez diakritiky", () => {
		expect(searchScore("Malý princ", "  MALY PRINC ")).toBe(1);
		expect(searchScore("Román", "roman")).toBeGreaterThan(searchScore("Romaneto", "roman"));
		expect(searchScore("Bílá nemoc", "capek", ["Karel Čapek"])).toBeGreaterThan(0);
		expect(searchScore("Metafora", "capek")).toBe(0);
		expect(searchResults("capek")[0].items[0].name).toBe("Karel Čapek");
		expect(searchResults("maly princ")[0].items[0].href).toBe("/books/maly-princ");
		expect(searchResults("zzzzzz")).toEqual([]);
	});

	it("odkazuje na existující knihy a odpovídající položky tabulek", () => {
		expect(searchGroups.map((group) => group.items.length)).toEqual([
			20,
			18,
			51,
			devices.length,
			chapters.reduce((n, c) => n + 1 + Object.keys(c.sections).length, 0),
		]);
		const items = searchGroups.flatMap((group) => group.items);
		expect(new Set(items.map((item) => item.href)).size).toBe(items.length);
		for (const { name, href } of items) {
			const { pathname, searchParams } = new URL(href, "https://example.test");
			const route = matchRoute(pathname);
			if (route?.page === "theory") {
				expect(route.section ? route.chapter?.sections[route.section] : route.chapter?.title).toBe(
					name,
				);
				continue;
			}
			if (route?.page === "books") {
				expect(route.book.title).toBe(name);
				continue;
			}
			expect(route?.page).toBe("tables");
			expect(searchParams.get("q")).toBe(name);
			const view = searchParams.get("view");
			if (view === "authors") expect(authors).toContain(name);
			else {
				expect(["genres", "devices"]).toContain(view);
				const rows = view === "genres" ? searchGenres(name) : searchDevices(name);
				expect(rows.some((row) => row.name === name)).toBe(true);
			}
		}
	});
});

it("v uložených dílech zachová odkaz na nalezenou podkapitolu i při hledání bez diakritiky", async () => {
	const entries = await searchCatalogue();
	const term = normalizeSearchPhrase("  YORICKOVA   LEBKA  ");
	const hits = filterCatalogue(entries, term, "Vše", ["hamlet"]);
	expect(hits.flatMap((hit) => hit.sections.map((section) => section.href))).toContain(
		"/books/hamlet/exam-preparation?detail=1",
	);
	expect(filterCatalogue(entries, term, "Vše", [])).toEqual([]);
});
