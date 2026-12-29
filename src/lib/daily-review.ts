import { dailyLimit } from "@/constants/daily-review";
import { singleTopics } from "@/constants/practice";
import { questionFormats } from "@/constants/quiz";
import { books } from "@/lib/books";
import { savedFlashcards, topicCards } from "@/lib/quiz";
import type { Flashcard, ReviewSet } from "@/types";

// A plot summary can give away the title (for example Hamlet).
const bookPrompts = questionFormats.filter((format) => !format.detail);

// Use the local calendar date, including on days with a daylight saving change.
export function reviewDay(date: Date) {
	return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function timeUntilRefresh(now: Date) {
	const midnight = new Date(now);
	midnight.setHours(24, 0, 0, 0);
	const minutes = Math.ceil((midnight.getTime() - now.getTime()) / 60_000);
	if (minutes < 60) return minutes + " min";
	return Math.floor(minutes / 60) + " h " + String(minutes % 60).padStart(2, "0") + " min";
}

function sampleCards(day: number) {
	return singleTopics.map((topic) => {
		const cards = topicCards(books, topic);
		// Avoid asking for the same genre or device twice in one sample.
		const pool =
			topic === "definitions" ? cards.filter((c) => c.definitionGroup === "basics") : cards;
		return pool[day % pool.length];
	});
}

// Vary the prompt when consecutive days must share cards. Keep each saved ID.
function dailyPrompt(card: Flashcard, day: number, index: number): Flashcard {
	const { book, id } = card;
	if (book) {
		const format = bookPrompts[(day + index) % (bookPrompts.length + 1)];
		if (!format) return card; // The original oral exam question.
		return {
			id,
			prompt: "Otázka k dílu",
			detail: format.prompt(book),
			correct: format.answer(book),
		};
	}
	if (day % 2 === 0) return card;
	if (card.theory && card.explanation)
		return {
			...card,
			prompt: "Zdůvodni uvedenou odpověď.",
			detail: card.detail + " → " + card.correct,
			correct: card.explanation,
			explanation: undefined,
		};
	if (card.definitionGroup)
		return {
			...card,
			prompt: "Který pojem odpovídá definici?",
			detail: card.correct,
			correct: card.detail,
		};
	return {
		...card,
		prompt: "Uveď vlastní příklad a porovnej ho s ukázkou.",
		detail: card.correct,
		correct: card.detail.replaceAll("**", ""),
	};
}

export function dailyReview(
	marks: readonly string[],
	starred: ReadonlySet<string>,
	day: number,
): ReviewSet {
	const ids = new Set([...starred, ...marks.toSorted().map((id) => "books/" + id)]);
	const saved = ids.size ? savedFlashcards(ids).reverse() : [];
	const sample = !saved.length;
	const pool = sample
		? sampleCards(day)
		: saved.length < 2 * dailyLimit
			? saved.map((card, index) => dailyPrompt(card, day, index))
			: saved;
	const step = pool.length > dailyLimit ? dailyLimit : 1;
	const start = (day * step) % pool.length;
	const cards = pool.slice(start).concat(pool.slice(0, start)).slice(0, dailyLimit);
	const key = [day, sample, ...cards.map((card) => card.id)].join(":");

	return { key, cards, sample };
}

export function resumeReview({ key, cards }: ReviewSet, raw: string | null) {
	if (!raw) return cards;

	try {
		const progress: unknown = JSON.parse(raw);
		if (
			!progress ||
			typeof progress !== "object" ||
			!("key" in progress) ||
			progress.key !== key ||
			!("remaining" in progress)
		)
			return cards;
		const { remaining } = progress;
		if (
			!Array.isArray(remaining) ||
			remaining.length > cards.length ||
			new Set(remaining).size !== remaining.length
		)
			return cards;
		const queue = remaining.flatMap((id) => cards.find((card) => card.id === id) ?? []);
		return queue.length === remaining.length ? queue : cards;
	} catch {
		return cards;
	}
}
