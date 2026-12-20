import { describe, expect, it } from "vite-plus/test";

import { books } from "@/lib/books";
import { dailyReview, reviewDay, resumeReview } from "@/lib/daily-review";

describe("Dnes k zopakování", () => {
	it("použije místní datum a každý den nabídne dalších pět unikátních otázek", () => {
		const day = reviewDay(new Date(2026, 11, 31, 23, 59));
		const tomorrow = reviewDay(new Date(2027, 0, 1));
		expect(tomorrow).toBe(day + 1);
		const marks = books.slice(0, 10).map((book) => book.id);
		const first = dailyReview(marks, new Set(), day);
		const next = dailyReview(marks, new Set(), tomorrow);
		expect(first.cards).toHaveLength(5);
		expect(next.cards).toHaveLength(5);
		expect(new Set([...first.cards, ...next.cards].map((card) => card.id)).size).toBe(10);
	});

	it("použije ukázky jen bez platných uložených položek", () => {
		const empty = dailyReview([], new Set(["genres/missing"]), 1);
		expect(empty.sample).toBe(true);
		expect(empty.cards).toHaveLength(5);
		const saved = dailyReview(["hamlet"], new Set(["books/hamlet"]), 1);
		expect(saved.sample).toBe(false);
		expect(saved.cards.map((card) => card.id)).toEqual(["books/hamlet"]);
	});

	it("obnoví pořadí a odmítne cizí, duplicitní a poškozené údaje", () => {
		const set = dailyReview(["hamlet", "kytice"], new Set(), 1);
		const remaining = ["books/kytice", "books/hamlet"];
		const progress = JSON.stringify({ key: set.key, remaining });
		expect(resumeReview(set, progress).map((card) => card.id)).toEqual(remaining);
		for (const value of [
			null,
			"{",
			"null",
			JSON.stringify({ key: set.key, remaining: ["unknown"] }),
			JSON.stringify({ key: set.key, remaining: ["books/hamlet", "books/hamlet"] }),
		]) {
			expect(resumeReview(set, value)).toEqual(set.cards);
		}
		const tomorrow = dailyReview(["hamlet", "kytice"], new Set(), 2);
		expect(resumeReview(tomorrow, progress)).toEqual(tomorrow.cards);
	});
});
