import type { BookSection, TheoryChapter } from "@/types";

const texts = import.meta.glob<string>("@/data/theory/*.md", { query: "?raw", import: "default" });
const cache = new Map<string, Promise<BookSection[]>>();

export function loadTheory(chapter: TheoryChapter) {
	let pending = cache.get(chapter.id);
	if (!pending) {
		pending = texts["/src/data/theory/" + chapter.id + ".md"]().then((raw) => {
			const sections = raw
				.replace(/\r/g, "")
				.split(/^## /m)
				.slice(1)
				.map((part) => {
					const cut = part.indexOf("\n");
					const id = part.slice(0, cut).trim();
					return { id, title: chapter.sections[id], text: part.slice(cut).trim() };
				});
			const ids = Object.keys(chapter.sections);
			if (sections.length !== ids.length || sections.some((s, i) => s.id !== ids[i] || !s.text))
				throw Error("Neúplná kapitola " + chapter.title);
			return sections;
		});
		cache.set(chapter.id, pending);
	}
	return pending;
}
