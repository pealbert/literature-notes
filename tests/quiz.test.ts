import { describe, expect, it } from "vite-plus/test";

import { answers } from "@/constants/answers";
import { devices } from "@/constants/devices";
import { genres } from "@/constants/genres";
import { topics } from "@/constants/practice";
import { basicDefinitions, overlappingTerms } from "@/constants/quiz";
import { books } from "@/lib/books";
import { flashcards, questions } from "@/lib/quiz";

const definitions = [
	...basicDefinitions,
	...devices,
	...genres.map(({ name, features, examples }) => ({
		name,
		description: features,
		example: examples[0],
	})),
];
const theoryCount = genres.length + devices.length + definitions.length;

describe("počet otázek v rychlém testu", () => {
	it.each([5, 10, 15, 20] as const)("nabídne %i různých otázek v každém tématu", (length) => {
		for (const { id: topic } of topics) {
			const quiz = questions(books, topic, length);

			expect(quiz).toHaveLength(length);
			expect(new Set(quiz.map((q) => q.prompt + q.detail)).size).toBe(length);
		}

		const mixed = questions(books, "all", length);
		const counts = ["genres", "tropes", "figures", "definitions"] as const;
		const sizes = counts.map((topic) => {
			const names = new Set(flashcards([], topic).map((card) => card.correct));
			return mixed.filter((q) => names.has(q.correct)).length;
		});
		sizes.push(mixed.filter((q) => !q.explanation).length);

		expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
	});

	it.each([
		["all", books.length + theoryCount],
		["definitions", definitions.length],
		["books", 20],
		["genres", 34],
		["tropes", devices.filter((device) => device.group === "trope").length],
		["figures", devices.filter((device) => device.group !== "trope").length],
	] as const)("při volbě Všechny pokryje celé téma %s", (topic, total) => {
		const quiz = questions(books, topic, "all");

		expect(quiz).toHaveLength(total);
		expect(new Set(quiz.map((q) => q.prompt + q.detail)).size).toBe(total);
		for (const q of quiz) {
			expect(new Set(q.options).size).toBe(4);
			expect(q.options).toContain(q.correct);
		}
	});

	it("neopakuje knihy ani při menším výběru a doplní smíšený test z teorie", () => {
		const pool = books.slice(0, 3);

		expect(questions(pool, "books", 15)).toHaveLength(3);
		expect(questions(pool, "books", "all")).toHaveLength(3);
		expect(questions(pool, "all", "all")).toHaveLength(pool.length + theoryCount);
		const mixed = questions(pool, "all", 20);
		expect(mixed).toHaveLength(20);
		expect(mixed.filter((q) => !q.explanation)).toHaveLength(3);
	});
});

describe("procvičování všech témat", () => {
	it("zamíchá každou knihu, ukázku i definici právě jednou", () => {
		const deck = flashcards(books, "all");

		expect(deck).toHaveLength(books.length + theoryCount);
		expect(deck.flatMap((card) => card.book?.id ?? []).sort()).toEqual(
			books.map((book) => book.id).sort(),
		);
		expect(
			deck
				.filter((card) => !card.book && !card.definitionGroup)
				.map((card) => card.correct)
				.sort(),
		).toEqual([...genres, ...devices].map((entry) => entry.name).sort());
		expect(
			deck
				.filter((card) => card.definitionGroup)
				.map((card) => card.correct)
				.sort(),
		).toEqual(definitions.map((entry) => entry.description).sort());
	});

	it("v pěti otázkách vystřídá všech pět témat", () => {
		const quiz = questions(books, "all");

		expect(quiz).toHaveLength(5);
		expect(new Set(quiz.map((q) => q.prompt + q.detail)).size).toBe(5);
		expect(quiz.some((q) => !q.explanation)).toBe(true);

		for (const topic of ["genres", "tropes", "figures", "definitions"] as const) {
			const answers = new Set(flashcards([], topic).map((card) => card.correct));
			const matches = quiz.filter((q) => answers.has(q.correct));

			expect(matches).toHaveLength(1);
			expect(matches.every((q) => q.options.every((option) => answers.has(option)))).toBe(true);
		}

		for (const q of quiz) {
			expect(new Set(q.options).size).toBe(4);
			expect(q.options).toContain(q.correct);
		}
	});

	it("doplní otázky z teorie, když v nabídce není dost knih", () => {
		for (const pool of [[], books.slice(0, 1)]) {
			const quiz = questions(pool, "all");

			expect(quiz).toHaveLength(5);
			expect(quiz.filter((q) => !q.explanation)).toHaveLength(pool.length);
		}
	});
});

describe("procvičování definic", () => {
	it("mezi 90 definicemi procvičí všech 34 žánrů s možnostmi z tabulky žánrů", () => {
		const quiz = questions([], "definitions", "all");
		const genreQuestions = quiz.filter((question) => question.definitionGroup === "genres");
		const features = new Set(genres.map((genre) => genre.features));

		expect(quiz).toHaveLength(90);
		expect(genreQuestions).toHaveLength(34);
		expect(new Set(genreQuestions.map((q) => q.correct))).toEqual(features);
		for (const question of genreQuestions) {
			expect(question.options.every((option) => features.has(option))).toBe(true);
		}
	});

	it("zahrnuje všechny rychlé definice i doplněné tropy a figury", () => {
		const quiz = questions([], "definitions", "all");
		const terms = quiz.map((q) => q.detail);

		expect(
			quiz
				.filter((q) => q.definitionGroup === "basics")
				.map((q) => q.detail)
				.sort(),
		).toEqual(
			[
				"Epika",
				"Lyrika",
				"Drama",
				"Lyricko-epické dílo",
				"Próza",
				"Poezie",
				"Tropus",
				"Figura",
			].sort(),
		);
		expect(terms).toEqual(
			expect.arrayContaining([
				"Eufonie",
				"Kakofonie",
				"Zvukomalba",
				"Paronomázie",
				"Opakování",
				"Apoziopeze",
				"Parabola",
				"Kakofemismus",
				"Dysfemismus",
			]),
		);
		expect(new Set(terms).size).toBe(terms.length);
	});

	it("ověří u každého pojmu správnou definici i příklad v testu a na kartičce", () => {
		const cards = flashcards([], "definitions");
		const quiz = questions([], "definitions", "all");

		for (const entry of definitions) {
			const term = entry.name.split(" (")[0];
			const card = cards.find((item) => item.detail === term);
			const question = quiz.find((item) => item.detail === term);

			expect(card?.correct).toBe(entry.description);
			expect(card?.explanation).toContain(entry.name);
			expect(card?.explanation).toContain(entry.example.replaceAll("**", ""));
			expect(question).toMatchObject(card!);
			expect(question?.options).toContain(entry.description);
		}
	});

	it("vybírá možnosti ze stejné skupiny a vynechá překrývající se pojmy", () => {
		const quiz = questions([], "definitions", "all");

		for (const q of quiz) {
			const alternatives = quiz.filter((item) => item !== q && q.options.includes(item.correct));
			expect(alternatives).toHaveLength(3);
			for (const other of alternatives) {
				expect(other.definitionGroup).toBe(q.definitionGroup);
				expect(
					overlappingTerms.some(
						(group) => group.includes(q.detail) && group.includes(other.detail),
					),
				).toBe(false);
			}
		}
	});
});

describe("procvičování literární teorie", () => {
	it("používá jednotné číslo tropus a u každého žánru uvede příklad", () => {
		for (const card of flashcards([], "tropes")) expect(card.prompt).toContain("tropus");
		for (const card of flashcards([], "genres")) {
			const genre = genres.find((entry) => entry.name === card.correct)!;
			expect(card.explanation).toContain(genre.examples[0]);
			expect(card.explanation).not.toContain("ze školní četby");
		}
	});

	it.each([
		["genres", genres],
		["tropes", devices.filter((d) => d.group === "trope")],
		["figures", devices.filter((d) => d.group !== "trope")],
	] as const)("nabízí všechny kartičky pro %s i bez označených knih", (topic, entries) => {
		const cards = flashcards([], topic);

		expect(cards).toHaveLength(entries.length);
		expect(new Set(cards.map((card) => card.detail)).size).toBe(entries.length);

		for (const entry of entries) {
			const card = cards.find((item) => item.correct === entry.name);

			expect(card?.detail).toBe("clue" in entry ? entry.clue : entry.example);
			expect(card?.explanation).toContain("features" in entry ? entry.features : entry.effect);
		}
	});

	it.each(["genres", "tropes", "figures"] as const)(
		"vytvoří pět různých otázek se čtyřmi možnostmi pro %s",
		(topic) => {
			const quiz = questions([], topic);
			const cards = flashcards([], topic);
			const names = new Set(cards.map((card) => card.correct));

			expect(quiz).toHaveLength(5);
			expect(new Set(quiz.map((q) => q.detail)).size).toBe(5);

			for (const q of quiz) {
				expect(q.options).toHaveLength(4);
				expect(new Set(q.options).size).toBe(4);
				expect(q.options.every((option) => names.has(option))).toBe(true);
				expect(q.options).toContain(q.correct);
				expect(q).toMatchObject(cards.find((card) => card.detail === q.detail)!);

				for (const group of overlappingTerms) {
					if (group.includes(q.correct.split(" (")[0])) {
						expect(q.options.filter((name) => group.includes(name.split(" (")[0]))).toEqual([
							q.correct,
						]);
					}
				}
			}
		},
	);

	it("zachovává otázky, ukázky a odpovědi jen z vybraných knih", () => {
		const book = books[0];
		expect(flashcards([book], "books")).toEqual([
			{
				id: "books/" + book.id,
				book,
				prompt: book.title,
				detail: book.author,
				correct: answers[book.id],
			},
		]);
		expect(questions([], "books")).toEqual([]);
	});
});
