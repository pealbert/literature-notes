import { describe, expect, it } from "vite-plus/test";

import { answers } from "@/constants/answers";
import { books, authors, fold } from "@/lib/books";
import { questions } from "@/lib/quiz";

describe("studijní knihovna", () => {
	it("propojuje každý z dvaceti titulů s rozborem a odpovědí", () => {
		expect(new Set(books.map((b) => b.id)).size).toBe(20);
		expect(authors).toHaveLength(18);

		for (const book of books) {
			expect(book.sections).toHaveLength(10);
			expect(new Set(book.sections.map((s) => s.id)).size).toBe(book.sections.length);
			expect(answers[book.id]).toBeTruthy();
		}
	});

	it("najde Galéna v postavách bez diakritiky", () => {
		const section = books
			.find((b) => b.id === "bila-nemoc")
			?.sections.find((s) => s.id.startsWith("postavy"));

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
