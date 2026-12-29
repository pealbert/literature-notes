import { describe, expect, it } from "vite-plus/test";

import { books } from "@/lib/books";
import { dailyReview, reviewDay, resumeReview, timeUntilRefresh } from "@/lib/daily-review";
import { flashcardFront } from "@/lib/quiz";

describe("Dnes k zopakování", () => {
	it("odpočítává do místní půlnoci a poslední minutu nezobrazí jako nulu", () => {
		expect(timeUntilRefresh(new Date(2026, 11, 31, 16, 55, 30))).toBe("7 h 05 min");
		expect(timeUntilRefresh(new Date(2026, 11, 31, 23, 45))).toBe("15 min");
		expect(timeUntilRefresh(new Date(2026, 11, 31, 23, 59, 59, 999))).toBe("1 min");
		expect(timeUntilRefresh(new Date(2027, 0, 1))).toBe("24 h 00 min");
	});

	it("ponechá ukázku po celý den a zítra nabídne pět jiných kartiček", () => {
		const today = dailyReview([], new Set(), 100);
		expect(dailyReview([], new Set(), 100)).toEqual(today);
		const tomorrow = dailyReview([], new Set(), 101);
		expect(new Set([...today.cards, ...tomorrow.cards].map((c) => c.id)).size).toBe(10);
	});

	it.each([
		"books/hamlet",
		"definitions/epika",
		"genres/bajka",
		"figures/anafora",
		"theory/polysemie",
		"tropes/metafora",
	])("obmění otázku i při jediné uložené kartičce %s", (id) => {
		const questions = [1, 2, 3].map((day) => {
			const review = dailyReview([], new Set([id]), day);
			expect(review.cards.map((c) => c.id)).toEqual([id]);
			const [card] = review.cards;
			const { question, caption } = flashcardFront(card);
			expect(card.correct.trim()).not.toBe("");
			expect(caption + question).not.toContain(card.correct);
			return question;
		});
		expect(questions[0]).not.toBe(questions[1]);
		expect(questions[1]).not.toBe(questions[2]);
	});

	it("u malé sady obmění pořadí a po návratu ve stejný den naváže", () => {
		const marks = ["hamlet", "kytice", "rur"];
		const today = dailyReview(marks, new Set(), 10);
		const tomorrow = dailyReview(marks, new Set(), 11);
		expect(tomorrow.cards[0].id).not.toBe(today.cards[0].id);
		const remaining = today.cards.slice(1).map((c) => c.id);
		const progress = JSON.stringify({ key: today.key, remaining });
		expect(resumeReview(dailyReview(marks, new Set(), 10), progress)).toEqual(today.cards.slice(1));
	});

	it("změní otázku u děl, která musí být v obou dnech", () => {
		const marks = books.slice(0, 6).map((book) => book.id);
		const today = dailyReview(marks, new Set(), 20).cards;
		const tomorrow = dailyReview(marks, new Set(), 21).cards;
		const repeated = tomorrow.filter((card) => today.some((c) => c.id === card.id));
		expect(repeated).toHaveLength(4);
		for (const card of repeated) {
			const previous = today.find((c) => c.id === card.id)!;
			expect(flashcardFront(card).question).not.toBe(flashcardFront(previous).question);
		}
	});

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
