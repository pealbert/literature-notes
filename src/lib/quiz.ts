import { books, shuffle, type Book } from "@/lib/books";

const formats = [
	{ prompt: (b: Book) => "Kdo je autorem díla " + b.title + "?", answer: (b: Book) => b.author },
	{
		prompt: () => "Ke kterému dílu patří tato charakteristika?",
		answer: (b: Book) => b.title,
		detail: (b: Book) => b.summary,
	},
	{
		prompt: (b: Book) => "Jaký literární druh uvádí rozbor díla " + b.title + "?",
		answer: (b: Book) => b.classification.literaryType,
	},
	{
		prompt: (b: Book) => "Do které části maturitního seznamu patří dílo " + b.title + "?",
		answer: (b: Book) => b.category,
	},
];
export function questions(pool: Book[]) {
	const order = shuffle(formats);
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
