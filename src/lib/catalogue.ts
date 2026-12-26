import { booksByTitle, fold, loadSections } from "@/lib/books";

function searchable(text: string) {
	return fold(
		text
			.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
			.replace(/[*_]/g, "")
			.replace(/^(?:[->] |\d+\. )/gm, "")
			.replace(/[|\s]+/g, " "),
	);
}

export const catalogue = booksByTitle.map((book) => ({
	book,
	info: fold([book.title, book.author, book.summary, book.category].join(" ")),
	sections: [],
}));

async function buildIndex() {
	return Promise.all(
		catalogue.map(async (entry) => ({
			...entry,
			sections: (await loadSections(entry.book)).map(({ id, title, text }) => ({
				id,
				title,
				parts: (title + " " + text).split(/^### /m).map(searchable),
			})),
		})),
	);
}

let index: ReturnType<typeof buildIndex> | undefined;
export function searchCatalogue() {
	return (index ??= buildIndex());
}
