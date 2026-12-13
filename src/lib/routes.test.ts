import { describe, expect, it } from "vite-plus/test";

import { bookSlugs, sectionSlugs } from "@/constants/routes";
import { books, bookUrl, slug } from "@/lib/books";
import { canonicalPath } from "@/lib/routes";

describe("adresy stránek", () => {
	it.each([
		["/cviceni", "/practice"],
		["/cviceni/test", "/practice/quiz"],
		["/cviceni/karty", "/practice/flashcards"],
		["/cviceni/los", "/practice/oral-exam"],
		["/tabulky", "/tables"],
		["/ulozene", "/saved"],
		["/kniha/bila-nemoc/postavy-a-jejich-vztahy", "/books/the-white-disease/characters"],
	])("přesměruje %s na %s", (original, expected) => {
		expect(canonicalPath(original)).toBe(expected);
		expect(canonicalPath(original + "/")).toBe(expected);
		expect(canonicalPath(expected)).toBe(expected);
	});

	it("zachová odkazy na všechna díla a části rozborů", () => {
		expect(new Set(books.map((book) => book.slug)).size).toBe(books.length);

		for (const book of books) {
			const original = "/kniha/" + book.id;
			expect(bookSlugs.has(book.id)).toBe(true);
			expect(canonicalPath(original)).toBe(bookUrl(book));

			for (const section of book.sections) {
				const key = slug(section.title);
				expect(sectionSlugs.has(key)).toBe(true);
				expect(canonicalPath(original + "/" + key)).toBe(bookUrl(book, section.id));
			}
		}
	});
});
