import { describe, expect, it } from "vite-plus/test";

import { answers } from "@/constants/answers";
import { authorVideos, overviews } from "@/constants/reader";
import { sectionSlugs } from "@/constants/routes";
import catalogue from "@/data/json/index.json";
import {
	books as catalogueBooks,
	loadSections,
	booksByTitle,
	authors,
	bookUrl,
	fold,
	slug,
} from "@/lib/books";
import { questions } from "@/lib/quiz";
import { matchRoute } from "@/lib/routes";

const books = await Promise.all(
	catalogueBooks.map(async (book) => ({ ...book, sections: await loadSections(book) })),
);

describe("studijní knihovna", () => {
	it("rozlišuje první vydání Pavlových povídek a předmět cenzury u Havlíčka", () => {
		const text = (id: string) =>
			books
				.find((b) => b.id === id)!
				.sections.map((s) => s.text)
				.join(" ");
		expect(text("smrt-krasnych-srncu")).toMatch(
			/První vydání z roku 1971 obsahovalo povídku _Prase nebude!_/,
		);
		expect(text("basne-a-epigramy")).not.toContain("sám ocitne v rukou tiskaře");
	});
	it("doporučí četbu podle školního seznamu bez osobních poznámek a místních souborů", () => {
		for (const book of books) {
			const publication = book.sections.find((s) => s.id === "publication")!.text;
			const text = book.sections.map((s) => s.text).join("\n");

			expect(publication, book.title).toContain("**Co číst:** " + book.title);
			expect(text, book.title).not.toContain(book.oralExam.question);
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

		for (const [index, book] of catalogueBooks.entries()) {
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
			expect(book.sections).toHaveLength(11);
			expect(book.sections.at(-1)).toMatchObject({ title: "Videa", id: "videos" });
			expect(matchRoute(bookUrl(book, "oral-exam"))).toBeNull();
			expect(matchRoute(bookUrl(book, "sources"))).toBeNull();
			expect(book.oralExam.question.trim()).not.toBe("");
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

	it("rozlišuje povahu dat v přehledech a vystihuje postavy i v poezii", () => {
		for (const book of books) {
			const overview = overviews[book.id];
			expect(overview, book.title).toBeDefined();
			expect(overview.year, book.title).toMatch(/^\d{4}(–\d{4})?$/);
			expect(overview.period.trim(), book.title).not.toBe("");
			expect(overview.genre.trim(), book.title).not.toBe("");
			const characters = book.sections.find((s) => s.id === "characters")!.text;
			expect(characters.match(/^- \*\*/gm)?.length ?? 0, book.title).toBeGreaterThanOrEqual(3);
		}
		expect(overviews["basne-a-epigramy"]).toMatchObject({
			dateLabel: "Cyklus Epigramy",
			year: "1845",
		});
		expect(overviews.rur).toMatchObject({ dateLabel: "Knižní vydání", year: "1920" });
	});

	it("nabízí u každé knihy video k dílu i k autorovi", () => {
		const videos = new Set<string>();
		for (const book of books) {
			for (const video of [overviews[book.id].video, authorVideos[book.author]]) {
				expect.assert(video, book.title);
				expect(video.id).toMatch(/^[\w-]{11}$/);
				expect(video.channel.trim()).not.toBe("");
				expect(video.duration).toMatch(/^(?:\d+:)?\d{1,2}:[0-5]\d$/);
				videos.add(video.id);
			}
		}
		expect(videos.size).toBe(38);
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
