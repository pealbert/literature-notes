import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import { BookVideos } from "@/components/BookVideos";
import { recordings } from "@/constants/recordings";
import { books } from "@/lib/books";

function videos(id: string) {
	const book = books.find((item) => item.id === id)!;
	return renderToStaticMarkup(<BookVideos book={book} />);
}

describe("Nahrávky a adaptace ve videích", () => {
	it("přiřadí každý odkaz ke známému dílu a uvede jeho kanál", () => {
		const ids = new Set<string>();
		for (const [bookId, items] of Object.entries(recordings)) {
			expect(books.some((book) => book.id === bookId)).toBe(true);
			expect.assert(items?.length);
			const html = videos(bookId);
			for (const { id, channel } of items) {
				expect(id).toMatch(/^[\w-]{11}$/);
				expect(ids.has(id)).toBe(false);
				ids.add(id);
				expect(channel.trim()).not.toBe("");
				expect(html).toContain("https://www.youtube.com/watch?v=" + id);
			}
		}
	});

	it("zachová obě studijní videa a rozliší nahrávku, představení a film", () => {
		const html = videos("hamlet");
		expect(html).toContain("Rozbor díla");
		expect(html).toContain("O autorovi");
		expect(html).toContain("Audiokniha");
		expect(html).toContain("Divadelní představení");
		expect(html).toContain("Film");
		expect(html).toContain("anglicky");
		expect(html).toContain("https://www.youtube.com/watch?v=txGIpxOFFhk");
		expect(html).not.toContain("<iframe");
	});

	it("nabídne obě části audioknihy ve správném pořadí", () => {
		const html = videos("evzen-onegin");
		expect(html).toMatch(/k6PgJi-gwX8.*1\. část.*vDXpE6ij3QU.*2\. část/s);
	});

	it("bez další nahrávky nevytvoří prázdný seznam ani zástupný text", () => {
		const html = videos("basne-a-epigramy");
		expect(html.match(/youtube\.com\/watch/g)).toHaveLength(2);
		expect(html).not.toContain("book-recordings");
		expect(html).not.toContain("není k dispozici");
	});
});
