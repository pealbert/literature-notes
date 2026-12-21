import { describe, expect, it } from "vite-plus/test";

import { answers } from "@/constants/answers";
import { sectionSlugs } from "@/constants/routes";
import catalogue from "@/data/json/index.json";
import { books, booksByTitle, authors, bookUrl, fold, slug } from "@/lib/books";
import { questions } from "@/lib/quiz";
import { matchRoute } from "@/lib/routes";

describe("studijní knihovna", () => {
	it("doporučí četbu podle školního seznamu bez osobních poznámek a místních souborů", () => {
		for (const book of books) {
			const publication = book.sections.find((s) => s.id === "publication")!.text;
			const text = book.sections.map((s) => s.text).join("\n");

			expect(publication, book.title).toContain("**Co číst:** " + book.title);
			expect(text, book.title).toContain(book.oralExam.question);
			expect(text, book.title).not.toMatch(
				/čtené vydání|čtený (text|soubor)|pracovní PDF|možné hodnocení|Knihy k maturitě\/|četla? jsem|jsem (pře)?četla?/i,
			);
		}
	});

	it("rozlišuje vydání ze školního seznamu od původního vydání a nevyplňuje chybějící údaje", () => {
		const publication = (id: string) =>
			books.find((book) => book.id === id)?.sections.find((s) => s.id === "publication")?.text;

		expect(publication("hamlet")).toContain("Československý spisovatel, 2012");
		expect(publication("hamlet")).toContain("první tisk 1603");
		expect(publication("kytice")).toContain("Konkrétní vydání není uvedeno");
	});

	it("řadí všechna i uložená díla podle české abecedy", () => {
		const titles = catalogue.map((book) => book.title).sort(new Intl.Collator("cs").compare);
		expect(booksByTitle.map((book) => book.title)).toEqual(titles);

		const saved = ["romeo-a-julie", "hamlet", "bila-nemoc"];
		expect(
			booksByTitle.filter((book) => saved.includes(book.id)).map((book) => book.title),
		).toEqual(["Bílá nemoc", "Hamlet", "Romeo a Julie"]);
	});

	it("zachovává údaje z katalogu bez duplicitního textu rozborů v JSON", () => {
		expect(books).toHaveLength(catalogue.length);

		for (const [index, book] of books.entries()) {
			const { id, title, author, category, literaryType } = catalogue[index];
			expect(book).toMatchObject({ id, title, author, category, classification: { literaryType } });
			expect(book).not.toHaveProperty("content");
			expect(book).not.toHaveProperty("characters");
			expect(book).not.toHaveProperty("sources");
		}
	});

	it("propojuje každý z dvaceti titulů s rozborem a odpovědí", () => {
		expect(new Set(books.map((b) => b.id)).size).toBe(20);
		expect(authors).toHaveLength(18);

		for (const book of books) {
			expect(book.sections).toHaveLength(10);
			expect(new Set(book.sections.map((s) => s.id)).size).toBe(book.sections.length);
			expect(answers[book.id]).toBeTruthy();
		}
	});

	it("používá české názvy děl a anglické názvy částí rozborů v adresách", () => {
		for (const book of books) {
			const path = "/books/" + book.id;
			expect(bookUrl(book)).toBe(path);
			expect(matchRoute(path)).toMatchObject({ page: "books", id: book.id });

			for (const section of book.sections) {
				const name = sectionSlugs.get(slug(section.title));
				expect(name).toBeDefined();
				expect(bookUrl(book, section.id)).toBe(path + "/" + name);
				expect(matchRoute(bookUrl(book, section.id))).toMatchObject({
					page: "books",
					id: book.id,
					section: section.id,
				});
			}
		}
	});

	it("najde Galéna v postavách bez diakritiky", () => {
		const section = books
			.find((b) => b.id === "bila-nemoc")
			?.sections.find((s) => s.id === "characters");

		expect(fold(section!.text)).toContain("galen");
	});

	it("nabízí čtyři různé možnosti i při procvičování jediné knihy", () => {
		for (const pool of [books, books.slice(0, 1)]) {
			const result = questions(pool);
			expect(result).toHaveLength(Math.min(5, pool.length));

			for (const q of result) {
				expect(new Set(q.options).size).toBe(4);
				expect(q.options).toContain(q.correct);
			}
		}
	});
});

describe("adresy stránek", () => {
	it.each(["/", "/saved", "/tables", "/books/maly-princ/characters/"])("rozpozná %s", (path) => {
		expect(matchRoute(path)).not.toBeNull();
	});

	it.each([
		["/practice", "quiz"],
		["/practice/", "quiz"],
		["/practice/quiz", "quiz"],
		["/practice/flashcards", "flashcards"],
	])("rozpozná režim procvičování na %s", (path, mode) => {
		expect(matchRoute(path)).toMatchObject({ page: "practice", mode });
	});

	it.each([
		"/unknown",
		"/cviceni/los",
		"/saved/extra",
		"/tables/extra",
		"/practice/unknown",
		"/practice/oral-exam",
		"/practice/oral-exam/",
		"/practice/quiz/extra",
		"/practice//quiz",
		"/books",
		"/books/unknown",
		"/books/unknown/characters",
		"/books/maly-princ/unknown",
		"/books/maly-princ/characters/extra",
		"/books/maly-princ//",
		"//saved",
	])("odmítne neplatnou adresu %s", (path) => {
		expect(matchRoute(path)).toBeNull();
	});
});
