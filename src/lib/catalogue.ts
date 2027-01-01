import { booksByTitle, bookUrl, fold, loadSections } from "@/lib/books";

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
				parts: (title + "\n" + text).split(/^### /m).map(searchable),
			})),
		})),
	);
}

let index: ReturnType<typeof buildIndex> | undefined;
export function searchCatalogue() {
	return (index ??= buildIndex());
}

export function filterCatalogue(
	entries: Awaited<ReturnType<typeof searchCatalogue>>,
	needle: string,
	literaryType: string,
	savedIds?: readonly string[],
) {
	return entries.flatMap(({ book, info, sections }) => {
		if (savedIds && !savedIds.includes(book.id)) return [];
		if (literaryType !== "Vše" && book.classification.literaryType !== literaryType) return [];

		const hits = needle
			? sections.flatMap((section) => {
					const detail = section.parts.findIndex((text) => text.includes(needle));
					if (detail < 0) return [];
					const href = bookUrl(book, section.id) + (detail ? "?detail=" + detail : "");
					return [{ id: section.id, title: section.title, href }];
				})
			: [];
		if (!info.includes(needle) && !hits.length) return [];

		hits.sort((a, b) => Number(b.id === "characters") - Number(a.id === "characters"));
		return [{ book, sections: hits }];
	});
}
