import { renderToReadableStream } from "react-dom/server";
import { afterEach, expect, it, vi } from "vite-plus/test";

import { Reader } from "@/components/Reader";
import { TooltipProvider } from "@/components/ui/tooltip";
import { books, bookUrl, loadSections } from "@/lib/books";
import { searchCatalogue } from "@/lib/catalogue";
import { matchRoute } from "@/lib/routes";

afterEach(() => vi.unstubAllGlobals());

it("vykreslí úplné rozbory s funkčními odkazy, otázkami a častými chybami", async () => {
	vi.stubGlobal("localStorage", {
		getItem: (key: string) => (key === "cetba.note.hamlet" ? "Moje poznámka k Hamletovi" : null),
	});
	for (const book of books) {
		const stream = await renderToReadableStream(
			<TooltipProvider>
				<Reader book={book} toggle={() => {}} marked={false} />
			</TooltipProvider>,
		);
		const html = await new Response(stream).text();
		expect(html.includes("Moje poznámka k Hamletovi")).toBe(book.id === "hamlet");
		const sections = await loadSections(book);
		if (book.author === "Karel Čapek") {
			const author = sections.find((s) => s.id === "author")!;
			expect(author.text).toContain("Pět období Čapkovy tvorby");
			expect(author.text.match(/^[1-5]\. /gm)).toHaveLength(5);
		}
		for (const s of sections) {
			expect(html, book.title).toContain('id="' + s.id + '"');
			expect(html).toContain('href="' + bookUrl(book, s.id) + '"');
			for (const [, title, href] of s.text.matchAll(/\[([^\]]+)\]\((\/books\/[^)]+)\)/g))
				expect(
					html.includes('<a href="' + href + '">' + title + "</a>"),
					book.title + " → " + title,
				).toBe(true);
			if (s.id !== "videos")
				expect(s.text.trim().length, book.title + " " + s.id).toBeGreaterThan(50);
		}
		for (const heading of [
			"Výrazová forma",
			"Moje vydání a poznámky",
			"V kontextu autorovy tvorby",
			"Další autoři a díla",
			"Hlavní myšlenka",
			"Autorský postoj",
			"Jak číst motivy",
			"Vývoj a vztahy",
			"Jazykové prostředky a jejich funkce",
			"K vlastnímu hodnocení",
			"Otázka k procvičení",
			"Časté chyby a omyly",
			"Ukázat odpověď",
		])
			expect(html, book.title).toContain(heading);
		expect(html).toMatch(/Podrobný děj|Podrobněji k jednotlivým textům/);
		expect(html).toContain("/practice/flashcards?book=" + book.id);
		const exam = sections.find((section) => section.id === "exam-preparation")!;
		expect(exam.text, book.title).toMatch(/^### Časté chyby a omyly\n\n- /);
		expect(exam.text.match(/^### /gm)).toHaveLength(1);
		expect(html).not.toContain("Zdroje a literatura");
		expect(html.indexOf("Otázka k procvičení")).toBeLessThan(html.indexOf("Časté chyby a omyly"));
		for (const match of html.matchAll(/href="(\/books\/[^"]+)"/g))
			expect(matchRoute(match[1]), match[1]).not.toBeNull();
		expect(html).not.toContain("studijní PDF");
	}
});
it("hledá v rozbalovacích blocích i v původním textu bez diakritiky", async () => {
	const entries = await searchCatalogue();
	const hamlet = entries.find((x) => x.book.id === "hamlet")!;
	expect(hamlet.sections.find((s) => s.id === "characters")?.parts.join(" ")).toContain(
		"ofelie je soucasne",
	);
	expect(hamlet.sections.find((s) => s.id === "exam-preparation")?.parts.join(" ")).toContain(
		"yorickova lebka",
	);
	expect(entries).toHaveLength(20);
});
