import { modes } from "@/constants/practice";
import { chapters } from "@/constants/theory";
import { books } from "@/lib/books";

export function matchRoute(pathname: string) {
	if (!pathname.startsWith("/") || pathname.includes("//")) return null;

	const [page, id, section, extra] = pathname.slice(1).replace(/\/$/, "").split("/");

	if (page === "" || page === "saved" || page === "tables") {
		return id === undefined ? ({ page, id } as const) : null;
	}

	if (page === "theory" && extra === undefined) {
		const chapter = chapters.find((item) => item.id === id);
		if ((id && !chapter) || (section && (!chapter || !Object.hasOwn(chapter.sections, section))))
			return null;
		return { page, id, chapter, section } as const;
	}

	if (page === "practice" && section === undefined) {
		const mode = modes.find((m) => m.id === (id ?? "quiz"));
		return mode ? ({ page, id, mode: mode.id } as const) : null;
	}

	if (page === "books" && extra === undefined) {
		const book = books.find((b) => b.id === id);
		if (!book || (section && !book.sections.some((s) => s.id === section))) return null;

		return { page, id, book, section } as const;
	}

	return null;
}
