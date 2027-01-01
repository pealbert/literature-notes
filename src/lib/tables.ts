import { authorPronunciations } from "@/constants/tables";
import { authors, books, booksByTitle, fold } from "@/lib/books";
import type { TableView } from "@/types";

function authorSurname(name: string) {
	// Borovský je přízvisko podle rodiště.
	if (name === "Karel Havlíček Borovský") return "Havlíček";

	return name.slice(name.lastIndexOf(" ") + 1);
}

const bookIndex = booksByTitle.map((book) => ({
	book,
	text: fold([book.title, book.author, book.classification.genre].join(" ")),
}));

const authorIndex = authors
	.toSorted(
		(a, b) => authorSurname(a).localeCompare(authorSurname(b), "cs") || a.localeCompare(b, "cs"),
	)
	.map((name) => ({
		name,
		pronunciation: authorPronunciations[name],
		works: books.filter((book) => book.author === name),
	}));

function booksForTerm(term: string) {
	return bookIndex.filter((entry) => entry.text.includes(term)).map((entry) => entry.book);
}

export function matchingBooks(query: string) {
	return booksForTerm(fold(query.trim()));
}

export function matchingAuthors(query: string) {
	const term = fold(query.trim());
	const names = new Set(booksForTerm(term).map((book) => book.author));
	// A title can match one book, but the author row always shows all their works.
	return authorIndex.filter(
		({ name, pronunciation }) => names.has(name) || fold(pronunciation ?? "").includes(term),
	);
}

export function tableCountLabel(view: TableView, count: number) {
	const [singular, few, many] = view.countLabels;
	if (count === 1) return singular;
	return count >= 2 && count <= 4 ? few : many;
}
