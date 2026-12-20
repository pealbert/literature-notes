import { dailyLimit, sampleReviewIds } from "@/constants/daily-review";
import { savedFlashcards } from "@/lib/quiz";
import type { ReviewSet } from "@/types";

// Use the local calendar date, including on days with a daylight saving change.
export function reviewDay(date: Date) {
	return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function dailyReview(
	marks: readonly string[],
	starred: ReadonlySet<string>,
	day: number,
): ReviewSet {
	const ids = new Set([...starred, ...marks.toSorted().map((id) => "books/" + id)]);
	const saved = savedFlashcards(ids).reverse();
	const sample = !saved.length;
	const pool = sample ? savedFlashcards(new Set(sampleReviewIds)).reverse() : saved;
	const start = pool.length > dailyLimit ? (day * dailyLimit) % pool.length : 0;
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
