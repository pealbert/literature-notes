import { describe, expect, it } from "vite-plus/test";

import { sectionSlugs } from "@/constants/routes";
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
		["/kniha/bila-nemoc/postavy-a-jejich-vztahy", "/books/bila-nemoc/characters"],
	])("přesměruje %s na %s", (original, expected) => {
		expect(canonicalPath(original)).toBe(expected);
		expect(canonicalPath(original + "/")).toBe(expected);
		expect(canonicalPath(expected)).toBe(expected);
	});

	it("nepřesměruje anglické názvy knih", () => {
		const path = "/books/the-little-prince";
		expect(canonicalPath(path)).toBe(path);
		expect(canonicalPath(path + "/characters")).toBe(path + "/characters");
	});

	it("zachová odkazy na všechna díla a části rozborů", () => {
		for (const book of books) {
			const original = "/kniha/" + book.id;
			expect(bookUrl(book)).toBe("/books/" + book.id);
			expect(canonicalPath(bookUrl(book))).toBe(bookUrl(book));
			expect(canonicalPath(original)).toBe(bookUrl(book));

			for (const section of book.sections) {
				const key = slug(section.title);
				expect(sectionSlugs.has(key)).toBe(true);
				expect(canonicalPath(original + "/" + key)).toBe(bookUrl(book, section.id));
			}
		}
	});
});
