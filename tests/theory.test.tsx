import { renderToReadableStream } from "react-dom/server";
import { expect, it } from "vite-plus/test";

import Theory from "@/components/Theory";
import { genres } from "@/constants/genres";
import { chapters, theoryUrl } from "@/constants/theory";
import { books, loadSections } from "@/lib/books";
import { searchDevices } from "@/lib/devices";
import { searchGenres } from "@/lib/genres";
import { matchRoute } from "@/lib/routes";
import { searchResults } from "@/lib/search";
import { loadTheory } from "@/lib/theory";

it("zobrazí rychlé definice a odkazy na všechny kapitoly v přehledu", async () => {
	const html = await new Response(await renderToReadableStream(<Theory />)).text();
	expect(html).toContain("Rychlé definice");
	for (const title of ["Literární druhy", "Výrazové formy", "Tropy", "Figury"])
		expect(html).toContain(title);
	for (const chapter of chapters) expect(html).toContain('href="' + theoryUrl(chapter) + '"');
});

it("vykreslí kapitoly teorie s obsahem a odkazy bez seznamu zdrojů", async () => {
	for (const chapter of chapters) {
		const sections = await loadTheory(chapter);
		const stream = await renderToReadableStream(<Theory chapter={chapter} />);
		const html = await new Response(stream).text();
		expect(html).toContain("Obsah kapitoly");
		expect(html).not.toContain("Zdroje a literatura");
		expect(html).not.toContain("Literatura v kostce");
		if (chapter.id === "stylistics") {
			expect(html).toContain("<summary>Rozbor školní ukázky B</summary>");
			expect(html).not.toContain('id="analysis-2"');
			expect(html).not.toContain("PL – FS a slohové postupy");
		}
		expect(html).not.toContain("](");
		expect(html).not.toContain("**");
		for (const s of sections) {
			const url = theoryUrl(chapter, s.id);
			expect(matchRoute(url)).toMatchObject({ page: "theory", section: s.id });
			expect(html).toContain('href="' + url + '"');
			expect(html).toContain('id="' + s.id + '"');
			for (const [, source] of s.text.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
				expect(html, source).toContain('href="' + source.replaceAll("&", "&amp;") + '"');
			}
			for (const [, target] of s.text.matchAll(/\]\((\/[^)]+)\)/g)) {
				const { pathname, searchParams } = new URL(target, "https://example.test");
				expect(matchRoute(pathname), target).toBeTruthy();
				const q = searchParams.get("q") ?? "";
				if (pathname === "/tables")
					expect(
						(searchParams.get("view") === "genres" ? searchGenres(q) : searchDevices(q)).length,
						target,
					).toBeGreaterThan(0);
			}
		}
	}
	for (const book of books)
		for (const section of await loadSections(book)) {
			for (const [, url] of section.text.matchAll(/\]\((\/theory\/[^)]+)\)/g))
				expect(matchRoute(url), url).toBeTruthy();
		}
});
it.each([
	["frazeologismus", "lexicology/phraseology"],
	["polysemie", "lexicology/meaning"],
	["kreativni lyrika", "literary-theory/lyric"],
	["sci-fi", "literary-theory/fantastic"],
	["jamb", "literary-theory/prosody"],
	["versologie", "literary-theory/rhythm"],
	["otevrena korespondence", "literary-theory/genres"],
	["pribeh", "literary-theory/genres"],
	["daktylotrochejsky vers", "literary-theory/prosody"],
	["daktylostrochejsky vers", "literary-theory/prosody"],
	["castecna homonyma", "lexicology/semantic-relations"],
	["ABBA", "literary-theory/rhyme"],
	["akt", "literary-theory/drama"],
	["prostesdelovaci styl", "stylistics/functional-styles"],
	["imagismus", "literary-history/imagism"],
	["imažinismus", "literary-history/imaginism"],
])("najde heslo %s přímo v teorii", (term, route) => {
	expect(searchResults(term)[0].items[0].href).toBe("/theory/" + route);
});
it("odmítne neznámou nebo cizí kapitolu", () => {
	for (const url of [
		"/theory/foo",
		"/theory/lexicology/rhyme",
		"/theory/stylistics/constructor",
		"/theory/literary-theory/rhyme/x",
	])
		expect(matchRoute(url)).toBeNull();
});
it("nová hesla najde i podle alternativního názvu", () => {
	expect(genres.every((g) => g.clue.trim())).toBe(true);
	for (const term of ["parabola", "memoáry", "pranostika", "hymnus", "opereta"]) {
		const row = searchGenres(term)[0];
		expect(row).toBeDefined();
		expect(row.clue).toBeTruthy();
	}
});
