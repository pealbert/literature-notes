import { questionFormats } from "@/constants/quiz";
import { books, shuffle } from "@/lib/books";
import type { Book, QuizQuestion } from "@/types";

export function questions(pool: readonly Book[]): QuizQuestion[] {
	const order = shuffle(questionFormats);

	return shuffle(pool)
		.slice(0, 5)
		.map((book, i) => {
			const format = order[i % order.length],
				correct = format.answer(book);
			const other = [...new Set(books.map(format.answer))].filter((v) => v !== correct);

			return {
				prompt: format.prompt(book),
				detail: format.detail?.(book) ?? "",
				correct,
				options: shuffle([correct, ...shuffle(other).slice(0, 3)]),
			};
		});
}
