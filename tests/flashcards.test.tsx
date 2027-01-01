import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { Flashcards } from "@/components/Flashcards";
import SavedFlashcards from "@/components/SavedFlashcards";
import { answers } from "@/constants/answers";
import { actions } from "@/constants/library";
import { modes, singleTopics } from "@/constants/practice";
import { books, bookUrl } from "@/lib/books";
import { flashcardFront, flashcards, savedFlashcards } from "@/lib/quiz";
import { readStarredCards } from "@/lib/starred";

describe("kartičky", () => {
	it("sjednotí otázku na líci a text pro čtečku u knih i ukázek", () => {
		const [book, figure] = savedFlashcards(new Set(["figures/anafora", "books/hamlet"]));
		const question = "Jak vražda Polonia komplikuje označení Hamleta za pouhého váhavce?";

		expect(flashcardFront(book)).toEqual({
			caption: "Hamlet · William Shakespeare",
			question,
			plainQuestion: question,
		});
		expect(flashcardFront(figure)).toEqual({
			caption: "Kterou figuru poznáš v ukázce?",
			question: "**Čekám** ráno. **Čekám** večer.",
			plainQuestion: "Čekám ráno. Čekám večer.",
		});
	});

	it("nabízí v knihovně i procvičování jen test a kartičky", () => {
		const paths = ["/practice/quiz", "/practice/flashcards"];
		expect(modes.map((mode) => "/practice/" + mode.id)).toEqual(paths);
		expect(
			actions.map((action) => action.href).filter((href) => href.startsWith("/practice/")),
		).toEqual(paths);
	});

	it("na líci ukáže otázku k vybrané knize a na rubu skryje její odpověď", () => {
		const book = books.find((item) => item.id === "hamlet")!;
		const html = renderToStaticMarkup(
			<Flashcards pool={[book]} topic="books" stars={{ ids: new Set(), toggle: vi.fn() }} />,
		);
		const [front, back] = html.split('class="card-side card-back"');

		expect(front).toContain(book.title + " · " + book.author);
		expect(front).toContain(book.oralExam.question);
		expect(front).not.toContain(answers[book.id]);
		expect(back).toContain('aria-hidden="true"');
		expect(back).toContain(answers[book.id]);
		expect(html).toContain('href="' + bookUrl(book) + '"');
		expect(html).toContain("Kartička 1 z 1");
		expect(html).toContain("Dokončit sadu");
	});
});

describe("uložené kartičky", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("rozpozná tutéž kartičku v různých sadách i po zamíchání", async () => {
		const mixed = flashcards(books, "all");
		const ids = new Set(mixed.map((card) => card.id));
		const byTopic = singleTopics.flatMap((topic) => flashcards(books, topic));

		expect(ids.size).toBe(mixed.length);
		expect(new Set(byTopic.map((card) => card.id))).toEqual(ids);
		vi.stubGlobal("localStorage", { getItem: () => JSON.stringify([...ids]) });
		expect(savedFlashcards(await readStarredCards())).toEqual([...mixed].reverse());
	});

	it("obnoví kartičky od nejnovější a nezamění definici s ukázkou", async () => {
		const ids = ["genres/bajka", "definitions/bajka", "books/hamlet"];
		const getItem = vi.fn(() =>
			JSON.stringify([...ids, null, 2, "books/hamlet", "genres/neznamy"]),
		);
		vi.stubGlobal("localStorage", { getItem });

		const selection = await readStarredCards();
		const cards = savedFlashcards(selection);
		expect(selection.size).toBe(3);
		expect(getItem).toHaveBeenCalledWith("cetba.starredCards");
		expect(cards.map((card) => card.id)).toEqual([...ids].reverse());
		expect(cards[1].detail).toBe("Bajka");
		expect(cards[2].correct).toBe("Bajka");
	});

	it("při nedostupném nebo poškozeném úložišti zobrazí prázdný výběr", async () => {
		const getItem = vi
			.fn()
			.mockReturnValueOnce("{")
			.mockReturnValueOnce("{}")
			.mockImplementation(() => {
				throw new Error("Úložiště je vypnuté");
			});
		vi.stubGlobal("localStorage", { getItem });
		for (let i = 0; i < 3; i++) expect((await readStarredCards()).size).toBe(0);
	});

	it("v uložených zobrazí výběr ze všech témat, v procvičování počítá jen aktuální sadu", () => {
		const stars = { ids: new Set(["books/hamlet", "definitions/bajka"]), toggle: vi.fn() };
		const book = books.find((item) => item.id === "hamlet")!;
		const saved = renderToStaticMarkup(<SavedFlashcards {...stars} />);
		expect(saved).toContain(book.oralExam.question);
		expect(saved).toContain("Bajka");

		const practice = renderToStaticMarkup(<Flashcards pool={[book]} topic="books" stars={stars} />);
		expect(practice).toContain("Pouze označené kartičky (1)");
		expect(practice).not.toContain("Bajka");
	});
});

it("změna vrácené kartičky neovlivní další načtení uložené sady", () => {
	const ids = new Set(["books/hamlet", "figures/anafora"]);
	const [card] = savedFlashcards(ids);
	const original = card.correct;
	card.correct = "Změněná odpověď";
	expect(savedFlashcards(ids)[0].correct).toBe(original);
});
